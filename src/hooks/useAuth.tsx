import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface AuthState {
  session: Session | null
  isAdmin: boolean
  loading: boolean
  signOut: () => Promise<void>
}

const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setReady(true)
      return
    }
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id ?? null

  useEffect(() => {
    if (!ready) return
    let cancelled = false
    async function check() {
      if (!supabase || !userId) {
        setIsAdmin(false)
        setChecking(false)
        return
      }
      setChecking(true)
      // A permissão real é aplicada pelo banco (RLS); isto só decide o que exibir.
      const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle()
      if (error) console.error('[supabase] falha ao verificar administrador:', error.code, error.message)
      if (!cancelled) {
        setIsAdmin(Boolean(data))
        setChecking(false)
      }
    }
    void check()
    return () => {
      cancelled = true
    }
  }, [ready, userId])

  const value = useMemo<AuthState>(
    () => ({
      session,
      isAdmin,
      loading: !ready || checking,
      signOut: async () => {
        await supabase?.auth.signOut()
      },
    }),
    [session, isAdmin, ready, checking],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth(): AuthState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAuth precisa estar dentro de AuthProvider')
  return v
}
