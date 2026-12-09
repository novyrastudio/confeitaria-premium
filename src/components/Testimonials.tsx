import { useStore } from '../hooks/useStore'

export default function Testimonials() {
  const { testimonials } = useStore()
  const list = testimonials.filter((t) => t.is_active)
  if (list.length === 0) return null

  return (
    <section data-reveal className="bg-baunilha py-16 md:py-24">
      <div className="container-x">
        <h2 className="text-center font-serif text-[length:clamp(1.5rem,2.3vw,2.1rem)] font-normal uppercase text-chocolate">
          Quem prova, volta
        </h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {list.map((t) => (
            <li key={t.id} className="border-t border-cafe/40 pt-5">
              <blockquote className="text-[14px] leading-relaxed text-chocolate">“{t.text}”</blockquote>
              <footer className="mt-4 text-[11px] uppercase tracking-[0.08em]">
                <p>{t.author}</p>
                {t.is_fictional && <p className="mt-1 normal-case tracking-normal text-cafe/60">Exemplo ilustrativo (depoimento fictício)</p>}
              </footer>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
