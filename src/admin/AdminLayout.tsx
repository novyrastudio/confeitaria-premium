import { NavLink, Outlet } from 'react-router-dom'
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  Quote,
  Settings,
  ShoppingBag,
  Tags,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../hooks/useStore'

const nav = [
  { to: '/admin', label: 'Painel', icon: LayoutDashboard, end: true },
  { to: '/admin/pedidos', label: 'Pedidos', icon: ShoppingBag, end: false },
  { to: '/admin/produtos', label: 'Produtos', icon: Package, end: false },
  { to: '/admin/categorias', label: 'Categorias', icon: Tags, end: false },
  { to: '/admin/depoimentos', label: 'Depoimentos', icon: Quote, end: false },
  { to: '/admin/configuracoes', label: 'Ajustes', icon: Settings, end: false },
]

export default function AdminLayout() {
  const { signOut } = useAuth()
  const { settings } = useStore()
  const siteHref = window.location.protocol === 'file:' ? '../index.html' : '/'

  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-cafe/15 bg-baunilha p-5 text-cafe md:flex">
        <p className="font-serif text-2xl font-semibold">{settings.store_name}</p>
        <p className="eyebrow mt-1 text-cafe/60">Painel</p>
        <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Painel">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  isActive ? 'bg-mostarda text-chocolate' : 'text-cafe/80 hover:bg-cafe/5'
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <a href={siteHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 text-sm text-cafe/70 hover:text-cafe">
          <ExternalLink size={18} aria-hidden="true" /> Ver site
        </a>
        <button type="button" onClick={() => void signOut()} className="flex items-center gap-3 px-4 py-3 text-left text-sm text-cafe/70 hover:text-cafe">
          <LogOut size={18} aria-hidden="true" /> Sair
        </button>
      </aside>

      <div className="min-w-0 flex-1 pb-24 md:pb-0">
        <header className="flex items-center justify-between bg-baunilha px-5 py-3 text-cafe md:hidden">
          <p className="font-serif text-xl font-semibold">{settings.store_name}</p>
          <div className="flex items-center gap-1">
            <a href={siteHref} target="_blank" rel="noopener noreferrer" className="flex h-10 w-10 items-center justify-center" aria-label="Ver site">
              <ExternalLink size={18} />
            </a>
            <button type="button" onClick={() => void signOut()} className="flex h-10 w-10 items-center justify-center" aria-label="Sair">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl p-5 md:p-10">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-cafe/15 bg-baunilha text-cafe md:hidden" aria-label="Painel (móvel)">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2.5 text-[10px] ${isActive ? 'font-bold text-chocolate' : 'text-cafe/70'}`
            }
          >
            <Icon size={20} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
