import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { SUGGESTED_TAGS } from '../data/defaultMenu'
import {
  CURRENCY_OPTIONS,
  LOCALE_OPTIONS,
  formatPrice,
  normalizePrice,
} from '../utils/formatPrice'
import {
  DEFAULT_THEME,
  THEME_PRESETS,
  isValidHexColor,
  mixHexColors,
} from '../utils/theme'
import MenuView from './MenuView'

const createId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

const EMPTY_DISH_FORM = {
  name: '',
  description: '',
  price: '',
  tags: [],
  isAvailable: true,
}

function DishEditorForm({
  initialValue,
  pricingConfig,
  onSubmit,
  onCancel,
  submitLabel,
}) {
  const [form, setForm] = useState(() => ({
    name: initialValue?.name ?? '',
    description: initialValue?.description ?? '',
    price: initialValue?.price !== undefined ? String(initialValue.price) : '',
    tags: initialValue?.tags ?? [],
    isAvailable: initialValue?.isAvailable !== false,
  }))
  const [customTag, setCustomTag] = useState('')
  const [error, setError] = useState('')

  const baseId = useId()
  const nameId = `${baseId}-name`
  const priceId = `${baseId}-price`
  const descId = `${baseId}-desc`
  const customTagId = `${baseId}-custom-tag`
  const availableId = `${baseId}-available`

  const toggleTag = (tag) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.some((t) => t.toLowerCase() === tag.toLowerCase())
        ? prev.tags.filter((t) => t.toLowerCase() !== tag.toLowerCase())
        : [...prev.tags, tag],
    }))
  }

  const handleAddCustomTag = () => {
    const clean = customTag.trim()
    if (!clean) return
    if (!form.tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, clean] }))
    }
    setCustomTag('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanName = form.name.trim()
    const rawPrice = form.price.trim().replace(',', '.')
    const numericPrice = Number(rawPrice)
    if (!cleanName) {
      setError('El nombre del plato es obligatorio.')
      return
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0 || rawPrice === '') {
      setError('Ingresá un precio válido.')
      return
    }
    onSubmit({
      name: cleanName,
      description: form.description.trim(),
      price: normalizePrice(numericPrice, pricingConfig.showDecimals),
      tags: form.tags,
      isAvailable: form.isAvailable,
    })
  }

  const allTagOptions = useMemo(() => {
    const map = new Map()
    for (const tag of [...SUGGESTED_TAGS, ...form.tags]) {
      const clean = tag.trim()
      if (!clean) continue
      const key = clean.toLowerCase()
      if (!map.has(key)) map.set(key, clean)
    }
    return Array.from(map.values())
  }, [form.tags])

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-terracotta/35 bg-cream p-3.5 space-y-3"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label htmlFor={nameId} className="block text-[11px] font-medium text-muted mb-1">
            Nombre del plato *
          </label>
          <input
            id={nameId}
            type="text"
            value={form.name}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, name: e.target.value }))
              if (error) setError('')
            }}
            placeholder="Ej. Milanesa de bife de chorizo"
            className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
          />
        </div>
        <div>
          <label htmlFor={priceId} className="block text-[11px] font-medium text-muted mb-1">
            Precio ({pricingConfig.currency}) *
          </label>
          <input
            id={priceId}
            type="number"
            min="0"
            step={pricingConfig.showDecimals ? '0.01' : '1'}
            inputMode={pricingConfig.showDecimals ? 'decimal' : 'numeric'}
            value={form.price}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, price: e.target.value }))
              if (error) setError('')
            }}
            placeholder={pricingConfig.showDecimals ? '14.50' : '14500'}
            className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink tabular-nums outline-none focus:border-terracotta"
          />
        </div>
      </div>

      <div>
        <label htmlFor={descId} className="block text-[11px] font-medium text-muted mb-1">
          Descripción
        </label>
        <textarea
          id={descId}
          rows={2}
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Ingredientes, cocción o acompañamiento..."
          className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink outline-none focus:border-terracotta resize-none"
        />
      </div>

      <div>
        <span className="block text-[11px] font-medium text-muted mb-1.5">
          Etiquetas
        </span>
        <div className="flex flex-wrap gap-1.5">
          {allTagOptions.map((tag) => {
            const active = form.tags.some((t) => t.toLowerCase() === tag.toLowerCase())
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-ink text-cream border-ink'
                    : 'bg-paper text-muted border-line hover:border-ink/40'
                }`}
              >
                {active ? `✓ ${tag}` : `+ ${tag}`}
              </button>
            )
          })}
        </div>

        <div className="mt-2 flex items-center gap-2">
          <label htmlFor={customTagId} className="sr-only">
            Agregar etiqueta personalizada
          </label>
          <input
            id={customTagId}
            type="text"
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddCustomTag()
              }
            }}
            placeholder="Otra etiqueta (ej. Nuevo)"
            className="w-full rounded-xl border border-line bg-paper px-3 py-1.5 text-xs text-ink outline-none focus:border-terracotta"
          />
          <button
            type="button"
            onClick={handleAddCustomTag}
            className="shrink-0 rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:border-ink/40 transition-colors cursor-pointer"
          >
            Agregar
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-0.5">
        <input
          id={availableId}
          type="checkbox"
          checked={form.isAvailable}
          onChange={(e) => setForm((prev) => ({ ...prev, isAvailable: e.target.checked }))}
          className="h-3.5 w-3.5 accent-terracotta cursor-pointer"
        />
        <label htmlFor={availableId} className="text-xs text-ink cursor-pointer select-none">
          Disponible en la carta (destildar para marcar como agotado)
        </label>
      </div>

      {error && <p className="text-[11px] text-red-600">{error}</p>}

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl px-3 py-1.5 text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="rounded-xl bg-terracotta px-4 py-1.5 text-xs font-medium text-paper hover:bg-ink transition-colors cursor-pointer"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

function getActivePresetId(theme) {
  if (!theme || Object.keys(theme).length === 0) return 'editorial'
  const match = THEME_PRESETS.find((preset) =>
    Object.entries(preset.colors).every(
      ([key, value]) => (theme[key] || DEFAULT_THEME[key]).toLowerCase() === value.toLowerCase(),
    ),
  )
  return match?.id || 'custom'
}

export default function AdminView({ menu, onSaveMenu, onDirtyChange }) {
  const [draftMenu, setDraftMenu] = useState(() => structuredClone(menu))
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryDesc, setNewCategoryDesc] = useState('')
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [categoryDraft, setCategoryDraft] = useState({ name: '', description: '' })
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState(null)

  const [addingDishCatId, setAddingDishCatId] = useState(null)
  const [editingDish, setEditingDish] = useState(null) // { categoryId, dishId }
  const [confirmDeleteDish, setConfirmDeleteDish] = useState(null) // { categoryId, dishId }
  const [expandedCats, setExpandedCats] = useState(() =>
    Object.fromEntries((menu?.categories ?? []).map((c) => [c.id, true])),
  )
  const [showGeneralInfo, setShowGeneralInfo] = useState(false)

  const [saveStatus, setSaveStatus] = useState('idle') // 'idle' | 'saving' | 'saved' | 'error'
  const [saveMessage, setSaveMessage] = useState('')

  const saveTimerRef = useRef(null)
  const isMountedRef = useRef(true)

  const formIds = useId()
  const restNameId = `${formIds}-rest-name`
  const restSubtitleId = `${formIds}-rest-subtitle`
  const footerNoteId = `${formIds}-footer-note`
  const currencyId = `${formIds}-currency`
  const localeId = `${formIds}-locale`
  const decimalsId = `${formIds}-decimals`
  const accentColorId = `${formIds}-accent-color`
  const newCatNameId = `${formIds}-new-cat-name`
  const newCatDescId = `${formIds}-new-cat-desc`
  const editCatNameId = `${formIds}-edit-cat-name`
  const editCatDescId = `${formIds}-edit-cat-desc`

  const clearSaveTimer = () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
  }

  const scheduleResetSaveFeedback = (delayMs) => {
    clearSaveTimer()
    saveTimerRef.current = setTimeout(() => {
      if (!isMountedRef.current) return
      setSaveStatus('idle')
      setSaveMessage('')
      saveTimerRef.current = null
    }, delayMs)
  }

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      clearSaveTimer()
    }
  }, [])

  const pricingConfig = useMemo(
    () => ({
      locale: draftMenu.locale,
      currency: draftMenu.currency,
      showDecimals: Boolean(draftMenu.showDecimals),
    }),
    [draftMenu.locale, draftMenu.currency, draftMenu.showDecimals],
  )

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draftMenu) !== JSON.stringify(menu),
    [draftMenu, menu],
  )

  useEffect(() => {
    onDirtyChange?.(hasUnsavedChanges)
  }, [hasUnsavedChanges, onDirtyChange])

  useEffect(() => {
    return () => {
      onDirtyChange?.(false)
    }
  }, [onDirtyChange])

  // Prevent accidental browser tab close when changes are pending
  useEffect(() => {
    if (!hasUnsavedChanges) return undefined
    const handleBeforeUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  const handleSave = async () => {
    clearSaveTimer()
    setSaveStatus('saving')
    setSaveMessage('')
    try {
      const result = await onSaveMenu(structuredClone(draftMenu))
      if (!isMountedRef.current) return
      setSaveStatus('saved')
      setSaveMessage(
        result?.syncedRemote
          ? 'Guardado y sincronizado con el endpoint JSON.'
          : 'Cambios guardados en vivo. Ya podés verlos en la vista Menú o descargar menu.json.',
      )
      scheduleResetSaveFeedback(3500)
    } catch {
      if (!isMountedRef.current) return
      setSaveStatus('error')
      setSaveMessage('No se pudo guardar. Revisá la conexión e intentá otra vez.')
      scheduleResetSaveFeedback(5000)
    }
  }

  const handleDownloadJson = () => {
    clearSaveTimer()
    const jsonContent = JSON.stringify(draftMenu, null, 2)
    const blob = new Blob([jsonContent], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'menu.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    setSaveStatus('saved')
    setSaveMessage(
      'Archivo menu.json descargado. Reemplazá public/menu.json antes de redesplegar.',
    )
    scheduleResetSaveFeedback(4000)
  }

  const handleSelectThemePreset = (preset) => {
    setDraftMenu((prev) => ({
      ...prev,
      theme: preset.id === 'editorial' ? {} : { ...preset.colors },
    }))
  }

  const handleCustomAccentChange = (hexValue) => {
    if (!isValidHexColor(hexValue)) return
    setDraftMenu((prev) => {
      const currentTheme = prev.theme && typeof prev.theme === 'object' ? prev.theme : {}
      const paperBase = isValidHexColor(currentTheme.paper)
        ? currentTheme.paper
        : DEFAULT_THEME.paper
      return {
        ...prev,
        theme: {
          ...currentTheme,
          terracotta: hexValue.toUpperCase(),
          terracottaSoft: mixHexColors(hexValue, paperBase, 0.14),
        },
      }
    })
  }

  const handleAddCategory = (e) => {
    e.preventDefault()
    const cleanName = newCategoryName.trim()
    if (!cleanName) return
    const id = createId('cat')
    setDraftMenu((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          id,
          name: cleanName,
          description: newCategoryDesc.trim(),
          items: [],
        },
      ],
    }))
    setExpandedCats((prev) => ({ ...prev, [id]: true }))
    setNewCategoryName('')
    setNewCategoryDesc('')
  }

  const handleStartEditCategory = (cat) => {
    setEditingCategoryId(cat.id)
    setCategoryDraft({ name: cat.name, description: cat.description ?? '' })
    setConfirmDeleteCatId(null)
  }

  const handleSaveCategoryEdit = (catId) => {
    const cleanName = categoryDraft.name.trim()
    if (!cleanName) return
    setDraftMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId
          ? { ...c, name: cleanName, description: categoryDraft.description.trim() }
          : c,
      ),
    }))
    setEditingCategoryId(null)
  }

  const handleDeleteCategory = (catId) => {
    setDraftMenu((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== catId),
    }))
    setConfirmDeleteCatId(null)
    if (confirmDeleteDish?.categoryId === catId) {
      setConfirmDeleteDish(null)
    }
    if (editingDish?.categoryId === catId) {
      setEditingDish(null)
    }
  }

  const handleMoveCategory = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= draftMenu.categories.length) return
    setDraftMenu((prev) => {
      const next = [...prev.categories]
      const [moved] = next.splice(index, 1)
      next.splice(target, 0, moved)
      return { ...prev, categories: next }
    })
  }

  const handleAddDish = (catId, dishPayload) => {
    const newDish = { id: createId('dish'), ...dishPayload }
    setDraftMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId ? { ...c, items: [...c.items, newDish] } : c,
      ),
    }))
    setAddingDishCatId(null)
  }

  const handleUpdateDish = (catId, dishId, dishPayload) => {
    setDraftMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId
          ? {
              ...c,
              items: c.items.map((item) =>
                item.id === dishId ? { ...item, ...dishPayload } : item,
              ),
            }
          : c,
      ),
    }))
    setEditingDish(null)
  }

  const handleToggleDishAvailability = (catId, dishId) => {
    setDraftMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId
          ? {
              ...c,
              items: c.items.map((item) =>
                item.id === dishId
                  ? { ...item, isAvailable: item.isAvailable === false }
                  : item,
              ),
            }
          : c,
      ),
    }))
  }

  const handleMoveDish = (catId, index, direction) => {
    const target = index + direction
    setDraftMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => {
        if (c.id !== catId) return c
        if (target < 0 || target >= c.items.length) return c
        const nextItems = [...c.items]
        const [moved] = nextItems.splice(index, 1)
        nextItems.splice(target, 0, moved)
        return { ...c, items: nextItems }
      }),
    }))
  }

  const handleDeleteDish = (catId, dishId) => {
    setDraftMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId
          ? { ...c, items: c.items.filter((item) => item.id !== dishId) }
          : c,
      ),
    }))
    setConfirmDeleteDish(null)
  }

  const activePresetId = getActivePresetId(draftMenu.theme)
  const currentAccentHex = isValidHexColor(draftMenu.theme?.terracotta)
    ? draftMenu.theme.terracotta
    : DEFAULT_THEME.terracotta

  return (
    <div className="min-h-screen bg-cream text-ink">
      <div className="max-w-md mx-auto md:max-w-2xl px-4 py-6 space-y-6">
        {/* Editor header and primary actions */}
        <header className="rounded-2xl border border-line bg-paper p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-terracotta" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta">
                Panel de Edición
              </span>
              {hasUnsavedChanges && (
                <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-medium text-terracotta">
                  Sin guardar
                </span>
              )}
            </div>
            <h1 className="font-serif text-xl font-semibold text-ink truncate mt-0.5">
              Editor de Carta
            </h1>
            {draftMenu.slug && (
              <p className="text-[11px] text-muted truncate">
                Ruta pública: /{draftMenu.slug}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-cream px-3 py-2 text-xs font-medium text-ink hover:border-ink/40 transition-all active:scale-[0.98] cursor-pointer"
            >
              <svg
                className="h-3.5 w-3.5 text-muted"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Descargar menu.json</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
              className="rounded-xl bg-ink px-4 py-2 text-xs font-medium text-cream hover:bg-terracotta disabled:opacity-60 transition-all active:scale-[0.98] cursor-pointer"
            >
              {saveStatus === 'saving'
                ? 'Guardando...'
                : saveStatus === 'saved'
                  ? '✓ Guardado'
                  : 'Guardar'}
            </button>
          </div>
        </header>

        {saveMessage && (
          <div
            role="status"
            className={`rounded-2xl border px-4 py-2.5 text-xs font-medium ${
              saveStatus === 'error'
                ? 'border-red-300 bg-red-50 text-red-700'
                : 'border-sage/30 bg-sage-soft text-sage'
            }`}
          >
            {saveMessage}
          </div>
        )}

        {/* Restaurant identity, currency, and theme */}
        <section className="rounded-2xl border border-line bg-paper overflow-hidden">
          <button
            type="button"
            onClick={() => setShowGeneralInfo((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-cream/50 transition-colors cursor-pointer"
          >
            <div>
              <h2 className="font-serif text-base font-semibold text-ink">
                Identidad, moneda y tema
              </h2>
              <p className="text-[11px] text-muted">
                {draftMenu.restaurantName} · {draftMenu.currency} ({draftMenu.locale})
              </p>
            </div>
            <span className="text-xs text-muted">{showGeneralInfo ? 'Ocultar' : 'Editar'}</span>
          </button>

          {showGeneralInfo && (
            <div className="px-4 pb-4 pt-3 border-t border-line space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={restNameId}
                    className="block text-[11px] font-medium text-muted mb-1"
                  >
                    Nombre del lugar
                  </label>
                  <input
                    id={restNameId}
                    type="text"
                    value={draftMenu.restaurantName}
                    onChange={(e) =>
                      setDraftMenu((prev) => ({ ...prev, restaurantName: e.target.value }))
                    }
                    className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
                  />
                </div>
                <div>
                  <label
                    htmlFor={restSubtitleId}
                    className="block text-[11px] font-medium text-muted mb-1"
                  >
                    Subtítulo editorial
                  </label>
                  <input
                    id={restSubtitleId}
                    type="text"
                    value={draftMenu.subtitle}
                    onChange={(e) =>
                      setDraftMenu((prev) => ({ ...prev, subtitle: e.target.value }))
                    }
                    className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
                  />
                </div>
                <div className="md:col-span-2">
                  <label
                    htmlFor={footerNoteId}
                    className="block text-[11px] font-medium text-muted mb-1"
                  >
                    Nota del footer
                  </label>
                  <input
                    id={footerNoteId}
                    type="text"
                    value={draftMenu.footerNote}
                    onChange={(e) =>
                      setDraftMenu((prev) => ({ ...prev, footerNote: e.target.value }))
                    }
                    className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-line/70 grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={currencyId}
                    className="block text-[11px] font-medium text-muted mb-1"
                  >
                    Moneda
                  </label>
                  <select
                    id={currencyId}
                    value={draftMenu.currency}
                    onChange={(e) =>
                      setDraftMenu((prev) => ({ ...prev, currency: e.target.value }))
                    }
                    className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
                  >
                    {CURRENCY_OPTIONS.map((option) => (
                      <option key={option.code} value={option.code}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor={localeId}
                    className="block text-[11px] font-medium text-muted mb-1"
                  >
                    Formato regional
                  </label>
                  <select
                    id={localeId}
                    value={draftMenu.locale}
                    onChange={(e) =>
                      setDraftMenu((prev) => ({ ...prev, locale: e.target.value }))
                    }
                    className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
                  >
                    {LOCALE_OPTIONS.map((option) => (
                      <option key={option.code} value={option.code}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2 flex items-center gap-2">
                  <input
                    id={decimalsId}
                    type="checkbox"
                    checked={Boolean(draftMenu.showDecimals)}
                    onChange={(e) =>
                      setDraftMenu((prev) => ({ ...prev, showDecimals: e.target.checked }))
                    }
                    className="h-3.5 w-3.5 accent-terracotta cursor-pointer"
                  />
                  <label htmlFor={decimalsId} className="text-xs text-ink cursor-pointer select-none">
                    Mostrar decimales en precios (ej. 12,50)
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-line/70 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-muted">
                    Paleta de la carta pública
                  </span>
                  <div className="flex items-center gap-2">
                    <label htmlFor={accentColorId} className="text-[11px] text-muted">
                      Acento:
                    </label>
                    <input
                      id={accentColorId}
                      type="color"
                      value={currentAccentHex}
                      onChange={(e) => handleCustomAccentChange(e.target.value)}
                      className="h-6 w-8 rounded border border-line bg-cream cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected = activePresetId === preset.id
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectThemePreset(preset)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-ink bg-ink text-cream'
                            : 'border-line bg-cream text-ink hover:border-ink/40'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-black/15"
                          style={{ backgroundColor: preset.colors.terracotta }}
                          aria-hidden="true"
                        />
                        <span>{preset.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Add new category */}
        <section className="rounded-2xl border border-line bg-paper p-4">
          <h2 className="font-serif text-base font-semibold text-ink mb-3">
            Nueva categoría
          </h2>
          <form
            onSubmit={handleAddCategory}
            className="grid grid-cols-1 md:grid-cols-2 gap-2.5"
          >
            <div>
              <label htmlFor={newCatNameId} className="sr-only">
                Nombre de la nueva categoría
              </label>
              <input
                id={newCatNameId}
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Nombre (ej. Cafetería, Vinos)"
                className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor={newCatDescId} className="sr-only">
                Descripción de la nueva categoría
              </label>
              <input
                id={newCatDescId}
                type="text"
                value={newCategoryDesc}
                onChange={(e) => setNewCategoryDesc(e.target.value)}
                placeholder="Descripción breve (opcional)"
                className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-terracotta px-3.5 py-2 text-xs font-medium text-paper hover:bg-ink transition-colors cursor-pointer"
              >
                + Agregar
              </button>
            </div>
          </form>
        </section>

        {/* Editable categories and dishes */}
        <section className="space-y-4">
          {draftMenu.categories.map((cat, catIndex) => {
            const isExpanded = expandedCats[cat.id] ?? true
            const isEditingThisCat = editingCategoryId === cat.id
            const soldOutCount = cat.items.filter((item) => item.isAvailable === false).length

            return (
              <div
                key={cat.id}
                className="rounded-2xl border border-line bg-paper overflow-hidden"
              >
                {/* Category header */}
                <div className="p-4 border-b border-line/70">
                  {isEditingThisCat ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        <div>
                          <label htmlFor={editCatNameId} className="sr-only">
                            Nombre de la categoría
                          </label>
                          <input
                            id={editCatNameId}
                            type="text"
                            value={categoryDraft.name}
                            onChange={(e) =>
                              setCategoryDraft((prev) => ({ ...prev, name: e.target.value }))
                            }
                            placeholder="Nombre de la categoría"
                            className="w-full rounded-xl border border-line bg-cream px-3 py-1.5 text-xs font-medium text-ink outline-none focus:border-terracotta"
                          />
                        </div>
                        <div>
                          <label htmlFor={editCatDescId} className="sr-only">
                            Descripción de la categoría
                          </label>
                          <input
                            id={editCatDescId}
                            type="text"
                            value={categoryDraft.description}
                            onChange={(e) =>
                              setCategoryDraft((prev) => ({
                                ...prev,
                                description: e.target.value,
                              }))
                            }
                            placeholder="Descripción breve"
                            className="w-full rounded-xl border border-line bg-cream px-3 py-1.5 text-xs text-ink outline-none focus:border-terracotta"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingCategoryId(null)}
                          className="rounded-lg px-2.5 py-1 text-xs text-muted hover:text-ink cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveCategoryEdit(cat.id)}
                          className="rounded-lg bg-ink px-3 py-1 text-xs font-medium text-cream hover:bg-terracotta transition-colors cursor-pointer"
                        >
                          Aplicar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCats((prev) => ({
                            ...prev,
                            [cat.id]: !isExpanded,
                          }))
                        }
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-lg font-semibold text-ink truncate">
                            {cat.name}
                          </h3>
                          <span className="rounded-full bg-cream border border-line px-2 py-0.5 text-[10px] font-medium text-muted tabular-nums">
                            {cat.items.length}
                          </span>
                          {soldOutCount > 0 && (
                            <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-medium text-terracotta tabular-nums">
                              {soldOutCount} {soldOutCount === 1 ? 'agotado' : 'agotados'}
                            </span>
                          )}
                        </div>
                        {cat.description && (
                          <p className="text-xs text-muted mt-0.5 line-clamp-1">
                            {cat.description}
                          </p>
                        )}
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveCategory(catIndex, -1)}
                          disabled={catIndex === 0}
                          title="Subir categoría"
                          aria-label={`Subir categoría ${cat.name}`}
                          className="rounded-lg px-2 py-1 text-xs text-muted hover:bg-cream hover:text-ink disabled:opacity-30 cursor-pointer"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveCategory(catIndex, 1)}
                          disabled={catIndex === draftMenu.categories.length - 1}
                          title="Bajar categoría"
                          aria-label={`Bajar categoría ${cat.name}`}
                          className="rounded-lg px-2 py-1 text-xs text-muted hover:bg-cream hover:text-ink disabled:opacity-30 cursor-pointer"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEditCategory(cat)}
                          className="rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-cream hover:text-ink transition-colors cursor-pointer"
                        >
                          Editar
                        </button>
                        {confirmDeleteCatId === cat.id ? (
                          <div className="flex items-center gap-1 rounded-lg bg-red-50 px-2 py-0.5 border border-red-200">
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="text-[11px] font-semibold text-red-700 cursor-pointer"
                            >
                              Borrar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCatId(null)}
                              className="text-[11px] text-muted cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCatId(cat.id)}
                            className="rounded-lg px-2 py-1 text-xs text-muted hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                          >
                            Borrar
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dishes in category */}
                {isExpanded && (
                  <div className="p-4 space-y-3">
                    {cat.items.length === 0 && addingDishCatId !== cat.id && (
                      <p className="text-xs italic text-muted">
                        Esta categoría aún no tiene platos.
                      </p>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {cat.items.map((dish, dishIndex) => {
                        const isAvailable = dish.isAvailable !== false
                        const isEditingThisDish =
                          editingDish?.categoryId === cat.id &&
                          editingDish?.dishId === dish.id
                        const isConfirmingDelete =
                          confirmDeleteDish?.categoryId === cat.id &&
                          confirmDeleteDish?.dishId === dish.id

                        if (isEditingThisDish) {
                          return (
                            <div key={dish.id} className="md:col-span-2">
                              <DishEditorForm
                                initialValue={dish}
                                pricingConfig={pricingConfig}
                                submitLabel="Actualizar plato"
                                onCancel={() => setEditingDish(null)}
                                onSubmit={(payload) =>
                                  handleUpdateDish(cat.id, dish.id, payload)
                                }
                              />
                            </div>
                          )
                        }

                        return (
                          <div
                            key={dish.id}
                            className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition-colors ${
                              isAvailable
                                ? 'border-line bg-cream/65'
                                : 'border-line/70 bg-cream/35 opacity-75'
                            }`}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h4
                                  className={`font-serif text-sm font-semibold leading-snug ${
                                    isAvailable ? 'text-ink' : 'text-muted'
                                  }`}
                                >
                                  {dish.name}
                                </h4>
                                <span
                                  className={`shrink-0 text-xs font-semibold tabular-nums ${
                                    isAvailable ? 'text-terracotta' : 'text-muted line-through'
                                  }`}
                                >
                                  {formatPrice(dish.price, pricingConfig)}
                                </span>
                              </div>
                              {dish.description && (
                                <p className="mt-1 text-[11px] text-muted line-clamp-2 leading-relaxed">
                                  {dish.description}
                                </p>
                              )}
                              {dish.tags?.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {dish.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="rounded-full border border-line bg-paper px-2 py-0.5 text-[10px] text-muted"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line/60">
                              <button
                                type="button"
                                onClick={() => handleToggleDishAvailability(cat.id, dish.id)}
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border transition-colors cursor-pointer ${
                                  isAvailable
                                    ? 'border-sage/30 bg-sage-soft text-sage hover:border-sage/60'
                                    : 'border-line bg-paper text-muted hover:text-ink'
                                }`}
                              >
                                {isAvailable ? 'Disponible' : 'Agotado'}
                              </button>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleMoveDish(cat.id, dishIndex, -1)}
                                  disabled={dishIndex === 0}
                                  title="Subir plato"
                                  aria-label={`Subir ${dish.name}`}
                                  className="rounded px-1.5 py-0.5 text-[11px] text-muted hover:bg-paper hover:text-ink disabled:opacity-30 cursor-pointer"
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMoveDish(cat.id, dishIndex, 1)}
                                  disabled={dishIndex === cat.items.length - 1}
                                  title="Bajar plato"
                                  aria-label={`Bajar ${dish.name}`}
                                  className="rounded px-1.5 py-0.5 text-[11px] text-muted hover:bg-paper hover:text-ink disabled:opacity-30 cursor-pointer"
                                >
                                  ↓
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAddingDishCatId(null)
                                    setConfirmDeleteDish(null)
                                    setEditingDish({ categoryId: cat.id, dishId: dish.id })
                                  }}
                                  className="text-[11px] font-medium text-ink hover:text-terracotta transition-colors cursor-pointer"
                                >
                                  Editar
                                </button>

                                {isConfirmingDelete ? (
                                  <span className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-1.5 py-0.5 border border-red-200">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteDish(cat.id, dish.id)}
                                      className="text-[10px] font-semibold text-red-700 cursor-pointer"
                                    >
                                      Borrar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteDish(null)}
                                      className="text-[10px] text-muted cursor-pointer"
                                    >
                                      No
                                    </button>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDeleteDish({ categoryId: cat.id, dishId: dish.id })
                                    }
                                    className="text-[11px] text-muted hover:text-red-700 transition-colors cursor-pointer"
                                  >
                                    Eliminar
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {addingDishCatId === cat.id ? (
                      <DishEditorForm
                        initialValue={EMPTY_DISH_FORM}
                        pricingConfig={pricingConfig}
                        submitLabel="Agregar plato"
                        onCancel={() => setAddingDishCatId(null)}
                        onSubmit={(payload) => handleAddDish(cat.id, payload)}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDish(null)
                          setConfirmDeleteDish(null)
                          setAddingDishCatId(cat.id)
                        }}
                        className="w-full rounded-xl border border-dashed border-line py-2 text-xs font-medium text-muted hover:border-terracotta/60 hover:text-terracotta transition-colors cursor-pointer"
                      >
                        + Agregar plato en {cat.name}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </section>

        {/* Live preview */}
        <section aria-labelledby="live-preview-heading" className="pt-6 border-t border-line">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta">
                En tiempo real
              </span>
              <h2
                id="live-preview-heading"
                className="font-serif text-xl font-semibold text-ink"
              >
                Vista Previa en vivo
              </h2>
            </div>
            <span className="rounded-full border border-line bg-paper px-3 py-1 text-[11px] text-muted">
              {hasUnsavedChanges ? 'Mostrando borrador actual' : 'Sincronizada'}
            </span>
          </div>

          <div className="rounded-3xl border border-line bg-paper p-2 md:p-3 shadow-sm overflow-hidden">
            <div className="rounded-2xl border border-line/70 overflow-hidden">
              <MenuView menu={draftMenu} isPreview />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

