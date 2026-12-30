import { DEFAULT_MENU } from '../data/defaultMenu'
import { isValidMenu } from '../domain/menuValidation'

/**
 * Carga la carta desde el JSON configurado y hace fallback a los datos semilla si falla o es inválido.
 * @param {Object} [options]
 * @param {string} [options.sourceUrl='/menu.json']
 * @param {import('../types/menu').Menu} [options.fallbackMenu]
 * @param {typeof fetch} [options.fetchImpl]
 * @returns {Promise<import('../types/menu').Menu>}
 */
export async function loadMenu({
  sourceUrl = '/menu.json',
  fallbackMenu = DEFAULT_MENU,
  fetchImpl = fetch,
} = {}) {
  try {
    const response = await fetchImpl(sourceUrl)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    const data = await response.json()
    return isValidMenu(data) ? data : fallbackMenu
  } catch {
    return fallbackMenu
  }
}

/**
 * Persiste los cambios del menú en un endpoint externo si está configurado y devuelve una copia inmutable.
 * @param {import('../types/menu').Menu} nextMenu
 * @param {Object} [options]
 * @param {string} [options.endpoint='']
 * @param {typeof fetch} [options.fetchImpl]
 * @returns {Promise<import('../types/menu').SaveMenuResult>}
 */
export async function saveMenu(
  nextMenu,
  { endpoint = '', fetchImpl = fetch } = {},
) {
  let syncedRemote = false

  if (endpoint) {
    const response = await fetchImpl(endpoint, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextMenu),
    })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    syncedRemote = true
  }

  return {
    syncedRemote,
    menu: structuredClone(nextMenu),
  }
}
