import { useEffect, useRef } from 'react'
import { matchPath } from 'react-router-dom'
import { canOpen } from '../auth/roles'
import { hasAnswer, prefetch } from './useApi'

/** What the page behind this address will ask for, or nothing when this person cannot open it. */
export function needsOf(pages, user, address) {
  const { pathname, search } = new URL(address, 'http://x')
  const page = pages.find((p) => matchPath(p.path, pathname))
  if (!page?.needs || !(user ? canOpen(user, page.roles) : page.open || page.Guest)) return []
  return page.needs({ user, search: new URLSearchParams(search), ...matchPath(page.path, pathname).params })
}

/** Loads the data of a page when the person points at, touches or tabs to its link, so the click finds it ready. */
export function usePrefetchLinks(pages, user) {
  useEffect(() => {
    let timer
    const start = (event) => {
      clearTimeout(timer)
      const link = event.target.closest?.('a[href^="/"]')
      if (!link) return
      const go = () => needsOf(pages, user, link.getAttribute('href')).forEach((need) => prefetch(need))
      // A mouse that only passes over a link should not load anything.
      if (event.type === 'pointerover' && event.pointerType === 'mouse') timer = setTimeout(go, 40)
      else go()
    }
    const events = ['pointerover', 'pointerdown', 'focusin']
    events.forEach((name) => document.addEventListener(name, start, { passive: true }))
    return () => {
      clearTimeout(timer)
      events.forEach((name) => document.removeEventListener(name, start))
    }
  }, [pages, user])
}

/** Gets ready what this person most likely opens next from the page on screen. */
export function usePrefetch(needs) {
  const names = needs.map((need) => need.path ?? need).join(' ')
  const latest = useRef(needs)
  useEffect(() => {
    latest.current = needs
  })
  useEffect(() => {
    latest.current.forEach((need) => prefetch(need))
  }, [names])
}

/** Gets the menu pages ready one by one, after the open page has had its turn. */
export function usePrefetchMenu(pages, user, pathname) {
  useEffect(() => {
    let current = true
    const timer = setTimeout(async () => {
      for (const page of pages) {
        if (!page.label) continue
        for (const need of needsOf(pages, user, page.path)) {
          if (!current || document.hidden) return
          if (!hasAnswer(need)) await prefetch(need)
        }
      }
    }, 400)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [pages, user, pathname])
}
