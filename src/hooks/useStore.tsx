import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { configIssue, isConfigured } from '../lib/supabase'
import { AppError, toError } from '../lib/errors'
import {
  fetchCategories,
  fetchProducts,
  fetchSettings,
  fetchTestimonials,
} from '../services/api'
import type { Category, Product, Settings, Testimonial } from '../types'

export const DEFAULT_SETTINGS: Settings = {
  id: 1,
  store_name: 'Minha Confeitaria',
  tagline: 'Confeitaria artesanal',
  logo_url: null,
  whatsapp: '',
  instagram: '',
  address: '',
  hours: '',
  delivery_fee: 0,
  min_order: 0,
  payment_methods: ['Pix', 'Dinheiro'],
  attendance_message: '',
  order_info: '',
  hero_image_url: null,
  about_image_url: null,
  about_title: 'Feito à mão. Com tempo, cuidado e afeto.',
  about_text:
    'Por trás de cada receita existe uma história, um cuidado especial e a vontade de proporcionar momentos deliciosos. Aqui, cada detalhe importa: da escolha dos ingredientes à finalização de cada doce.',
}

interface StoreState {
  settings: Settings
  categories: Category[]
  products: Product[]
  testimonials: Testimonial[]
  loading: boolean
  /** Mensagem REAL do Supabase (nunca um texto genérico). null = tudo carregou. */
  error: string | null
  /** Ação sugerida para corrigir o erro, quando conhecida. */
  errorHint: string | null
  refresh: () => Promise<void>
}

const Ctx = createContext<StoreState | null>(null)

// Catálogo local de apresentação. Quando o Supabase estiver configurado, o catálogo
// oficial sempre vem do banco e pode ser administrado pelo painel autenticado.
const DEMO_CATEGORIES: Category[] = [
  { id: 'demo-fatias', name: 'Fatias de bolo', slug: 'fatias-de-bolo', image_url: null, position: 1 },
  { id: 'demo-bolos', name: 'Bolos artesanais', slug: 'bolos', image_url: null, position: 2 },
  { id: 'demo-tortas', name: 'Tortas', slug: 'tortas', image_url: null, position: 3 },
  { id: 'demo-doces', name: 'Doces e sobremesas', slug: 'doces-especiais', image_url: null, position: 4 },
]
const demoProductData: [string, string, string, string, number, string, boolean][] = [
  ['fatia-chocolate-belga', 'demo-fatias', 'Fatia de Chocolate Belga', 'Bolo de chocolate úmido em camadas, recheado e coberto com ganache brilhante.', 19, 'photo-1496775107177-d18889b446f7', false],
  ['fatia-red-velvet', 'demo-fatias', 'Fatia Red Velvet', 'Massa vermelha aveludada com camadas generosas de cream cheese suave.', 21, 'https://images.pexels.com/photos/30877397/pexels-photo-30877397.jpeg?auto=compress&cs=tinysrgb&w=900', false],
  ['fatia-ninho-morango', 'demo-fatias', 'Fatia de Ninho com Morango', 'Massa branca macia, creme de leite em pó e morangos frescos entre as camadas.', 20, 'photo-1794631195206-b35d0cc7a75d', false],
  ['fatia-cenoura-chocolate', 'demo-fatias', 'Fatia de Cenoura com Chocolate', 'Bolo de cenoura fofinho com cobertura generosa de chocolate.', 16, 'https://images.pexels.com/photos/9501447/pexels-photo-9501447.jpeg?auto=compress&cs=tinysrgb&w=900', false],
  ['fatia-limao-siciliano', 'demo-fatias', 'Fatia de Limão', 'Bolo leve e cítrico com cobertura delicada e raspas de limão.', 17, 'photo-1767032778094-1edb984e5b23', false],
  ['fatia-cheesecake-basco', 'demo-fatias', 'Fatia de Cheesecake Basco', 'Centro cremoso e topo caramelizado, servido em fatia individual.', 22, 'photo-1767335911122-e996a8c3f06c', false],
  ['bolo-chocolate-belga', 'demo-bolos', 'Bolo de Chocolate Belga', 'Camadas úmidas de cacau intenso com ganache de chocolate belga.', 148, 'photo-1540337706094-da10342c93d8', true],
  ['bolo-red-velvet', 'demo-bolos', 'Bolo Red Velvet', 'Massa aveludada, toque delicado de cacau e creme suave.', 156, 'photo-1688153009623-0d9a3ba1b105', false],
  ['bolo-ninho-morango', 'demo-bolos', 'Bolo de Ninho com Morango', 'Creme leve de leite em pó, morangos frescos e massa fofinha.', 142, 'photo-1565958011703-44f9829ba187', false],
  ['bolo-cenoura-chocolate-inteiro', 'demo-bolos', 'Bolo de Cenoura com Chocolate', 'Bolo de cenoura inteiro, úmido e macio, com cobertura artesanal de chocolate.', 86, 'https://images.pexels.com/photos/37711037/pexels-photo-37711037.jpeg?auto=compress&cs=tinysrgb&w=900', false],
  ['torta-limao', 'demo-tortas', 'Torta de Limão', 'Creme cítrico aveludado sobre base amanteigada e merengue tostado.', 98, 'photo-1519915028121-7d3463d20b13', false],
  ['brownie-ganache', 'demo-doces', 'Brownie com Ganache', 'Chocolate intenso, casquinha delicada e centro macio.', 16, 'photo-1606313564200-e75d5e30476c', false],
  ['brigadeiro-gourmet', 'demo-doces', 'Brigadeiro Gourmet', 'Chocolate nobre enrolado à mão e finalizado com granulado belga.', 8, 'photo-1787788629765-da4014fdbedd', false],
  ['cookie-chocolate', 'demo-doces', 'Cookie de Chocolate', 'Borda dourada, interior macio e generosas gotas de chocolate.', 12, 'photo-1499636136210-6f4ee915583e', false],
  ['cheesecake-frutas-vermelhas', 'demo-tortas', 'Cheesecake de Frutas Vermelhas', 'Creme delicado de queijo com calda artesanal de frutas vermelhas.', 24, 'photo-1533134242443-d4fd215305ad', false],
]
const DEMO_PRODUCTS: Product[] = demoProductData.map(([slug, category_id, name, description, price, photo, is_featured]) => ({
  id: `demo-product-${slug}`, slug, category_id, name, description, price, price_is_demo: true,
  image_url: photo.startsWith('https://') ? photo : `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&q=78`, is_featured,
  is_available: true, variations: [], created_at: '2026-01-01T00:00:00.000Z',
}))

