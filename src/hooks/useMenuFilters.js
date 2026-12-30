import { useCallback, useMemo, useState } from 'react'
import { extractAvailableTags, filterCategories } from '../domain/menuQueries'

/**
 * Gestiona el estado de filtros por categoría y etiqueta de la carta pública.
 * @param {import('../types/menu').Category[]} categories
 */
export function useMenuFilters(categories) {
  const [activeCategoryId, setActiveCategoryId] = useState('all')
  const [activeTag, setActiveTag] = useState('all')

  const availableTags = useMemo(() => extractAvailableTags(categories), [categories])

  const filteredCategories = useMemo(
    () => filterCategories(categories, activeCategoryId, activeTag),
    [categories, activeCategoryId, activeTag],
  )

  const toggleTag = useCallback((tag) => {
    setActiveTag((prev) => (prev === tag ? 'all' : tag))
  }, [])

  const resetFilters = useCallback(() => {
    setActiveCategoryId('all')
    setActiveTag('all')
  }, [])

  return {
    activeCategoryId,
    setActiveCategoryId,
    activeTag,
    setActiveTag,
    toggleTag,
    availableTags,
    filteredCategories,
    resetFilters,
  }
}
