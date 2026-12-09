import { useMemo, useState } from 'react'
import { SUGGESTED_TAGS } from '../data/defaultMenu'
import MenuView from './MenuView'

const createId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

const EMPTY_DISH_FORM = {
  name: '',
  description: '',
  price: '',
  tags: [],
}

function DishEditorForm({ initialValue, onSubmit, onCancel, submitLabel }) {
  const [form, setForm] = useState(() => ({
    name: initialValue?.name ?? '',
    description: initialValue?.description ?? '',
    price: initialValue?.price !== undefined ? String(initialValue.price) : '',
    tags: initialValue?.tags ?? [],
  }))
  const [customTag, setCustomTag] = useState('')
  const [error, setError] = useState('')

  const toggleTag = (tag) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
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
    const numericPrice = Number(form.price)
    if (!cleanName) {
      setError('El nombre del plato es obligatorio.')
      return
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0 || form.price.trim() === '') {
      setError('Ingresá un precio válido.')
      return
    }
    onSubmit({
      name: cleanName,
      description: form.description.trim(),
      price: Math.round(numericPrice),
      tags: form.tags,
    })
  }

  const allTagOptions = Array.from(new Set([...SUGGESTED_TAGS, ...form.tags]))

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-terracotta/35 bg-cream p-3.5 space-y-3"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-muted mb-1">
            Nombre del plato *
          </label>
          <input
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
          <label className="block text-[11px] font-medium text-muted mb-1">
            Precio ($) *
          </label>
          <input
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={form.price}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, price: e.target.value }))
              if (error) setError('')
            }}
            placeholder="14500"
            className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink tabular-nums outline-none focus:border-terracotta"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-muted mb-1">
          Descripción
        </label>
        <textarea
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
            const active = form.tags.includes(tag)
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
          <input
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

