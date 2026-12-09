/**
 * O supabase-js devolve os erros do banco como OBJETOS simples
 * ({ message, code, details, hint }) e não como `Error`. Antes, `e instanceof Error`
 * era falso e a tela mostrava só "Erro ao carregar os dados.", escondendo a causa real.
 * AppError preserva a mensagem original, o código e uma dica em português.
 */
export class AppError extends Error {
  code?: string
  hint?: string

  constructor(message: string, code?: string, hint?: string) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.hint = hint
  }
}

interface RawError {
  message?: unknown
  code?: unknown
  details?: unknown
  hint?: unknown
  status?: unknown
  statusCode?: unknown
  error?: unknown
  error_description?: unknown
}

/** Traduz os códigos mais comuns do Supabase/PostgREST em uma ação objetiva. */
export function hintFor(code: string | undefined, message: string): string | undefined {
  const m = message.toLowerCase()
  if (code === 'PGRST205' || code === '42P01' || m.includes('schema cache') || m.includes('does not exist')) {
    return 'A tabela não existe neste projeto Supabase. Execute supabase/migrations/001_schema.sql no SQL Editor (e depois o seed 003).'
  }
  if (code === '42501' || m.includes('permission denied')) {
    return 'Faltam permissões (GRANT) para a função anon/authenticated. Execute novamente supabase/migrations/001_schema.sql, que agora inclui os GRANTs.'
  }
  if (code === '42703' || m.includes('column') && m.includes('does not exist')) {
    return 'O banco está com um schema antigo (falta alguma coluna). Execute novamente supabase/migrations/001_schema.sql.'
  }
  if (code === 'PGRST202' || m.includes('could not find the function')) {
    return 'A função create_order não existe. Execute supabase/migrations/001_schema.sql.'
  }
  if (m.includes('invalid api key') || m.includes('jwt') || code === 'PGRST301') {
    return 'A chave VITE_SUPABASE_ANON_KEY está incorreta ou expirou. Copie a chave "anon public" em Project Settings > API.'
  }
  if (m.includes('failed to fetch') || m.includes('networkerror') || m.includes('load failed')) {
    return 'Não foi possível alcançar o Supabase. Confira VITE_SUPABASE_URL (formato https://SEU-PROJETO.supabase.co), a conexão e se o projeto não está pausado.'
  }
  if (m.includes('bucket not found')) {
    return 'O bucket "media" não existe. Execute supabase/migrations/001_schema.sql.'
  }
  if (m.includes('row-level security') || m.includes('violates row-level')) {
    return 'A política de segurança (RLS) bloqueou a operação. Verifique se você está logado como administrador.'
  }
  return undefined
}

/** Converte QUALQUER coisa lançada (Error, PostgrestError, string...) em AppError legível. */
export function toError(e: unknown, fallback = 'Erro inesperado.'): AppError {
  if (e instanceof AppError) return e
  if (e instanceof Error) return new AppError(e.message || fallback, undefined, hintFor(undefined, e.message))
  if (typeof e === 'string' && e) return new AppError(e, undefined, hintFor(undefined, e))
  if (e && typeof e === 'object') {
    const r = e as RawError
    const message =
      (typeof r.message === 'string' && r.message) ||
      (typeof r.error_description === 'string' && r.error_description) ||
      (typeof r.error === 'string' && r.error) ||
      (typeof r.details === 'string' && r.details) ||
      fallback
    const code = typeof r.code === 'string' ? r.code : undefined
    const hint = hintFor(code, message) ?? (typeof r.hint === 'string' ? r.hint : undefined)
    return new AppError(message, code, hint)
  }
  return new AppError(fallback)
}

/** Texto único para exibir em avisos: "mensagem (código)". */
export function errorText(e: unknown, fallback?: string): string {
  const err = toError(e, fallback)
  return err.code ? `${err.message} (${err.code})` : err.message
}

/** Mensagem completa para o painel/checkout: erro real + código + o que fazer. */
export function errorMessage(e: unknown, fallback?: string): string {
  const err = toError(e, fallback)
  const base = err.code ? `${err.message} (${err.code})` : err.message
  return err.hint ? `${base} — ${err.hint}` : base
}
