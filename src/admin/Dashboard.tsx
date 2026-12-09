import { errorMessage } from '../lib/errors'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { brl, formatDateTime } from '../lib/format'
import { fetchOrders } from '../services/api'
import { useStore } from '../hooks/useStore'
import { ORDER_STATUSES } from '../types'
import type { Order } from '../types'

function Stat({ label, value, highlight = false }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-5 ${highlight ? 'border-mostarda bg-mostarda/15' : 'border-cafe/10 bg-white'}`}>
      <p className="text-xs uppercase tracking-wider text-cafe/60">{label}</p>
      <p className="mt-2 font-serif text-5xl font-semibold">{value}</p>
    </div>
  )
}

export default function Dashboard() {
  const { products } = useStore()
  const managedProducts = products.filter((p) => !p.id.startsWith('demo-product-'))
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOrders(false)
      .then(setOrders)
      .catch((e: unknown) => setError(errorMessage(e, 'Erro ao carregar pedidos.')))
  }, [])

  const count = (...s: Order['status'][]) => (orders ?? []).filter((o) => s.includes(o.status)).length

  return (
    <div>
      <h1 className="text-5xl font-semibold">Painel</h1>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Stat label="Total de pedidos" value={orders?.length ?? 0} />
        <Stat label="Aguardando confirmação" value={count('aguardando')} highlight={count('aguardando') > 0} />
        <Stat label="Confirmados / em andamento" value={count('confirmado', 'preparacao', 'pronto_retirada', 'saiu_entrega')} />
        <Stat label="Concluídos" value={count('concluido')} />
        <Stat label="Produtos cadastrados" value={managedProducts.length} />
        <Stat label="Produtos indisponíveis" value={managedProducts.filter((p) => !p.is_available).length} />
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-3xl font-semibold">Pedidos recentes</h2>
        <Link to="/admin/pedidos" className="text-sm underline">Ver todos</Link>
      </div>
      <div className="mt-4 space-y-3">
        {orders === null && !error && <div className="skeleton h-16" />}
        {orders?.length === 0 && (
          <p className="rounded-2xl border border-dashed border-cafe/30 p-8 text-center text-sm text-cafe/70">
            Nenhum pedido ainda. Assim que um cliente finalizar, ele aparece aqui.
          </p>
        )}
        {orders?.slice(0, 6).map((o) => (
          <Link key={o.id} to="/admin/pedidos" className="card-admin flex items-center justify-between gap-3 transition hover:border-mostarda">
            <div className="min-w-0">
              <p className="font-medium">#{o.order_number} · {o.customer_name}</p>
              <p className="text-xs text-cafe/60">{formatDateTime(o.created_at)} · {ORDER_STATUSES.find((s) => s.value === o.status)?.label}</p>
            </div>
            <p className="font-bold">{brl(o.total)}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
