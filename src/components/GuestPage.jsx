export default function GuestPage({ title, children }) {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <p className="text-2xl font-bold text-teal-700">SebaSetu</p>
      <p className="mb-6 text-gray-600">Doctor appointments and test reports</p>
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <h1 className="mb-4 text-xl font-semibold">{title}</h1>
        {children}
      </div>
    </main>
  )
}
