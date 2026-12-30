import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  addCategory,
  addDish,
  createId,
  deleteCategory,
  deleteDish,
  hasMenuChanges,
  moveCategory,
  updateCategory,
  updateDish,
  updateMenuIdentity,
} from '../domain/menuOperations'
import { validateCategoryInput } from '../domain/menuValidation'

/**
 * Gestiona el borrador editable del menú, la detección de cambios sin guardar,
 * el estado de guardado y las operaciones sobre identidad, categorías y platos.
 * @param {import('../types/menu').Menu} menu
 * @param {(nextMenu: import('../types/menu').Menu) => Promise<{ syncedRemote: boolean }>} onSaveMenu
 */
export function useMenuEditor(menu, onSaveMenu) {
  const [draftMenu, setDraftMenu] = useState(() => structuredClone(menu))
  const [saveStatus, setSaveStatus] = useState('idle') // 'idle' | 'saving' | 'saved' | 'error'
  const [saveMessage, setSaveMessage] = useState('')
  const statusTimerRef = useRef(null)

  const clearStatusTimer = useCallback(() => {
    if (statusTimerRef.current !== null) {
      clearTimeout(statusTimerRef.current)
      statusTimerRef.current = null
    }
  }, [])

  useEffect(() => clearStatusTimer, [clearStatusTimer])

  const scheduleSavedReset = useCallback(
    (delayMs) => {
      clearStatusTimer()
      statusTimerRef.current = setTimeout(() => {
        statusTimerRef.current = null
        setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev))
      }, delayMs)
    },
    [clearStatusTimer],
  )

  const hasUnsavedChanges = useMemo(
    () => hasMenuChanges(draftMenu, menu),
    [draftMenu, menu],
  )

  const save = useCallback(async () => {
    clearStatusTimer()
    setSaveStatus('saving')
    setSaveMessage('')
    try {
      const result = await onSaveMenu(draftMenu)
      setSaveStatus('saved')
      setSaveMessage(
        result?.syncedRemote
          ? 'Guardado y sincronizado con el endpoint JSON.'
          : 'Cambios guardados en vivo. Ya podés verlos en la vista Menú o descargar menu.json.',
      )
      scheduleSavedReset(3500)
    } catch {
      setSaveStatus('error')
      setSaveMessage('No se pudo guardar. Revisá la conexión e intentá otra vez.')
    }
  }, [clearStatusTimer, draftMenu, onSaveMenu, scheduleSavedReset])

  const notifyJsonDownloaded = useCallback(() => {
    setSaveStatus('saved')
    setSaveMessage(
      'Archivo menu.json descargado. Reemplazá public/menu.json antes de redesplegar.',
    )
    scheduleSavedReset(4000)
  }, [scheduleSavedReset])

  const updateIdentity = useCallback((patch) => {
    setDraftMenu((prev) => updateMenuIdentity(prev, patch))
  }, [])

  const createCategory = useCallback((categoryInput) => {
    if (!validateCategoryInput(categoryInput).valid) {
      return null
    }
    const id = createId('cat')
    setDraftMenu((prev) => addCategory(prev, categoryInput, id).menu)
    return id
  }, [])

  const editCategory = useCallback((catId, categoryInput) => {
    if (!validateCategoryInput(categoryInput).valid) {
      return false
    }
    setDraftMenu((prev) => updateCategory(prev, catId, categoryInput).menu)
    return true
  }, [])

  const removeCategory = useCallback((catId) => {
    setDraftMenu((prev) => deleteCategory(prev, catId))
  }, [])

  const reorderCategory = useCallback((index, direction) => {
    setDraftMenu((prev) => moveCategory(prev, index, direction))
  }, [])

  const createDish = useCallback((catId, dishPayload) => {
    setDraftMenu((prev) => addDish(prev, catId, dishPayload))
  }, [])

  const editDish = useCallback((catId, dishId, dishPayload) => {
    setDraftMenu((prev) => updateDish(prev, catId, dishId, dishPayload))
  }, [])

  const removeDish = useCallback((catId, dishId) => {
    setDraftMenu((prev) => deleteDish(prev, catId, dishId))
  }, [])

  return {
    draftMenu,
    hasUnsavedChanges,
    saveStatus,
    saveMessage,
    save,
    notifyJsonDownloaded,
    updateIdentity,
    createCategory,
    editCategory,
    removeCategory,
    reorderCategory,
    createDish,
    editDish,
    removeDish,
  }
}
