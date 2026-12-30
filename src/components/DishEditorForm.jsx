import { useState } from 'react'
import { SUGGESTED_TAGS } from '../data/defaultMenu'
import {
  addUniqueTag,
  mergeDishTagOptions,
  toggleTagInList,
  validateDishInput,
} from '../domain/menuValidation'

export default function DishEditorForm({ initialValue, onSubmit, onCancel, submitLabel }) {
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
      tags: toggleTagInList(prev.tags, tag),
    }))
  }

  const handleAddCustomTag = () => {
    if (!customTag.trim()) return
    setForm((prev) => ({ ...prev, tags: addUniqueTag(prev.tags, customTag) }))
    setCustomTag('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validation = validateDishInput(form)
    if (!validation.valid) {
      setError(validation.error)
      return
    }
    onSubmit(validation.data)
  }

  const allTagOptions = mergeDishTagOptions(SUGGESTED_TAGS, form.tags)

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
