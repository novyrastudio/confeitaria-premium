import { useState } from 'react'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useStore } from '../hooks/useStore'
import { useCart } from '../hooks/useCart'

const links = [
  { href: '#cardapio', label: 'Cardápio' },
  { href: '#historia', label: 'Sobre' },
  { href: '#contato', label: 'Encomendas' },
]

/** Cabeçalho da referência: logotipo à esquerda, menu centralizado em caixa-alta, busca/idioma à direita. */
export default function Header() {
  const { settings } = useStore()
  const { count, setOpen } = useCart()
  const [menu, setMenu] = useState(false)

  function goSearch() {
    setMenu(false)
    document.getElementById('cardapio')?.scrollIntoView({ behavior: 'smooth' })
    window.setTimeout(() => document.getElementById('catalog-search')?.focus({ preventScroll: true }), 450)
  }

  const circle =
    'flex h-10 w-10 items-center justify-center rounded-full border border-cafe/60 text-cafe transition hover:bg-cafe/10'

  return (
    <header className="sticky top-0 z-40 bg-baunilha/95 text-cafe backdrop-blur">
      <div className="container-x grid h-16 grid-cols-[1fr_auto] items-center md:grid-cols-3">
        <a href="#inicio" className="flex items-center gap-2.5 justify-self-start" aria-label={`${settings.store_name} — início`}>
          {settings.logo_url ? <img src={settings.logo_url} alt="" className="h-8 w-8 rounded-full object-cover" /> : null}
          <span className="font-serif text-[22px] font-semibold leading-none tracking-[-0.02em]">{settings.store_name}</span>
        </a>

        <nav className="hidden items-center justify-center gap-12 md:flex" aria-label="Principal">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="eyebrow text-[11px] transition hover:text-mostarda">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4 justify-self-end">
          <button type="button" onClick={goSearch} className="hidden h-8 w-8 items-center justify-center md:flex" aria-label="Buscar no cardápio">
            <Search size={15} />
          </button>
          <span className="eyebrow hidden text-[11px] md:inline" aria-hidden="true">
            PT
          </span>
          <button type="button" onClick={() => setOpen(true)} className={`${circle} relative`} aria-label={`Abrir sacola, ${count} ${count === 1 ? 'item' : 'itens'}`}>
            <ShoppingBag size={17} />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-mostarda px-1 text-[11px] font-bold text-chocolate">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMenu((m) => !m)}
            className={`${circle} md:hidden`}
            aria-label={menu ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menu}
          >
            {menu ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {menu && (
        <nav className="animate-fadeUp border-t border-cafe/15 bg-baunilha md:hidden" aria-label="Menu móvel">
          <div className="container-x flex flex-col py-2">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenu(false)} className="border-b border-cafe/15 py-4 font-serif text-3xl">
                {l.label}
              </a>
            ))}
            <button type="button" onClick={goSearch} className="py-4 text-left font-serif text-3xl">
              Buscar
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}
