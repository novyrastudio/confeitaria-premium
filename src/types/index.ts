export interface Variation {
  name: string
  price_delta: number
}

export interface Category {
  id: string
  name: string
  slug: string
  image_url: string | null
  position: number
}

export interface Product {
  id: string
  /** Identificador estável usado pelo seed SQL para não duplicar produtos. */
  slug: string | null
  category_id: string | null
  name: string
  description: string
  price: number
  /** true enquanto o preço for apenas demonstrativo (trocar pelo valor real no painel). */
  price_is_demo: boolean
  image_url: string | null
  is_featured: boolean
  is_available: boolean
  variations: Variation[]
  created_at: string
}

export interface Settings {
  id: number
  store_name: string
  tagline: string
  logo_url: string | null
  whatsapp: string
  instagram: string
  address: string
  hours: string
  delivery_fee: number
  min_order: number
  payment_methods: string[]
  attendance_message: string
  order_info: string
  hero_image_url: string | null
  about_image_url: string | null
  about_title: string
  about_text: string
}

export interface Testimonial {
  id: string
  author: string
  text: string
  is_fictional: boolean
  is_active: boolean
}

export type OrderStatus =
  | 'aguardando'
  | 'confirmado'
  | 'preparacao'
  | 'pronto_retirada'
  | 'saiu_entrega'
  | 'concluido'
  | 'cancelado'

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: 'aguardando', label: 'Aguardando confirmação' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'preparacao', label: 'Em preparação' },
  { value: 'pronto_retirada', label: 'Pronto para retirada' },
  { value: 'saiu_entrega', label: 'Saiu para entrega' },
  { value: 'concluido', label: 'Concluído' },
  { value: 'cancelado', label: 'Cancelado' },
]

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  name: string
  variation: string | null
  unit_price: number
  quantity: number
  note: string | null
}

export type Fulfillment = 'retirada' | 'entrega'

export interface Order {
  id: string
  order_number: number
  customer_name: string
  customer_phone: string
  fulfillment: Fulfillment
  address: string | null
  payment_method: string
  notes: string | null
  subtotal: number
  delivery_fee: number
  total: number
  status: OrderStatus
  created_at: string
  order_items?: OrderItem[]
}

export interface CartItem {
  key: string
  productId: string
  name: string
  image: string | null
  variation: string | null
  unitPrice: number
  quantity: number
  note: string
}

/** Resposta da função create_order do banco (valores calculados no servidor). */
export interface CreatedOrder {
  id: string
  order_number: number
  subtotal: number
  delivery_fee: number
  total: number
  items: {
    product_id: string
    name: string
    variation: string | null
    quantity: number
    unit_price: number
    note: string | null
  }[]
}
