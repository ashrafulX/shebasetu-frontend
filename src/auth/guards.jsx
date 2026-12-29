import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import GuestLayout, { GuestContent } from '../components/GuestLayout'
import Layout from '../components/Layout'
import { Button, Loading, Message } from '../components/ui'
import { usePrefetchLinks } from '../lib/prefetch'
import { PAGES } from '../pages'
import { useAuth } from './AuthContext'
import { canOpen } from './roles'

/** The page around every page: one for signed-in people, one for guests. */
export function Frame() {
  const { status, user, retry } = useAuth()
  usePrefetchLinks(PAGES, user)
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  if (status === 'in') return <Layout />
  if (status === 'out') return <GuestLayout />
  if (status === 'loading') return <Loading />
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-16">
      <Message>Cannot reach the server. Check your internet and try again.</Message>
      <Button onClick={retry}>Try again</Button>
    </main>
  )
}

/** Sign in and create account: not for people who are already signed in. */
export function GuestOnly() {
  const { status } = useAuth()
  const from = useLocation().state?.from
  return status === 'in' ? <Navigate to={from || '/'} state={from?.state} replace /> : <Outlet />
}

/** Opens a page for the right people. Guests go to sign in and come back, unless the page is open to them. */
export function Gate({ page: { Page, Guest, roles, open } }) {
  const { status, ended, user } = useAuth()
  const location = useLocation()
  if (status === 'in') return canOpen(user, roles) ? <Page /> : <Denied />
  if (Guest) return <Guest />
  if (open) {
    return (
      <GuestContent>
        <Page />
      </GuestContent>
    )
  }
  // After pressing "Log out" the next person must not land on the previous person's page.
  return <Navigate to="/login" replace state={ended === 'left' ? null : { from: location }} />
}

const Denied = () => (
  <div className="space-y-2">
    <h1 className="text-2xl font-bold tracking-tight">You cannot open this page</h1>
    <p className="text-gray-600">Your account does not have permission for it. Please choose a page from the menu.</p>
  </div>
)
