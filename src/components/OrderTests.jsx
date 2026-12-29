import { useState } from 'react'
import { api } from '../lib/api'
import { formatMoney } from '../lib/format'
import { useAction } from '../lib/useAction'
import { RARELY_CHANGES, useApi } from '../lib/useApi'
import { Button, Empty, Field, Loaded, Message } from './ui'

/** Tick tests from the list and order them for one patient. The bill is made by the backend. */
export default function OrderTests({ patientId, branchId, onDone }) {
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(null)
  return (
    <div className="space-y-3">
      <Message kind="success">{done}</Message>
      {open ? (
        <Picker
          patientId={patientId}
          branchId={branchId}
          onClose={() => setOpen(false)}
          onDone={(order) => {
            setOpen(false)
            setDone(`Ordered: ${order.items.map((i) => i.test_name).join(', ')}.`)
            onDone?.()
          }}
        />
      ) : (
        <Button kind="plain" onClick={() => { setDone(null); setOpen(true) }}>
          Order tests
        </Button>
      )}
    </div>
  )
}

function Picker({ patientId, branchId, onClose, onDone }) {
  const tests = useApi('/tests/', { all: true, maxAge: RARELY_CHANGES })
  const [chosen, setChosen] = useState([])
  const [text, setText] = useState('')
  const action = useAction()
  const toggle = (id) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))

  return (
    <Loaded request={tests}>
      {(list) => {
        const wanted = text.trim().toLowerCase()
        const shown = list.filter((t) => chosen.includes(t.id) || `${t.name} ${t.code} ${t.category}`.toLowerCase().includes(wanted))
        const total = list.filter((t) => chosen.includes(t.id)).reduce((sum, t) => sum + Number(t.price), 0)
        return (
          <div className="space-y-3 rounded-lg border border-gray-300 p-4">
            <Field label="Find a test" type="search" value={text} onChange={(e) => setText(e.target.value)} />
            {shown.length ? (
              <ul className="max-h-72 divide-y divide-gray-200 overflow-y-auto">
                {shown.map((t) => (
                  <li key={t.id}>
                    <label className="flex items-center gap-3 py-2.5">
                      <input type="checkbox" className="size-5 shrink-0 accent-teal-700" checked={chosen.includes(t.id)} onChange={() => toggle(t.id)} />
                      <span className="grow">
                        {t.name} <span className="text-sm text-gray-600">({t.sample_type})</span>
                      </span>
                      <span>{formatMoney(t.price)}</span>
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No test found.</Empty>
            )}
            <Message>{action.error}</Message>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                busy={action.busy}
                disabled={!chosen.length}
                onClick={() =>
                  action.run(async () =>
                    onDone(await api('/test-orders/', { method: 'POST', body: { patient: patientId, branch: branchId, test_ids: chosen } })),
                  )
                }
              >
                {chosen.length ? `Order ${chosen.length} · ${formatMoney(total)}` : 'Order'}
              </Button>
              <Button kind="plain" disabled={action.busy} onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )
      }}
    </Loaded>
  )
}
