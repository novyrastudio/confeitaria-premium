import { useStore } from '../hooks/useStore'
import { waLink } from '../lib/whatsapp'

/**
 * Rodapé da referência: bloco de chamada + horários/endereço no topo, logotipo gigante com
 * "etiquetas" das redes sociais e links na base. É a única faixa escura da página (Marrom Café).
 */
export default function Footer() {
  const { settings } = useStore()
  const handle = settings.instagram
    .replace(/^@/, '')
    .replace(/^https?:\/\/(www\.)?instagram\.com\//, '')
    .replace(/\/$/, '')

  const pill =
    'absolute z-10 inline-flex items-center rounded-full border border-creme/80 bg-cafe px-4 py-1 font-serif text-[length:clamp(0.95rem,1.8vw,1.5rem)] text-creme transition hover:bg-mostarda hover:text-chocolate'

  return (
    <footer className="bg-cafe text-creme">
      <div className="container-x grid gap-10 pb-6 pt-14 md:grid-cols-12 md:pt-16">
        <div className="md:col-span-5">
          <h2 className="font-serif text-[length:clamp(1.4rem,1.9vw,1.75rem)] font-normal">Fale com a gente</h2>
          <p className="mt-2 max-w-sm text-[12px] leading-snug text-creme/80">
            {settings.attendance_message || 'Atendemos pelo WhatsApp. Responderemos assim que possível.'}
          </p>
          {settings.whatsapp && (
            <a
              href={waLink(settings.whatsapp, 'Olá! Gostaria de fazer um pedido.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold mt-6"
            >
              Pedir pelo WhatsApp
            </a>
          )}
        </div>

        <div className="grid gap-8 text-[12px] leading-snug sm:grid-cols-2 md:col-span-6 md:col-start-7">
          <div>
            <p className="eyebrow text-[10px] text-creme/60">Horários</p>
            <p className="mt-2 whitespace-pre-line">{settings.hours || 'Em breve'}</p>
          </div>
          <div>
            <p className="eyebrow text-[10px] text-creme/60">Endereço</p>
            <p className="mt-2 whitespace-pre-line">{settings.address || 'Atendimento por encomenda'}</p>
          </div>
        </div>
      </div>

      <div className="container-x">
        <div className="relative pt-10 md:pt-16">
          {handle && (
            <a href={`https://instagram.com/${handle}`} target="_blank" rel="noopener noreferrer" className={`${pill} left-[22%] top-[28%] -rotate-6 md:top-[22%]`}>
              Instagram
            </a>
          )}
          {settings.whatsapp && (
            <a href={waLink(settings.whatsapp, 'Olá!')} target="_blank" rel="noopener noreferrer" className={`${pill} left-[56%] top-[14%] rotate-6 md:top-[10%]`}>
              WhatsApp
            </a>
          )}
          <p className="text-center font-serif text-[length:clamp(3.25rem,15vw,15rem)] font-medium leading-[0.9] tracking-[-0.03em]">
            {settings.store_name}
          </p>
        </div>

        <div className="flex flex-col gap-4 py-8 text-[10px] uppercase tracking-[0.08em] text-creme/80 md:flex-row md:items-center md:justify-between">
          <nav aria-label="Rodapé" className="flex gap-8">
            <a href="#cardapio" className="hover:text-mostarda">Cardápio</a>
            <a href="#historia" className="hover:text-mostarda">Sobre</a>
            <a href="#contato" className="hover:text-mostarda">Encomendas</a>
          </nav>
          <p>
            © {new Date().getFullYear()} {settings.store_name}
          </p>
        </div>
      </div>
    </footer>
  )
}
