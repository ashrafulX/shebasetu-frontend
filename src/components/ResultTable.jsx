import { normalRange } from '../lib/results'

const FLAG = { LOW: 'Low', HIGH: 'High', NORMAL: 'Normal' }

export default function ResultTable({ results }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="border-b border-gray-300 text-sm text-gray-600">
          <tr>
            {['Test', 'Result', 'Normal range', ''].map((h, i) => (
              <th key={i} scope="col" className="py-2 pr-4 font-medium">
                {h || <span className="sr-only">Mark</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {results.map((row) => {
            const marked = row.flag === 'LOW' || row.flag === 'HIGH'
            return (
              <tr key={row.name} className={marked ? 'font-semibold text-red-800' : ''}>
                <th scope="row" className="py-2.5 pr-4 font-medium text-gray-900">
                  {row.name}
                </th>
                <td className="py-2.5 pr-4 whitespace-nowrap">
                  {row.value} {row.unit}
                </td>
                <td className="py-2.5 pr-4 font-normal whitespace-nowrap text-gray-700">{normalRange(row)}</td>
                <td className="py-2.5">{FLAG[row.flag]}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
