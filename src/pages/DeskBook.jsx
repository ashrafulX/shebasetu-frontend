import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { BackLink, Card, Empty, Loaded, Select } from '../components/ui'
import { useApi } from '../lib/useApi'
import { BookForm } from './Book'

/** The front desk books for a patient, with a doctor of its own branch. */
export default function DeskBook() {
  const { id } = useParams()
  const { user } = useAuth()
  const patient = useApi(`/patients/${id}/`)
  const doctors = useApi(`/doctors/?is_active=true${user.branch ? `&branch=${user.branch}` : ''}`, { all: true })
  const [chosen, setChosen] = useState('')
  return (
    <>
      <BackLink to={`/patients/${id}`}>Back to patient</BackLink>
      <Loaded request={patient}>
        {(p) => (
          <>
            <h1 className="mb-4 text-2xl font-bold tracking-tight">Book for {p.full_name}</h1>
            <Loaded request={doctors}>
              {(list) => {
                const sitting = list.filter((d) => d.schedules.length)
                if (!sitting.length) return <Empty>No doctor of this branch has chamber days now.</Empty>
                const doctor = sitting.find((d) => String(d.id) === chosen)
                return (
                  <div className="space-y-5">
                    <Card>
                      <Select
                        label="Doctor"
                        value={chosen}
                        onChange={(e) => setChosen(e.target.value)}
                        options={[['', 'Choose a doctor'], ...sitting.map((d) => [String(d.id), `${d.name} — ${d.specialty}`])]}
                      />
                    </Card>
                    {doctor && <BookForm key={doctor.id} doctor={doctor} patient={p} forPatient />}
                  </div>
                )
              }}
            </Loaded>
          </>
        )}
      </Loaded>
    </>
  )
}
