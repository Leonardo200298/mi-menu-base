import { Suspense, lazy, useEffect, useId, useMemo, useRef, useState } from 'react'
import MenuView from './components/MenuView'
import NavBar from './components/NavBar'
import { DEFAULT_MENU } from './data/defaultMenu'
import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from './utils/formatPrice'
import { navigate, useCurrentRoute } from './utils/router'
import { DEFAULT_SLUG, normalizeSlug } from './utils/slugs'
import { getThemeStyle } from './utils/theme'

const AdminView = lazy(() => import('./components/AdminView'))

const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '1234'
const MENU_ENDPOINT = import.meta.env.VITE_MENU_ENDPOINT || ''

function buildEndpointUrl(slug) {
  if (!MENU_ENDPOINT) return '/menu.json'
  if (MENU_ENDPOINT.includes('{slug}')) {
    return MENU_ENDPOINT.replace('{slug}', encodeURIComponent(slug || DEFAULT_SLUG))
  }
  return MENU_ENDPOINT
}

function normalizeMenuData(rawMenu, fallbackSlug = DEFAULT_SLUG) {
  const safeName = rawMenu?.restaurantName || 'Mi Menú'
  const slug =
    normalizeSlug(rawMenu?.slug) ||
    normalizeSlug(safeName) ||
    fallbackSlug

  const categories = Array.isArray(rawMenu?.categories)
    ? rawMenu.categories.map((cat) => ({
        ...cat,
        description: cat.description ?? '',
        items: Array.isArray(cat.items)
          ? cat.items.map((item) => ({
              ...item,
              description: item.description ?? '',
              tags: Array.isArray(item.tags) ? item.tags : [],
              isAvailable: item.isAvailable !== false,
            }))
          : [],
      }))
    : []

  return {
    slug,
    restaurantName: safeName,
    subtitle: rawMenu?.subtitle ?? '',
    footerNote: rawMenu?.footerNote ?? '',
    locale: rawMenu?.locale || DEFAULT_LOCALE,
    currency: rawMenu?.currency || DEFAULT_CURRENCY,
    showDecimals: Boolean(rawMenu?.showDecimals),
    theme: rawMenu?.theme && typeof rawMenu.theme === 'object' ? { ...rawMenu.theme } : {},
    categories,
  }
}

function AdminPinGate({ restaurantName, onUnlock, onBackToMenu }) {
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState(false)
  const pinId = useId()

  const handleSubmit = (e) => {
    e.preventDefault()
    const ok = onUnlock(pinInput.trim())
    if (!ok) {
      setPinError(true)
      setPinInput('')
    }
  }

  return (
    <main className="max-w-sm mx-auto px-4 py-14">
      <div className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta">
          Administración · Modo prueba
        </span>
        <h1 className="font-serif text-2xl font-semibold text-ink mt-1">
          Ingresar al panel
        </h1>
        <p className="text-xs text-muted mt-1.5 leading-relaxed">
          Ingresá el PIN para editar la carta de <strong className="text-ink">{restaurantName}</strong>.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div>
            <label htmlFor={pinId} className="sr-only">
              PIN de administración
            </label>
            <input
              id={pinId}
              type="password"
              inputMode="numeric"
              autoFocus
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value)
                if (pinError) setPinError(false)
              }}
              placeholder="••••"
              className={`w-full rounded-xl border bg-cream px-3 py-2.5 text-center text-base tracking-[0.35em] text-ink outline-none transition-colors ${
                pinError
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-line focus:border-terracotta'
              }`}
            />
            {pinError && (
              <p className="mt-1.5 text-[11px] text-red-600 text-center">
                PIN incorrecto. Intentá nuevamente.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-ink px-4 py-2.5 text-xs font-medium text-cream hover:bg-terracotta transition-colors cursor-pointer"
          >
            Entrar al editor
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToMenu}
          className="mt-3 w-full rounded-xl border border-line bg-cream px-4 py-2 text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer"
        >
          Volver a la carta
        </button>
      </div>
    </main>
  )
}

