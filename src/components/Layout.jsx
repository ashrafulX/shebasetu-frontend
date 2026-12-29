import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { canOpen, ROLE_NAMES } from '../auth/roles'
import { api } from '../lib/api'
import { PAGES } from '../pages'
import { Button } from './ui'

function useUnread() {
  const [unread, setUnread] = useState(0)
  const { pathname } = useLocation()
  useEffect(() => {
    let current = true
    const check = () =>
      api('/notifications/unread_count/')
        .then((data) => current && setUnread(data.unread))
        .catch(() => {})
    check()
    const timer = setInterval(() => document.hidden || check(), 60000)
    window.addEventListener('notifications-read', check)
    return () => {
      current = false
      clearInterval(timer)
      window.removeEventListener('notifications-read', check)
    }
  }, [pathname])
  return unread
}

export default function Layout() {
  const { user, logout } = useAuth()
  const unread = useUnread()
  const name = `${user.first_name} ${user.last_name}`.trim() || user.email

  return (
    <div className="min-h-screen">
      <a href="#content" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <header className="border-b border-gray-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <span className="text-xl font-bold text-teal-700">SebaSetu</span>
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0 text-right leading-tight">
              <p className="truncate font-medium">{name}</p>
              <p className="text-sm text-gray-600">{ROLE_NAMES[user.role]}</p>
            </div>
            <Button kind="plain" onClick={logout} className="shrink-0">
              Log out
            </Button>
          </div>
        </div>
        <nav aria-label="Main menu" className="mx-auto flex max-w-4xl flex-wrap gap-x-1 px-2">
          {PAGES.filter((page) => page.label && canOpen(user, page.roles)).map((page) => (
            <NavLink
              key={page.path}
              to={page.path}
              end={page.path === '/'}
              className={({ isActive }) =>
                `border-b-3 px-3 py-2.5 font-medium ${isActive ? 'border-teal-700 text-teal-700' : 'border-transparent text-gray-700 hover:text-teal-700'}`
              }
            >
              {page.label}
              {page.path === '/notifications' && unread > 0 && (
                <span className="ml-1.5 rounded-full bg-red-700 px-2 py-0.5 text-sm text-white">
                  {unread}
                  <span className="sr-only"> unread</span>
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="content" className="mx-auto max-w-4xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
