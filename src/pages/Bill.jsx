import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Button, Card, Facts, Field, Loaded, Message, Select } from '../components/ui'
import { api } from '../lib/api'
import { formatDateTime, formatMoney } from '../lib/format'
import { moneyKeys } from '../lib/moneyKey'
import { useApi } from '../lib/useApi'
import { useForm } from '../lib/useForm'
import { BILL_KIND, BillStatus, METHODS } from './Bills'

const HOW = Object.entries(METHODS)

export default function Bill() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const request = useApi(`/invoices/${id}/`, { keep: true })
  const [notice, setNotice] = useState(null)

  // A 409 means the bill changed meanwhile: keep the server's words and show the new amounts.
  async function send(step, body, done, headers) {
    setNotice(null)
    try {
      await api(`/invoices/${id}/${step}/`, { method: 'POST', body, headers })
      setNotice({ kind: 'success', text: done })
    } catch (error) {
      if (error.status !== 409) throw error
      setNotice({ kind: 'error', text: error.message })
    }
    request.reload()
  }

  return (
    <>
      <button type="button" onClick={() => navigate(-1)} className="mb-3 font-medium text-teal-700 underline print:hidden">
        ← Back
      </button>
      <Loaded request={request}>
        {(bill) => {
          const due = Number(bill.due) > 0
          const version = `${bill.transactions.length}-${bill.total}` // new amounts start the forms again
          return (
            <div className="space-y-5">
              <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold tracking-tight">
                Bill {bill.number} <BillStatus status={bill.status} />
              </h1>
              <div className="empty:hidden print:hidden">
                <Message kind={notice?.kind}>{notice?.text}</Message>
              </div>
              <Card>
                <Facts
                  items={[
                    ['Patient', bill.patient_name],
                    ['Patient number', bill.patient_mrn],
                    ['For', BILL_KIND[bill.kind]],
                    ['Date', formatDateTime(bill.created_at)],
                    ['Branch', bill.branch_name],
                  ]}
                />
              </Card>
              <Amounts bill={bill} />
              {due && !bill.is_void && <Pay key={`pay-${version}`} bill={bill} send={send} />}
              <History list={bill.transactions} />
              <div className="flex flex-wrap items-start gap-3 print:hidden">
                <Button kind="plain" onClick={() => window.print()}>
                  Print bill
                </Button>
                {!bill.is_void && <Discount key={`discount-${version}`} bill={bill} send={send} />}
                {user.role !== 'STAFF' && Number(bill.net_paid) > 0 && <Refund key={`refund-${version}`} bill={bill} send={send} />}
              </div>
              {user.role === 'STAFF' && Number(bill.refundable) > 0 && (
                <p className="text-gray-700 print:hidden">The accountant gives money back. Please send the patient there.</p>
              )}
            </div>
          )
        }}
      </Loaded>
    </>
  )
}

