import { ArrowLeft, ArrowUpRight, Package, ShoppingBag, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { brl } from '../lib/format'

const products = [
  ['Bolo de Chocolate Belga', 'Bolos artesanais', 'R$ 148,00', 'Disponível'],
  ['Bolo Red Velvet', 'Bolos artesanais', 'R$ 156,00', 'Disponível'],
  ['Torta de Limão', 'Tortas', 'R$ 98,00', 'Disponível'],
  ['Brownie com Ganache', 'Doces especiais', 'R$ 16,00', 'Disponível'],
]
const orders = [
  ['#1048', 'Marina Costa', 'Bolo de Chocolate Belga', 148, 'Em preparação'],
  ['#1047', 'Lucas Almeida', 'Caixa de brigadeiros', 48, 'Aguardando'],
  ['#1046', 'Ana Ribeiro', 'Cheesecake de frutas vermelhas', 96, 'Pronto para retirada'],
]

export default function DemoAdmin() {
  return <main className="min-h-screen bg-creme text-cafe">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-cafe/10 bg-baunilha px-5 py-4 md:px-10">
      <div><p className="font-serif text-2xl">Doce Atelier</p><p className="eyebrow text-cafe/60">Painel administrativo</p></div>
      <span className="inline-flex items-center gap-2 rounded-full bg-mostarda px-4 py-2 text-xs font-semibold tracking-wider"><Sparkles size={15}/> DEMONSTRAÇÃO</span>
    </header>
    <div className="mx-auto max-w-6xl p-5 md:p-10">
      <Link to="/admin/login" className="inline-flex items-center gap-2 text-sm text-cafe/70 hover:text-cafe"><ArrowLeft size={16}/> Voltar ao acesso</Link>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-mostarda">Visão geral</p><h1 className="mt-2 font-serif text-5xl">Bom dia!</h1><p className="mt-2 text-sm text-cafe/65">Uma prévia de como sua operação pode aparecer por aqui.</p></div><span className="rounded-full border border-cafe/15 px-4 py-2 text-xs">Dados fictícios de exemplo</span></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[[ShoppingBag, 'Pedidos no mês', '48'], [Package, 'Produtos ativos', '12'], [ArrowUpRight, 'Vendas demonstrativas', brl(4826)]].map(([Icon, label, value]) => <div key={String(label)} className="rounded-2xl border border-cafe/10 bg-white p-6"><div className="flex items-center justify-between text-cafe/60"><span className="text-xs uppercase tracking-wider">{String(label)}</span><Icon size={18}/></div><p className="mt-4 font-serif text-4xl">{String(value)}</p><p className="mt-2 text-xs text-cafe/55">Indicador ilustrativo</p></div>)}
      </div>
      <section className="mt-10"><div className="flex items-center justify-between"><h2 className="font-serif text-3xl">Pedidos recentes</h2><span className="eyebrow text-cafe/50">Somente visualização</span></div><div className="mt-4 overflow-x-auto rounded-2xl border border-cafe/10 bg-white"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-baunilha/60 text-xs uppercase tracking-wider text-cafe/65"><tr><th className="px-5 py-4">Pedido</th><th className="px-5 py-4">Cliente fictício</th><th className="px-5 py-4">Resumo</th><th className="px-5 py-4">Total</th><th className="px-5 py-4">Status</th></tr></thead><tbody>{orders.map(([id, customer, summary, total, status])=><tr key={String(id)} className="border-t border-cafe/10"><td className="px-5 py-4 font-medium">{id}</td><td className="px-5 py-4">{customer}</td><td className="px-5 py-4">{summary}</td><td className="px-5 py-4">{brl(Number(total))}</td><td className="px-5 py-4"><span className="rounded-full bg-mostarda/20 px-3 py-1 text-xs">{status}</span></td></tr>)}</tbody></table></div></section>
      <section className="mt-10"><div className="flex items-center justify-between"><h2 className="font-serif text-3xl">Produtos</h2><span className="eyebrow text-cafe/50">Amostra do catálogo</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{products.map(([name, category, price, status])=><div key={name} className="flex items-center justify-between gap-4 rounded-2xl border border-cafe/10 bg-white p-5"><div><p className="font-medium">{name}</p><p className="mt-1 text-xs text-cafe/60">{category} · {status}</p></div><span className="font-medium">{price}</span></div>)}</div></section>
      <p className="mt-10 rounded-xl border border-mostarda/40 bg-mostarda/10 p-4 text-sm">Esta demonstração é isolada e somente para consulta. Não salva alterações, não cria pedidos e não acessa nem modifica dados do Supabase.</p>
    </div>
  </main>
}
