import { Link } from 'react-router-dom'

/** Big numbers with a name. A third value makes the name a link. */
export default function Stats({ items }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {items.map(([name, value, to]) => (
        <div key={name} className="rounded-xl border border-gray-200 bg-white shadow-xs p-4">
          <dt className="text-gray-600">
            {to ? (
              <Link to={to} className="text-teal-700 underline">
                {name}
              </Link>
            ) : (
              name
            )}
          </dt>
          <dd className="text-2xl font-semibold">{value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
