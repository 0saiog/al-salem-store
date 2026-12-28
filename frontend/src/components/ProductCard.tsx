import { ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Product } from '../data/products'
import { useStore } from '../context/StoreContext'
import { asset, cx, money } from '../lib/format'

interface ProductCardProps {
  product: Product
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addSample, toast, sampleFull } = useStore()
  const badge = product.badges[0]

  const handleSample = () => {
    const finish = product.finishes[0]
    const result = addSample(product.id, finish.id)
    if (result === 'added') {
      toast(`Sample added — ${product.name}, ${finish.name}. Change finish on the material page.`)
    } else if (result === 'exists') {
      toast('That finish is already in your sample box. Choose another finish on the material page.')
    } else if (result === 'full') {
      toast('Your sample box is full (six finishes). Remove one before adding another.')
    }
  }

  return (
    <article className={cx('product-card', className)}>
      <Link to={`/materials/${product.slug}`} className="product-card__media" aria-label={`View ${product.name}`}>
        <img
          src={asset(product.image)}
          alt={product.name}
          loading="lazy"
          width={1000}
          height={1250}
          style={product.imagePosition ? { objectPosition: product.imagePosition } : undefined}
        />
        {badge && <span className="product-card__badge">{badge}</span>}
        <span className="product-card__view">
          View material <ArrowUpRight size={14} aria-hidden="true" />
        </span>
      </Link>
      <div className="product-card__body">
        <p className="product-card__meta">
          <span>{product.category}</span>
          <span>{product.finishes.length} finishes</span>
        </p>
        <h3 className="product-card__title">
          <Link to={`/materials/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="product-card__tagline">{product.tagline}</p>
        <div className="product-card__foot">
          <p className="product-card__price">
            {money(product.price)} <span>/ {product.unit}</span>
          </p>
          <button
            type="button"
            className="product-card__sample"
            onClick={handleSample}
            disabled={sampleFull}
            title={sampleFull ? 'Your sample box is full' : 'Add a sample of this material'}
          >
            <Plus size={13} aria-hidden="true" /> Sample
          </button>
        </div>
      </div>
    </article>
  )
}
