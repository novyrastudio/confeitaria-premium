import { errorMessage } from '../lib/errors'
import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { uploadImage } from '../services/api'

interface Props {
  value: string | null
  onChange: (url: string | null) => void
  folder: string
  label: string
}

/** Escolhe foto da galeria/câmera do celular ou do computador e envia ao Supabase Storage. */
export default function ImageUpload({ value, onChange, folder, label }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pick(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      onChange(await uploadImage(file, folder))
    } catch (e) {
      setError(errorMessage(e, 'Não foi possível enviar a imagem.'))
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-4">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-cafe/30 bg-creme">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus size={24} className="text-cafe/40" aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline !py-2" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
            {value ? 'Trocar foto' : 'Escolher foto'}
          </button>
          {value && (
            <button type="button" className="btn btn-danger !py-2" onClick={() => onChange(null)}>
              <Trash2 size={16} /> Remover
            </button>
          )}
        </div>
        <input ref={input} type="file" accept="image/*" className="sr-only" aria-label={label} onChange={(e) => void pick(e.target.files?.[0])} />
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-red-800">{error}</p>}
    </div>
  )
}
