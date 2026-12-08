import { useState } from 'react'
import AdminView from './components/AdminView'
import MenuView from './components/MenuView'
import { DEFAULT_MENU } from './data/defaultMenu'

const STORAGE_KEY = 'mi-menu:data:v1'
const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '1234'
const MENU_ENDPOINT = import.meta.env.VITE_MENU_ENDPOINT || ''

function loadInitialMenu() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_MENU
    const parsed = JSON.parse(raw)
    if (parsed && Array.isArray(parsed.categories)) {
      return parsed
    }
  } catch {
    // Fallback al menú por defecto si localStorage no es accesible o está corrupto
  }
  return DEFAULT_MENU
}

export default function App() {
  //cambiando a true el useState de setAdmmin ves el admin
  const [isAdmin, setIsAdmin] = useState(false)
  const [menu, setMenu] = useState(loadInitialMenu)

  const handleUnlockAdmin = (enteredPin) => {
    if (enteredPin === String(ADMIN_PIN)) {
      setIsAdmin(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return true
    }
    return false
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

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextMenu))
    } catch {
      // Ignorar si el almacenamiento local está deshabilitado
    }

    setMenu(nextMenu)
    return { syncedRemote }
  }

  const handleExitAdmin = () => {
    setIsAdmin(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isAdmin) {
    return (
      <AdminView
        menu={menu}
        onSaveMenu={handleSaveMenu}
        onExitAdmin={handleExitAdmin}
      />
    )
  }

  return <MenuView menu={menu} onUnlockAdmin={handleUnlockAdmin} />
}
