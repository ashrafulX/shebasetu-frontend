import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { isDesk } from '../auth/roles'
import AppointmentCard from '../components/AppointmentCard'
import ConsultationNotes from '../components/ConsultationNotes'
import OrderTests from '../components/OrderTests'
import PagedList from '../components/PagedList'
import PatientForm from '../components/PatientForm'
import { patientFacts } from '../components/PatientRecord'
import TestOrderCard from '../components/TestOrderCard'
import { BackLink, Button, Card, Empty, Facts, LinkButton, Loaded, Message } from '../components/ui'
import { api } from '../lib/api'
import { age, formatDate, formatDateTime } from '../lib/format'
import { useAction } from '../lib/useAction'
import { useApi } from '../lib/useApi'

export default function Patient() {
  const { id } = useParams()
  const { state } = useLocation()
  const { user } = useAuth()
  const request = useApi(`/patients/${id}/history/`)
  return (
    <>
      <BackLink to="/patients">All patients</BackLink>
      <Loaded request={request}>
        {({ patient, appointments, reports }) => (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold tracking-tight">{patient.full_name}</h1>
            {state?.created && <Message kind="success">The patient is registered. Patient number {patient.mrn}.</Message>}
            {isDesk(user) ? <DeskCard patient={patient} onSaved={request.reload} /> : <PatientCard patient={patient} />}
            {isDesk(user) ? <DeskOrders patient={patient} /> : <Reports reports={reports} />}
            {isDesk(user) && <OtherBranches reports={reports} />}
            <Visits appointments={appointments} patient={patient} />
          </div>
        )}
      </Loaded>
    </>
  )
}

export function PatientCard({ patient, children }) {
  return (
    <Card>
      <Facts
        items={[
          ...patientFacts(patient),
          ['Age', age(patient.date_of_birth)],
          ['Phone', patient.phone],
          ['Blood group', patient.blood_group],
          ['Address', patient.address],
          ['Branch', patient.registered_branch_name],
        ]}
      />
      {patient.allergies && <p className="mt-3 rounded-md bg-red-50 px-3 py-2 font-semibold text-red-800">Allergies: {patient.allergies}</p>}
      {children}
    </Card>
  )
}

function DeskCard({ patient, onSaved }) {
  const [editing, setEditing] = useState(false)
  if (editing) {
    return (
      <Card
        title="Change patient details"
        action={
          <Button kind="plain" onClick={() => setEditing(false)}>
            Close
          </Button>
        }
      >
        <PatientForm
          initial={patient}
          submit={async (values) => {
            await api(`/patients/${patient.id}/`, { method: 'PATCH', body: { ...values, version: patient.version } })
            onSaved()
            setEditing(false)
          }}
        />
      </Card>
    )
  }
  return (
    <PatientCard patient={patient}>
      <div className="mt-4 flex flex-wrap gap-3 border-t border-gray-200 pt-4">
        <LinkButton to={`/patients/${patient.id}/book`}>Book a doctor</LinkButton>
        <LinkButton to={`/bills?patient=${patient.id}`}>See bills</LinkButton>
        <Button kind="plain" onClick={() => setEditing(true)}>
          Change details
        </Button>
      </div>
      <OnlineAccount patient={patient} />
    </PatientCard>
  )
}

/** A code the patient types in once to see this record in their own account. */
function OnlineAccount({ patient }) {
  const [code, setCode] = useState(null)
  const action = useAction()
  if (patient.user_email) return <p className="mt-4 text-gray-600">Online account: {patient.user_email}</p>
  return (
    <div className="mt-4 space-y-2">
      {code ? (
        <>
          <p>Give this code to the patient. It works once, until {formatDateTime(code.expires_at)}.</p>
          <p className="text-2xl font-bold tracking-wider">{code.claim_code}</p>
        </>
      ) : (
        <>
          <p className="text-gray-600">This patient has no online account.</p>
          <Message>{action.error}</Message>
          <Button
            kind="plain"
            busy={action.busy}
            onClick={() => action.run(async () => setCode(await api(`/patients/${patient.id}/claim_code/`, { method: 'POST' })))}
          >
            Make a code for online account
          </Button>
        </>
      )}
    </div>
  )
}

function DeskOrders({ patient }) {
  const { user } = useAuth()
  const [turn, setTurn] = useState(0)
  const branch = user.branch || patient.registered_branch
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Tests</h2>
      <div className="mb-3">
        {branch ? (
          <OrderTests patientId={patient.id} branchId={branch} onDone={() => setTurn(turn + 1)} />
        ) : (
          <p className="text-gray-600">Your account has no branch, so tests cannot be ordered here.</p>
        )}
      </div>
      <PagedList key={turn} path={`/test-orders/?patient=${patient.id}`} empty="No tests yet.">
        {(order, reload) => <TestOrderCard key={order.id} order={order} onChange={reload} />}
      </PagedList>
    </section>
  )
}

/** The orders above are those of this branch. A patient may ask for an old report at any branch. */
function OtherBranches({ reports }) {
  const { user } = useAuth()
  const others = reports.filter((r) => user.branch && r.branch !== user.branch)
  return others.length > 0 && <Reports title="Reports from other branches" reports={others} />
}

export function Reports({ reports, title = 'Test reports' }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {reports.length ? (
        <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white shadow-xs px-4">
          {reports.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span>
                <strong className="font-semibold">{r.test_name}</strong>{' '}
                <span className="text-gray-600">{r.branch_name} · {formatDateTime(r.released_at)}</span>
                {r.abnormal_count > 0 && <span className="ml-2 font-medium text-red-800">{r.abnormal_count} outside normal</span>}
              </span>
              <Link to={`/reports/${r.id}`} className="py-1 font-medium text-teal-700 underline">
                See report<span className="sr-only"> of {r.test_name}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No reports yet.</Empty>
      )}
    </section>
  )
}

function Visits({ appointments, patient }) {
  const { user } = useAuth()
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Appointments</h2>
      {appointments.length ? (
        <ul className="space-y-3">
          {appointments.map((a) =>
            isDesk(user) ? (
              <AppointmentCard key={a.id} showPatient item={{ ...a, patient_name: patient.full_name }} to={`/appointments/${a.id}`} />
            ) : (
              <PastVisit key={a.id} visit={a} />
            ),
          )}
        </ul>
      ) : (
        <Empty>No appointments yet.</Empty>
      )}
    </section>
  )
}

export function PastVisit({ visit }) {
  return (
    <li className="rounded-xl border border-gray-200 bg-white shadow-xs p-4">
      <h3 className="font-semibold">
        {formatDate(visit.date)} · {visit.doctor_name}
      </h3>
      <p className="mb-2 text-gray-600">
        {visit.status_label}
        {visit.reason && ` · ${visit.reason}`}
      </p>
      {visit.consultation && <ConsultationNotes note={visit.consultation} />}
    </li>
  )
}
