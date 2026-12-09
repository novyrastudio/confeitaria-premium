import { MessageCircle } from 'lucide-react'
import { useStore } from '../hooks/useStore'
import { waLink } from '../lib/whatsapp'

const configuredNumber = import.meta.env.VITE_WHATSAPP_NUMBER?.trim() ?? ''

export default function WhatsAppFloat() {
  const { settings } = useStore()
  const number = settings.whatsapp || configuredNumber
  return (
    <div className="fixed bottom-5 right-5 z-30">
      {number ? (
        <a href={waLink(number, 'Olá! Gostaria de saber mais sobre os produtos e fazer um pedido.')} target="_blank" rel="noopener noreferrer" aria-label="Conversar pelo WhatsApp" className="whatsapp-float flex h-14 items-center gap-2 rounded-full bg-[#287b4b] px-4 text-white shadow-xl transition hover:-translate-y-1 hover:bg-[#20673e]">
          <MessageCircle size={22} /><span className="text-xs font-medium">WhatsApp</span>
        </a>
      ) : (
        <div title="Configure VITE_WHATSAPP_NUMBER ou o número em Ajustes" className="flex h-14 items-center gap-2 rounded-full bg-[#287b4b] px-4 text-white shadow-xl opacity-80">
          <MessageCircle size={22} /><span className="text-xs font-medium">WhatsApp</span>
        </div>
      )}
    </div>
  )
}
