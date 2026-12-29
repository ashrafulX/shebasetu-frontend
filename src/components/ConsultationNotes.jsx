import { formatDate } from '../lib/format'

export default function ConsultationNotes({ note }) {
  return (
    <dl className="space-y-4">
      {[
        ['Problem found', note.diagnosis],
        ['Medicines', note.prescription],
        ['Advice', note.advice],
        ['Come again on', note.follow_up_date && formatDate(note.follow_up_date)],
      ]
        .filter(([, value]) => value)
        .map(([name, value]) => (
          <div key={name}>
            <dt className="text-sm text-gray-600">{name}</dt>
            <dd className="font-medium whitespace-pre-line">{value}</dd>
          </div>
        ))}
    </dl>
  )
}
