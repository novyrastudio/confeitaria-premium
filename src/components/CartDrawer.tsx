import { errorMessage } from '../lib/errors'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { brl, formatPhone, onlyDigits } from '../lib/format'
import { buildOrderMessage, waLink } from '../lib/whatsapp'
import { createOrder } from '../services/api'
import { useCart } from '../hooks/useCart'
import { useStore } from '../hooks/useStore'
import type { Fulfillment } from '../types'
import ProductImage from './ProductImage'

type View = 'cart' | 'checkout' | 'done'

interface FormState {
  name: string
  phone: string
  fulfillment: Fulfillment
  address: string
  payment: string
  notes: string
}

const emptyForm: FormState = { name: '', phone: '', fulfillment: 'retirada', address: '', payment: '', notes: '' }

export default function CartDrawer() {
  const { open, setOpen, items, subtotal, setQty, setNote, remove, clear } = useCart()
  const { settings } = useStore()
  const [view, setView] = useState<View>('cart')
  const [form, setForm] = useState<FormState>(emptyForm)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<{ number: number; url: string } | null>(null)

  const methods = settings.payment_methods
  const payment = form.payment || methods[0] || ''
  const fee = form.fulfillment === 'entrega' ? settings.delivery_fee : 0
  const total = subtotal + fee
  const belowMin = subtotal < settings.min_order

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function close() {
    setOpen(false)
    if (view === 'done') {
      setView('cart')
      setDone(null)
    }
    setError('')
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!settings.whatsapp) return setError('O WhatsApp da confeitaria ainda não foi configurado.')
    if (form.name.trim().length < 2) return setError('Informe seu nome.')
    if (onlyDigits(form.phone).length < 10) return setError('Informe seu WhatsApp com DDD.')
    if (form.fulfillment === 'entrega' && form.address.trim().length < 8)
      return setError('Informe o endereço completo para entrega.')
    if (!payment) return setError('Escolha a forma de pagamento.')
    if (belowMin) return setError(`O pedido mínimo é de ${brl(settings.min_order)}.`)

    setBusy(true)
    try {
      const order = await createOrder({
        name: form.name.trim(),
        phone: form.phone,
        fulfillment: form.fulfillment,
        address: form.address.trim(),
        payment,
        notes: form.notes.trim(),
        items: items.map((i) => ({
          product_id: i.productId,
          variation: i.variation,
          quantity: i.quantity,
          note: i.note,
        })),
      })
      const text = buildOrderMessage({
        order,
        customerName: form.name.trim(),
        customerPhone: form.phone,
        fulfillment: form.fulfillment,
        address: form.address.trim(),
        payment,
        notes: form.notes,
      })
      const url = waLink(settings.whatsapp, text)
      clear()
      setForm(emptyForm)
      setDone({ number: order.order_number, url })
      setView('done')
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (err) {
      setError(errorMessage(err, 'Não foi possível registrar o pedido. Tente novamente.'))
    } finally {
      setBusy(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-chocolate/60" onClick={close}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Sua sacola"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md animate-slideIn flex-col bg-creme"
      >
        <header className="flex items-center justify-between border-b border-cafe/15 px-5 py-4">
          <div className="flex items-center gap-2">
            {view === 'checkout' && (
              <button type="button" onClick={() => setView('cart')} className="mr-1 flex h-10 w-10 items-center justify-center rounded-full hover:bg-baunilha" aria-label="Voltar à sacola">
                <ArrowLeft size={20} />
              </button>
            )}
            <h2 className="text-3xl font-semibold">
              {view === 'cart' ? 'Sua sacola' : view === 'checkout' ? 'Finalizar pedido' : 'Pedido registrado'}
            </h2>
          </div>
          <button type="button" onClick={close} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-baunilha" aria-label="Fechar">
            <X size={20} />
          </button>
        </header>

        {view === 'done' && done && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="eyebrow text-cafe/60">Pedido #{done.number}</p>
            <p className="font-serif text-4xl leading-tight">Falta só um passo.</p>
            <p className="text-sm leading-relaxed text-chocolate/75">
              Seu pedido foi registrado como <strong>aguardando confirmação</strong>. Abra o WhatsApp e{' '}
              <strong>toque em enviar</strong> a mensagem para que a confeitaria possa confirmar.
            </p>
            <a href={done.url} target="_blank" rel="noopener noreferrer" className="btn btn-gold w-full">
              Enviar pelo WhatsApp
            </a>
            <button type="button" className="btn btn-outline w-full" onClick={close}>
              Voltar ao cardápio
            </button>
          </div>
        )}

        {view === 'cart' && (
          <>
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <ShoppingBag size={40} className="text-cafe/30" aria-hidden="true" />
                <p className="font-serif text-3xl">Sua sacola está vazia</p>
                <p className="text-sm text-chocolate/70">Escolha alguns doces no cardápio para começar.</p>
                <button type="button" className="btn btn-dark mt-2" onClick={close}>
                  Conhecer o cardápio
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                  {items.map((i) => (
                    <li key={i.key} className="flex gap-4">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                        <ProductImage src={i.image} alt={i.name} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-medium leading-snug">{i.name}</p>
                            {i.variation && <p className="text-xs text-cafe/60">{i.variation}</p>}
                          </div>
                          <button type="button" onClick={() => remove(i.key)} className="p-1 text-cafe/50 hover:text-red-700" aria-label={`Remover ${i.name}`}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-cafe/25">
                            <button type="button" className="flex h-9 w-9 items-center justify-center" onClick={() => setQty(i.key, i.quantity - 1)} aria-label="Diminuir quantidade">
                              <Minus size={14} />
                            </button>
                            <span className="w-7 text-center text-sm">{i.quantity}</span>
                            <button type="button" className="flex h-9 w-9 items-center justify-center" onClick={() => setQty(i.key, i.quantity + 1)} aria-label="Aumentar quantidade">
                              <Plus size={14} />
                            </button>
                          </div>
                          <p className="font-bold">{brl(i.unitPrice * i.quantity)}</p>
                        </div>
                        <input
                          value={i.note}
                          onChange={(e) => setNote(i.key, e.target.value)}
                          placeholder="Observação deste item"
                          aria-label={`Observação para ${i.name}`}
                          className="mt-2 w-full border-b border-cafe/20 bg-transparent py-1 text-xs outline-none focus:border-mostarda"
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                <footer className="border-t border-cafe/15 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-cafe/70">Subtotal</span>
                    <span className="text-xl font-bold">{brl(subtotal)}</span>
                  </div>
                  {belowMin && (
                    <p className="mt-2 text-xs text-red-800">Pedido mínimo: {brl(settings.min_order)}.</p>
                  )}
                  <button type="button" disabled={belowMin} className="btn btn-gold mt-4 w-full" onClick={() => setView('checkout')}>
                    Finalizar meu pedido
                  </button>
                </footer>
              </>
            )}
          </>
        )}

        {view === 'checkout' && (
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              <div>
                <label className="label" htmlFor="c-name">Seu nome</label>
                <input id="c-name" className="input" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} required maxLength={120} />
              </div>
              <div>
                <label className="label" htmlFor="c-phone">Seu WhatsApp</label>
                <input id="c-phone" className="input" inputMode="tel" autoComplete="tel" placeholder="(27) 99999-9999" value={form.phone} onChange={(e) => set('phone', formatPhone(e.target.value))} required />
              </div>

              <fieldset>
                <legend className="label">Recebimento</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(['retirada', 'entrega'] as const).map((f) => (
                    <label
                      key={f}
                      className={`cursor-pointer rounded-xl border px-4 py-3 text-center text-sm transition ${
                        form.fulfillment === f ? 'border-cafe bg-cafe text-creme' : 'border-cafe/25 bg-white'
                      }`}
                    >
                      <input type="radio" name="fulfillment" value={f} checked={form.fulfillment === f} onChange={() => set('fulfillment', f)} className="sr-only" />
                      {f === 'retirada' ? 'Retirada' : `Entrega${settings.delivery_fee > 0 ? ` (+ ${brl(settings.delivery_fee)})` : ''}`}
                    </label>
                  ))}
                </div>
              </fieldset>

              {form.fulfillment === 'entrega' && (
                <div>
                  <label className="label" htmlFor="c-address">Endereço de entrega</label>
                  <textarea id="c-address" rows={2} className="input" autoComplete="street-address" placeholder="Rua, número, bairro, complemento" value={form.address} onChange={(e) => set('address', e.target.value)} required maxLength={300} />
                </div>
              )}

              <div>
                <label className="label" htmlFor="c-pay">Forma de pagamento</label>
                <select id="c-pay" className="input" value={payment} onChange={(e) => set('payment', e.target.value)}>
                  {methods.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="c-notes">Observações</label>
                <textarea id="c-notes" rows={2} className="input" value={form.notes} onChange={(e) => set('notes', e.target.value)} maxLength={500} />
              </div>

              <dl className="space-y-1.5 rounded-xl bg-baunilha/70 p-4 text-sm">
                {items.map((i) => (
                  <div key={i.key} className="flex justify-between gap-3">
                    <dt className="text-chocolate/80">{i.quantity}x {i.name}{i.variation ? ` (${i.variation})` : ''}</dt>
                    <dd>{brl(i.unitPrice * i.quantity)}</dd>
                  </div>
                ))}
                <div className="flex justify-between border-t border-cafe/15 pt-2"><dt>Subtotal</dt><dd>{brl(subtotal)}</dd></div>
                {form.fulfillment === 'entrega' && <div className="flex justify-between"><dt>Entrega</dt><dd>{brl(fee)}</dd></div>}
                <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{brl(total)}</dd></div>
              </dl>

              <p className="text-xs leading-relaxed text-cafe/70">
                Não cobramos pelo site. Ao confirmar, o WhatsApp abrirá com seu pedido pronto: é só tocar em enviar.
              </p>
              {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            </div>
            <footer className="border-t border-cafe/15 p-5">
              <button type="submit" disabled={busy} className="btn btn-gold w-full">
                {busy ? 'Registrando…' : `Confirmar e enviar pelo WhatsApp • ${brl(total)}`}
              </button>
            </footer>
          </form>
        )}
      </aside>
    </div>
  )
}
