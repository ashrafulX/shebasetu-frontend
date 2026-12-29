import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { canOpen, ROLE_NAMES } from '../auth/roles'
import { usePrefetchMenu } from '../lib/prefetch'
import { useApi } from '../lib/useApi'
import { PAGES } from '../pages'
import Logo from './Logo'
import { Button } from './ui'

export default function Layout() {
  const { user, logout } = useAuth()
  const unread = useApi('/notifications/unread_count/', { every: 60000, keep: true }).data?.unread ?? 0
  const { key, pathname } = useLocation()
  usePrefetchMenu(PAGES, user, pathname)
  // The menu on a small screen stays open only on the page where it was opened.
  const [openAt, setOpenAt] = useState(null)
  const open = openAt === key
  const name = `${user.first_name} ${user.last_name}`.trim() || user.email

  return (
    <div className="min-h-screen">
      <a href="#content" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <header className="border-b border-gray-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <div className="flex min-w-0 items-center gap-3">
            <div className="hidden min-w-0 text-right leading-tight sm:block">
              <p className="truncate font-medium">{name}</p>
              <p className="text-sm text-gray-600">{ROLE_NAMES[user.role]}</p>
            </div>
            <Button kind="plain" onClick={logout} className="hidden shrink-0 sm:block">
              Log out
            </Button>
            <Button kind="plain" aria-expanded={open} aria-controls="menu" onClick={() => setOpenAt(open ? null : key)} className="shrink-0 sm:hidden">
              {open ? 'Close' : 'Menu'}
              {!open && unread > 0 && (
                <span className="ml-1.5 rounded-full bg-red-700 px-2 py-0.5 text-sm text-white">
                  {unread}
                  <span className="sr-only"> unread notifications</span>
                </span>
              )}
            </Button>
          </div>
        </div>
        <nav id="menu" aria-label="Main menu" className={`mx-auto max-w-5xl flex-col px-2 pb-3 sm:flex sm:flex-row sm:flex-wrap sm:gap-x-1 sm:pb-0 ${open ? 'flex' : 'hidden'}`}>
          {PAGES.filter((page) => page.label && canOpen(user, page.roles)).map((page) => (
            <NavLink
              key={page.path}
              to={page.path}
              end={page.path === '/'}
              className={({ isActive }) =>
                `border-transparent px-3 py-2.5 font-medium max-sm:rounded-lg sm:border-b-3 ${isActive ? 'text-teal-800 max-sm:bg-teal-50 sm:border-teal-700' : 'text-gray-700 hover:text-teal-800'}`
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
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-gray-200 px-3 pt-3 sm:hidden">
            <div className="min-w-0 leading-tight">
              <p className="truncate font-medium">{name}</p>
              <p className="text-sm text-gray-600">{ROLE_NAMES[user.role]}</p>
            </div>
            <Button kind="plain" onClick={logout} className="shrink-0">
              Log out
            </Button>
          </div>
        </nav>
      </header>
      <main id="content" className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
