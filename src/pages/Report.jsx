import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import ResultTable from '../components/ResultTable'
import { BackLink, Button, Card, Facts, Loaded, Message } from '../components/ui'
import { formatDateTime } from '../lib/format'
import { useApi } from '../lib/useApi'

export default function Report() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const patient = user.role === 'PATIENT'
  const request = useApi(`/reports/${id}/`, { keep: true })
  return (
    <>
      <div className="print:hidden">
        {patient ? (
          <BackLink to="/reports">All reports</BackLink>
        ) : (
          <button type="button" onClick={() => navigate(-1)} className="mb-3 font-medium text-teal-700 underline">
            ← Back
          </button>
        )}
      </div>
      <Loaded request={request}>
        {(r) => (
          <div className="space-y-5">
            <h1 className="text-2xl font-bold tracking-tight">{r.test_name}</h1>
            {r.under_revision && <Message>The lab is correcting this report. Please wait for the new one before you use it.</Message>}
            <Card>
              <Facts
                items={[
                  ['Patient', r.patient_name],
                  ['Patient number', r.patient_mrn],
                  ['Branch', r.branch_name],
                  ['Sample', r.sample_type],
                  ['Sample given', r.collected_at && formatDateTime(r.collected_at)],
                  ['Report ready', r.approved_at && formatDateTime(r.approved_at)],
                ]}
              />
            </Card>
            <Card title="Results">
              <p className="mb-3">
                {r.abnormal_count > 0
                  ? `${r.abnormal_count} ${r.abnormal_count === 1 ? 'result is' : 'results are'} outside the normal range.${patient ? ' Please show this report to your doctor.' : ''}`
                  : 'No result is marked outside the normal range.'}
              </p>
              <ResultTable results={r.results} />
              {r.remarks && (
                <p className="mt-4 whitespace-pre-line">
                  <strong>Note from the lab:</strong> {r.remarks}
                </p>
              )}
              <p className="mt-4 text-sm text-gray-600">
                Prepared by {r.prepared_by_name}
                {r.reviewed_by_name && `. Checked by ${r.reviewed_by_name}`}
                {r.version_no > 1 && `. Version ${r.version_no}`}
              </p>
            </Card>
            <Button kind="plain" className="print:hidden" onClick={() => window.print()}>
              Print or save as PDF
            </Button>
          </div>
        )}
      </Loaded>
    </>
  )
}
