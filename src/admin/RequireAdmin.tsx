import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { isConfigured } from '../lib/supabase'

/**
 * Esta guarda só controla o que é exibido. A proteção real dos dados
 * é feita pelo banco (Row Level Security + função is_admin()).
 */
export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, isAdmin, loading, signOut } = useAuth()

  if (!isConfigured) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6 text-center">
        <p className="max-w-sm text-sm">Configure o Supabase no arquivo .env.local para usar o painel (veja o README).</p>
      </main>
    )
  }
  if (loading) return <div className="p-10 text-center text-sm text-cafe/60">Verificando acesso…</div>
  if (!session) return <Navigate to="/admin/login" replace />
  if (!isAdmin) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-creme p-6 text-center text-cafe">
        <h1 className="text-4xl">Sem permissão</h1>
        <p className="max-w-sm text-sm text-cafe/75">Esta conta não é administradora da loja.</p>
        <button type="button" className="btn btn-gold" onClick={() => void signOut()}>
          Sair
        </button>
      </main>
    )
  }
  return <>{children}</>
}
