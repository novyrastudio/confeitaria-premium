import { waLink } from '../lib/whatsapp'
import { sizedImage } from '../lib/image'
import { useStore } from '../hooks/useStore'
import ProductImage from './ProductImage'

/**
 * Seção editorial da referência: frase longa em caixa-alta (grotesca), foto pequena à esquerda,
 * foto quadrada grande no centro e textos em colunas estreitas. Os textos vêm de Ajustes (painel).
 */
export default function About() {
  const { settings, products } = useStore()
  const hero = products.find((p) => p.is_featured && p.is_available)
  const pics = products.filter((p) => p.image_url && p.id !== hero?.id)
  const big = settings.about_image_url ?? pics[0]?.image_url ?? null
  const small = pics[1]?.image_url ?? pics[0]?.image_url ?? null

  return (
    <section id="historia" data-reveal className="bg-creme py-16 md:py-28">
      <div className="container-x">
        <h2 className="max-w-[62rem] font-sans text-[length:clamp(1.35rem,2.7vw,2.5rem)] font-normal uppercase leading-[1.04] tracking-[-0.015em] text-chocolate">
          {settings.about_title}
        </h2>

        <div className="mt-6 grid gap-8 md:mt-8 md:grid-cols-12 md:gap-x-6 md:gap-y-5">
          <p className="max-w-md text-[12px] leading-snug text-cafe/85 md:col-span-4 md:col-start-6">{settings.about_text}</p>

          <div className="hidden aspect-square overflow-hidden bg-baunilha md:col-span-2 md:row-start-2 md:block">
            <ProductImage src={sizedImage(small, 500)} alt="" />
          </div>

          <div className="aspect-square overflow-hidden bg-baunilha md:col-span-4 md:col-start-6 md:row-start-2">
            <ProductImage src={sizedImage(big, 900)} alt={`Doces da ${settings.store_name}`} />
          </div>

          <p className="eyebrow hidden pt-1 text-right text-[10px] text-cafe md:col-span-2 md:col-start-4 md:row-start-3 md:block">
            Encomendas
          </p>
          <div id="contato" className="md:col-span-4 md:col-start-6 md:row-start-3">
            {settings.order_info && <p className="max-w-md text-[12px] leading-snug text-cafe/85">{settings.order_info}</p>}
            {settings.whatsapp ? (
              <a
                className="btn btn-gold mt-5"
                href={waLink(settings.whatsapp, 'Olá! Gostaria de fazer uma encomenda.')}
                target="_blank"
                rel="noopener noreferrer"
              >
                Fazer uma encomenda
              </a>
            ) : (
              <p className="mt-4 text-[12px] text-cafe/60">Em breve você poderá encomendar por aqui.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
