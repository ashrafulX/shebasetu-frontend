import PagedList from '../components/PagedList'
import TestOrderCard from '../components/TestOrderCard'

export default function Reports() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold tracking-tight">Test reports</h1>
      <PagedList path="/test-orders/" empty="You have no tests yet.">
        {(order) => <TestOrderCard key={order.id} order={order} />}
      </PagedList>
    </>
  )
}
