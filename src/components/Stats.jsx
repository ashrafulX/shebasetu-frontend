import { Link } from 'react-router-dom'

/** Big numbers with a name. A third value makes the whole box a link. A fourth value marks a number that needs work. */
export default function Stats({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map(([name, value, to, alert]) => (
        <div
          key={name}
          className={`relative rounded-xl border bg-white p-4 shadow-xs ${alert ? 'border-amber-400 bg-amber-50' : 'border-gray-200'} ${to ? 'transition-colors hover:border-teal-700' : ''}`}
        >
          <dt className="text-sm text-gray-600">
            {to ? (
              <Link to={to} className="font-medium text-teal-700 underline after:absolute after:inset-0">
                {name}
              </Link>
            ) : (
              name
            )}
          </dt>
          <dd className="mt-1 text-2xl font-bold">{value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
