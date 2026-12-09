import { errorMessage } from '../lib/errors'
import { useCallback, useEffect, useState } from 'react'
import { MessageCircle, RefreshCw } from 'lucide-react'
import { brl, formatDateTime, formatPhone } from '../lib/format'
import { waLink } from '../lib/whatsapp'
import { fetchOrders, updateOrderStatus } from '../services/api'
import { ORDER_STATUSES } from '../types'
import type { Order, OrderStatus } from '../types'

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [filter, setFilter] = useState<OrderStatus | 'todos'>('todos')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setOrders(await fetchOrders(true))
      setError('')
    } catch (e) {
      setError(errorMessage(e, 'Erro ao carregar pedidos.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function changeStatus(id: string, status: OrderStatus) {
    const previous = orders
    setOrders((list) => list?.map((o) => (o.id === id ? { ...o, status } : o)) ?? null)
    try {
      await updateOrderStatus(id, status)
    } catch (e) {
      setOrders(previous)
      setError(errorMessage(e, 'Não foi possível atualizar o status.'))
    }
  }

  const list = (orders ?? []).filter((o) => filter === 'todos' || o.status === filter)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-5xl font-semibold">Pedidos</h1>
        <button type="button" className="btn btn-outline !py-2" onClick={() => void load()} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Atualizar
        </button>
      </div>

      <div className="mt-6">
        <label htmlFor="f" className="sr-only">Filtrar por status</label>
        <select id="f" className="input max-w-xs" value={filter} onChange={(e) => setFilter(e.target.value as OrderStatus | 'todos')}>
          <option value="todos">Todos os status</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <div className="mt-6 space-y-4">
        {orders === null && !error && <div className="skeleton h-24" />}
        {orders && list.length === 0 && (
          <p className="rounded-2xl border border-dashed border-cafe/30 p-8 text-center text-sm text-cafe/70">
            Nenhum pedido neste filtro.
          </p>
        )}
        {list.map((o) => (
          <article key={o.id} className="card-admin">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xl font-semibold">Pedido #{o.order_number}</p>
                <p className="text-sm text-cafe/70">{o.customer_name} · {formatPhone(o.customer_phone)}</p>
                <p className="text-xs text-cafe/50">{formatDateTime(o.created_at)}</p>
              </div>
              <p className="text-2xl font-bold">{brl(o.total)}</p>
            </div>

            <ul className="mt-4 space-y-1 border-t border-cafe/10 pt-3 text-sm">
              {o.order_items?.map((it) => (
                <li key={it.id} className="flex justify-between gap-3">
                  <span>
                    {it.quantity}x {it.name}
                    {it.variation ? ` (${it.variation})` : ''}
                    {it.note ? <em className="block text-xs text-cafe/60">Obs.: {it.note}</em> : null}
                  </span>
                  <span>{brl(it.unit_price * it.quantity)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-3 grid gap-1 border-t border-cafe/10 pt-3 text-sm sm:grid-cols-2">
              <div><dt className="inline text-cafe/60">Recebimento: </dt><dd className="inline">{o.fulfillment === 'entrega' ? 'Entrega' : 'Retirada'}</dd></div>
              <div><dt className="inline text-cafe/60">Pagamento: </dt><dd className="inline">{o.payment_method}</dd></div>
              {o.address && <div className="sm:col-span-2"><dt className="inline text-cafe/60">Endereço: </dt><dd className="inline">{o.address}</dd></div>}
              <div><dt className="inline text-cafe/60">Subtotal: </dt><dd className="inline">{brl(o.subtotal)}</dd></div>
              {o.fulfillment === 'entrega' && <div><dt className="inline text-cafe/60">Entrega: </dt><dd className="inline">{brl(o.delivery_fee)}</dd></div>}
              {o.notes && <div className="sm:col-span-2"><dt className="inline text-cafe/60">Observações: </dt><dd className="inline">{o.notes}</dd></div>}
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <select
                aria-label={`Status do pedido ${o.order_number}`}
                className="input max-w-[16rem]"
                value={o.status}
                onChange={(e) => void changeStatus(o.id, e.target.value as OrderStatus)}
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
              <a
                className="btn btn-gold !py-2.5"
                target="_blank"
                rel="noopener noreferrer"
                href={waLink(o.customer_phone, `Olá, ${o.customer_name}! Sobre o seu pedido #${o.order_number}:`)}
              >
                <MessageCircle size={16} /> Conversar no WhatsApp
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
