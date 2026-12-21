import { useEffect, useId, useState } from 'react'

export default function NavBar({
  restaurantName,
  isAdmin,
  activeView,
  hasUnsavedChanges = false,
  showAdminTrigger = true,
  onSelectView,
  onUnlockAdmin,
  onExitAdmin,
}) {
  const [showPinModal, setShowPinModal] = useState(false)
  const [showUnsavedModal, setShowUnsavedModal] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState(false)
  const pinInputId = useId()

  useEffect(() => {
    if (!showPinModal && !showUnsavedModal) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowPinModal(false)
        setShowUnsavedModal(false)
        setPinInput('')
        setPinError(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showPinModal, showUnsavedModal])

  const openModal = () => {
    setPinInput('')
    setPinError(false)
    setShowPinModal(true)
  }

  const closeModal = () => {
    setShowPinModal(false)
    setPinInput('')
    setPinError(false)
  }

  const handlePinSubmit = (e) => {
    e.preventDefault()
    if (!onUnlockAdmin) return
    const ok = onUnlockAdmin(pinInput.trim())
    if (ok) {
      closeModal()
    } else {
      setPinError(true)
      setPinInput('')
    }
  }

  const handleRequestExit = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedModal(true)
      return
    }
    onExitAdmin?.()
  }

  const handleConfirmExit = () => {
    setShowUnsavedModal(false)
    onExitAdmin?.()
  }

  return (
    <>
      <nav
        aria-label="Navegación principal"
        className="sticky top-0 z-40 h-14 border-b border-line bg-paper/95 backdrop-blur-sm"
      >
        <div className="max-w-md mx-auto md:max-w-2xl h-full px-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2">
            {isAdmin && (
              <span
                className="shrink-0 h-2 w-2 rounded-full bg-terracotta"
                aria-hidden="true"
              />
            )}
            <span className="font-serif text-base md:text-lg font-semibold tracking-tight text-ink truncate">
              {restaurantName || 'Mi Menú'}
            </span>
          </div>

          {!isAdmin ? (
            showAdminTrigger && (
              <button
                type="button"
                onClick={openModal}
                aria-label="Acceso administración"
                title="Acceso administración"
                className="shrink-0 inline-flex items-center justify-center rounded-full p-2 text-muted/70 hover:text-ink hover:bg-cream transition-all duration-200 active:scale-95 cursor-pointer"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="4" y="11" width="16" height="9" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
              </button>
            )
          ) : (
            <div className="shrink-0 flex items-center gap-1.5">
              <div
                role="tablist"
                aria-label="Vistas de administración"
                className="inline-flex items-center rounded-full border border-line bg-cream p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === 'menu'}
                  onClick={() => onSelectView('menu')}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 cursor-pointer ${
                    activeView === 'menu'
                      ? 'bg-ink text-cream shadow-xs'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Menú
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === 'admin'}
                  onClick={() => onSelectView('admin')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 cursor-pointer ${
                    activeView === 'admin'
                      ? 'bg-ink text-cream shadow-xs'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <span>Admin</span>
                  {hasUnsavedChanges && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-terracotta"
                      title="Hay cambios sin guardar"
                      aria-label="Hay cambios sin guardar"
                    />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleRequestExit}
                className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium text-muted hover:border-terracotta/50 hover:text-terracotta transition-colors cursor-pointer"
              >
                Salir
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Admin PIN modal */}
      {showPinModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pin-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal()
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] px-4"
        >
          <div className="w-full max-w-xs rounded-3xl border border-line bg-paper p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta">
                  Administración
                </span>
                <h2
                  id="pin-modal-title"
                  className="font-serif text-xl font-semibold text-ink mt-0.5"
                >
                  Ingresar PIN
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Cerrar modal"
                className="rounded-full p-1 text-xs text-muted hover:bg-cream hover:text-ink transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-muted mt-1.5 leading-relaxed">
              Ingresá la clave para editar categorías, platos y precios de la carta.
            </p>

            <form onSubmit={handlePinSubmit} className="mt-4 space-y-3">
              <div>
                <label htmlFor={pinInputId} className="sr-only">
                  PIN de administración
                </label>
                <input
                  id={pinInputId}
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value)
                    if (pinError) setPinError(false)
                  }}
                  placeholder="••••"
                  className={`w-full rounded-xl border bg-cream px-3 py-2.5 text-center text-base tracking-[0.35em] text-ink outline-none transition-colors ${
                    pinError
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-line focus:border-terracotta'
                  }`}
                />
                {pinError && (
                  <p className="mt-1.5 text-[11px] text-red-600 text-center">
                    PIN incorrecto. Intentá nuevamente.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 rounded-xl border border-line bg-cream px-3 py-2 text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-ink px-3 py-2 text-xs font-medium text-cream hover:bg-terracotta transition-colors active:scale-[0.98] cursor-pointer"
                >
                  Entrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Unsaved changes confirmation modal */}
      {showUnsavedModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowUnsavedModal(false)
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] px-4"
        >
          <div className="w-full max-w-xs rounded-3xl border border-line bg-paper p-5 shadow-xl">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta">
              Cambios pendientes
            </span>
            <h2
              id="unsaved-modal-title"
              className="font-serif text-xl font-semibold text-ink mt-0.5"
            >
              Salir sin guardar?
            </h2>
            <p className="text-xs text-muted mt-1.5 leading-relaxed">
              Tenés cambios sin guardar en el editor. Si salís ahora, se van a perder.
            </p>

            <div className="flex items-center gap-2 mt-5">
              <button
                type="button"
                onClick={() => setShowUnsavedModal(false)}
                className="flex-1 rounded-xl border border-line bg-cream px-3 py-2 text-xs font-medium text-ink hover:border-ink/40 transition-colors cursor-pointer"
              >
                Seguir editando
              </button>
              <button
                type="button"
                onClick={handleConfirmExit}
                className="flex-1 rounded-xl bg-terracotta px-3 py-2 text-xs font-medium text-paper hover:bg-ink transition-colors cursor-pointer"
              >
                Salir igual
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

