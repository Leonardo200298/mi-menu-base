import AdminView from './components/AdminView'
import MenuView from './components/MenuView'
import NavBar from './components/NavBar'
import { useMenuApp } from './hooks/useMenuApp'

export default function App() {
  const {
    isAdmin,
    activeView,
    menu,
    isLoading,
    unlockAdmin,
    selectView,
    exitAdmin,
    saveMenuChanges,
  } = useMenuApp()

  return (
    <div className="min-h-screen bg-cream text-ink">
      <NavBar
        restaurantName={menu?.restaurantName || 'Mi Menú'}
        isAdmin={isAdmin}
        activeView={activeView}
        onSelectView={selectView}
        onUnlockAdmin={unlockAdmin}
        onExitAdmin={exitAdmin}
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
              <AdminView menu={menu} onSaveMenu={saveMenuChanges} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
