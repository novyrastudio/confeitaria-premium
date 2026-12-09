import { brl } from '../lib/format'
import { sizedImage } from '../lib/image'
import { useCart } from '../hooks/useCart'
import { useStore } from '../hooks/useStore'
import type { Product } from '../types'
import ProductImage from './ProductImage'

/** Cartão do carrossel "Descubra mais": foto vertical sem moldura; nome à esquerda e preço à direita. */
export default function ProductCard({ product }: { product: Product }) {
  const { addItem, showProduct } = useCart()
  const { categories } = useStore()
  const category = categories.find((c) => c.id === product.category_id)
  const hasVariations = product.variations.length > 0
  const fromPrice = product.variations.some((v) => v.price_delta > 0)

  return (
    <article className="product-card group flex h-full flex-col">
      <button
        type="button"
        data-no-drag
        onClick={() => showProduct(product)}
        className="product-photo relative block aspect-[29/40] w-full overflow-hidden bg-baunilha"
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <ProductImage
          src={sizedImage(product.image_url, 640)}
          alt={product.name}
          className={`transition duration-500 group-hover:scale-[1.03] ${product.is_available ? '' : 'grayscale'}`}
        />
        {!product.is_available && (
          <span className="absolute left-2 top-2 rounded-full bg-creme px-3 py-1 text-[10px] uppercase tracking-[0.08em] text-cafe">
            Indisponível
          </span>
        )}
      </button>

      <div className="mt-3 flex items-baseline justify-between gap-3 text-[13px]">
        <h3 className="font-sans text-[13px] font-medium leading-tight">{product.name}</h3>
        <p className="shrink-0 whitespace-nowrap">
          {fromPrice && <span className="mr-1 text-[10px] uppercase tracking-[0.06em] text-cafe/60">desde</span>}
          {brl(product.price)}
          {product.price_is_demo && <sup className="ml-0.5 text-[10px] text-cafe/60">*</sup>}
        </p>
      </div>
      {category && <p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-cafe/55">{category.name}</p>}

      <button
        type="button"
        data-no-drag
        disabled={!product.is_available}
        onClick={() => (hasVariations ? showProduct(product) : addItem(product))}
        className="btn btn-gold mt-3 self-start !px-4 !py-2 !text-[10px]"
      >
        {hasVariations ? 'Escolher' : 'Adicionar'}
      </button>
    </article>
  )
}
