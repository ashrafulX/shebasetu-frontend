import { useState } from 'react'
import Period, { thisMonth } from '../components/Period'
import Stats from '../components/Stats'
import Table from '../components/Table'
import { Button, Card, Loaded } from '../components/ui'
import { formatDate, formatMoney } from '../lib/format'
import { useApi } from '../lib/useApi'
import { MoneyStats, PeriodTitle } from './FinanceReport'

const TODAY = { available: 'Sitting today', on_leave: 'On leave today', no_session: 'Does not sit today' }
const minutes = (n) => (n == null ? null : `${n} min`)

function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default function Management() {
  const [period, setPeriod] = useState(thisMonth)
  const request = useApi(
    `/analytics/?${new URLSearchParams({ start: period.from, end: period.to, ...(period.branch && { branch: period.branch }) })}`,
  )
  return (
    <>
      <PeriodTitle title="Management report" period={period} />
      <Period value={period} onChange={setPeriod} />
      <Loaded request={request}>
        {({ operations: o, patients: p, doctors, diagnostics: d, finance, branches }) => (
          <div className="space-y-8">
            <Section title="Appointments and patients">
              <Stats
                items={[
                  ['Appointments', o.total_appointments],
                  ['Visits completed', o.completed],
                  ['Patients did not come', o.no_show],
                  ['Cancelled', o.cancelled],
                  ['Need a new time', o.needs_reschedule, '/appointments?status=NEEDS_RESCHEDULE'],
                  ['Usual waiting time', minutes(o.average_wait_minutes)],
                  ['New patients', p.new_registrations],
                  ['Patients who came again', p.returning_patients],
                  ['All registered patients', p.total_registered],
                ]}
              />
              <Card>
                <details>
                  <summary className="cursor-pointer font-medium text-teal-700">See day by day</summary>
                  <div className="mt-3">
                    <Table
                      head={['Day', 'Appointments', 'Completed', 'Tests', 'Received after refunds']}
                      rows={o.daily.map((day) => [
                        formatDate(day.date),
                        day.total_appointments,
                        day.visits_completed,
                        day.tests_ordered,
                        formatMoney(day.net_revenue),
                      ])}
                    />
                  </div>
                </details>
              </Card>
            </Section>

            <Section title="Money">
              <MoneyStats finance={finance} />
            </Section>

            <Section title="Doctors">
              <Card>
                <Table
                  head={['Doctor', 'Places for patients', 'Booked', 'Completed', 'Did not come', 'Leaves', 'Billed']}
                  rows={doctors.items.map((doc) => [
                    <>
                      {doc.name}
                      <span className="block text-sm font-normal text-gray-600">
                        {doc.specialty}
                        {TODAY[doc.today_status] && ` · ${TODAY[doc.today_status]}`}
                      </span>
                    </>,
                    doc.effective_capacity,
                    doc.booked,
                    doc.completed,
                    doc.missed,
                    doc.leaves_in_period,
                    formatMoney(doc.consultation_billed),
                  ])}
                />
              </Card>
            </Section>

            <Section title="Lab">
              <Stats
                items={[
                  ['Tests ordered', d.items_ordered],
                  ['Reports approved', d.reports_released],
                  ['Reports on time', d.on_time_rate_percent == null ? null : `${d.on_time_rate_percent}%`],
                  ['Usual time for a report', d.average_turnaround_hours == null ? null : `${d.average_turnaround_hours} hours`],
                  ['Late now', d.overdue, '/lab?show=LATE'],
                  ['Reports corrected later', d.amended_reports],
                ]}
              />
              <Card title="Most ordered tests">
                <Table head={['Test', 'Ordered', 'Amount']} rows={d.top_tests.map((t) => [t.name, t.count, formatMoney(t.revenue)])} />
              </Card>
            </Section>

            <Section title="Branches">
              <Card>
                <Table
                  head={['Branch', 'Visits', 'Tests', 'Late tests', 'Billed', 'Received after refunds', 'Still to be paid']}
                  rows={branches.map((b) => [
                    b.id ? b.name : 'No branch',
                    b.visits_completed,
                    b.tests_ordered,
                    b.overdue_samples,
                    formatMoney(b.billed_total),
                    formatMoney(b.net_revenue),
                    formatMoney(b.outstanding_due),
                  ])}
                />
              </Card>
            </Section>

            <Button kind="plain" className="print:hidden" onClick={() => window.print()}>
              Print or save as PDF
            </Button>
          </div>
        )}
      </Loaded>
    </>
  )
}
