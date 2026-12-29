import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { formatDateTime } from '../lib/format'
import { useAction } from '../lib/useAction'
import { Button, Message } from './ui'

const STATUS = {
  ORDERED: 'Waiting for the sample',
  COLLECTED: 'Sample received',
  IN_PROGRESS: 'Being tested',
  IN_REVIEW: 'Being checked before release',
  CANCELLED: 'Cancelled',
}

/** Tests ordered together. With `onChange` the front desk can also hand over a report or cancel a test. */
export default function TestOrderCard({ order, onChange }) {
  return (
    <li className="rounded-xl border border-gray-200 bg-white shadow-xs p-4">
      <p className="text-gray-600">
        {formatDateTime(order.created_at)} · {order.branch_name}
        {order.referred_by_name && ` · Sent by ${order.referred_by_name}`}
      </p>
      <ul className="divide-y divide-gray-200">
        {order.items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
            <div>
              <h3 className="font-semibold">{item.test_name}</h3>
              {STATUS[item.status] && <p className="text-gray-700">{item.report_id ? 'This report is being corrected' : STATUS[item.status]}</p>}
              {onChange && item.status === 'DELIVERED' && <p className="text-gray-700">Printed report given to the patient</p>}
              {!item.report_id && item.due_at && ['COLLECTED', 'IN_PROGRESS', 'IN_REVIEW'].includes(item.status) && (
                <p className="text-sm text-gray-600">Expected by {formatDateTime(item.due_at)}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {item.report_id && (
                <Link to={`/reports/${item.report_id}`} className="py-1 font-medium text-teal-700 underline">
                  See report<span className="sr-only"> of {item.test_name}</span>
                </Link>
              )}
              {onChange && <DeskSteps item={item} onChange={onChange} />}
            </div>
          </li>
        ))}
      </ul>
    </li>
  )
}

function DeskSteps({ item, onChange }) {
  const [asking, setAsking] = useState(false)
  const action = useAction()
  const send = (step, body) =>
    action.run(async () => {
      await api(`/test-items/${item.id}/${step}/`, { method: 'POST', body: { ...body, version: item.version } })
      onChange()
    })
  if (item.status === 'READY') {
    return (
      <>
        <Message>{action.error}</Message>
        <Button kind="plain" busy={action.busy} onClick={() => send('deliver')}>
          Report is given
        </Button>
      </>
    )
  }
  if (item.status !== 'ORDERED') return null
  return asking ? (
    <>
      <Message>{action.error}</Message>
      <span>Cancel this test?</span>
      <Button kind="danger" busy={action.busy} onClick={() => send('cancel', { reason: 'Cancelled at the front desk' })}>
        Yes, cancel
      </Button>
      <Button kind="plain" disabled={action.busy} onClick={() => setAsking(false)}>
        No
      </Button>
    </>
  ) : (
    <Button kind="plain" onClick={() => setAsking(true)}>
      Cancel test
    </Button>
  )
}