export default function AdminView({ menu, onSaveMenu }) {
  const [draftMenu, setDraftMenu] = useState(() => structuredClone(menu))
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryDesc, setNewCategoryDesc] = useState('')
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [categoryDraft, setCategoryDraft] = useState({ name: '', description: '' })
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState(null)

  const [addingDishCatId, setAddingDishCatId] = useState(null)
  const [editingDish, setEditingDish] = useState(null) // { categoryId, dishId }
  const [expandedCats, setExpandedCats] = useState(() =>
    Object.fromEntries((menu?.categories ?? []).map((c) => [c.id, true])),
  )
  const [showGeneralInfo, setShowGeneralInfo] = useState(false)

  const [saveStatus, setSaveStatus] = useState('idle') // 'idle' | 'saving' | 'saved' | 'error'
  const [saveMessage, setSaveMessage] = useState('')

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draftMenu) !== JSON.stringify(menu),
    [draftMenu, menu],
  )

  const handleSave = async () => {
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
      setTimeout(() => {
        setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev))
      }, 3500)
    } catch {
      setSaveStatus('error')
      setSaveMessage('No se pudo guardar. Revisá la conexión e intentá otra vez.')
    }
  }

  const handleDownloadJson = () => {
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
    setTimeout(() => {
      setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev))
    }, 4000)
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

  const handleDeleteDish = (catId, dishId) => {
    setDraftMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId
          ? { ...c, items: c.items.filter((item) => item.id !== dishId) }
          : c,
      ),
    }))
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <div className="max-w-md mx-auto md:max-w-2xl px-4 py-6 space-y-6">
        {/* Cabecera y acciones principales del editor */}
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

        {/* Información general del restaurante */}
        <section className="rounded-2xl border border-line bg-paper overflow-hidden">
          <button
            type="button"
            onClick={() => setShowGeneralInfo((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-cream/50 transition-colors cursor-pointer"
          >
            <div>
              <h2 className="font-serif text-base font-semibold text-ink">
                Identidad de la carta
              </h2>
              <p className="text-[11px] text-muted">
                {draftMenu.restaurantName} · Editar nombre, bajada y nota al pie
              </p>
            </div>
            <span className="text-xs text-muted">{showGeneralInfo ? 'Ocultar' : 'Editar'}</span>
          </button>

          {showGeneralInfo && (
            <div className="px-4 pb-4 pt-2 border-t border-line grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-muted mb-1">
                  Nombre del lugar
                </label>
                <input
                  type="text"
                  value={draftMenu.restaurantName}
                  onChange={(e) =>
                    setDraftMenu((prev) => ({ ...prev, restaurantName: e.target.value }))
                  }
                  className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-muted mb-1">
                  Subtítulo editorial
                </label>
                <input
                  type="text"
                  value={draftMenu.subtitle}
                  onChange={(e) =>
                    setDraftMenu((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                  className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-muted mb-1">
                  Nota del footer
                </label>
                <input
                  type="text"
                  value={draftMenu.footerNote}
                  onChange={(e) =>
                    setDraftMenu((prev) => ({ ...prev, footerNote: e.target.value }))
                  }
                  className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
                />
              </div>
            </div>
          )}
        </section>

        {/* Agregar nueva categoría */}
        <section className="rounded-2xl border border-line bg-paper p-4">
          <h2 className="font-serif text-base font-semibold text-ink mb-3">
            Nueva categoría
          </h2>
          <form
            onSubmit={handleAddCategory}
            className="grid grid-cols-1 md:grid-cols-2 gap-2.5"
          >
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Nombre (ej. Cafetería, Vinos)"
              className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-terracotta"
            />
            <div className="flex items-center gap-2">
              <input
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

        {/* Listado editable de categorías y platos */}
        <section className="space-y-4">
          {draftMenu.categories.map((cat, catIndex) => {
            const isExpanded = expandedCats[cat.id] ?? true
            const isEditingThisCat = editingCategoryId === cat.id

            return (
              <div
                key={cat.id}
                className="rounded-2xl border border-line bg-paper overflow-hidden"
              >
                {/* Cabecera de la categoría */}
                <div className="p-4 border-b border-line/70">
                  {isEditingThisCat ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={categoryDraft.name}
                          onChange={(e) =>
                            setCategoryDraft((prev) => ({ ...prev, name: e.target.value }))
                          }
                          placeholder="Nombre de la categoría"
                          className="w-full rounded-xl border border-line bg-cream px-3 py-1.5 text-xs font-medium text-ink outline-none focus:border-terracotta"
                        />
                        <input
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
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-lg font-semibold text-ink truncate">
                            {cat.name}
                          </h3>
                          <span className="rounded-full bg-cream border border-line px-2 py-0.5 text-[10px] font-medium text-muted tabular-nums">
                            {cat.items.length}
                          </span>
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
                          className="rounded-lg px-2 py-1 text-xs text-muted hover:bg-cream hover:text-ink disabled:opacity-30 cursor-pointer"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveCategory(catIndex, 1)}
                          disabled={catIndex === draftMenu.categories.length - 1}
                          title="Bajar categoría"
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

                {/* Platos de la categoría */}
                {isExpanded && (
                  <div className="p-4 space-y-3">
                    {cat.items.length === 0 && addingDishCatId !== cat.id && (
                      <p className="text-xs italic text-muted">
                        Esta categoría aún no tiene platos.
                      </p>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {cat.items.map((dish) => {
                        const isEditingThisDish =
                          editingDish?.categoryId === cat.id &&
                          editingDish?.dishId === dish.id

                        if (isEditingThisDish) {
                          return (
                            <div key={dish.id} className="md:col-span-2">
                              <DishEditorForm
                                initialValue={dish}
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
                            className="rounded-xl border border-line bg-cream/65 p-3 flex flex-col justify-between gap-2.5"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-serif text-sm font-semibold text-ink leading-snug">
                                  {dish.name}
                                </h4>
                                <span className="shrink-0 text-xs font-semibold tabular-nums text-terracotta">
                                  ${new Intl.NumberFormat('es-AR').format(Number(dish.price) || 0)}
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

                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-line/60">
                              <button
                                type="button"
                                onClick={() => {
                                  setAddingDishCatId(null)
                                  setEditingDish({ categoryId: cat.id, dishId: dish.id })
                                }}
                                className="text-[11px] font-medium text-ink hover:text-terracotta transition-colors cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDish(cat.id, dish.id)}
                                className="text-[11px] text-muted hover:text-red-700 transition-colors cursor-pointer"
                              >
                                Eliminar
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {addingDishCatId === cat.id ? (
                      <DishEditorForm
                        initialValue={EMPTY_DISH_FORM}
                        submitLabel="Agregar plato"
                        onCancel={() => setAddingDishCatId(null)}
                        onSubmit={(payload) => handleAddDish(cat.id, payload)}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDish(null)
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

        {/* Vista Previa en vivo */}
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
