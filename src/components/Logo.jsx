import { Link } from 'react-router-dom'

export default function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2 text-xl font-bold tracking-tight text-teal-800">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8">
        <rect width="32" height="32" rx="8" className="fill-teal-700" />
        <path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" className="fill-white" />
      </svg>
      SebaSetu
    </Link>
  )
}
