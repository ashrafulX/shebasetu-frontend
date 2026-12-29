/** A plain table. The first cell of each row names the row; the others are numbers. */
export default function Table({ head, rows, empty = 'Nothing in this period.' }) {
  if (!rows.length) return <p className="text-gray-600">{empty}</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="border-b border-gray-300 text-sm text-gray-600">
          <tr>
            {head.map((name, i) => (
              <th key={name} scope="col" className={`py-2 font-medium ${i ? 'pl-4 text-right' : ''}`}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {rows.map(([name, ...cells], r) => (
            <tr key={r}>
              <th scope="row" className="py-2.5 font-medium">
                {name}
              </th>
              {cells.map((cell, i) => (
                <td key={i} className="py-2.5 pl-4 text-right whitespace-nowrap">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
