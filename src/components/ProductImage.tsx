interface Props {
  src: string | null
  alt: string
  className?: string
  eager?: boolean
}

/** Foto do produto; sem foto, mostra um bloco neutro com a inicial (estado vazio elegante). */
export default function ProductImage({ src, alt, className = '', eager = false }: Props) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className={`h-full w-full object-cover ${className}`}
      />
    )
  }
  return (
    <div
      aria-hidden="true"
      className={`flex h-full w-full items-center justify-center bg-baunilha font-serif text-6xl text-cafe/30 ${className}`}
    >
      {alt.charAt(0).toUpperCase()}
    </div>
  )
}
