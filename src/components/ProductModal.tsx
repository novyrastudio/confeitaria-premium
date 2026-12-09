import { useEffect, useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { brl } from '../lib/format'
import { sizedImage } from '../lib/image'
import { useCart } from '../hooks/useCart'
import ProductImage from './ProductImage'

export default function ProductModal() {
  const { detail, showProduct, addItem } = useCart()
  const [variation, setVariation] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [note, setNote] = useState('')

  useEffect(() => {
    setVariation(detail?.variations[0]?.name ?? '')
    setQuantity(1)
    setNote('')
  }, [detail])

  useEffect(() => {
    if (!detail) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && showProduct(null)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [detail, showProduct])

  if (!detail) return null

  const delta = detail.variations.find((v) => v.name === variation)?.price_delta ?? 0
  const unit = detail.price + delta

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-chocolate/70 p-0 md:items-center md:p-6" onClick={() => showProduct(null)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={detail.name}
        onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-4xl animate-fadeUp overflow-y-auto rounded-t-2xl bg-creme md:grid-cols-2 md:rounded-2xl"
      >
        <button
          type="button"
          onClick={() => showProduct(null)}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-creme/90"
          aria-label="Fechar"
        >
          <X size={20} />
        </button>
        <div className="aspect-[4/3] md:aspect-auto md:min-h-[28rem]">
          <ProductImage src={sizedImage(detail.image_url, 900)} alt={detail.name} eager />
        </div>
        <div className="flex flex-col p-6 md:p-8">
          <h3 className="text-4xl font-medium leading-tight">{detail.name}</h3>
          <p className="mt-3 text-sm leading-relaxed text-chocolate/75">{detail.description}</p>

          {detail.variations.length > 0 && (
            <div className="mt-5">
              <label htmlFor="variation" className="label">
                Escolha uma opção
              </label>
              <select id="variation" className="input" value={variation} onChange={(e) => setVariation(e.target.value)}>
                {detail.variations.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                    {v.price_delta > 0 ? ` (+ ${brl(v.price_delta)})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-5">
            <label htmlFor="note" className="label">
              Observações (opcional)
            </label>
            <textarea
              id="note"
              rows={2}
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ex.: sem granulado, escrever “Parabéns”…"
              className="input"
            />
          </div>

          {detail.price_is_demo && (
            <p className="mt-4 text-[11px] text-cafe/60">* Preço demonstrativo, sujeito a alteração.</p>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
            <div className="flex items-center gap-1 rounded-full border border-cafe/25">
              <button type="button" className="flex h-11 w-11 items-center justify-center" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Diminuir quantidade">
                <Minus size={16} />
              </button>
              <span className="w-8 text-center font-medium" aria-live="polite">
                {quantity}
              </span>
              <button type="button" className="flex h-11 w-11 items-center justify-center" onClick={() => setQuantity((q) => Math.min(99, q + 1))} aria-label="Aumentar quantidade">
                <Plus size={16} />
              </button>
            </div>
            <button
              type="button"
              disabled={!detail.is_available}
              className="btn btn-gold flex-1"
              onClick={() => {
                addItem(detail, { variation: variation || null, quantity, note })
                showProduct(null)
              }}
            >
              {detail.is_available ? `Adicionar • ${brl(unit * quantity)}` : 'Indisponível no momento'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
