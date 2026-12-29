import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import AppointmentCard, { isOpen } from '../components/AppointmentCard'
import Icon from '../components/Icon'
import LiveSerial, { isLive } from '../components/LiveSerial'
import Sessions, { useSessions } from '../components/Sessions'
import Stats from '../components/Stats'
import { Empty, Loaded } from '../components/ui'
import { formatDate, formatMoney, today } from '../lib/format'
import { useApi } from '../lib/useApi'

function Section({ title, children }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

/** The things this person does most, one press away. */
const Shortcuts = ({ items }) => (
  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
    {items.map(([icon, name, to]) => (
      <li key={to}>
        <Link
          to={to}
          className="flex h-full flex-col gap-2 rounded-xl border border-gray-200 bg-white p-4 font-medium shadow-xs transition-colors hover:border-teal-700 hover:text-teal-800"
        >
          <span className="flex size-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Icon name={icon} />
          </span>
          {name}
        </Link>
      </li>
    ))}
  </ul>
)

function Numbers({ title, path, items }) {
  const request = useApi(path, { keep: true, every: 60000 })
  return (
    <Section title={title}>
      <Loaded request={request}>{(data) => <Stats items={items(data)} />}</Loaded>
    </Section>
  )
}

/** Today's queues of this person or branch, added up. */
function QueueNumbers() {
  const { request, mine } = useSessions()
  const sum = (queues, name) => queues.reduce((total, q) => total + q[name], 0)
  return (
    <Section title="Today">
      <Loaded request={request}>
        {(data) => {
          const queues = data.filter(mine)
          return (
            <Stats
              items={[
                ['Patients today', sum(queues, 'total_count')],
                ['Waiting now', sum(queues, 'waiting_count')],
                ['Finished', sum(queues, 'completed_count')],
              ]}
            />
          )
        }}
      </Loaded>
    </Section>
  )
}

function PatientHome() {
  const request = useApi('/appointments/', { keep: true })
  return (
    <Loaded request={request}>
      {(data) => {
        const coming = data.results
          .filter((a) => isOpen(a) && a.date >= today())
          .sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`))
        const live = coming.filter((a) => isLive(a, today()))
        const later = coming.filter((a) => !live.includes(a))
        return (
          <>
            {live.map((a) => (
              <LiveSerial
                key={a.id}
                id={a.id}
                status={a.status}
                title={`Today with ${a.doctor_name}`}
                action={
                  <Link to={`/appointments/${a.id}`} className="shrink-0 py-1 font-medium text-teal-700 underline">
                    Open
                  </Link>
                }
                onStatusChange={request.reload}
              />
            ))}
            <Shortcuts
              items={[
                ['doctor', 'Book a doctor', '/doctors'],
                ['calendar', 'My appointments', '/appointments'],
                ['report', 'Test reports', '/reports'],
                ['person', 'My details', '/profile'],
              ]}
            />
            <Section title="Coming appointments">
              {later.length ? (
                <ul className="space-y-3">{later.map((a) => <AppointmentCard key={a.id} item={a} to={`/appointments/${a.id}`} />)}</ul>
              ) : (
                <Empty>{live.length ? 'You have no other appointments.' : 'You have no coming appointments.'}</Empty>
              )}
            </Section>
          </>
        )
      }}
    </Loaded>
  )
}

const DoctorHome = () => (
  <>
    <QueueNumbers />
    <Sessions />
    <Shortcuts
      items={[
        ['people', 'Find a patient', '/patients'],
        ['leave', 'My leave', '/leave'],
      ]}
    />
  </>
)

function DeskHome() {
  const waiting = useApi('/appointments/?status=NEEDS_RESCHEDULE', { keep: true })
  return (
    <>
      {waiting.data?.count > 0 && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2">
          {waiting.data.count} {waiting.data.count === 1 ? 'appointment needs' : 'appointments need'} a new time because the doctor is away.{' '}
          <Link to="/appointments?status=NEEDS_RESCHEDULE" className="font-medium text-teal-700 underline">
            See them
          </Link>
        </p>
      )}
      <QueueNumbers />
      <Shortcuts
        items={[
          ['person', 'New patient', '/patients/new'],
          ['people', 'Find a patient', '/patients'],
          ['calendar', "Today's appointments", `/appointments?date=${today()}`],
          ['bill', 'Bills not paid', '/bills?status=UNPAID'],
        ]}
      />
      <Sessions />
    </>
  )
}

const LabHome = () => (
  <Numbers
    title="Work waiting now"
    path="/test-items/summary/"
    items={(d) => [
      ['Late', d.overdue, '/lab?show=LATE', d.overdue > 0],
      ['Waiting for sample', d.counts.ORDERED, '/lab?show=ORDERED'],
      ['Sample taken', d.counts.COLLECTED, '/lab?show=COLLECTED'],
      ['Being tested', d.counts.IN_PROGRESS, '/lab?show=IN_PROGRESS'],
      ['Waiting for approval', d.counts.IN_REVIEW, '/lab?show=IN_REVIEW'],
    ]}
  />
)

const FinanceHome = () => (
  <>
    <Numbers
      title="Money today"
      path={`/invoices/report/?start_date=${today()}&end_date=${today()}`}
      items={({ totals }) => [
        ['Billed', formatMoney(totals.billed_total)],
        ['Collected', formatMoney(totals.collected)],
        ["Still due on today's bills", formatMoney(totals.outstanding_due)],
      ]}
    />
    <Shortcuts
      items={[
        ['bill', 'Bills not paid', '/bills?status=UNPAID'],
        ['leave', 'Money to give back', '/bills?status=REFUND_DUE'],
        ['report', 'All payments', '/payments'],
        ['chart', 'Money report', '/money'],
      ]}
    />
  </>
)

const AdminHome = () => (
  <>
    <Numbers
      title="Today"
      path={`/analytics/?start=${today()}&end=${today()}`}
      items={(d) => [
        ['Appointments', d.operations.total_appointments, `/appointments?date=${today()}`],
        ['Visits completed', d.operations.completed],
        ['Doctors available', d.doctors.summary.available_today, '/manage/doctors'],
        ['Net collected', formatMoney(d.finance.totals.net_revenue)],
        ['Need a new time', d.operations.needs_reschedule, '/appointments?status=NEEDS_RESCHEDULE', d.operations.needs_reschedule > 0],
        ['Late tests', d.diagnostics.overdue, '/lab?show=LATE', d.diagnostics.overdue > 0],
      ]}
    />
    <Shortcuts
      items={[
        ['person', 'New patient', '/patients/new'],
        ['doctor', 'Doctor times', '/manage/doctors'],
        ['report', 'Tests and prices', '/manage/tests'],
        ['chart', 'Full report', '/management'],
      ]}
    />
    <Sessions />
  </>
)

const HOMES = {
  PATIENT: PatientHome,
  DOCTOR: DoctorHome,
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Hello{user.first_name && `, ${user.first_name}`}</h1>
        <p className="text-gray-600">{formatDate(today())}</p>
      </div>
      <RoleHome />
    </div>
  )
}
