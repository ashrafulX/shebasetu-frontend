import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Button, Loading, Message } from '../components/ui'
import { useAuth } from './AuthContext'
import { canOpen } from './roles'

function Waiting() {
  const { status, retry } = useAuth()
  if (status === 'loading') return <Loading />
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-16">
      <Message>Cannot reach the server. Check your internet and try again.</Message>
      <Button onClick={retry}>Try again</Button>
    </main>
  )
}

/** Pages for signed-in people. Others go to sign in and come back afterwards. */
export function RequireLogin() {
  const { status, ended } = useAuth()
  const location = useLocation()
  if (status === 'in') return <Outlet />
  if (status !== 'out') return <Waiting />
  // After pressing "Log out" the next person must not land on the previous person's page.
  return <Navigate to="/login" replace state={ended === 'left' ? null : { from: location }} />
}

/** Sign in and create account: not for people who are already signed in. */
export function GuestOnly() {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'in') return <Navigate to={location.state?.from || '/'} replace />
  if (status !== 'out') return <Waiting />
  return <Outlet />
}

export function RequireRole({ roles, children }) {
  const { user } = useAuth()
  if (canOpen(user, roles)) return children
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">You cannot open this page</h1>
      <p className="text-gray-600">Your account does not have permission for it. Please choose a page from the menu.</p>
    </div>
  )
}
