import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DoctorCard from '../components/DoctorCard'
import { Button } from '../components/ui'
import { RARELY_CHANGES, useApi } from '../lib/useApi'

const STEPS = [
  ['Choose a doctor and a time', 'You see only the times that are really free.'],
  ['Come on the day', 'Tell the front desk that you are here. They add you to the queue.'],
  ['Follow your serial on your phone', 'See who is with the doctor now and how many people are before you.'],
  ['Read your reports online', 'We tell you when a test report is ready. Old reports stay here too.'],
]

/** The first page for people who are not signed in. */
export default function Welcome() {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const doctors = useApi('/doctors/?is_active=true&page=1', { keep: true }) // the same address as the first page of Find a doctor
  const branches = useApi('/branches/', { maxAge: RARELY_CHANGES })
  const someDoctors = (doctors.data?.results || []).slice(0, 4)
  const someBranches = (branches.data?.results || []).filter((branch) => branch.is_active)

  return (
    <>
      <section className="bg-teal-800 text-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:py-20">
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-5xl">Book your doctor without waiting on the phone</h1>
          <p className="mt-4 max-w-xl text-lg text-teal-50">Find a doctor, choose a free time, follow your serial and read your test reports.</p>
          <form
            role="search"
            className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault()
              navigate(text.trim() ? `/doctors?search=${encodeURIComponent(text.trim())}` : '/doctors')
            }}
          >
            <input
              type="search"
              aria-label="Doctor's name or type"
              placeholder="Doctor's name or type"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-12 w-full rounded-lg bg-white px-4 text-gray-900 placeholder:text-gray-500 focus-visible:outline-white!"
            />
            <Button type="submit" kind="light" className="min-h-12 shrink-0">
              Find a doctor
            </Button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-14 px-4 py-12">
        {someDoctors.length > 0 && (
          <section>
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-bold tracking-tight">Our doctors</h2>
              <Link to="/doctors" className="font-medium text-teal-700 underline">
                See all doctors
              </Link>
            </div>
            <ul className="grid gap-3 md:grid-cols-2">
              {someDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </ul>
          </section>
        )}

        <section>
          <h2 className="mb-5 text-xl font-bold tracking-tight">How it works</h2>
          <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="flex gap-4">
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-50 font-bold ring-1 ring-teal-200 text-teal-800">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-gray-600">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {someBranches.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-bold tracking-tight">Our branches</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {someBranches.map((branch) => (
                <li key={branch.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
                  <h3 className="font-semibold">{branch.name}</h3>
                  <p className="text-gray-600">{branch.address}</p>
                  {branch.phone && (
                    <a href={`tel:${branch.phone}`} className="mt-1 inline-block font-medium text-teal-700 underline">
                      {branch.phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
