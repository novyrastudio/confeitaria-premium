import { createClient } from '@supabase/supabase-js'

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim()
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()

/** Aceita "https://x.supabase.co/", "https://x.supabase.co/rest/v1" etc. e devolve só a origem. */
function normalizeUrl(value: string | undefined): string | null {
  if (!value) return null
  try {
    const u = new URL(value)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
    return u.origin
  } catch {
    return null
  }
}

/** Lê o campo "role" de uma chave JWT (as chaves novas "sb_publishable_…" não são JWT). */
function jwtRole(key: string): string | null {
  const part = key.split('.')[1]
  if (!part) return null
  try {
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
    const role = (JSON.parse(json) as { role?: unknown }).role
    return typeof role === 'string' ? role : null
  } catch {
    return null
  }
}

const url = normalizeUrl(rawUrl)

/**
 * Problema de configuração detectado ANTES de qualquer consulta.
 * Nunca usamos a chave secreta no navegador: se ela for colada por engano, recusamos.
 */
export const configIssue: string | null = (() => {
  if (!rawUrl || !rawKey) {
    return 'Supabase ainda não configurado: preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (arquivo .env.local ou variáveis da hospedagem) e reinicie/refaça o build.'
  }
  if (!url) return 'VITE_SUPABASE_URL inválida. Use o formato https://SEU-PROJETO.supabase.co.'
  if (rawUrl.includes('SEU-PROJETO') || rawKey === 'sua-chave-anon-publica') {
    return 'O .env.local ainda tem os valores de exemplo. Cole a URL e a chave "anon public" reais do seu projeto.'
  }
  if (rawKey.startsWith('sb_secret_') || jwtRole(rawKey) === 'service_role') {
    return 'A chave informada é SECRETA (service_role). Ela nunca pode ficar no site. Use a chave "anon public" / "publishable".'
  }
  return null
})()

/** false quando falta configuração (ou ela é inválida). */
export const isConfigured = configIssue === null

export const supabase = isConfigured ? createClient(url as string, rawKey as string) : null
