import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import ResultTable from '../components/ResultTable'
import { Button, Card, Facts, Field, Loaded, Message, TextArea } from '../components/ui'
import { api } from '../lib/api'
import { formatDateTime } from '../lib/format'
import { normalRange, outside } from '../lib/results'
import { useAction } from '../lib/useAction'
import { useApi } from '../lib/useApi'
import { useForm } from '../lib/useForm'
import { LAB_STATUS, LateBadge } from './Lab'

/** One test of one patient: what it is, the next step for this person, and everything done so far. */
export default function LabItem() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const request = useApi(`/test-items/${id}/`)
  const [notice, setNotice] = useState(null)

  // When someone else moved this test first, show its new state instead of the old buttons.
  async function send(step, body, done) {
    setNotice(null)
    try {
      await api(`/test-items/${id}/${step}/`, { method: 'POST', body: { ...body, version: request.data.version } })
      setNotice({ kind: 'success', text: done })
    } catch (error) {
      if (error.status !== 409) throw error
      setNotice({ kind: 'error', text: 'Someone else has just changed this test. This page now shows the latest.' })
    }
    request.reload()
  }

  const can = (role) => user.role === role || user.role === 'ADMIN'
  return (
    <>
      <button type="button" onClick={() => navigate(-1)} className="mb-3 font-medium text-teal-700 underline">
        ← Back
      </button>
      <Loaded request={request}>
        {(item) => (
          <div className="space-y-5">
            <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold tracking-tight">
              {item.test_name} <LateBadge item={item} />
            </h1>
            <Message kind={notice?.kind}>{notice?.text}</Message>
            <Card>
              <Facts
                items={[
                  ['Patient', item.patient_name],
                  ['Patient number', item.patient_mrn],
                  ['Status', LAB_STATUS[item.status]],
                  ['Sample', item.sample_type],
                  ['Sample code', item.status !== 'ORDERED' && item.sample_code],
                  ['Finish by', item.status !== 'ORDERED' && item.due_at && formatDateTime(item.due_at)],
                  ['Tested by', item.assigned_to_name],
                  ['Branch', item.branch_name],
                ]}
              />
            </Card>
            <NextStep item={item} send={send} tech={can('LAB_TECH')} pathologist={can('PATHOLOGIST')} />
            <Timeline key={item.version} id={item.id} />
          </div>
        )}
      </Loaded>
    </>
  )
}

function NextStep({ item, send, tech, pathologist }) {
  const report = item.latest_report
  switch (item.status) {
    case 'ORDERED':
      return (
        <Card title="Take the sample">
          {item.note && item.sample_code && <p className="mb-3">The last sample could not be used: {item.note}</p>}
          <p className="mb-4">Ask the patient's name and check it with the patient number above.</p>
          {tech ? (
            <Step text="Sample is taken" run={() => send('collect', {}, 'The sample is saved. Write the sample code below on the tube.')} />
          ) : (
            <Wait>The lab technician takes the sample.</Wait>
          )}
        </Card>
      )
    case 'COLLECTED':
      return (
        <Card title="Start the test">
          <p className="mb-1 text-gray-600">Sample code on the tube</p>
          <p className="mb-4 text-2xl font-bold tracking-wider">{item.sample_code}</p>
          {tech ? (
            <div className="space-y-4">
              <Step text="Start the test" run={() => send('start', {}, 'The test has started. Write the results when they are ready.')} />
              <BadSample send={send} />
            </div>
          ) : (
            <Wait>The lab technician starts the test.</Wait>
          )}
        </Card>
      )
    case 'IN_PROGRESS':
      return <InProgress item={item} report={report} send={send} tech={tech} />
    case 'IN_REVIEW':
      return (
        <Card title={pathologist ? 'Check and approve' : 'Results'}>
          <ReportView report={report} />
          {pathologist ? (
            <div className="mt-5 space-y-4">
              <p className="text-gray-600">After you approve, the patient can see this report.</p>
              <Step text="Approve report" run={() => send('approve', {}, 'The report is approved. The patient was told.')} />
              <WithReason
                open="Send back to the lab"
                label="What should the lab check again?"
                confirm="Send back"
                run={(reason) => send('send_back', { reason }, 'The results went back to the lab.')}
              />
            </div>
          ) : (
            <Wait>A pathologist must approve these results before the patient can see them.</Wait>
          )}
        </Card>
      )
    case 'READY':
    case 'DELIVERED':
      return (
        <Card title="Approved report">
          <ReportView report={report} />
          {pathologist && (
            <div className="mt-5">
              <WithReason
                open="Correct this report"
                label="What is wrong in this report?"
                hint="The patient will be told not to use this report until the new one is ready."
                confirm="Start correction"
                run={(reason) => send('amend', { reason }, 'The report went back to the lab for correction. The patient was told.')}
              />
            </div>
          )}
        </Card>
      )
    default:
      return item.note ? <p className="text-gray-700">Reason: {item.note}</p> : null
  }
}

const plain = (note) => note.replace(/^Amendment requested: /, '')

