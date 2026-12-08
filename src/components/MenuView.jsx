import { useMemo, useState } from 'react'

const formatPrice = (price) => {
  const numeric = Number(price)
  if (!Number.isFinite(numeric)) return '$0'
  return `$${new Intl.NumberFormat('es-AR', {
    maximumFractionDigits: 0,
  }).format(numeric)}`
}

const getTagStyle = (tag) => {
  const normalized = tag.trim().toLowerCase()
  if (normalized === 'recomendado') {
    return 'bg-terracotta-soft text-terracotta border-terracotta/25'
  }
  if (normalized === 'sin tacc') {
    return 'bg-sage-soft text-sage border-sage/25'
  }
  return 'bg-cream text-muted border-line'
}

const EMPTY_CATEGORIES = []

export default function MenuView({ menu, onUnlockAdmin, isPreview = false }) {
  const [activeCategoryId, setActiveCategoryId] = useState('all')
  const [activeTag, setActiveTag] = useState('all')
  const [showPinPrompt, setShowPinPrompt] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState(false)

  const categories = menu?.categories ?? EMPTY_CATEGORIES

  const availableTags = useMemo(() => {
    const set = new Set()
    for (const category of categories) {
      for (const item of category.items ?? []) {
        for (const tag of item.tags ?? []) {
          if (tag && tag.trim()) set.add(tag.trim())
        }
      }
    }
    return Array.from(set)
  }, [categories])

  const filteredCategories = useMemo(() => {
    return categories
      .filter((cat) => activeCategoryId === 'all' || cat.id === activeCategoryId)
      .map((cat) => ({
        ...cat,
        items: (cat.items ?? []).filter(
          (item) =>
            activeTag === 'all' ||
            (item.tags ?? []).some((t) => t.toLowerCase() === activeTag.toLowerCase()),
        ),
      }))
      .filter((cat) => cat.items.length > 0 || (activeTag === 'all' && activeCategoryId === cat.id))
  }, [categories, activeCategoryId, activeTag])

  const handlePinSubmit = (e) => {
    e.preventDefault()
    if (!onUnlockAdmin) return
    const ok = onUnlockAdmin(pinInput.trim())
    if (ok) {
      setPinInput('')
      setPinError(false)
      setShowPinPrompt(false)
    } else {
      setPinError(true)
      setPinInput('')
    }
  }

  return (
    <div className="min-h-full bg-cream text-ink">
      <div className="max-w-md mx-auto md:max-w-2xl px-4 py-8 md:py-10">
        {/* Cabecera editorial */}
        <header className="text-center pb-6 border-b border-line">
          <div className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-muted font-medium">
            <span className="h-px w-6 bg-line" aria-hidden="true" />
            <span>Mi Menú · Carta Digital</span>
            <span className="h-px w-6 bg-line" aria-hidden="true" />
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-ink mt-3">
            {menu?.restaurantName || 'Mi Menú'}
          </h1>
          {menu?.subtitle && (
            <p className="font-serif italic text-muted text-sm md:text-base mt-2 max-w-md mx-auto leading-relaxed">
              {menu.subtitle}
            </p>
          )}
        </header>

        {/* Navegación rápida por categorías y filtros */}
        {categories.length > 0 && (
          <nav
            aria-label="Categorías del menú"
            className={`${
              isPreview ? 'pt-5 pb-2' : 'sticky top-0 z-20 bg-cream/95 backdrop-blur-sm pt-4 pb-3 -mx-4 px-4 border-b border-line/70'
            }`}
          >
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setActiveCategoryId('all')}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
                  activeCategoryId === 'all'
                    ? 'bg-ink text-cream shadow-xs'
                    : 'bg-paper text-muted border border-line hover:border-ink/30 hover:text-ink'
                }`}
              >
                Toda la carta
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryId(cat.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
                    activeCategoryId === cat.id
                      ? 'bg-ink text-cream shadow-xs'
                      : 'bg-paper text-muted border border-line hover:border-ink/30 hover:text-ink'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {availableTags.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mt-2">
                <button
                  type="button"
                  onClick={() => setActiveTag('all')}
                  className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    activeTag === 'all'
                      ? 'bg-terracotta text-paper'
                      : 'text-muted hover:text-ink hover:bg-paper'
                  }`}
                >
                  Todos
                </button>
                {availableTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActiveTag(activeTag === tag ? 'all' : tag)}
                    className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium border transition-all cursor-pointer ${
                      activeTag === tag
                        ? 'bg-terracotta text-paper border-terracotta'
                        : 'bg-transparent text-muted border-transparent hover:border-line hover:bg-paper'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </nav>
        )}

        {/* Listado editorial de categorías y platos */}
        <main className="mt-7 space-y-10">
          {filteredCategories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-paper/60 px-6 py-10 text-center">
              <p className="font-serif text-lg text-ink">No hay platos para esta selección</p>
              <p className="text-xs text-muted mt-1">
                Probá limpiar el filtro activo para volver a ver toda la carta.
              </p>
              {(activeCategoryId !== 'all' || activeTag !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategoryId('all')
                    setActiveTag('all')
                  }}
                  className="mt-4 inline-flex items-center rounded-full border border-line bg-paper px-4 py-1.5 text-xs font-medium text-ink hover:border-ink/40 transition-colors cursor-pointer"
                >
                  Restablecer filtros
                </button>
              )}
            </div>
          ) : (
            filteredCategories.map((category, idx) => (
              <section key={category.id} aria-labelledby={`heading-${category.id}`}>
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2.5 mb-4">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta">
                      0{idx + 1}
                    </span>
                    <h2
                      id={`heading-${category.id}`}
                      className="font-serif text-2xl font-semibold tracking-tight text-ink"
                    >
                      {category.name}
                    </h2>
                    {category.description && (
                      <p className="text-xs text-muted mt-0.5 leading-relaxed">
                        {category.description}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-muted tabular-nums">
                    {category.items.length}{' '}
                    {category.items.length === 1 ? 'opción' : 'opciones'}
                  </span>
                </div>

                {category.items.length === 0 ? (
                  <p className="text-xs italic text-muted py-3">
                    Sin platos cargados en esta categoría todavía.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {category.items.map((dish) => (
                      <article
                        key={dish.id}
                        className="group relative flex flex-col justify-between rounded-2xl border border-line bg-paper p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-terracotta/40 hover:shadow-[0_12px_28px_-16px_rgba(31,27,24,0.28)]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-serif text-[17px] font-medium leading-snug text-ink group-hover:text-terracotta transition-colors">
                              {dish.name}
                            </h3>
                            <span className="shrink-0 font-sans text-sm font-semibold tabular-nums text-terracotta pt-0.5">
                              {formatPrice(dish.price)}
                            </span>
                          </div>
                          {dish.description && (
                            <p className="mt-1.5 text-xs md:text-[13px] leading-relaxed text-muted">
                              {dish.description}
                            </p>
                          )}
                        </div>

                        {dish.tags && dish.tags.length > 0 && (
                          <div className="mt-3.5 pt-2.5 border-t border-line/60 flex flex-wrap gap-1.5">
                            {dish.tags.map((tag) => (
                              <span
                                key={tag}
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium tracking-wide ${getTagStyle(
                                  tag,
                                )}`}
                              >
                                {tag.trim().toLowerCase() === 'recomendado' && (
                                  <span
                                    className="h-1.5 w-1.5 rounded-full bg-terracotta"
                                    aria-hidden="true"
                                  />
                                )}
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            ))
          )}
        </main>

        {/* Footer con acceso discreto a AdminView */}
        <footer className="mt-12 pt-6 border-t border-line text-center">
          {menu?.footerNote && (
            <p className="text-[11px] text-muted leading-relaxed">{menu.footerNote}</p>
          )}

          {!isPreview && (
            <div className="mt-4 flex flex-col items-center">
              {!showPinPrompt ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowPinPrompt(true)
                    setPinError(false)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] text-muted/70 hover:text-ink hover:bg-paper transition-colors cursor-pointer"
                  title="Acceso administración"
                >
                  <svg
                    className="h-3 w-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                  >
                    <rect x="4" y="11" width="16" height="9" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                  <span>Gestión</span>
                </button>
              ) : (
                <form
                  onSubmit={handlePinSubmit}
                  className="mt-1 w-full max-w-xs rounded-2xl border border-line bg-paper p-3.5 shadow-sm transition-all"
                >
                  <p className="text-[11px] font-medium text-ink mb-2">
                    Ingresá el PIN de administración
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value)
                        if (pinError) setPinError(false)
                      }}
                      placeholder="PIN"
                      aria-label="PIN de administración"
                      className={`w-full rounded-xl border bg-cream px-3 py-1.5 text-center text-sm tracking-[0.25em] text-ink outline-none transition-colors ${
                        pinError
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-line focus:border-terracotta'
                      }`}
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-xl bg-ink px-3.5 py-1.5 text-xs font-medium text-cream hover:bg-terracotta transition-colors cursor-pointer"
                    >
                      Entrar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPinPrompt(false)
                        setPinInput('')
                        setPinError(false)
                      }}
                      className="shrink-0 rounded-xl px-2 py-1.5 text-xs text-muted hover:text-ink transition-colors cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  {pinError && (
                    <p className="mt-1.5 text-[11px] text-red-600">
                      PIN incorrecto. Intentá nuevamente.
                    </p>
                  )}
                </form>
              )}
            </div>
          )}
        </footer>
      </div>
    </div>
  )
}
