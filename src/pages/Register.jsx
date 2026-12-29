import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import GuestPage from '../components/GuestPage'
import { Button, Field, Message } from '../components/ui'
import { useForm } from '../lib/useForm'

const EMPTY = { first_name: '', last_name: '', phone_number: '', email: '', password: '' }

export default function Register() {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const from = useLocation().state?.from
  const form = useForm(EMPTY, async (values) => {
    const email = values.email.trim()
    await register({ ...values, email })
    try {
      await login(email, values.password)
    } catch {
      navigate('/login', { state: { created: true, email, from } })
    }
  })

  return (
    <GuestPage title="Create a patient account" note="With an account you can book, follow your serial and read your reports.">
      <form onSubmit={form.onSubmit} className="space-y-4">
        <Message>{form.message}</Message>
        <Field label="First name" autoComplete="given-name" required maxLength={150} {...form.field('first_name')} />
        <Field label="Last name" optional autoComplete="family-name" maxLength={150} {...form.field('last_name')} />
        <Field label="Mobile number" type="tel" autoComplete="tel" required maxLength={15} placeholder="01XXXXXXXXX" {...form.field('phone_number')} />
        <Field label="Email" type="email" autoComplete="username" required hint="You will use this to sign in." {...form.field('email')} />
        <Field label="Password" type="password" autoComplete="new-password" required minLength={8} hint="At least 8 characters. Do not use only numbers." {...form.field('password')} />
        <Button type="submit" busy={form.busy} className="w-full">
          Create account
        </Button>
      </form>
      <p className="mt-4 border-t border-gray-200 pt-4">
        Already have an account?{' '}
        <Link to="/login" state={{ from }} className="font-medium text-teal-700 underline">
          Sign in
        </Link>
      </p>
    </GuestPage>
  )
}
