import { useState } from 'react'
import { Link } from 'react-router-dom'
import PagedList from '../components/PagedList'
import { BackLink, Button, Facts, Message, Select } from '../components/ui'
import { api } from '../lib/api'
import { formatDateTime, formatMoney, today } from '../lib/format'
import { useAction } from '../lib/useAction'
import { METHODS } from './Bills'

/** Every payment and refund, newest first. Entries cannot be changed. */
export default function Payments() {
  const [filter, setFilter] = useState({ type: '', method: '' })
  const file = useAction()
  const query = new URLSearchParams(filter)
  const set = (name) => (event) => setFilter((f) => ({ ...f, [name]: event.target.value }))

  const download = () =>
    file.run(async () => {
      const text = await api(`/transactions/export/?${query}`, { text: true })
      // The mark at the start makes Excel read Bangla names correctly.
      const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/csv' }))
      Object.assign(document.createElement('a'), { href: url, download: `payments-${today()}.csv` }).click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    })

  return (
    <>
      <BackLink to="/bills">Bills</BackLink>
      <h1 className="mb-4 text-2xl font-bold tracking-tight">All payments</h1>
      <div className="mb-5 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <Select label="Show" value={filter.type} onChange={set('type')} options={[['', 'All'], ['PAYMENT', 'Received'], ['REFUND', 'Given back']]} />
        <Select label="Paid by" value={filter.method} onChange={set('method')} options={[['', 'All'], ...Object.entries(METHODS)]} />
        <Button kind="plain" busy={file.busy} onClick={download}>
          Download for Excel
        </Button>
      </div>
      <div className="mb-4 empty:hidden">
        <Message>{file.error}</Message>
      </div>
      <PagedList key={query} path={`/transactions/?${query}`} empty="No payment found.">
        {(t) => (
          <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white shadow-xs p-4">
            <div className="space-y-1">
              <h2 className="font-semibold">
                {t.type === 'REFUND' ? 'Given back to' : 'Received from'} {t.patient_name}
              </h2>
              <Facts
                items={[
                  ['Date', formatDateTime(t.created_at)],
                  ['Paid by', METHODS[t.method]],
                  ['Branch', t.branch_name],
                  ['Taken by', t.created_by_name],
                  ['Note', t.reference || t.reason],
                ]}
              />
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold">{formatMoney(t.type === 'REFUND' ? -t.amount : t.amount)}</p>
              <Link to={`/bills/${t.invoice}`} className="font-medium text-teal-700 underline">
                {t.invoice_number}
              </Link>
            </div>
          </li>
        )}
      </PagedList>
    </>
  )
}
