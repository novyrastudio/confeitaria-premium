import { errorMessage } from '../lib/errors'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { slugify } from '../lib/format'
import { deleteCategory, saveCategory } from '../services/api'
import { useStore } from '../hooks/useStore'
import type { Category } from '../types'
import ImageUpload from './ImageUpload'

interface Draft {
  id?: string
  name: string
  image_url: string | null
  position: string
}

export default function CategoriesPage() {
  const { categories, refresh, loading } = useStore()
  const managedCategories = categories.filter((c) => !c.id.startsWith('demo-'))
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [pageError, setPageError] = useState('')

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!draft) return
    setError('')
    const name = draft.name.trim()
    if (name.length < 2) return setError('Informe o nome da categoria.')
    const position = Number.parseInt(draft.position, 10)
    setSaving(true)
    try {
      await saveCategory({
        id: draft.id,
        name,
        slug: slugify(name) || `categoria-${Date.now()}`,
        image_url: draft.image_url,
        position: Number.isFinite(position) ? position : 0,
      })
      await refresh()
      setDraft(null)
    } catch (err) {
      const msg = errorMessage(err, 'Não foi possível salvar.')
      setError(msg.includes('duplicate') ? 'Já existe uma categoria com esse nome.' : msg)
    } finally {
      setSaving(false)
    }
  }

  async function remove(c: Category) {
    if (!window.confirm(`Excluir a categoria "${c.name}"? Os produtos dela ficarão sem categoria.`)) return
    setPageError('')
    try {
      await deleteCategory(c.id)
      await refresh()
    } catch (err) {
      setPageError(errorMessage(err, 'Não foi possível excluir.'))
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-5xl font-semibold">Categorias</h1>
        <button type="button" className="btn btn-dark" onClick={() => { setError(''); setDraft({ name: '', image_url: null, position: String(managedCategories.length + 1) }) }}>
          <Plus size={16} /> Nova categoria
        </button>
      </div>
      {pageError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{pageError}</p>}

      <ul className="mt-6 space-y-3">
        {loading && <li className="skeleton h-16" />}
        {!loading && managedCategories.length === 0 && (
          <li className="rounded-2xl border border-dashed border-cafe/30 p-8 text-center text-sm text-cafe/70">Nenhuma categoria ainda.</li>
        )}
        {managedCategories.map((c) => (
          <li key={c.id} className="card-admin flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-baunilha">
              {c.image_url && <img src={c.image_url} alt="" className="h-full w-full object-cover" loading="lazy" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{c.name}</p>
              <p className="text-xs text-cafe/60">Posição {c.position}</p>
            </div>
            <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-baunilha" aria-label={`Editar ${c.name}`}
              onClick={() => { setError(''); setDraft({ id: c.id, name: c.name, image_url: c.image_url, position: String(c.position) }) }}>
              <Pencil size={18} />
            </button>
            <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full text-red-800 hover:bg-red-50" aria-label={`Excluir ${c.name}`} onClick={() => void remove(c)}>
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-chocolate/60 md:items-center md:p-6" onClick={() => setDraft(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg space-y-5 rounded-t-3xl bg-creme p-6 md:rounded-3xl md:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-semibold">{draft.id ? 'Editar categoria' : 'Nova categoria'}</h2>
              <button type="button" onClick={() => setDraft(null)} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-baunilha" aria-label="Fechar"><X size={20} /></button>
            </div>
            <ImageUpload label="Imagem da categoria" folder="categories" value={draft.image_url} onChange={(url) => setDraft({ ...draft, image_url: url })} />
            <div>
              <label className="label" htmlFor="c-name">Nome</label>
              <input id="c-name" className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required maxLength={60} />
            </div>
            <div>
              <label className="label" htmlFor="c-pos">Ordem de exibição</label>
              <input id="c-pos" className="input" inputMode="numeric" value={draft.position} onChange={(e) => setDraft({ ...draft, position: e.target.value })} />
            </div>
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn btn-dark flex-1">{saving ? 'Salvando…' : 'Salvar'}</button>
              <button type="button" className="btn btn-outline" onClick={() => setDraft(null)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
