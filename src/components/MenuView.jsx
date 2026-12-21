import { useId, useMemo, useState } from 'react'
import { formatPrice } from '../utils/formatPrice'
import { getThemeStyle } from '../utils/theme'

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

const normalizeSearchText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const EMPTY_CATEGORIES = []

export default function MenuView({ menu, isPreview = false }) {
  const [activeCategoryId, setActiveCategoryId] = useState('all')
  const [activeTag, setActiveTag] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputId = useId()

  const categories = menu?.categories ?? EMPTY_CATEGORIES

  const pricingConfig = useMemo(
    () => ({
      locale: menu?.locale,
      currency: menu?.currency,
      showDecimals: Boolean(menu?.showDecimals),
    }),
    [menu?.locale, menu?.currency, menu?.showDecimals],
  )

  const themeStyle = useMemo(() => getThemeStyle(menu?.theme), [menu?.theme])

  // Deduplicate tags case-insensitively while preserving the first encountered label
  const availableTags = useMemo(() => {
    const map = new Map()
    for (const category of categories) {
      for (const item of category.items ?? []) {
        for (const tag of item.tags ?? []) {
          const clean = typeof tag === 'string' ? tag.trim() : ''
          if (!clean) continue
          const key = clean.toLowerCase()
          if (!map.has(key)) {
            map.set(key, clean)
          }
        }
      }
    }
    return Array.from(map.values())
  }, [categories])

  // Guard against stale filters after categories/tags are removed in live preview
  const effectiveCategoryId =
    activeCategoryId === 'all' || categories.some((cat) => cat.id === activeCategoryId)
      ? activeCategoryId
      : 'all'

  const effectiveTag =
    activeTag === 'all' ||
    availableTags.some((tag) => tag.toLowerCase() === activeTag.toLowerCase())
      ? activeTag
      : 'all'

  const normalizedQuery = normalizeSearchText(searchQuery)

  const filteredCategories = useMemo(() => {
    return categories
      .filter((cat) => effectiveCategoryId === 'all' || cat.id === effectiveCategoryId)
      .map((cat) => ({
        ...cat,
        items: (cat.items ?? []).filter((item) => {
          const matchesTag =
            effectiveTag === 'all' ||
            (item.tags ?? []).some(
              (tag) => typeof tag === 'string' && tag.trim().toLowerCase() === effectiveTag.toLowerCase(),
            )
          if (!matchesTag) return false

          if (!normalizedQuery) return true

          const searchableFields = [
            item.name,
            item.description,
            ...(Array.isArray(item.tags) ? item.tags : []),
          ]
          return searchableFields.some((field) =>
            normalizeSearchText(field).includes(normalizedQuery),
          )
        }),
      }))
      .filter(
        (cat) =>
          cat.items.length > 0 ||
          (effectiveTag === 'all' && !normalizedQuery && effectiveCategoryId === cat.id),
      )
  }, [categories, effectiveCategoryId, effectiveTag, normalizedQuery])

  const hasActiveFilters =
    effectiveCategoryId !== 'all' || effectiveTag !== 'all' || Boolean(normalizedQuery)

  const handleResetFilters = () => {
    setActiveCategoryId('all')
    setActiveTag('all')
    setSearchQuery('')
  }

  return (
    <div className="min-h-full bg-cream text-ink" style={themeStyle}>
      <div className="max-w-md mx-auto md:max-w-2xl px-4 py-8 md:py-10">
        {/* Editorial header */}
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

        {/* Search bar, category tabs, and tag filters */}
        {categories.length > 0 && (
          <nav
            aria-label="Categorías y filtros del menú"
            className={`${
              isPreview
                ? 'pt-5 pb-2 space-y-2.5'
                : 'sticky top-14 z-20 bg-cream/95 backdrop-blur-sm pt-3.5 pb-3 -mx-4 px-4 border-b border-line/70 space-y-2.5'
            }`}
          >
            <div className="relative">
              <label htmlFor={searchInputId} className="sr-only">
                Buscar platos o ingredientes
              </label>
              <svg
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.2" y2="16.2" />
              </svg>
              <input
                id={searchInputId}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar plato, ingrediente o etiqueta..."
                className="w-full rounded-full border border-line bg-paper pl-9 pr-9 py-2 text-xs text-ink placeholder:text-muted/80 outline-none focus:border-terracotta transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[11px] text-muted hover:text-ink hover:bg-cream transition-colors cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setActiveCategoryId('all')}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
                  effectiveCategoryId === 'all'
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
                    effectiveCategoryId === cat.id
                      ? 'bg-ink text-cream shadow-xs'
                      : 'bg-paper text-muted border border-line hover:border-ink/30 hover:text-ink'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {availableTags.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setActiveTag('all')}
                  className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    effectiveTag === 'all'
                      ? 'bg-terracotta text-paper'
                      : 'text-muted hover:text-ink hover:bg-paper'
                  }`}
                >
                  Todos
                </button>
                {availableTags.map((tag) => {
                  const isActive = effectiveTag.toLowerCase() === tag.toLowerCase()
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setActiveTag(isActive ? 'all' : tag)}
                      className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-terracotta text-paper border-terracotta'
                          : 'bg-transparent text-muted border-transparent hover:border-line hover:bg-paper'
                      }`}
                    >
                      {tag}
                    </button>
                  )
                })}
              </div>
            )}
          </nav>
        )}

        {/* Categories and dishes list */}
        <main className="mt-7 space-y-10">
          {filteredCategories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-paper/60 px-6 py-10 text-center">
              <p className="font-serif text-lg text-ink">No hay platos para esta selección</p>
              <p className="text-xs text-muted mt-1">
                Probá limpiar la búsqueda o el filtro activo para volver a ver toda la carta.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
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
                      {String(idx + 1).padStart(2, '0')}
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
                    {category.items.map((dish) => {
                      const isAvailable = dish.isAvailable !== false
                      const dishTags = Array.isArray(dish.tags) ? dish.tags : []
                      const showFooter = dishTags.length > 0 || !isAvailable

                      return (
                        <article
                          key={dish.id}
                          className={`group relative flex flex-col justify-between rounded-2xl border p-4 transition-all duration-200 ${
                            isAvailable
                              ? 'border-line bg-paper hover:-translate-y-0.5 hover:border-terracotta/40 hover:shadow-[0_12px_28px_-16px_rgba(31,27,24,0.28)]'
                              : 'border-line/70 bg-paper/65 opacity-70'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <h3
                                className={`font-serif text-[17px] font-medium leading-snug transition-colors ${
                                  isAvailable
                                    ? 'text-ink group-hover:text-terracotta'
                                    : 'text-muted'
                                }`}
                              >
                                {dish.name}
                              </h3>
                              <span
                                className={`shrink-0 font-sans text-sm font-semibold tabular-nums pt-0.5 ${
                                  isAvailable ? 'text-terracotta' : 'text-muted line-through'
                                }`}
                              >
                                {formatPrice(dish.price, pricingConfig)}
                              </span>
                            </div>
                            {dish.description && (
                              <p className="mt-1.5 text-xs md:text-[13px] leading-relaxed text-muted">
                                {dish.description}
                              </p>
                            )}
                          </div>

                          {showFooter && (
                            <div className="mt-3.5 pt-2.5 border-t border-line/60 flex flex-wrap items-center gap-1.5">
                              {!isAvailable && (
                                <span className="inline-flex items-center rounded-full border border-line bg-cream px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                                  Agotado
                                </span>
                              )}
                              {dishTags.map((tag) => (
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
                      )
                    })}
                  </div>
                )}
              </section>
            ))
          )}
        </main>

        {/* Editorial footer */}
        {menu?.footerNote && (
          <footer className="mt-12 pt-6 border-t border-line text-center">
            <p className="text-[11px] text-muted leading-relaxed">{menu.footerNote}</p>
          </footer>
        )}
      </div>
    </div>
  )
}

