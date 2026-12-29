import { useId, useState } from 'react'
import { Link } from 'react-router-dom'

const BUTTON = {
  primary: 'bg-teal-700 text-white hover:bg-teal-800',
  danger: 'bg-red-700 text-white hover:bg-red-800',
  plain: 'border border-gray-300 bg-white text-gray-900 hover:bg-gray-100',
}

export function Button({ kind = 'primary', busy = false, className = '', children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={busy || props.disabled}
      className={`min-h-11 rounded-md px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON[kind]} ${className}`}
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
          className={`min-h-11 w-full rounded-md border bg-white px-3 py-2 ${secret ? 'pr-16' : ''} ${error ? 'border-red-600' : 'border-gray-400'}`}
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
        className={`w-full rounded-md border bg-white px-3 py-2 ${error ? 'border-red-600' : 'border-gray-400'}`}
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
        className={`min-h-11 w-full rounded-md border bg-white px-3 py-2 ${error ? 'border-red-600' : 'border-gray-400'}`}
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
  <p className="rounded-lg border border-gray-200 bg-white p-5 text-gray-600">{children}</p>
)

export const LinkButton = ({ className = '', ...props }) => (
  <Link {...props} className={`inline-flex min-h-11 items-center rounded-md px-4 py-2 font-medium ${BUTTON.primary} ${className}`} />
)

export const BackLink = ({ to, children }) => (
  <Link to={to} className="mb-3 inline-block font-medium text-teal-700 underline">
    ← {children}
  </Link>
)

export function Message({ kind = 'error', children }) {
  if (!children) return null
  const look = kind === 'error' ? 'border-red-300 bg-red-50 text-red-800' : 'border-green-300 bg-green-50 text-green-800'
  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={`rounded-md border px-3 py-2 ${look}`}>
      {children}
    </p>
  )
}

export function Card({ title, action, children }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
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

export const Loading = () => (
  <p role="status" className="py-10 text-center text-gray-600">
    Loading…
  </p>
)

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
