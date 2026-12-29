import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { canOpen, ROLE_NAMES } from '../auth/roles'
import { usePrefetchMenu } from '../lib/prefetch'
import { PAGES } from '../pages'
import Bell from './Bell'
import Icon from './Icon'
import Logo from './Logo'
import { Button } from './ui'

/** Header with the bell, and the menu: on the left of a wide screen, behind a button on a small one. */
export default function Layout() {
  const { user, logout } = useAuth()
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
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white print:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
          <Logo />
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Bell />
            <div className="hidden min-w-0 border-l border-gray-200 pl-4 leading-tight lg:block">
              <p className="truncate font-medium">{name}</p>
              <p className="text-sm text-gray-600">{ROLE_NAMES[user.role]}</p>
            </div>
            <Button kind="plain" onClick={logout} className="hidden shrink-0 lg:block">
              Log out
            </Button>
            <Button kind="plain" aria-expanded={open} aria-controls="menu" onClick={() => setOpenAt(open ? null : key)} className="shrink-0 lg:hidden">
              {open ? 'Close' : 'Menu'}
            </Button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl lg:flex">
        <nav
          id="menu"
          aria-label="Main menu"
          className={`flex-col gap-1 border-gray-200 bg-white p-3 max-lg:border-b lg:sticky lg:top-16 lg:flex lg:h-[calc(100vh-4rem)] lg:w-56 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:py-5 print:hidden ${open ? 'flex' : 'hidden'}`}
        >
          {PAGES.filter((page) => page.label && canOpen(user, page.roles)).map((page) => (
            <NavLink
              key={page.path}
              to={page.path}
              end={page.path === '/'}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors ${isActive ? 'bg-teal-50 text-teal-800' : 'text-gray-700 hover:bg-gray-100'}`
              }
            >
              <Icon name={page.icon} />
              {page.label}
            </NavLink>
          ))}
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-gray-200 px-3 pt-3 lg:hidden">
            <div className="min-w-0 leading-tight">
              <p className="truncate font-medium">{name}</p>
              <p className="text-sm text-gray-600">{ROLE_NAMES[user.role]}</p>
            </div>
            <Button kind="plain" onClick={logout} className="shrink-0">
              Log out
            </Button>
          </div>
        </nav>
        <main id="content" className="min-w-0 flex-1 px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
