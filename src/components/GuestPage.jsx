export default function GuestPage({ title, note, children }) {
  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-14">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 mb-6 text-gray-600">{note}</p>
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs sm:p-6">{children}</div>
    </div>
  )
}
