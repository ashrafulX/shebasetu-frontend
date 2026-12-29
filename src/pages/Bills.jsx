import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import PagedList from '../components/PagedList'
import { Button, Facts, Field, LinkButton, Select } from '../components/ui'
import { formatDateTime, formatMoney } from '../lib/format'

const STATUS = {
  UNPAID: ['Not paid', 'bg-red-50 text-red-800'],
  PARTIAL: ['Part paid', 'bg-amber-50 text-amber-800'],
  PAID: ['Paid', 'bg-green-50 text-green-800'],
  REFUND_DUE: ['Money to give back', 'bg-red-50 text-red-800'],
  VOID: ['Cancelled', 'bg-gray-100 text-gray-700'],
}
export const METHODS = { CASH: 'Cash', CARD: 'Card', MOBILE: 'Mobile banking' }
export const BILL_KIND = { Consultation: 'Doctor visit', Diagnostics: 'Tests' }

export function BillStatus({ status }) {
  const [label, look] = STATUS[status]
  return <span className={`rounded-md px-2 py-1 text-sm font-medium ${look}`}>{label}</span>
}

export default function Bills() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState(params.get('search') || '')
  const change = (name, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{params.get('patient') ? 'Bills of one patient' : 'Bills'}</h1>
        {user.role !== 'STAFF' && <LinkButton to="/payments">All payments</LinkButton>}
      </div>
      {params.get('patient') && (
        <Link to="/bills" className="mb-4 inline-block py-1 font-medium text-teal-700 underline">
          Show bills of all patients
        </Link>
      )}
      <form
        className="mb-5 grid items-end gap-3 sm:grid-cols-[1fr_2fr_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          change('search', text.trim())
        }}
      >
        <Select
          label="Show"
          value={params.get('status') || ''}
          onChange={(e) => change('status', e.target.value)}
          options={[['', 'All bills'], ...Object.entries(STATUS).map(([value, [label]]) => [value, label])]}
        />
        <Field label="Patient name, mobile or bill number" type="search" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit">Search</Button>
      </form>
      <PagedList key={params} path={`/invoices/?${params}`} empty="No bill found.">
        {(bill) => (
          <li key={bill.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white shadow-xs p-4">
            <div className="space-y-1">
              <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                {bill.patient_name} <BillStatus status={bill.status} />
              </h2>
              <Facts
                items={[
                  ['Bill number', bill.number],
                  ['For', BILL_KIND[bill.kind]],
                  ['Date', formatDateTime(bill.created_at)],
                  ['Total', formatMoney(bill.total)],
                  ['To pay', Number(bill.due) > 0 && formatMoney(bill.due)],
                  ['To give back', Number(bill.refundable) > 0 && formatMoney(bill.refundable)],
                ]}
              />
            </div>
            <Link to={`/bills/${bill.id}`} className="py-1 font-medium text-teal-700 underline">
              Open<span className="sr-only"> {bill.number}</span>
            </Link>
          </li>
        )}
      </PagedList>
    </>
  )
}
