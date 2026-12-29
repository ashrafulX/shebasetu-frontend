import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import Period, { thisMonth } from '../components/Period'
import Stats from '../components/Stats'
import Table from '../components/Table'
import { Button, Card, Loaded } from '../components/ui'
import { formatDate, formatMoney } from '../lib/format'
import { useApi } from '../lib/useApi'
import { METHODS } from './Bills'

/** Money part of a report; the management report uses it too. */
export function MoneyStats({ finance: { totals, by_method } }) {
  return (
    <div className="space-y-4">
      <Stats
        items={[
          ['Billed', formatMoney(totals.billed_total)],
          ['Received', formatMoney(totals.collected)],
          ['Given back', formatMoney(totals.refunded)],
          ['Received after refunds', formatMoney(totals.net_revenue)],
          ['Still to be paid', formatMoney(totals.outstanding_due)],
          ['Still to give back', formatMoney(totals.refund_due)],
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Billed for">
          <Table
            head={['For', 'Amount']}
            rows={[
              ['Doctor visits', formatMoney(totals.consultation_billed)],
              ['Tests', formatMoney(totals.diagnostic_billed)],
              ['Discount given', formatMoney(totals.total_discount)],
            ]}
          />
        </Card>
        <Card title="Received by (after refunds)">
          <Table head={['Paid by', 'Amount']} rows={Object.entries(METHODS).map(([key, name]) => [name, formatMoney(by_method[key])])} />
        </Card>
      </div>
    </div>
  )
}

export const PeriodTitle = ({ title, period }) => (
  <>
    <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
    <p className="mb-4 text-gray-600">
      {formatDate(period.from)} to {formatDate(period.to)}
    </p>
  </>
)

export default function FinanceReport() {
  const { user } = useAuth()
  const [period, setPeriod] = useState(thisMonth)
  const request = useApi(
    `/invoices/report/?${new URLSearchParams({ start_date: period.from, end_date: period.to, ...(period.branch && { branch: period.branch }) })}`,
  )
  return (
    <>
      <PeriodTitle title="Money report" period={period} />
      <Period value={period} onChange={setPeriod} chooseBranch={!user.branch} />
      <Loaded request={request}>
        {(report) => (
          <div className="space-y-5">
            <MoneyStats finance={report} />
            <Card title="Branches">
              <Table
                head={['Branch', 'Bills', 'Billed', 'Received', 'Given back', 'Still to be paid']}
                rows={report.by_branch.map((b) => [
                  b.branch_name,
                  b.invoice_count,
                  formatMoney(b.billed_total),
                  formatMoney(b.collected),
                  formatMoney(b.refunded),
                  formatMoney(b.outstanding_due),
                ])}
              />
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
