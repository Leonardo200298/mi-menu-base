export const DEFAULT_SLUG = 'almacen-y-fuego'

export const RESERVED_SLUGS = new Set([
  'admin',
  'login',
  'logout',
  'register',
  'signup',
  'api',
  'app',
  'pricing',
  'billing',
  'settings',
  'dashboard',
  'static',
  'assets',
  'public',
  'menu',
  'mi-menu',
  'help',
  'support',
  'terms',
  'privacy',
  'about',
  'contact',
  'docs',
  'status',
  'demo',
  'robots.txt',
  'favicon.svg',
  'sitemap.xml',
])

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function normalizeSlug(value) {
  if (typeof value !== 'string') return ''
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function isReservedSlug(slug) {
  return RESERVED_SLUGS.has(normalizeSlug(slug))
}

export function isValidRestaurantSlug(slug) {
  if (typeof slug !== 'string') return false
  const clean = slug.trim().toLowerCase()
  if (clean.length < 2 || clean.length > 63) return false
  if (!SLUG_PATTERN.test(clean)) return false
  return !RESERVED_SLUGS.has(clean)
}