function NotFoundView({ notFoundState, onGoToDemo }) {
  const description =
    notFoundState.reason === 'reserved'
      ? `La ruta "/${notFoundState.slug}" está reservada por el sistema.`
      : notFoundState.reason === 'invalid'
        ? 'El identificador del restaurante no tiene un formato válido.'
        : 'No encontramos una carta publicada en esta dirección.'

  return (
    <main className="max-w-md mx-auto px-4 py-16 text-center">
      <div className="rounded-3xl border border-line bg-paper p-8 shadow-sm">
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-terracotta">
          Error 404
        </span>
        <h1 className="font-serif text-2xl font-semibold text-ink mt-1.5">
          Restaurante no encontrado
        </h1>
        <p className="text-xs text-muted mt-2 leading-relaxed">{description}</p>
        <button
          type="button"
          onClick={onGoToDemo}
          className="mt-5 inline-flex items-center rounded-full bg-ink px-5 py-2 text-xs font-medium text-cream hover:bg-terracotta transition-colors cursor-pointer"
        >
          Ver carta de ejemplo
        </button>
      </div>
    </main>
  )
}

export default function App() {
  const route = useCurrentRoute()
  const [menu, setMenu] = useState(null)
  const [loadedSlug, setLoadedSlug] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFoundState, setNotFoundState] = useState(null)
  const [adminSlug, setAdminSlug] = useState(null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  const loadedDataRef = useRef({ slug: null, menu: null })

  useEffect(() => {
    if (route.type === 'not-found') {
      setNotFoundState({ reason: route.reason, slug: route.slug })
      setIsLoading(false)
      return undefined
    }

    const targetSlug = route.slug
    const cached = loadedDataRef.current

    // Reuse loaded restaurant menu when toggling between /:slug and /:slug/admin
    if (cached.menu) {
      if (targetSlug === null || cached.slug === targetSlug) {
        setNotFoundState(null)
        setIsLoading(false)
        return undefined
      }
    }

    let isMounted = true
    setIsLoading(true)
    setNotFoundState(null)

    const fetchUrl = buildEndpointUrl(targetSlug)

    fetch(fetchUrl)
      .then((response) => {
        if (response.status === 404) {
          const err = new Error('NOT_FOUND')
          err.code = 'NOT_FOUND'
          throw err
        }
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        return response.json()
      })
      .then((data) => {
        if (!isMounted) return
        const validData = data && Array.isArray(data.categories) ? data : DEFAULT_MENU
        const normalized = normalizeMenuData(validData, targetSlug || DEFAULT_SLUG)

        if (targetSlug && !MENU_ENDPOINT && normalized.slug !== targetSlug) {
          setNotFoundState({ reason: 'not-found', slug: targetSlug })
          return
        }

        loadedDataRef.current = { slug: normalized.slug, menu: normalized }
        setMenu(normalized)
        setLoadedSlug(normalized.slug)
      })
      .catch((err) => {
        if (!isMounted) return
        if (err?.code === 'NOT_FOUND') {
          setNotFoundState({ reason: 'not-found', slug: targetSlug })
          return
        }

        const fallback = normalizeMenuData(DEFAULT_MENU, DEFAULT_SLUG)
        if (targetSlug && !MENU_ENDPOINT && fallback.slug !== targetSlug) {
          setNotFoundState({ reason: 'not-found', slug: targetSlug })
          return
        }

        loadedDataRef.current = { slug: fallback.slug, menu: fallback }
        setMenu(fallback)
        setLoadedSlug(fallback.slug)
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [route.type, route.slug])

  const resolvedSlug = loadedSlug || menu?.slug || DEFAULT_SLUG
  const isAdminForCurrentSlug = Boolean(
    !notFoundState && adminSlug !== null && adminSlug === resolvedSlug,
  )
  const isViewingAdminRoute = route.type === 'admin'
  const activeView = isViewingAdminRoute ? 'admin' : 'menu'

  useEffect(() => {
    if (notFoundState) {
      document.title = 'Restaurante no encontrado · Mi Menú'
    } else if (menu?.restaurantName) {
      document.title = isViewingAdminRoute
        ? `Admin · ${menu.restaurantName} · Mi Menú`
        : `${menu.restaurantName} · Mi Menú`
    } else {
      document.title = 'Mi Menú — Carta Editorial'
    }
  }, [notFoundState, menu?.restaurantName, isViewingAdminRoute])

  const publicThemeStyle = useMemo(() => {
    if (notFoundState || isViewingAdminRoute) return undefined
    return getThemeStyle(menu?.theme)
  }, [notFoundState, isViewingAdminRoute, menu?.theme])

  const handleUnlockAdmin = (enteredPin) => {
    if (enteredPin === String(ADMIN_PIN)) {
      setAdminSlug(resolvedSlug)
      navigate(`/${resolvedSlug}/admin`)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return true
    }
    return false
  }

  const handleSelectView = (view) => {
    navigate(view === 'admin' ? `/${resolvedSlug}/admin` : `/${resolvedSlug}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleExitAdmin = () => {
    setAdminSlug(null)
    setHasUnsavedChanges(false)
    navigate(`/${resolvedSlug}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSaveMenu = async (nextMenu) => {
    let syncedRemote = false
    const normalizedNext = normalizeMenuData(nextMenu, resolvedSlug)

    // Ready to connect to an external JSON endpoint via VITE_MENU_ENDPOINT in .env
    if (MENU_ENDPOINT) {
      const response = await fetch(buildEndpointUrl(resolvedSlug), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalizedNext),
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      syncedRemote = true
    }

    const cloned = structuredClone(normalizedNext)
    loadedDataRef.current = { slug: cloned.slug, menu: cloned }
    setMenu(cloned)
    setLoadedSlug(cloned.slug)
    return { syncedRemote }
  }

  const loadingFallback = (
    <div className="max-w-md mx-auto md:max-w-2xl px-4 py-16 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-xs text-muted">
        <span className="h-2 w-2 rounded-full bg-terracotta animate-pulse" />
        <span>Cargando...</span>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-cream text-ink" style={publicThemeStyle}>
      <NavBar
        restaurantName={notFoundState ? 'Mi Menú' : menu?.restaurantName || 'Mi Menú'}
        isAdmin={isAdminForCurrentSlug}
        activeView={activeView}
        hasUnsavedChanges={hasUnsavedChanges}
        showAdminTrigger={!notFoundState && !isViewingAdminRoute && !isLoading}
        onSelectView={handleSelectView}
        onUnlockAdmin={handleUnlockAdmin}
        onExitAdmin={handleExitAdmin}
      />

      {notFoundState ? (
        <NotFoundView
          notFoundState={notFoundState}
          onGoToDemo={() => navigate(`/${DEFAULT_SLUG}`)}
        />
      ) : isLoading || !menu ? (
        loadingFallback
      ) : (
        <>
          {!isViewingAdminRoute && <MenuView menu={menu} />}

          {isViewingAdminRoute && !isAdminForCurrentSlug && (
            <AdminPinGate
              restaurantName={menu.restaurantName}
              onUnlock={handleUnlockAdmin}
              onBackToMenu={() => navigate(`/${resolvedSlug}`)}
            />
          )}

          {isAdminForCurrentSlug && (
            <div className={isViewingAdminRoute ? 'block' : 'hidden'}>
              <Suspense fallback={loadingFallback}>
                <AdminView
                  key={resolvedSlug}
                  menu={menu}
                  onSaveMenu={handleSaveMenu}
                  onDirtyChange={setHasUnsavedChanges}
                />
              </Suspense>
            </div>
          )}
        </>
      )}
    </div>
  )
}

