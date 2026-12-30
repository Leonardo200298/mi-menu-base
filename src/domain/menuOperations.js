import { validateCategoryInput } from './menuValidation'

/**
 * Genera un identificador único legible con prefijo de dominio.
 * @param {string} prefix
 * @returns {string}
 */
export function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

/**
 * Indica si el borrador difiere de la versión guardada del menú.
 * @param {import('../types/menu').Menu} draftMenu
 * @param {import('../types/menu').Menu} savedMenu
 * @returns {boolean}
 */
export function hasMenuChanges(draftMenu, savedMenu) {
  return JSON.stringify(draftMenu) !== JSON.stringify(savedMenu)
}

/**
 * Actualiza campos de identidad general del menú de forma inmutable.
 * @param {import('../types/menu').Menu} menu
 * @param {import('../types/menu').MenuIdentityPatch} patch
 * @returns {import('../types/menu').Menu}
 */
export function updateMenuIdentity(menu, patch) {
  return { ...menu, ...patch }
}

/**
 * Agrega una nueva categoría al menú si su nombre es válido.
 * @param {import('../types/menu').Menu} menu
 * @param {import('../types/menu').CategoryInput} categoryInput
 * @param {string} [id]
 * @returns {{ menu: import('../types/menu').Menu, createdCategory: import('../types/menu').Category | null }}
 */
export function addCategory(menu, categoryInput, id = createId('cat')) {
  const validation = validateCategoryInput(categoryInput)
  if (!validation.valid) {
    return { menu, createdCategory: null }
  }

  const createdCategory = {
    id,
    name: validation.data.name,
    description: validation.data.description,
    items: [],
  }

  return {
    menu: {
      ...menu,
      categories: [...menu.categories, createdCategory],
    },
    createdCategory,
  }
}

/**
 * Edita nombre y descripción de una categoría existente si el nombre es válido.
 * @param {import('../types/menu').Menu} menu
 * @param {string} catId
 * @param {import('../types/menu').CategoryInput} categoryInput
 * @returns {{ menu: import('../types/menu').Menu, updated: boolean }}
 */
export function updateCategory(menu, catId, categoryInput) {
  const validation = validateCategoryInput(categoryInput)
  if (!validation.valid) {
    return { menu, updated: false }
  }

  return {
    updated: true,
    menu: {
      ...menu,
      categories: menu.categories.map((cat) =>
        cat.id === catId
          ? {
              ...cat,
              name: validation.data.name,
              description: validation.data.description,
            }
          : cat,
      ),
    },
  }
}

/**
 * Elimina una categoría por su identificador.
 * @param {import('../types/menu').Menu} menu
 * @param {string} catId
 * @returns {import('../types/menu').Menu}
 */
export function deleteCategory(menu, catId) {
  return {
    ...menu,
    categories: menu.categories.filter((cat) => cat.id !== catId),
  }
}

/**
 * Reordena una categoría desplazándola según direction (-1 o +1).
 * @param {import('../types/menu').Menu} menu
 * @param {number} index
 * @param {number} direction
 * @returns {import('../types/menu').Menu}
 */
export function moveCategory(menu, index, direction) {
  const target = index + direction
  if (target < 0 || target >= menu.categories.length) {
    return menu
  }

  const next = [...menu.categories]
  const [moved] = next.splice(index, 1)
  next.splice(target, 0, moved)

  return { ...menu, categories: next }
}

/**
 * Agrega un nuevo plato dentro de una categoría.
 * @param {import('../types/menu').Menu} menu
 * @param {string} catId
 * @param {import('../types/menu').DishPayload} dishPayload
 * @returns {import('../types/menu').Menu}
 */
export function addDish(menu, catId, dishPayload) {
  const newDish = { id: createId('dish'), ...dishPayload }
  return {
    ...menu,
    categories: menu.categories.map((cat) =>
      cat.id === catId ? { ...cat, items: [...cat.items, newDish] } : cat,
    ),
  }
}

/**
 * Actualiza un plato existente dentro de una categoría.
 * @param {import('../types/menu').Menu} menu
 * @param {string} catId
 * @param {string} dishId
 * @param {import('../types/menu').DishPayload} dishPayload
 * @returns {import('../types/menu').Menu}
 */
export function updateDish(menu, catId, dishId, dishPayload) {
  return {
    ...menu,
    categories: menu.categories.map((cat) =>
      cat.id === catId
        ? {
            ...cat,
            items: cat.items.map((item) =>
              item.id === dishId ? { ...item, ...dishPayload } : item,
            ),
          }
        : cat,
    ),
  }
}

/**
 * Elimina un plato de una categoría.
 * @param {import('../types/menu').Menu} menu
 * @param {string} catId
 * @param {string} dishId
 * @returns {import('../types/menu').Menu}
 */
export function deleteDish(menu, catId, dishId) {
  return {
    ...menu,
    categories: menu.categories.map((cat) =>
      cat.id === catId
        ? { ...cat, items: cat.items.filter((item) => item.id !== dishId) }
        : cat,
    ),
  }
}
