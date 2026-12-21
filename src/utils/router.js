import { useEffect, useState } from 'react'
import { isReservedSlug, isValidRestaurantSlug } from './slugs'

const NAVIGATE_EVENT = 'app:navigate'

function normalizePathname(pathname) {
  if (!pathname || pathname === '/') return '/'
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed || '/'
}

export function parseRoute(pathname) {
  const cleanPath = normalizePathname(pathname)
  if (cleanPath === '/') {
    return { type: 'home', slug: null, isAdminRoute: false, reason: null }
  }

  const segments = cleanPath.slice(1).split('/')

  if (segments.length === 1) {
    const rawSlug = segments[0].toLowerCase()
    if (isValidRestaurantSlug(rawSlug)) {
      return { type: 'menu', slug: rawSlug, isAdminRoute: false, reason: null }
    }
    return {
      type: 'not-found',
      slug: rawSlug,
      isAdminRoute: false,
      reason: isReservedSlug(rawSlug) ? 'reserved' : 'invalid',
    }
  }

  if (segments.length === 2 && segments[1].toLowerCase() === 'admin') {
    const rawSlug = segments[0].toLowerCase()
    if (isValidRestaurantSlug(rawSlug)) {
      return { type: 'admin', slug: rawSlug, isAdminRoute: true, reason: null }
    }
    return {
      type: 'not-found',
      slug: rawSlug,
      isAdminRoute: true,
      reason: isReservedSlug(rawSlug) ? 'reserved' : 'invalid',
    }
  }

  return { type: 'not-found', slug: null, isAdminRoute: false, reason: 'unknown' }
}

export function navigate(to, { replace = false } = {}) {
  const target = normalizePathname(to)
  const current = normalizePathname(window.location.pathname)
  if (target === current) return

  if (replace) {
    window.history.replaceState(null, '', target)
  } else {
    window.history.pushState(null, '', target)
  }
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
}

export function useCurrentRoute() {
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname))

  useEffect(() => {
    const syncRoute = () => {
      setRoute(parseRoute(window.location.pathname))
    }

    window.addEventListener('popstate', syncRoute)
    window.addEventListener(NAVIGATE_EVENT, syncRoute)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener(NAVIGATE_EVENT, syncRoute)
    }
  }, [])

  return route
}

