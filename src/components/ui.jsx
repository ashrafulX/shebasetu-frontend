import { useId, useState } from 'react'
import { Link } from 'react-router-dom'

const BUTTON = {
  primary: 'bg-teal-700 text-white hover:bg-teal-800',
  danger: 'bg-red-700 text-white hover:bg-red-800',
  light: 'bg-teal-200 text-teal-950 hover:bg-teal-100',
  plain: 'border border-gray-300 bg-white text-gray-900 hover:bg-gray-100',
}

export function Button({ kind = 'primary', busy = false, className = '', children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={busy || props.disabled}
      className={`min-h-11 rounded-lg px-4 py-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON[kind]} ${className}`}
    >
      {busy ? 'Please wait…' : children}
    </button>
  )
}

export function Field({ label, hint, error, optional, type = 'text', ...props }) {
  const id = useId()
  const [shown, setShown] = useState(false)
  const secret = type === 'password'
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label} {optional && <span className="font-normal text-gray-500">(optional)</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          type={secret && shown ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 ${secret ? 'pr-16' : ''} ${error ? 'border-red-600' : 'border-gray-400'}`}
          {...props}
        />
        {secret && (
          <button
            type="button"
            onClick={() => setShown(!shown)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 px-3 text-sm font-medium text-teal-700"
          >
            {shown ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {(error || hint) && (
        <p id={`${id}-note`} className={`mt-1 text-sm ${error ? 'text-red-700' : 'text-gray-600'}`}>
          {error || hint}
        </p>
      )}
    </div>
  )
}

export function TextArea({ label, hint, error, optional, ...props }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label} {optional && <span className="font-normal text-gray-500">(optional)</span>}
      </label>
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={`w-full rounded-lg border bg-white px-3 py-2 ${error ? 'border-red-600' : 'border-gray-400'}`}
        {...props}
      />
      {(error || hint) && (
        <p id={`${id}-note`} className={`mt-1 text-sm ${error ? 'text-red-700' : 'text-gray-600'}`}>
          {error || hint}
        </p>
      )}
    </div>
  )
}

export function Select({ label, options, error, optional, ...props }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label} {optional && <span className="font-normal text-gray-500">(optional)</span>}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-note` : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 ${error ? 'border-red-600' : 'border-gray-400'}`}
        {...props}
      >
        {options.map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-note`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

/** Label and value pairs, such as Date / Time / Room. */
export function Facts({ items }) {
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2">
      {items.filter(([, value]) => value != null && value !== '' && value !== false).map(([name, value]) => (
        <div key={name}>
          <dt className="text-sm text-gray-600">{name}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export const Empty = ({ children }) => (
  <p className="rounded-xl border border-gray-200 bg-white shadow-xs p-5 text-gray-600">{children}</p>
)

export const LinkButton = ({ className = '', ...props }) => (
  <Link {...props} className={`inline-flex min-h-11 items-center rounded-lg px-4 py-2 font-semibold transition-colors ${BUTTON.primary} ${className}`} />
)

export const BackLink = ({ to, children }) => (
  <Link to={to} className="mb-3 inline-block font-medium text-teal-700 underline">
    ← {children}
  </Link>
)

const MESSAGE = {
  error: 'border-red-300 bg-red-50 text-red-800',
  success: 'border-green-300 bg-green-50 text-green-800',
  info: 'border-teal-300 bg-teal-50 text-teal-900',
}

export function Message({ kind = 'error', children }) {
  if (!children) return null
  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-3 py-2 ${MESSAGE[kind]}`}>
      {children}
    </p>
  )
}

export function Card({ title, action, children }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-xs p-4 sm:p-5">
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

/** Grey shapes in the place of what is on its way. */
export const Skeleton = ({ rows = 3 }) => (
  <div role="status" className="animate-pulse space-y-3">
    <span className="sr-only">Loading</span>
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="h-20 rounded-xl bg-gray-200" />
    ))}
  </div>
)

export const Loading = Skeleton

/** Loading, error and result of a useApi() request in one place. */
export function Loaded({ request, children }) {
  if (request.loading) return <Loading />
  if (request.error) {
    return (
      <div className="space-y-3">
        <Message>{request.error.message}</Message>
        <Button kind="plain" onClick={request.reload}>
          Try again
        </Button>
      </div>
    )
  }
  return (
    <>
      {request.stale && (
        <div className="mb-3">
          <Message>Cannot get new information now. You may be looking at old data.</Message>
        </div>
      )}
      {children(request.data)}
    </>
  )
}
