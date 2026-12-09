import { Check } from 'lucide-react'
import { useCart } from '../hooks/useCart'

export default function Toast() {
  const { toast } = useCart()
  if (!toast) return null
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 z-[60] flex max-w-[90vw] -translate-x-1/2 animate-fadeUp items-center gap-2 rounded-full bg-chocolate px-5 py-3 text-sm text-creme shadow-xl"
    >
      <Check size={16} className="text-mostarda" aria-hidden="true" />
      {toast}
    </div>
  )
}
