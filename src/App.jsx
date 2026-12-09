import { useEffect, useState } from 'react'
import AdminView from './components/AdminView'
import MenuView from './components/MenuView'
import NavBar from './components/NavBar'
import { DEFAULT_MENU } from './data/defaultMenu'

const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '1234'
const MENU_ENDPOINT = import.meta.env.VITE_MENU_ENDPOINT || ''

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [activeView, setActiveView] = useState('menu')
  const [menu, setMenu] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    fetch('/menu.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        return response.json()
      })
      .then((data) => {
        if (!isMounted) return
        if (data && Array.isArray(data.categories)) {
          setMenu(data)
        } else {
          setMenu(DEFAULT_MENU)
        }
      })
      .catch(() => {
        if (isMounted) {
          setMenu(DEFAULT_MENU)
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

  const handleUnlockAdmin = (enteredPin) => {
    if (enteredPin === String(ADMIN_PIN)) {
      setIsAdmin(true)
      setActiveView('admin')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return true
    }
    return false
  }

  const handleSelectView = (view) => {
    setActiveView(view)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleExitAdmin = () => {
    setIsAdmin(false)
    setActiveView('menu')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSaveMenu = async (nextMenu) => {
    let syncedRemote = false

    // Preparado para conectar a un endpoint JSON externo (definir VITE_MENU_ENDPOINT en .env)
    if (MENU_ENDPOINT) {
      const response = await fetch(MENU_ENDPOINT, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextMenu),
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      syncedRemote = true
    }

    setMenu(structuredClone(nextMenu))
    return { syncedRemote }
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <NavBar
        restaurantName={menu?.restaurantName || 'Mi Menú'}
        isAdmin={isAdmin}
        activeView={activeView}
        onSelectView={handleSelectView}
        onUnlockAdmin={handleUnlockAdmin}
        onExitAdmin={handleExitAdmin}
      />

      {isLoading || !menu ? (
        <div className="max-w-md mx-auto md:max-w-2xl px-4 py-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-xs text-muted">
            <span className="h-2 w-2 rounded-full bg-terracotta animate-pulse" />
            <span>Cargando carta...</span>
          </div>
        </div>
      ) : (
        <>
          {(!isAdmin || activeView === 'menu') && <MenuView menu={menu} />}

          {isAdmin && (
            <div className={activeView === 'admin' ? 'block' : 'hidden'}>
              <AdminView menu={menu} onSaveMenu={handleSaveMenu} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
