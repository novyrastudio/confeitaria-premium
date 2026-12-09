import { Gift, Heart, MessageCircle, Sparkles, Truck, Wheat } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { brl } from '../lib/format'
import { sizedImage } from '../lib/image'
import { useCart } from '../hooks/useCart'
import { useStore } from '../hooks/useStore'
import ProductImage from './ProductImage'

interface Pillar {
  label: string
  Icon: LucideIcon
}

const left: Pillar[] = [
  { label: 'Feito à mão', Icon: Wheat },
  { label: 'Ingredientes selecionados', Icon: Sparkles },
  { label: 'Preparado com carinho', Icon: Heart },
]
const right: Pillar[] = [
  { label: 'Entrega e retirada', Icon: Truck },
  { label: 'Pedido pelo WhatsApp', Icon: MessageCircle },
  { label: 'Encomendas sob medida', Icon: Gift },
]
const FEATURED_CAKE_PHOTO = 'https://images.unsplash.com/photo-1540337706094-da10342c93d8?auto=format&fit=crop&w=1200&q=82'

function PillarBox({ items, className = '' }: { items: Pillar[]; className?: string }) {
  return (
    <ul className={`border border-cafe/35 ${className}`}>
      {items.map(({ label, Icon }, i) => (
        <li key={label} className={`flex items-center gap-3 px-3 py-2 text-[11px] ${i > 0 ? 'border-t border-cafe/20' : ''}`}>
          <span className="text-cafe/60">/{i + 1}</span>
          <span className="flex-1">{label}</span>
          <Icon size={14} strokeWidth={1.5} />
        </li>
      ))}
    </ul>
  )
}

/**
 * Hero da referência: nome do produto em caixa-alta gigante (serifa clara), foto redonda
 * sobre o título, duas caixas de atributos laterais e, embaixo, preço/descrição/CTA à esquerda
 * e uma tabelinha à direita. O produto exibido é o "destaque" cadastrado no painel.
 */
export default function Hero() {
  const { settings, products, categories, loading } = useStore()
  const { showProduct } = useCart()
  const cake = useRef<HTMLDivElement>(null)
  const drag = useRef({ x: 0, y: 0, active: false })
  const [dragging, setDragging] = useState(false)

  function onCakeDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    drag.current = { x: e.clientX, y: e.clientY, active: true }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function onCakeMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current.active || !cake.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const dx = Math.max(-12, Math.min(12, (e.clientX - (rect.left + rect.width / 2)) / 22))
    const dy = Math.max(-10, Math.min(10, (e.clientY - (rect.top + rect.height / 2)) / 28))
    cake.current.style.setProperty('--tilt-x', `${-dy}deg`)
    cake.current.style.setProperty('--tilt-y', `${dx}deg`)
    cake.current.style.setProperty('--float-x', `${dx}px`)
    cake.current.style.setProperty('--float-y', `${dy}px`)
  }
  function onCakeUp() {
    drag.current.active = false
    setDragging(false)
    cake.current?.style.setProperty('--tilt-x', '0deg')
    cake.current?.style.setProperty('--tilt-y', '0deg')
    cake.current?.style.setProperty('--float-x', '0px')
    cake.current?.style.setProperty('--float-y', '0px')
  }

  const product =
    products.find((p) => p.is_featured && p.is_available) ??
    products.find((p) => p.is_available && p.image_url) ??
    products[0] ??
    null

  const title = (product?.name ?? settings.store_name).toUpperCase()
  const photo = sizedImage(settings.hero_image_url || FEATURED_CAKE_PHOTO, 1100)
  const category = categories.find((c) => c.id === product?.category_id)?.name ?? settings.tagline
  const hasFrom = product?.variations.some((v) => v.price_delta > 0) ?? false

  // Tamanho do título proporcional ao nº de letras, para caber em uma linha no desktop.
  const n = Math.max(title.length, 8)
  const fontSize = `clamp(2.35rem, ${Math.min(9.6, 88 / (n * 0.6)).toFixed(2)}vw, 8.75rem)`

  return (
    <section id="inicio" className="overflow-hidden bg-baunilha text-cafe">
      <div className="container-x pb-12 pt-4 md:pb-20 md:pt-8">
        <h1
          className="relative z-0 text-balance text-center font-serif font-light uppercase leading-[0.95] tracking-[-0.01em] text-chocolate"
          style={{ fontSize }}
        >
          {title}
        </h1>

        <div className="relative z-10 md:-mt-[var(--pull)]" style={{ ['--pull' as string]: `calc(${fontSize} * 0.36)` }}>
          <div ref={cake} onPointerDown={onCakeDown} onPointerMove={onCakeMove} onPointerUp={onCakeUp} onPointerCancel={onCakeUp} onLostPointerCapture={onCakeUp} aria-label="Arraste o bolo para explorar a perspectiva" className={`hero-cake relative mx-auto mt-6 aspect-square w-[78vw] max-w-[30rem] overflow-hidden rounded-full bg-creme shadow-[0_40px_60px_-30px_rgba(40,23,16,0.55)] md:mt-0 md:w-[42vw] md:max-w-[34rem] ${dragging ? 'is-dragging' : ''}`}>
            {loading ? (
              <div className="skeleton h-full w-full" />
            ) : (
              <ProductImage src={photo} alt={product ? product.name : `Destaque da ${settings.store_name}`} eager />
            )}
            <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-chocolate/60 px-3 py-1 text-[9px] uppercase tracking-[0.12em] text-creme">Arraste o bolo</span>
          </div>

          <PillarBox items={left} className="absolute left-0 top-[26%] hidden w-[19rem] md:block lg:left-[3%]" />
          <PillarBox items={right} className="absolute right-0 top-[26%] hidden w-[19rem] md:block lg:right-[3%]" />

          <div className="mt-8 flex flex-col gap-8 md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:flex-row md:items-end md:justify-between">
            <div className="order-2 md:order-1 md:max-w-[19rem]">
              {product && (
                <p className="font-sans text-[22px] font-medium leading-none tracking-tight">
                  {hasFrom && <span className="mr-2 text-[11px] font-normal uppercase tracking-[0.08em] text-cafe/70">a partir de</span>}
                  {brl(product.price)}
                  {product.price_is_demo && <sup className="ml-1 text-[11px] font-normal text-cafe/70">*</sup>}
                </p>
              )}
              <p className="mt-3 text-[12px] leading-snug text-cafe/85">
                {product ? product.description : settings.tagline}
              </p>
              {product ? (
                <button type="button" className="btn btn-gold mt-5 w-full md:w-auto" onClick={() => showProduct(product)}>
                  Pedir agora
                </button>
              ) : (
                <a href="#cardapio" className="btn btn-gold mt-5 w-full md:w-auto">
                  Ver cardápio
                </a>
              )}
            </div>

            <dl className="order-1 text-[11px] md:order-2 md:w-[19rem]">
              <div className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-cafe/35 py-2">
                <dt className="uppercase tracking-[0.08em] text-cafe/60">Categoria</dt>
                <dd>{category}</dd>
              </div>
              <div className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-cafe/35 py-2">
                <dt className="uppercase tracking-[0.08em] text-cafe/60">Pedido</dt>
                <dd>{product ? (product.is_available ? 'Disponível para pedido' : 'Indisponível no momento') : 'Em breve'}</dd>
              </div>
            </dl>
          </div>
        </div>

      </div>
    </section>
  )
}
