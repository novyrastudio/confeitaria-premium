import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const navigate = useNavigate()
  const { session, isAdmin, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loading && session && isAdmin) navigate('/admin', { replace: true })
  }, [loading, session, isAdmin, navigate])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!supabase) return setError('Supabase não configurado. Veja o README.')
    if (!email.trim() || !password) return setError('Informe seu e-mail e senha.')
    setBusy(true)
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (err) throw err
      navigate('/admin', { replace: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao entrar.'
      setError(msg === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-creme p-5">
      <div className="w-full max-w-sm rounded-3xl bg-creme p-8">
        <p className="eyebrow text-cafe/60">Painel da loja</p>
        <h1 className="mt-2 text-4xl font-semibold">Entrar</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="email">E-mail</label>
            <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="password">Senha</label>
            <input id="password" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          <button type="submit" disabled={busy} className="btn btn-dark w-full">
            {busy ? 'Aguarde…' : 'Entrar'}
          </button>
        </form>

        {session && !isAdmin && !loading && (
          <p className="mt-4 text-xs text-red-800">Você está conectado, mas esta conta não é administradora.</p>
        )}

        <Link to="/admin/demo" className="btn btn-gold mt-4 w-full">Explorar demonstração</Link>
        <p className="mt-3 text-center text-[11px] text-cafe/50">Acesso reservado ao administrador autorizado.</p>
        <Link to="/" className="mt-5 block text-center text-xs text-cafe/70 underline">
          Voltar ao site
        </Link>
      </div>
    </main>
  )
}
