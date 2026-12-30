/**
 * Verifica que un objeto tenga la estructura mínima esperada de un menú.
 * @param {unknown} data
 * @returns {boolean}
 */
export function isValidMenu(data) {
  return Boolean(data && typeof data === 'object' && Array.isArray(data.categories))
}

/**
 * Valida y normaliza los campos de un plato antes de guardarlo.
 * @param {import('../types/menu').DishFormInput} input
 * @returns {{ valid: true, data: import('../types/menu').DishPayload } | { valid: false, error: string }}
 */
export function validateDishInput(input) {
  const cleanName = (input?.name ?? '').trim()
  const rawPrice = String(input?.price ?? '')
  const numericPrice = Number(rawPrice)

  if (!cleanName) {
    return { valid: false, error: 'El nombre del plato es obligatorio.' }
  }

  if (!Number.isFinite(numericPrice) || numericPrice < 0 || rawPrice.trim() === '') {
    return { valid: false, error: 'Ingresá un precio válido.' }
  }

  return {
    valid: true,
    data: {
      name: cleanName,
      description: (input?.description ?? '').trim(),
      price: Math.round(numericPrice),
      tags: Array.isArray(input?.tags) ? [...input.tags] : [],
    },
  }
}

/**
 * Valida y normaliza los campos de una categoría.
 * @param {import('../types/menu').CategoryInput} input
 * @returns {{ valid: true, data: { name: string, description: string } } | { valid: false }}
 */
export function validateCategoryInput(input) {
  const cleanName = (input?.name ?? '').trim()
  if (!cleanName) {
    return { valid: false }
  }

  return {
    valid: true,
    data: {
      name: cleanName,
      description: (input?.description ?? '').trim(),
    },
  }
}

/**
 * Agrega una etiqueta si no está vacía ni repetida (comparación sin distinguir mayúsculas).
 * @param {string[]} tags
 * @param {string} rawTag
 * @returns {string[]}
 */
export function addUniqueTag(tags, rawTag) {
  const clean = (rawTag ?? '').trim()
  if (!clean) return tags

  const exists = tags.some((t) => t.toLowerCase() === clean.toLowerCase())
  if (exists) return tags

  return [...tags, clean]
}

/**
 * Alterna la presencia de una etiqueta dentro de la lista.
 * @param {string[]} tags
 * @param {string} tag
 * @returns {string[]}
 */
export function toggleTagInList(tags, tag) {
  return tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]
}

/**
 * Combina etiquetas sugeridas con las ya asignadas al plato sin duplicados exactos.
 * @param {string[]} suggestedTags
 * @param {string[]} currentTags
 * @returns {string[]}
 */
export function mergeDishTagOptions(suggestedTags, currentTags) {
  return Array.from(new Set([...suggestedTags, ...currentTags]))
}
