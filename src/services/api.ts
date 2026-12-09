import { configIssue, supabase } from '../lib/supabase'
import { optimizeImage } from '../lib/image'
import { toError } from '../lib/errors'
import type {
  Category,
  CreatedOrder,
  Fulfillment,
  Order,
  OrderStatus,
  Product,
  Settings,
  Testimonial,
} from '../types'

function db() {
  if (!supabase) throw new Error(configIssue ?? 'Supabase não configurado. Veja o README.')
  return supabase
}

// ---------- Leitura pública ----------

export async function fetchSettings(): Promise<Settings | null> {
  const { data, error } = await db().from('settings').select('*').eq('id', 1).maybeSingle()
  if (error) throw toError(error)
  return data as Settings | null
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await db().from('categories').select('*').order('position').order('name')
  if (error) throw toError(error)
  return (data ?? []) as Category[]
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await db()
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })
    .order('name')
  if (error) throw toError(error)
  return ((data ?? []) as Product[]).map((p) => ({ ...p, variations: p.variations ?? [] }))
}

/** Sem login só retorna os ativos (RLS). Logado como admin, retorna todos. */
export async function fetchTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await db()
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw toError(error)
  return (data ?? []) as Testimonial[]
}

// ---------- Pedido público ----------

export interface CreateOrderInput {
  name: string
  phone: string
  fulfillment: Fulfillment
  address: string
  payment: string
  notes: string
  items: { product_id: string; variation: string | null; quantity: number; note: string }[]
}

export async function createOrder(input: CreateOrderInput): Promise<CreatedOrder> {
  const { data, error } = await db().rpc('create_order', {
    p_name: input.name,
    p_phone: input.phone,
    p_fulfillment: input.fulfillment,
    p_address: input.address,
    p_payment: input.payment,
    p_notes: input.notes,
    p_items: input.items,
  })
  if (error) throw toError(error)
  return data as CreatedOrder
}

// ---------- Admin ----------

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  const { error } = await db()
    .from('settings')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', 1)
  if (error) throw toError(error)
}

export async function saveCategory(c: Partial<Category> & { name: string; slug: string }): Promise<void> {
  const { id, ...rest } = c
  const q = id ? db().from('categories').update(rest).eq('id', id) : db().from('categories').insert(rest)
  const { error } = await q
  if (error) throw toError(error)
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await db().from('categories').delete().eq('id', id)
  if (error) throw toError(error)
}

/** `slug` é gerado pelo banco (trigger) quando o produto é novo. */
export type ProductInput = Omit<Product, 'id' | 'created_at' | 'slug'> & { id?: string; slug?: string | null }

export async function saveProduct(p: ProductInput): Promise<void> {
  const { id, ...rest } = p
  const q = id ? db().from('products').update(rest).eq('id', id) : db().from('products').insert(rest)
  const { error } = await q
  if (error) throw toError(error)
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await db().from('products').delete().eq('id', id)
  if (error) throw toError(error)
}

export async function saveTestimonial(
  t: Partial<Testimonial> & { author: string; text: string },
): Promise<void> {
  const { id, ...rest } = t
  const q = id ? db().from('testimonials').update(rest).eq('id', id) : db().from('testimonials').insert(rest)
  const { error } = await q
  if (error) throw toError(error)
}

export async function deleteTestimonial(id: string): Promise<void> {
  const { error } = await db().from('testimonials').delete().eq('id', id)
  if (error) throw toError(error)
}

export async function fetchOrders(withItems = true): Promise<Order[]> {
  const { data, error } = await db()
    .from('orders')
    .select(withItems ? '*, order_items(*)' : '*')
    .order('created_at', { ascending: false })
    .limit(300)
  if (error) throw toError(error)
  return (data ?? []) as unknown as Order[]
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const { error } = await db().from('orders').update({ status }).eq('id', id)
  if (error) throw toError(error)
}

/** Envia a foto ao Supabase Storage (bucket "media") e devolve a URL pública. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.')
  if (file.size > 15 * 1024 * 1024) throw new Error('A imagem é muito grande (máx. 15 MB).')
  const blob = await optimizeImage(file)
  const ext = blob.type === 'image/webp' ? 'webp' : (file.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await db().storage.from('media').upload(path, blob, {
    contentType: blob.type || file.type,
    cacheControl: '31536000',
  })
  if (error) throw toError(error)
  return db().storage.from('media').getPublicUrl(path).data.publicUrl
}
