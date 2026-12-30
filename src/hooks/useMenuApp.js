import { useCallback, useEffect, useState } from 'react'
import { appConfig } from '../config/appConfig'
import { loadMenu, saveMenu } from '../services/menuRepository'

/**
 * Coordina el estado global de la aplicación: carga inicial del menú,
 * guardado y alternancia entre vista pública y panel administrativo.
 */
export function useMenuApp() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [activeView, setActiveView] = useState('menu')
  const [menu, setMenu] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    loadMenu({ sourceUrl: appConfig.menuSourceUrl })
      .then((loadedMenu) => {
        if (isMounted) {
          setMenu(loadedMenu)
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  // Acceso transitorio por PIN en cliente; será reemplazado por Auth real en etapas futuras.
  const unlockAdmin = useCallback((enteredPin) => {
    if (enteredPin === appConfig.adminPin) {
      setIsAdmin(true)
      setActiveView('admin')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return true
    }
    return false
  }, [])

  const selectView = useCallback((view) => {
    setActiveView(view)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const exitAdmin = useCallback(() => {
    setIsAdmin(false)
    setActiveView('menu')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const saveMenuChanges = useCallback(async (nextMenu) => {
    const result = await saveMenu(nextMenu, { endpoint: appConfig.menuEndpoint })
    setMenu(result.menu)
    return { syncedRemote: result.syncedRemote }
  }, [])

  return {
    isAdmin,
    activeView,
    menu,
    isLoading,
    unlockAdmin,
    selectView,
    exitAdmin,
    saveMenuChanges,
  }
}
