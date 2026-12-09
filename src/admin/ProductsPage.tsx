import { errorMessage } from '../lib/errors'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { brl, parseMoney } from '../lib/format'
import { deleteProduct, saveProduct } from '../services/api'
import { useStore } from '../hooks/useStore'
import type { Product } from '../types'
import ImageUpload from './ImageUpload'

interface Draft {
  id?: string
  name: string
  description: string
  price: string
  price_is_demo: boolean
  category_id: string
  image_url: string | null
  is_featured: boolean
  is_available: boolean
  variations: { name: string; price_delta: string }[]
}

const empty: Draft = {
  name: '',
  description: '',
  price: '',
  price_is_demo: false,
  category_id: '',
  image_url: null,
  is_featured: false,
  is_available: true,
  variations: [],
}

function toDraft(p: Product): Draft {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: String(p.price).replace('.', ','),
    price_is_demo: p.price_is_demo,
    category_id: p.category_id ?? '',
    image_url: p.image_url,
    is_featured: p.is_featured,
    is_available: p.is_available,
    variations: p.variations.map((v) => ({ name: v.name, price_delta: String(v.price_delta).replace('.', ',') })),
  }
}

export default function ProductsPage() {
  const { products, categories, refresh, loading } = useStore()
  const managedProducts = products.filter((p) => !p.id.startsWith('demo-product-'))
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [pageError, setPageError] = useState('')
  const [q, setQ] = useState('')

  const shown = managedProducts.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))

  function patch(p: Partial<Draft>) {
    setDraft((d) => (d ? { ...d, ...p } : d))
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!draft) return
    setError('')
    const price = parseMoney(draft.price)
    if (draft.name.trim().length < 2) return setError('Informe o nome do produto.')
    if (price === null) return setError('Informe um preço válido (ex.: 12,50).')
    setSaving(true)
    try {
      await saveProduct({
        id: draft.id,
        name: draft.name.trim(),
        description: draft.description.trim(),
        price,
        price_is_demo: draft.price_is_demo,
        category_id: draft.category_id || null,
        image_url: draft.image_url,
        is_featured: draft.is_featured,
        is_available: draft.is_available,
        variations: draft.variations
          .filter((v) => v.name.trim())
          .map((v) => ({ name: v.name.trim(), price_delta: parseMoney(v.price_delta) ?? 0 })),
      })
      await refresh()
      setDraft(null)
    } catch (err) {
      setError(errorMessage(err, 'Não foi possível salvar.'))
    } finally {
      setSaving(false)
    }
  }

  async function toggleAvailable(p: Product) {
    setPageError('')
    try {
      await saveProduct({ ...p, is_available: !p.is_available })
      await refresh()
    } catch (err) {
      setPageError(errorMessage(err, 'Não foi possível atualizar.'))
    }
  }

  async function remove(p: Product) {
    if (!window.confirm(`Excluir "${p.name}"? Essa ação não pode ser desfeita.`)) return
    setPageError('')
    try {
      await deleteProduct(p.id)
      await refresh()
    } catch (err) {
      setPageError(errorMessage(err, 'Não foi possível excluir.'))
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-5xl font-semibold">Produtos</h1>
        <button type="button" className="btn btn-dark" onClick={() => { setError(''); setDraft({ ...empty }) }}>
          <Plus size={16} /> Novo produto
        </button>
      </div>

      <label className="mt-6 block max-w-xs">
        <span className="sr-only">Buscar produto</span>
        <input className="input" type="search" placeholder="Buscar produto…" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {pageError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{pageError}</p>}

      <ul className="mt-6 space-y-3">
        {loading && <li className="skeleton h-20" />}
        {!loading && shown.length === 0 && (
          <li className="rounded-2xl border border-dashed border-cafe/30 p-8 text-center text-sm text-cafe/70">
            {managedProducts.length === 0 ? 'Nenhum produto cadastrado no Supabase. Execute o seed demonstrativo ou toque em “Novo produto” para começar.' : 'Nenhum produto encontrado.'}
          </li>
        )}
        {shown.map((p) => (
          <li key={p.id} className="card-admin flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-baunilha">
              {p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" loading="lazy" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {p.name} {p.is_featured && <span className="ml-1 rounded-full bg-mostarda/30 px-2 py-0.5 text-[10px] uppercase">Destaque</span>}
              </p>
              <p className="text-sm text-cafe/70">
                {brl(p.price)}
                {p.price_is_demo && <span className="ml-1 rounded-full bg-mostarda/30 px-2 py-0.5 text-[10px] uppercase">Preço demonstrativo</span>}
                {' · '}{categories.find((c) => c.id === p.category_id)?.name ?? 'Sem categoria'}
              </p>
              <label className="mt-1 inline-flex cursor-pointer items-center gap-2 text-xs">
                <input type="checkbox" checked={p.is_available} onChange={() => void toggleAvailable(p)} className="h-4 w-4 accent-[#C49A36]" />
                {p.is_available ? 'Disponível' : 'Indisponível'}
              </label>
            </div>
            <div className="flex gap-1">
              <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-baunilha" onClick={() => { setError(''); setDraft(toDraft(p)) }} aria-label={`Editar ${p.name}`}>
                <Pencil size={18} />
              </button>
              <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full text-red-800 hover:bg-red-50" onClick={() => void remove(p)} aria-label={`Excluir ${p.name}`}>
                <Trash2 size={18} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-chocolate/60 md:items-center md:p-6" onClick={() => setDraft(null)}>
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[94vh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-t-3xl bg-creme p-6 md:rounded-3xl md:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-semibold">{draft.id ? 'Editar produto' : 'Novo produto'}</h2>
              <button type="button" onClick={() => setDraft(null)} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-baunilha" aria-label="Fechar">
                <X size={20} />
              </button>
            </div>

            <ImageUpload label="Foto do produto" folder="products" value={draft.image_url} onChange={(url) => patch({ image_url: url })} />

            <div>
              <label className="label" htmlFor="p-name">Nome</label>
              <input id="p-name" className="input" value={draft.name} onChange={(e) => patch({ name: e.target.value })} required maxLength={120} />
            </div>
            <div>
              <label className="label" htmlFor="p-desc">Descrição</label>
              <textarea id="p-desc" rows={3} className="input" value={draft.description} onChange={(e) => patch({ description: e.target.value })} maxLength={600} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="p-price">Preço (R$)</label>
                <input id="p-price" className="input" inputMode="decimal" placeholder="12,00" value={draft.price} onChange={(e) => patch({ price: e.target.value })} required />
              </div>
              <div>
                <label className="label" htmlFor="p-cat">Categoria</label>
                <select id="p-cat" className="input" value={draft.category_id} onChange={(e) => patch({ category_id: e.target.value })}>
                  <option value="">Sem categoria</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset className="rounded-xl border border-cafe/15 p-4">
              <legend className="label px-1">Variações (opcional)</legend>
              <p className="mb-3 text-xs text-cafe/60">Ex.: tamanhos. Informe quanto cada opção soma ao preço base (0 se não muda).</p>
              <div className="space-y-2">
                {draft.variations.map((v, i) => (
                  <div key={i} className="flex gap-2">
                    <input className="input" placeholder="Nome (ex.: Grande)" aria-label="Nome da variação" value={v.name}
                      onChange={(e) => patch({ variations: draft.variations.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                    <input className="input max-w-28" inputMode="decimal" placeholder="+ R$" aria-label="Valor adicional" value={v.price_delta}
                      onChange={(e) => patch({ variations: draft.variations.map((x, j) => (j === i ? { ...x, price_delta: e.target.value } : x)) })} />
                    <button type="button" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full hover:bg-red-50" aria-label="Remover variação"
                      onClick={() => patch({ variations: draft.variations.filter((_, j) => j !== i) })}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" className="btn btn-outline mt-3 !py-2" onClick={() => patch({ variations: [...draft.variations, { name: '', price_delta: '0' }] })}>
                <Plus size={14} /> Adicionar variação
              </button>
            </fieldset>

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5 accent-[#C49A36]" checked={draft.is_available} onChange={(e) => patch({ is_available: e.target.checked })} />
                Disponível para pedido
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5 accent-[#C49A36]" checked={draft.price_is_demo} onChange={(e) => patch({ price_is_demo: e.target.checked })} />
                Preço demonstrativo
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5 accent-[#C49A36]" checked={draft.is_featured} onChange={(e) => patch({ is_featured: e.target.checked })} />
                Produto em destaque
              </label>
            </div>
            {draft.is_featured && <p className="text-xs text-cafe/60">Na seção de destaque aparece o produto marcado mais recente.</p>}

            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn btn-dark flex-1">{saving ? 'Salvando…' : 'Salvar produto'}</button>
              <button type="button" className="btn btn-outline" onClick={() => setDraft(null)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
