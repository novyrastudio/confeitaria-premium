import type { CreatedOrder, Fulfillment } from '../types'
import { brl, formatPhone, onlyDigits } from './format'

/** Garante o DDI do Brasil (55) quando o número vier só com DDD. */
export function normalizeWhatsapp(phone: string): string {
  const d = onlyDigits(phone)
  if (d.length === 10 || d.length === 11) return `55${d}`
  return d
}

export function waLink(phone: string, text: string): string {
  return `https://wa.me/${normalizeWhatsapp(phone)}?text=${encodeURIComponent(text)}`
}

interface MessageInput {
  order: CreatedOrder
  customerName: string
  customerPhone: string
  fulfillment: Fulfillment
  address: string
  payment: string
  notes: string
}

export function buildOrderMessage(i: MessageInput): string {
  const lines: string[] = []
  lines.push('Olá! Gostaria de finalizar meu pedido.')
  lines.push('')
  lines.push(`PEDIDO #${i.order.order_number}`)
  lines.push('')
  lines.push(`Cliente: ${i.customerName}`)
  lines.push(`Contato: ${formatPhone(i.customerPhone)}`)
  lines.push('')
  lines.push('PRODUTOS:')
  for (const it of i.order.items) {
    const variation = it.variation ? ` (${it.variation})` : ''
    const note = it.note ? ` [obs: ${it.note}]` : ''
    lines.push(`- ${it.quantity}x ${it.name}${variation} — ${brl(it.unit_price * it.quantity)}${note}`)
  }
  lines.push('')
  lines.push(`Subtotal: ${brl(i.order.subtotal)}`)
  if (i.fulfillment === 'entrega') lines.push(`Entrega: ${brl(i.order.delivery_fee)}`)
  lines.push(`TOTAL: ${brl(i.order.total)}`)
  lines.push('')
  lines.push(`Recebimento: ${i.fulfillment === 'entrega' ? 'Entrega' : 'Retirada'}`)
  if (i.fulfillment === 'entrega') lines.push(`Endereço: ${i.address}`)
  lines.push(`Pagamento: ${i.payment}`)
  if (i.notes.trim()) {
    lines.push('')
    lines.push(`Observações: ${i.notes.trim()}`)
  }
  lines.push('')
  lines.push('Aguardo a confirmação. Obrigada!')
  return lines.join('\n')
}
