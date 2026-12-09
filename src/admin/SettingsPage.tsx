import { errorMessage } from '../lib/errors'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { parseMoney, onlyDigits } from '../lib/format'
import { normalizeWhatsapp } from '../lib/whatsapp'
import { saveSettings } from '../services/api'
import { useStore } from '../hooks/useStore'
import ImageUpload from './ImageUpload'

export default function SettingsPage() {
  const { settings, refresh } = useStore()
  const [f, setF] = useState({
    store_name: settings.store_name,
    tagline: settings.tagline,
    logo_url: settings.logo_url,
    hero_image_url: settings.hero_image_url,
    about_image_url: settings.about_image_url,
    about_title: settings.about_title,
    about_text: settings.about_text,
    whatsapp: settings.whatsapp,
    instagram: settings.instagram,
    address: settings.address,
    hours: settings.hours,
    delivery_fee: String(settings.delivery_fee).replace('.', ','),
    min_order: String(settings.min_order).replace('.', ','),
    payment_methods: settings.payment_methods.join(', '),
    attendance_message: settings.attendance_message,
    order_info: settings.order_info,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  function set<K extends keyof typeof f>(k: K, v: (typeof f)[K]) {
    setOk(false)
    setF((s) => ({ ...s, [k]: v }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setOk(false)
    const fee = parseMoney(f.delivery_fee || '0')
    const min = parseMoney(f.min_order || '0')
    if (f.store_name.trim().length < 2) return setError('Informe o nome da confeitaria.')
    if (fee === null || min === null) return setError('Taxa de entrega e valor mínimo precisam ser valores válidos.')
    const phone = onlyDigits(f.whatsapp)
    if (phone && phone.length < 10) return setError('WhatsApp inválido. Use DDD + número.')
    const methods = f.payment_methods.split(',').map((m) => m.trim()).filter(Boolean)
    if (methods.length === 0) return setError('Informe ao menos uma forma de pagamento.')

    setSaving(true)
    try {
      await saveSettings({
        store_name: f.store_name.trim(),
        tagline: f.tagline.trim(),
        logo_url: f.logo_url,
        hero_image_url: f.hero_image_url,
        about_image_url: f.about_image_url,
        about_title: f.about_title.trim(),
        about_text: f.about_text.trim(),
        whatsapp: phone ? normalizeWhatsapp(phone) : '',
        instagram: f.instagram.trim(),
        address: f.address.trim(),
        hours: f.hours.trim(),
        delivery_fee: fee,
        min_order: min,
        payment_methods: methods,
        attendance_message: f.attendance_message.trim(),
        order_info: f.order_info.trim(),
      })
      await refresh()
      setOk(true)
    } catch (err) {
      setError(errorMessage(err, 'Não foi possível salvar.'))
    } finally {
      setSaving(false)
    }
  }

  const Text = ({ k, label, ...rest }: { k: keyof typeof f; label: string } & Record<string, string>) => (
    <div>
      <label className="label" htmlFor={`s-${k}`}>{label}</label>
      <input id={`s-${k}`} className="input" value={String(f[k] ?? '')} onChange={(e) => set(k, e.target.value as never)} {...rest} />
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-8">
      <h1 className="text-5xl font-semibold">Ajustes da confeitaria</h1>

      <section className="card-admin space-y-5">
        <h2 className="text-2xl font-semibold">Identidade</h2>
        {Text({ k: "store_name", label: "Nome da confeitaria", maxLength: "60" })}
        {Text({ k: "tagline", label: "Frase curta (acima do título do site)", maxLength: "80" })}
        <ImageUpload label="Logotipo" folder="brand" value={f.logo_url} onChange={(u) => set('logo_url', u)} />
        <ImageUpload label="Foto principal do topo do site" folder="brand" value={f.hero_image_url} onChange={(u) => set('hero_image_url', u)} />
      </section>

      <section className="card-admin space-y-5">
        <h2 className="text-2xl font-semibold">Nossa história</h2>
        {Text({ k: "about_title", label: "Título", maxLength: "120" })}
        <div>
          <label className="label" htmlFor="s-about">Texto</label>
          <textarea id="s-about" rows={5} className="input" value={f.about_text} onChange={(e) => set('about_text', e.target.value)} maxLength={1500} />
        </div>
        <ImageUpload label="Foto (processo, ingredientes ou confeiteira)" folder="brand" value={f.about_image_url} onChange={(u) => set('about_image_url', u)} />
      </section>

      <section className="card-admin space-y-5">
        <h2 className="text-2xl font-semibold">Contato e atendimento</h2>
        {Text({ k: "whatsapp", label: "WhatsApp que recebe os pedidos (DDD + número)", inputMode: "tel", placeholder: "27999999999" })}
        {Text({ k: "instagram", label: "Instagram (@usuario)" })}
        {Text({ k: "address", label: "Endereço (opcional)" })}
        <div>
          <label className="label" htmlFor="s-hours">Horários</label>
          <textarea id="s-hours" rows={3} className="input" value={f.hours} onChange={(e) => set('hours', e.target.value)} maxLength={300} />
        </div>
        <div>
          <label className="label" htmlFor="s-att">Mensagem de atendimento</label>
          <textarea id="s-att" rows={2} className="input" value={f.attendance_message} onChange={(e) => set('attendance_message', e.target.value)} maxLength={300} />
        </div>
        <div>
          <label className="label" htmlFor="s-info">Informações sobre encomendas</label>
          <textarea id="s-info" rows={3} className="input" value={f.order_info} onChange={(e) => set('order_info', e.target.value)} maxLength={500} />
        </div>
      </section>

      <section className="card-admin space-y-5">
        <h2 className="text-2xl font-semibold">Pedidos</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {Text({ k: "delivery_fee", label: "Taxa de entrega (R$)", inputMode: "decimal" })}
          {Text({ k: "min_order", label: "Valor mínimo do pedido (R$)", inputMode: "decimal" })}
        </div>
        {Text({ k: "payment_methods", label: "Formas de pagamento (separe por vírgula)", placeholder: "Pix, Dinheiro, Cartão na entrega" })}
      </section>

      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {ok && <p role="status" className="rounded-lg bg-mostarda/25 p-3 text-sm">Alterações salvas. O site já está atualizado.</p>}
      <button type="submit" disabled={saving} className="btn btn-dark w-full sm:w-auto">{saving ? 'Salvando…' : 'Salvar alterações'}</button>
    </form>
  )
}