export function StoreProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>(isConfigured ? [] : DEMO_PRODUCTS)
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(isConfigured)
  const [error, setError] = useState<string | null>(configIssue)
  const [errorHint, setErrorHint] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured) setCategories(DEMO_CATEGORIES)
  }, [])

  const refresh = useCallback(async () => {
    if (!isConfigured) return
    // Cada recurso é independente: uma tabela com problema não apaga as demais,
    // e o erro de cada uma é mostrado como veio do banco (sem dados falsos).
    const [s, c, p, t] = await Promise.allSettled([
      fetchSettings(),
      fetchCategories(),
      fetchProducts(),
      fetchTestimonials(),
    ])
    const problems: { what: string; err: AppError }[] = []
    const useLocalCatalog = p.status !== 'fulfilled' || p.value.length === 0

    if (s.status === 'fulfilled') {
      if (s.value) setSettings({ ...DEFAULT_SETTINGS, ...s.value })
      else
        problems.push({
          what: 'settings',
          err: new AppError('A tabela settings está sem a linha id = 1.', undefined, 'Execute supabase/migrations/001_schema.sql.'),
        })
    } else problems.push({ what: 'settings', err: toError(s.reason) })

    if (c.status === 'fulfilled') setCategories(useLocalCatalog ? DEMO_CATEGORIES : c.value)
    else {
      problems.push({ what: 'categories', err: toError(c.reason) })
      if (useLocalCatalog) setCategories(DEMO_CATEGORIES)
    }

    if (p.status === 'fulfilled') setProducts(p.value.length ? p.value : DEMO_PRODUCTS)
    else {
      problems.push({ what: 'products', err: toError(p.reason) })
      setProducts(DEMO_PRODUCTS)
    }

    if (t.status === 'fulfilled') setTestimonials(t.value)
    else problems.push({ what: 'testimonials', err: toError(t.reason) })

    if (problems.length === 0) {
      setError(null)
      setErrorHint(null)
    } else {
      for (const x of problems) console.error(`[supabase] falha ao carregar "${x.what}":`, x.err.code, x.err.message)
      setError(problems.map((x) => `${x.what}: ${x.err.message}${x.err.code ? ` (${x.err.code})` : ''}`).join(' · '))
      setErrorHint(problems.find((x) => x.err.hint)?.err.hint ?? null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
    // Atualiza ao voltar para a aba, para refletir edições feitas no painel.
    const onFocus = () => void refresh()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refresh])

  const value = useMemo(
    () => ({ settings, categories, products, testimonials, loading, error, errorHint, refresh }),
    [settings, categories, products, testimonials, loading, error, errorHint, refresh],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): StoreState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore precisa estar dentro de StoreProvider')
  return v
}
