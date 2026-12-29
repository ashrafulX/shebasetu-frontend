import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PagedList from '../components/PagedList'
import { BackLink, Button, Card, Facts, Field, LinkButton, Loaded, Message } from '../components/ui'
import { api } from '../lib/api'
import { formatMoney } from '../lib/format'
import { fromRows, toRows } from '../lib/testValues'
import { normalRange } from '../lib/results'
import { useApi } from '../lib/useApi'
import { useForm } from '../lib/useForm'

export default function ManageTests() {
  const [params, setParams] = useSearchParams()
  const search = params.get('search') || ''
  const [text, setText] = useState(search)
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Tests and prices</h1>
        <LinkButton to="/manage/tests/new">Add test</LinkButton>
      </div>
      <form
        className="mb-5 grid items-end gap-3 sm:grid-cols-[1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          setParams(text.trim() ? { search: text.trim() } : {}, { replace: true })
        }}
      >
        <Field label="Test name, code or group" type="search" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit">Search</Button>
      </form>
      <PagedList key={search} path={`/tests/?${new URLSearchParams({ search })}`} empty="No test found.">
        {(test) => (
          <li key={test.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white shadow-xs p-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">{test.name}</h2>
              <Facts items={[['Price', formatMoney(test.price)], ['Code', test.code], ['Group', test.category], ['Report in', `${test.turnaround_hours} hours`]]} />
              <p className="text-sm text-gray-600">{test.parameters.map((p) => `${p.name} ${normalRange(p)}`).join(', ')}</p>
            </div>
            <Link to={`/manage/tests/${test.id}`} className="py-1 font-medium text-teal-700 underline">
              Change<span className="sr-only"> {test.name}</span>
            </Link>
          </li>
        )}
      </PagedList>
    </>
  )
}

export function ManageTest() {
  const { id } = useParams()
  return (
    <>
      <BackLink to="/manage/tests">All tests</BackLink>
      <h1 className="mb-4 text-2xl font-bold tracking-tight">{id ? 'Change test' : 'Add test'}</h1>
      {id ? <Existing id={id} /> : <TestForm />}
    </>
  )
}

function Existing({ id }) {
  const request = useApi(`/tests/${id}/`)
  return <Loaded request={request}>{(test) => <TestForm test={test} />}</Loaded>
}

const NEW = { name: '', code: '', category: '', sample_type: 'Blood', price: '', turnaround_hours: 24 }

function TestForm({ test }) {
  const navigate = useNavigate()
  const [rows, setRows] = useState(() => toRows(test?.parameters))
  const [problem, setProblem] = useState(null)
  const form = useForm(Object.fromEntries(Object.keys(NEW).map((name) => [name, test?.[name] ?? NEW[name]])), async (values) => {
    const { parameters, error } = fromRows(rows)
    setProblem(error)
    if (error) return
    await api(test ? `/tests/${test.id}/` : '/tests/', { method: test ? 'PATCH' : 'POST', body: { ...values, parameters } })
    navigate('/manage/tests')
  })
  const change = (index, name) => (event) => setRows((all) => all.map((row, i) => (i === index ? { ...row, [name]: event.target.value } : row)))

  return (
    <form onSubmit={form.onSubmit} className="space-y-5">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Test name" required maxLength={120} {...form.field('name')} />
          <Field label="Short code" required maxLength={16} {...form.field('code')} />
          <Field label="Group" required maxLength={60} placeholder="Biochemistry" {...form.field('category')} />
          <Field label="Sample" required maxLength={40} {...form.field('sample_type')} />
          <Field label="Price (taka)" type="number" required min="0" step="0.01" {...form.field('price')} />
          <Field label="Hours to make the report" type="number" required min="1" max="1000" {...form.field('turnaround_hours')} />
        </div>
        {test && <p className="mt-4 text-gray-600">Old bills and reports keep their old price and normal range.</p>}
      </Card>
      <Card title="Values the lab writes">
        <p className="mb-4 text-gray-600">Leave the lowest and highest empty when the result is a word, such as Positive.</p>
        <ul className="space-y-4">
          {rows.map((row, i) => (
            <li key={i} className="grid items-end gap-3 border-b border-gray-200 pb-4 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
              <Field label="Name" required maxLength={60} value={row.name} onChange={change(i, 'name')} />
              <Field label="Unit" maxLength={20} value={row.unit} onChange={change(i, 'unit')} />
              <Field label="Lowest" type="number" step="any" min="0" value={row.low} onChange={change(i, 'low')} />
              <Field label="Highest" type="number" step="any" min="0" value={row.high} onChange={change(i, 'high')} />
              <Button kind="plain" disabled={rows.length === 1} aria-label={`Remove ${row.name || 'this value'}`} onClick={() => setRows((all) => all.filter((_, n) => n !== i))}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
        <Button kind="plain" className="mt-4" onClick={() => setRows((all) => [...all, ...toRows()])}>
          Add another value
        </Button>
      </Card>
      <Message>{problem || form.message}</Message>
      <Button type="submit" busy={form.busy}>
        Save test
      </Button>
    </form>
  )
}
