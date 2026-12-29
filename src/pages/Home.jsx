import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import AppointmentCard, { isOpen } from '../components/AppointmentCard'
import Sessions from '../components/Sessions'
import Stats from '../components/Stats'
import { Empty, LinkButton, Loaded } from '../components/ui'
import { formatDate, formatMoney, today } from '../lib/format'
import { useApi } from '../lib/useApi'

function Numbers({ path, items }) {
  const request = useApi(path, { keep: true })
  return <Loaded request={request}>{(data) => <Stats items={items(data)} />}</Loaded>
}

function PatientHome() {
  const request = useApi('/appointments/', { keep: true })
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Coming appointments</h2>
        <LinkButton to="/doctors">Book a doctor</LinkButton>
      </div>
      <Loaded request={request}>
        {(data) => {
          const coming = data.results
            .filter((a) => isOpen(a) && a.date >= today())
            .sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`))
          return coming.length ? (
            <ul className="space-y-3">{coming.map((a) => <AppointmentCard key={a.id} item={a} to={`/appointments/${a.id}`} />)}</ul>
          ) : (
            <Empty>You have no coming appointments.</Empty>
          )
        }}
      </Loaded>
    </>
  )
}

function DeskHome() {
  const waiting = useApi('/appointments/?status=NEEDS_RESCHEDULE', { keep: true })
  return (
    <>
      {waiting.data?.count > 0 && (
        <p className="mb-5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2">
          {waiting.data.count} {waiting.data.count === 1 ? 'appointment needs' : 'appointments need'} a new time because the doctor is away.{' '}
          <Link to="/appointments?status=NEEDS_RESCHEDULE" className="font-medium text-teal-700 underline">
            See them
          </Link>
        </p>
      )}
      <Sessions />
    </>
  )
}

const LabHome = () => (
  <Numbers
    path="/test-items/summary/"
    items={(d) => [
      ['Waiting for sample', d.counts.ORDERED, '/lab?show=ORDERED'],
      ['Sample taken', d.counts.COLLECTED, '/lab?show=COLLECTED'],
      ['Being tested', d.counts.IN_PROGRESS, '/lab?show=IN_PROGRESS'],
      ['Waiting for approval', d.counts.IN_REVIEW, '/lab?show=IN_REVIEW'],
      ['Late', d.overdue, '/lab?show=LATE'],
    ]}
  />
)

const FinanceHome = () => (
  <>
    <Numbers
      path={`/invoices/report/?start_date=${today()}&end_date=${today()}`}
      items={({ totals }) => [
        ['Billed today', formatMoney(totals.billed_total)],
        ['Collected today', formatMoney(totals.collected)],
        ["Still due on today's bills", formatMoney(totals.outstanding_due)],
      ]}
    />
    <div className="mt-5 flex flex-wrap gap-3">
      <LinkButton to="/bills?status=UNPAID">Bills not paid</LinkButton>
      <LinkButton to="/bills?status=REFUND_DUE">Money to give back</LinkButton>
    </div>
  </>
)

const AdminHome = () => (
  <Numbers
    path={`/analytics/?start=${today()}&end=${today()}`}
    items={(d) => [
      ['Appointments today', d.operations.total_appointments],
      ['Visits completed', d.operations.completed],
      ['Doctors available today', d.doctors.summary.available_today],
      ['Late tests', d.diagnostics.overdue, '/lab?show=LATE'],
      ['Net collected today', formatMoney(d.finance.totals.net_revenue)],
    ]}
  />
)

const HOMES = {
  PATIENT: PatientHome,
  DOCTOR: Sessions,
  STAFF: DeskHome,
  LAB_TECH: LabHome,
  PATHOLOGIST: LabHome,
  ACCOUNTANT: FinanceHome,
  ADMIN: AdminHome,
}

export default function Home() {
  const { user } = useAuth()
  const RoleHome = HOMES[user.role]
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Hello{user.first_name && `, ${user.first_name}`}</h1>
      <p className="mb-6 text-gray-600">{formatDate(today())}</p>
      <RoleHome />
    </>
  )
}
