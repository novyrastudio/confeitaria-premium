import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useStore } from '../hooks/useStore'
import ProductCard from './ProductCard'

function normalize(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/**
 * "DISCOVER MORE" da referência: carrossel horizontal arrastável com a bolinha "ARRASTE".
 * Também é o catálogo completo: filtro por categoria, busca, rolagem por toque/setas/teclado.
 */
export default function Catalog() {
  const { products, categories, loading, error } = useStore()
  const [category, setCategory] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const scroller = useRef<HTMLDivElement>(null)
  const dragState = useRef({ startX: 0, startLeft: 0, moved: false })
  const bubble = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const [bubbleOn, setBubbleOn] = useState(false)
  const [overControl, setOverControl] = useState(false)

  const usedCategories = useMemo(
    () => categories.filter((c) => products.some((p) => p.category_id === c.id)),
    [categories, products],
  )

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    return products.filter(
      (p) =>
        (!category || p.category_id === category) && (!q || normalize(`${p.name} ${p.description}`).includes(q)),
    )
  }, [products, category, query])

  // ao filtrar/buscar, volta ao início do carrossel
  useEffect(() => {
    scroller.current?.scrollTo({ left: 0 })
  }, [category, query])

  const hasDemo = filtered.some((p) => p.price_is_demo)
  const localDemoCatalog = products.some((p) => p.id.startsWith('demo-product-'))

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    const el = scroller.current
    if (!el || e.pointerType !== 'mouse' || e.button !== 0) return
    const st = dragState.current
    st.startX = e.clientX
    st.startLeft = el.scrollLeft
    st.moved = false
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - st.startX
      if (!st.moved && Math.abs(dx) > 5) {
        st.moved = true
        setDragging(true)
      }
      if (st.moved) el.scrollLeft = st.startLeft - dx
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      setDragging(false)
      window.setTimeout(() => {
        st.moved = false
      }, 0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return
    if (bubble.current) bubble.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`
    setOverControl(Boolean((e.target as HTMLElement).closest('[data-no-drag]')))
  }

  function by(dir: 1 | -1) {
    const el = scroller.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' })
  }

  const tab = (active: boolean) =>
    `whitespace-nowrap border-b pb-0.5 text-[11px] uppercase tracking-[0.08em] transition ${
      active ? 'border-cafe text-cafe' : 'border-transparent text-cafe/55 hover:text-cafe'
    }`

  return (
    <section id="cardapio" data-reveal className="bg-creme pb-16 pt-4 md:pb-24">
      <div className="container-x">
        <div className="flex items-end justify-between gap-4">
          <span className="hidden w-24 md:block" aria-hidden="true" />
          <h2 className="text-center font-serif text-[length:clamp(1.5rem,2.3vw,2.1rem)] font-normal uppercase tracking-[0.01em] text-chocolate">
            Descubra mais
          </h2>
          <div className="flex w-24 justify-end gap-2">
            <button type="button" onClick={() => by(-1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-cafe/40 transition hover:bg-cafe/10" aria-label="Anterior">
              <ChevronLeft size={16} />
            </button>
            <button type="button" onClick={() => by(1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-cafe/40 transition hover:bg-cafe/10" aria-label="Próximo">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-5">
          <div className="-mx-5 flex max-w-[100vw] gap-5 overflow-x-auto px-5 no-scrollbar md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
            <button type="button" className={tab(category === null)} onClick={() => setCategory(null)}>
              Todos
            </button>
            {usedCategories.map((c) => (
              <button key={c.id} type="button" className={tab(category === c.id)} onClick={() => setCategory(c.id)}>
                {c.name}
              </button>
            ))}
          </div>
          <label className="relative block w-full max-w-xs">
            <span className="sr-only">Buscar no cardápio</span>
            <Search size={14} className="absolute left-0 top-1/2 -translate-y-1/2 text-cafe/60" aria-hidden="true" />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar doces…"
              className="input-line !pl-6"
            />
          </label>
        </div>
      </div>

      <div
        ref={scroller}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setBubbleOn(true)}
        onPointerLeave={() => setBubbleOn(false)}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (dragState.current.moved) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
        className={`mt-8 scroll-pl-5 overflow-x-auto no-scrollbar md:scroll-pl-10 lg:scroll-pl-14 [@media(hover:hover)]:cursor-none ${
          dragging ? 'select-none' : 'snap-x snap-mandatory'
        }`}
        tabIndex={-1}
      >
        <ul className="flex w-max gap-4 px-5 md:gap-5 md:px-10 lg:px-14">
          {loading &&
            Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="w-[62vw] shrink-0 sm:w-[34vw] md:w-[22vw] lg:w-[17.5vw]">
                <div className="skeleton aspect-[29/40]" />
                <div className="skeleton mt-3 h-4 w-2/3" />
              </li>
            ))}
          {!loading &&
            filtered.map((p) => (
              <li key={p.id} className="w-[62vw] shrink-0 snap-start sm:w-[34vw] md:w-[22vw] lg:w-[17.5vw]">
                <ProductCard product={p} />
              </li>
            ))}
        </ul>
      </div>

      <div
        ref={bubble}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-30 hidden h-16 w-16 items-center justify-center rounded-full bg-cafe text-[10px] font-medium uppercase tracking-[0.1em] text-creme transition-opacity duration-150 [@media(hover:hover)]:flex ${
          bubbleOn && !overControl ? 'opacity-100' : 'opacity-0'
        }`}
      >
        Arraste
      </div>

      <div className="container-x">
        {!loading && filtered.length === 0 && (
          <div className="mt-6 border border-dashed border-cafe/30 p-10 text-center">
            <p className="font-serif text-3xl">Nada por aqui ainda.</p>
            <p className="mt-2 text-sm text-cafe/75">
              {error && products.length === 0
                ? 'O cardápio não pôde ser carregado. Veja o aviso no topo da página para o motivo.'
                : products.length === 0
                  ? 'O cardápio está sendo preparado. Volte em breve!'
                  : 'Não encontramos doces para essa busca. Tente outra categoria ou palavra.'}
            </p>
            {products.length > 0 && (
              <button
                type="button"
                className="btn btn-outline mt-5"
                onClick={() => {
                  setQuery('')
                  setCategory(null)
                }}
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}
        {hasDemo && (
          <p className="mt-8 text-center text-[11px] leading-relaxed text-cafe/60">
            * Valores demonstrativos, sujeitos a alteração.
            {localDemoCatalog && <><br />Catálogo de apresentação local. Para cadastrar estes produtos no painel e aceitar pedidos, execute <code>supabase/migrations/003_seed_produtos_demo.sql</code> no SQL Editor do projeto Supabase.</>}
          </p>
        )}
      </div>
    </section>
  )
}
