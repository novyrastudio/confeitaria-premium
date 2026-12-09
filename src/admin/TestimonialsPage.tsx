import { errorMessage } from '../lib/errors'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { deleteTestimonial, saveTestimonial } from '../services/api'
import { useStore } from '../hooks/useStore'
import type { Testimonial } from '../types'

interface Draft {
  id?: string
  author: string
  text: string
  is_fictional: boolean
  is_active: boolean
}

export default function TestimonialsPage() {
  // Logado como admin, a lista traz também os depoimentos inativos.
  const { testimonials, refresh, loading } = useStore()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [pageError, setPageError] = useState('')

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!draft) return
    setError('')
    if (draft.author.trim().length < 2) return setError('Informe o nome de quem escreveu.')
    if (draft.text.trim().length < 5) return setError('Escreva o depoimento.')
    setSaving(true)
    try {
      await saveTestimonial({
        id: draft.id,
        author: draft.author.trim(),
        text: draft.text.trim(),
        is_fictional: draft.is_fictional,
        is_active: draft.is_active,
      })
      await refresh()
      setDraft(null)
    } catch (err) {
      setError(errorMessage(err, 'Não foi possível salvar.'))
    } finally {
      setSaving(false)
    }
  }

  async function remove(t: Testimonial) {
    if (!window.confirm('Excluir este depoimento?')) return
    setPageError('')
    try {
      await deleteTestimonial(t.id)
      await refresh()
    } catch (err) {
      setPageError(errorMessage(err, 'Não foi possível excluir.'))
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-5xl font-semibold">Depoimentos</h1>
        <button type="button" className="btn btn-dark" onClick={() => { setError(''); setDraft({ author: '', text: '', is_fictional: false, is_active: true }) }}>
          <Plus size={16} /> Novo depoimento
        </button>
      </div>
      <p className="mt-3 max-w-xl text-sm text-cafe/70">Publique apenas depoimentos reais de clientes. Exemplos de demonstração ficam identificados como fictícios no site.</p>
      {pageError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{pageError}</p>}

      <ul className="mt-6 space-y-3">
        {loading && <li className="skeleton h-20" />}
        {!loading && testimonials.length === 0 && (
          <li className="rounded-2xl border border-dashed border-cafe/30 p-8 text-center text-sm text-cafe/70">Nenhum depoimento cadastrado.</li>
        )}
        {testimonials.map((t) => (
          <li key={t.id} className="card-admin flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-relaxed">{t.text}</p>
              <p className="mt-2 text-xs text-cafe/60">
                {t.author} {t.is_fictional && '· fictício'} {!t.is_active && '· oculto'}
              </p>
            </div>
            <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-baunilha" aria-label="Editar depoimento"
              onClick={() => { setError(''); setDraft({ id: t.id, author: t.author, text: t.text, is_fictional: t.is_fictional, is_active: t.is_active }) }}>
              <Pencil size={18} />
            </button>
            <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full text-red-800 hover:bg-red-50" aria-label="Excluir depoimento" onClick={() => void remove(t)}>
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-chocolate/60 md:items-center md:p-6" onClick={() => setDraft(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg space-y-5 rounded-t-3xl bg-creme p-6 md:rounded-3xl md:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-semibold">{draft.id ? 'Editar depoimento' : 'Novo depoimento'}</h2>
              <button type="button" onClick={() => setDraft(null)} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-baunilha" aria-label="Fechar"><X size={20} /></button>
            </div>
            <div>
              <label className="label" htmlFor="t-author">Nome do cliente</label>
              <input id="t-author" className="input" value={draft.author} onChange={(e) => setDraft({ ...draft, author: e.target.value })} required maxLength={80} />
            </div>
            <div>
              <label className="label" htmlFor="t-text">Depoimento</label>
              <textarea id="t-text" rows={4} className="input" value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} required maxLength={500} />
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5 accent-[#C49A36]" checked={draft.is_active} onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })} />
                Exibir no site
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5 accent-[#C49A36]" checked={draft.is_fictional} onChange={(e) => setDraft({ ...draft, is_fictional: e.target.checked })} />
                É um exemplo fictício
              </label>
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
