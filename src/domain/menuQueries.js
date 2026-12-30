/**
 * Formatea un precio numérico en pesos argentinos sin decimales.
 * @param {number | string} price
 * @returns {string}
 */
export function formatPrice(price) {
  const numeric = Number(price)
  if (!Number.isFinite(numeric)) return '$0'
  return `$${new Intl.NumberFormat('es-AR', {
    maximumFractionDigits: 0,
  }).format(numeric)}`
}

/**
 * Extrae las etiquetas únicas disponibles en todas las categorías y platos.
 * @param {import('../types/menu').Category[]} [categories]
 * @returns {string[]}
 */
export function extractAvailableTags(categories = []) {
  const set = new Set()
  for (const category of categories) {
    for (const item of category.items ?? []) {
      for (const tag of item.tags ?? []) {
        if (tag && tag.trim()) set.add(tag.trim())
      }
    }
  }
  return Array.from(set)
}

/**
 * Filtra categorías y platos por categoría seleccionada y etiqueta activa.
 * Conserva una categoría vacía solo cuando está seleccionada explícitamente y no hay filtro de etiqueta.
 * @param {import('../types/menu').Category[]} [categories]
 * @param {string} [activeCategoryId]
 * @param {string} [activeTag]
 * @returns {import('../types/menu').Category[]}
 */
export function filterCategories(
  categories = [],
  activeCategoryId = 'all',
  activeTag = 'all',
) {
  const normalizedActiveTag = activeTag.toLowerCase()

  return categories
    .filter((cat) => activeCategoryId === 'all' || cat.id === activeCategoryId)
    .map((cat) => ({
      ...cat,
      items: (cat.items ?? []).filter(
        (item) =>
          activeTag === 'all' ||
          (item.tags ?? []).some((t) => t.toLowerCase() === normalizedActiveTag),
      ),
    }))
    .filter(
      (cat) =>
        cat.items.length > 0 || (activeTag === 'all' && activeCategoryId === cat.id),
    )
}
