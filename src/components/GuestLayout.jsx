import { Link, NavLink, Outlet } from 'react-router-dom'
import Logo from './Logo'
import { LinkButton } from './ui'

/** Header and footer for people who are not signed in. */
export default function GuestLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <nav aria-label="Main menu" className="flex items-center gap-1 sm:gap-3">
            <NavLink
              to="/doctors"
              className={({ isActive }) => `rounded-lg px-3 py-2.5 font-medium hover:text-teal-800 ${isActive ? 'text-teal-800' : 'text-gray-700'}`}
            >
              Doctors
            </NavLink>
            <Link to="/register" className="hidden rounded-lg px-3 py-2.5 font-medium text-gray-700 hover:text-teal-800 sm:block">
              Create account
            </Link>
            <LinkButton to="/login">Sign in</LinkButton>
          </nav>
        </div>
      </header>
      <main id="content" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-gray-200 bg-white">
        <p className="mx-auto max-w-5xl px-4 py-5 text-sm text-gray-600">SebaSetu · Doctor appointments and test reports</p>
      </footer>
    </div>
  )
}

export const GuestContent = ({ children }) => <div className="mx-auto max-w-5xl px-4 py-8">{children}</div>