function InProgress({ item, report, send, tech }) {
  // Results of an earlier, rejected sample must not be offered for the new one.
  const sameSample = report && new Date(report.released_at) > new Date(item.collected_at)
  const correcting = report?.status === 'READY'
  if (!tech) {
    return (
      <Card title="Being tested">
        {sameSample && item.note && <p className="mb-3">Sent back: {plain(item.note)}</p>}
        <Wait>The lab technician writes the results.</Wait>
      </Card>
    )
  }
  return (
    <Card title={sameSample ? 'Correct the results' : 'Write the results'}>
      {sameSample && item.note && (
        <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2">
          <strong>Message from the pathologist:</strong> {plain(item.note)}
        </p>
      )}
      <ResultForm item={item} old={sameSample ? report : null} send={send} />
      {!correcting && (
        <div className="mt-5 border-t border-gray-200 pt-4">
          <BadSample send={send} />
        </div>
      )}
    </Card>
  )
}

function ResultForm({ item, old, send }) {
  const before = Object.fromEntries((old?.results || []).map((r) => [r.name, r.value]))
  const [remarks, setRemarks] = useState(old?.remarks || '')
  const form = useForm(Object.fromEntries(item.parameters.map((p) => [p.name, before[p.name] || ''])), (values) =>
    send('submit', { values, remarks }, 'The results were sent to the pathologist.'),
  )
  return (
    <form onSubmit={form.onSubmit} className="max-w-md space-y-4">
      <Message>{form.message}</Message>
      {item.parameters.map((p) => {
        const field = form.field(p.name)
        const mark = outside(p, field.value)
        const number = p.low != null || p.high != null
        return (
          <div key={p.name}>
            <Field
              label={p.unit ? `${p.name} (${p.unit})` : p.name}
              required
              maxLength={100}
              autoComplete="off"
              inputMode={number ? 'decimal' : 'text'}
              hint={number ? `Normal: ${normalRange(p)}` : undefined}
              {...field}
            />
            {mark && <p className="mt-1 font-medium text-red-800">{mark === 'LOW' ? 'Below' : 'Above'} normal. Please check the number again.</p>}
          </div>
        )
      })}
      <TextArea label="Note for the report" optional rows={3} maxLength={2000} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
      <Button type="submit" busy={form.busy}>
        Send for approval
      </Button>
    </form>
  )
}

const BadSample = ({ send }) => (
  <WithReason
    open="Sample cannot be used"
    label="What is wrong with the sample?"
    hint="The patient will be asked to come again and will see this reason."
    confirm="Ask for a new sample"
    run={(reason) => send('reject_sample', { reason }, 'The patient was asked to give a new sample.')}
  />
)

const Wait = ({ children }) => <p className="mt-3 text-gray-600">{children}</p>

function ReportView({ report }) {
  return (
    <>
      <ResultTable results={report.results} />
      {report.remarks && (
        <p className="mt-4 whitespace-pre-line">
          <strong>Note:</strong> {report.remarks}
        </p>
      )}
      <p className="mt-4 text-sm text-gray-600">
        Prepared by {report.prepared_by_name}
        {report.reviewed_by_name && `. Checked by ${report.reviewed_by_name}`}
        {report.version_no > 1 && `. Version ${report.version_no}`}
      </p>
    </>
  )
}

function Step({ text, run }) {
  const action = useAction()
  return (
    <div className="space-y-3">
      <Message>{action.error}</Message>
      <Button busy={action.busy} onClick={() => action.run(run)}>
        {text}
      </Button>
    </div>
  )
}

/** A step that needs a written reason. It opens first, so nobody does it by one wrong click. */
function WithReason({ open: openText, label, hint, confirm, run }) {
  const [open, setOpen] = useState(false)
  const form = useForm({ reason: '' }, ({ reason }) => run(reason))
  if (!open) {
    return (
      <Button kind="plain" onClick={() => setOpen(true)}>
        {openText}
      </Button>
    )
  }
  return (
    <form onSubmit={form.onSubmit} className="max-w-md space-y-3">
      <Message>{form.message}</Message>
      <Field label={label} hint={hint} required maxLength={280} {...form.field('reason')} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" busy={form.busy}>
          {confirm}
        </Button>
        <Button kind="plain" disabled={form.busy} onClick={() => setOpen(false)}>
          Go back
        </Button>
      </div>
    </form>
  )
}

function Timeline({ id }) {
  const request = useApi(`/test-items/${id}/timeline/`)
  return (
    <Card title="What happened so far">
      <Loaded request={request}>
        {(logs) => (
          <ol className="space-y-3">
            {logs.map((log) => (
              <li key={log.id}>
                <p className="font-medium">{LAB_STATUS[log.to_status]}</p>
                <p className="text-sm text-gray-600">
                  {formatDateTime(log.created_at)} · {log.actor_name}
                </p>
                {log.note && <p className="text-sm">{log.note}</p>}
              </li>
            ))}
          </ol>
        )}
      </Loaded>
    </Card>
  )
}
