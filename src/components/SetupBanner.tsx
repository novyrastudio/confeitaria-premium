import { useStore } from '../hooks/useStore'

/**
 * Aviso de diagnóstico (só aparece se algo estiver errado).
 * Mostra a mensagem REAL do Supabase e, quando conhecida, a ação para corrigir.
 */
export default function SetupBanner() {
  const { error, errorHint } = useStore()
  if (!error) return null
  return (
    <div role="alert" className="border-b border-cafe/20 bg-mostarda px-5 py-3 text-center text-sm text-chocolate">
      <p className="font-medium">Não foi possível carregar os dados do Supabase.</p>
      <p className="mx-auto mt-1 max-w-3xl break-words text-[13px] leading-snug">{error}</p>
      {errorHint && <p className="mx-auto mt-1 max-w-3xl text-[13px] font-medium leading-snug">→ {errorHint}</p>}
    </div>
  )
}
