import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import GuestPage from '../components/GuestPage'
import { Button, Field, Message } from '../components/ui'
import { useForm } from '../lib/useForm'

export default function Login() {
  const { login, ended } = useAuth()
  const location = useLocation()
  const form = useForm({ email: location.state?.email || '', password: '' }, (v) => login(v.email.trim(), v.password))

  return (
    <GuestPage title="Sign in">
      <form onSubmit={form.onSubmit} className="space-y-4">
        {location.state?.created && <Message kind="success">Your account is ready. Please sign in.</Message>}
        {ended === 'expired' && !form.message && <Message>You were signed out for safety. Please sign in again.</Message>}
        <Message>{form.message}</Message>
        <Field label="Email" type="email" autoComplete="username" required {...form.field('email')} />
        <Field label="Password" type="password" autoComplete="current-password" required {...form.field('password')} />
        <Button type="submit" busy={form.busy} className="w-full">
          Sign in
        </Button>
      </form>
      <p className="mt-4 text-sm text-gray-600">Forgot your password? Please call or visit the hospital and they will reset it for you.</p>
      <p className="mt-4 border-t border-gray-200 pt-4">
        New patient?{' '}
        <Link to="/register" className="font-medium text-teal-700 underline">
          Create an account
        </Link>
      </p>
    </GuestPage>
  )
}