function Amounts({ bill }) {
  const lines = [
    Number(bill.discount) > 0 && ['Price', bill.subtotal],
    Number(bill.discount) > 0 && [`Discount${bill.discount_reason && ` (${bill.discount_reason})`}`, -bill.discount],
    ['Total', bill.total, true],
    ['Paid', bill.paid],
    Number(bill.refunded) > 0 && ['Given back', -bill.refunded],
    Number(bill.refundable) > 0 ? ['To give back to the patient', bill.refundable, true] : ['To pay', bill.due, true],
  ].filter(Boolean)
  return (
    <Card title="Bill">
      <ul className="divide-y divide-gray-200 border-b border-gray-300">
        {bill.items.map((item) => (
          <li key={item.id} className={`flex justify-between gap-4 py-2.5 ${item.is_cancelled ? 'text-gray-600 line-through' : ''}`}>
            <span>
              {item.description}
              {item.is_cancelled && <span className="sr-only"> (cancelled)</span>}
            </span>
            <span>{formatMoney(item.amount)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-2">
        {lines.map(([name, amount, strong]) => (
          <div key={name} className={`flex justify-between gap-4 py-1.5 ${strong ? 'text-lg font-semibold' : ''}`}>
            <dt>{name}</dt>
            <dd>{formatMoney(amount)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function Pay({ bill, send }) {
  const [keyFor] = useState(moneyKeys)
  const form = useForm({ amount: bill.due, method: 'CASH', reference: '' }, (values) =>
    send('pay', values, `${formatMoney(values.amount)} is received.`, { 'Idempotency-Key': keyFor(values) }),
  )
  const method = form.field('method')
  return (
    <div className="print:hidden">
      <Card title="Take payment">
        <form onSubmit={form.onSubmit} className="max-w-md space-y-4">
          <Message>{form.message}</Message>
          <Field label="Amount (taka)" type="number" required min="0.01" max={bill.due} step="0.01" {...form.field('amount')} />
          <Select label="How is it paid?" options={HOW} {...method} />
          {method.value !== 'CASH' && (
            <Field label="Payment number" optional maxLength={60} hint="From the card slip or the mobile banking message." {...form.field('reference')} />
          )}
          <Button type="submit" busy={form.busy}>
            Payment received
          </Button>
        </form>
      </Card>
    </div>
  )
}

function Discount({ bill, send }) {
  return (
    <Opens text="Give discount">
      {(close) => <DiscountForm bill={bill} send={send} close={close} />}
    </Opens>
  )
}

function DiscountForm({ bill, send, close }) {
  const form = useForm({ amount: Number(bill.discount) ? bill.discount : '', reason: bill.discount_reason }, async (values) => {
    await send('discount', values, 'The discount is saved.')
    close()
  })
  return (
    <form onSubmit={form.onSubmit} className="max-w-md space-y-4">
      <Message>{form.message}</Message>
      <Field label="Total discount (taka)" type="number" required min="0" max={bill.subtotal} step="0.01" hint="Write 0 to remove the discount." {...form.field('amount')} />
      <Field label="Reason" required maxLength={200} {...form.field('reason')} />
      <FormButtons busy={form.busy} text="Save discount" close={close} />
    </form>
  )
}

function Refund({ bill, send }) {
  return (
    <Opens text="Give money back">
      {(close) => <RefundForm bill={bill} send={send} close={close} />}
    </Opens>
  )
}

function RefundForm({ bill, send, close }) {
  const [keyFor] = useState(moneyKeys)
  const form = useForm({ amount: Number(bill.refundable) ? bill.refundable : '', method: 'CASH', reason: '' }, async (values) => {
    await send('refund', values, `${formatMoney(values.amount)} is given back.`, { 'Idempotency-Key': keyFor(values) })
    close()
  })
  return (
    <form onSubmit={form.onSubmit} className="max-w-md space-y-4">
      <Message>{form.message}</Message>
      <Field
        label="Amount to give back (taka)"
        type="number"
        required
        min="0.01"
        max={bill.net_paid}
        step="0.01"
        hint={`The patient has paid ${formatMoney(bill.net_paid)}.`}
        {...form.field('amount')}
      />
      <Select label="How is it given back?" options={HOW} {...form.field('method')} />
      <Field label="Reason" required maxLength={200} {...form.field('reason')} />
      <FormButtons busy={form.busy} text="Money is given back" close={close} />
    </form>
  )
}

/** A button that opens its form in a card below. */
function Opens({ text, children }) {
  const [open, setOpen] = useState(false)
  if (!open) {
    return (
      <Button kind="plain" onClick={() => setOpen(true)}>
        {text}
      </Button>
    )
  }
  return (
    <div className="w-full">
      <Card title={text}>{children(() => setOpen(false))}</Card>
    </div>
  )
}

const FormButtons = ({ busy, text, close }) => (
  <div className="flex flex-wrap gap-3">
    <Button type="submit" busy={busy}>
      {text}
    </Button>
    <Button kind="plain" disabled={busy} onClick={close}>
      Go back
    </Button>
  </div>
)

function History({ list }) {
  if (!list.length) return null
  return (
    <Card title="Payments">
      <ul className="divide-y divide-gray-200">
        {list.map((t) => (
          <li key={t.id} className="flex flex-wrap justify-between gap-x-4 py-2.5">
            <div>
              <p className="font-medium">
                {t.type === 'REFUND' ? 'Given back' : 'Received'} · {METHODS[t.method]}
              </p>
              <p className="text-sm text-gray-600">
                {formatDateTime(t.created_at)} · {t.created_by_name}
                {(t.reference || t.reason) && ` · ${t.reference || t.reason}`}
              </p>
            </div>
            <span className="font-medium">{formatMoney(t.type === 'REFUND' ? -t.amount : t.amount)}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
