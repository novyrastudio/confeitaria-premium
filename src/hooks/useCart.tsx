import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { CartItem, Product } from '../types'
import { useStore } from './useStore'

const STORAGE_KEY = 'confeitaria-cart-v1'

interface AddOptions {
  variation?: string | null
  quantity?: number
  note?: string
}

interface CartState {
  items: CartItem[]
  count: number
  subtotal: number
  open: boolean
  setOpen: (open: boolean) => void
  addItem: (product: Product, options?: AddOptions) => void
  setQty: (key: string, quantity: number) => void
  setNote: (key: string, note: string) => void
  remove: (key: string) => void
  clear: () => void
  detail: Product | null
  showProduct: (product: Product | null) => void
  toast: string
}

const Ctx = createContext<CartState | null>(null)

function loadItems(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (i): i is CartItem =>
        i && typeof i.key === 'string' && typeof i.productId === 'string' && Number(i.quantity) > 0,
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useStore()
  const [items, setItems] = useState<CartItem[]>(loadItems)
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState<Product | null>(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* armazenamento indisponível: o carrinho só não persiste */
    }
  }, [items])

  // Mantém o carrinho coerente com o catálogo atual (preço, nome, disponibilidade).
  useEffect(() => {
    if (products.length === 0) return
    setItems((prev) =>
      prev.flatMap((it) => {
        const p = products.find((x) => x.id === it.productId)
        if (!p || !p.is_available) return []
        let delta = 0
        if (it.variation) {
          const v = p.variations.find((x) => x.name === it.variation)
          if (!v) return []
          delta = v.price_delta
        }
        return [{ ...it, name: p.name, image: p.image_url, unitPrice: p.price + delta }]
      }),
    )
  }, [products])

  const flash = useCallback((message: string) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2400)
  }, [])

  const addItem = useCallback(
    (product: Product, options: AddOptions = {}) => {
      const variation = options.variation ?? null
      const quantity = Math.max(1, Math.min(99, options.quantity ?? 1))
      const delta = variation
        ? (product.variations.find((v) => v.name === variation)?.price_delta ?? 0)
        : 0
      const key = `${product.id}|${variation ?? ''}`
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key)
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? {
                  ...i,
                  quantity: Math.min(99, i.quantity + quantity),
                  note: options.note?.trim() ? options.note.trim() : i.note,
                }
              : i,
          )
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            image: product.image_url,
            variation,
            unitPrice: product.price + delta,
            quantity,
            note: options.note?.trim() ?? '',
          },
        ]
      })
      flash(`${product.name} foi adicionado ao pedido`)
    },
    [flash],
  )

  const setQty = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      quantity < 1
        ? prev.filter((i) => i.key !== key)
        : prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(99, quantity) } : i)),
    )
  }, [])

  const setNote = useCallback((key: string, note: string) => {
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, note: note.slice(0, 300) } : i)))
  }, [])

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<CartState>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: Math.round(items.reduce((n, i) => n + i.unitPrice * i.quantity, 0) * 100) / 100,
      open,
      setOpen,
      addItem,
      setQty,
      setNote,
      remove,
      clear,
      detail,
      showProduct: setDetail,
      toast,
    }),
    [items, open, addItem, setQty, setNote, remove, clear, detail, toast],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart(): CartState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useCart precisa estar dentro de CartProvider')
  return v
}
