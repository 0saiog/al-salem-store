import { ArrowRight, Check, Package, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { QuantityStepper } from '../components/QuantityStepper'
import { Reveal } from '../components/Reveal'
import { useStore } from '../context/StoreContext'
import { CATEGORY_BY_SLUG, PRODUCT_BY_SLUG, findFinish, relatedProducts } from '../data/products'
import { asset, cx, minOrderLabel, money } from '../lib/format'
import { usePageTitle } from '../lib/hooks'
import { NotFound } from './NotFound'

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const product = slug ? PRODUCT_BY_SLUG.get(slug) : undefined
  const [finishId, setFinishId] = useState(product?.finishes[0]?.id ?? '')
  const [qty, setQty] = useState(product?.minQty ?? 1)
  const [media, setMedia] = useState(0)
  const { addToOrder, openDrawer, addSample, hasSample, toast } = useStore()

  usePageTitle(product ? product.name : 'Material not found')

  useEffect(() => {
    if (!product) return
    setFinishId(product.finishes[0].id)
    setQty(product.minQty)
    setMedia(0)
  }, [product])

  if (!product) return <NotFound />

  const finish = findFinish(product, finishId) ?? product.finishes[0]
  const lineTotal = product.price * qty
  const category = CATEGORY_BY_SLUG.get(product.categorySlug)
  const images = [
    {
      src: product.image,
      pos: product.imagePosition,
      alt: `${product.name} — ${finish.name}`,
    },
    {
      src: product.altImage,
      pos: product.altPosition,
      alt: `${product.name} — detail view`,
    },
  ]
  const activeImage = images[media] ?? images[0]
  const related = relatedProducts(product)
  const inSampleBox = hasSample(product.id, finish.id)

  const handleAdd = () => {
    if (addToOrder(product.id, finish.id, qty)) openDrawer('order')
  }

  const handleSample = () => {
    const result = addSample(product.id, finish.id)
    if (result === 'added') {
      toast(`Added to your sample box — ${product.name}, ${finish.name}.`)
      openDrawer('samples')
    } else if (result === 'exists') {
      toast('That option is already in your sample box.')
    } else if (result === 'full') {
      toast('Your sample box is full (six samples). Remove one before adding another.')
    }
  }

  return (
    <>
      <section className="product-page">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/materials">Materials</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/materials?category=${product.categorySlug}`}>{product.category}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{product.name}</span>
          </nav>

          <div className="product-layout">
            <div className="product-gallery">
              <div className="product-gallery__main">
                <img
                  key={activeImage.src}
                  src={asset(activeImage.src)}
                  alt={activeImage.alt}
                  width={1000}
                  height={1250}
                  style={activeImage.pos ? { objectPosition: activeImage.pos } : undefined}
                />
                {product.badges[0] && <span className="product-card__badge">{product.badges[0]}</span>}
                <span className="product-gallery__count">
                  0{media + 1} / 0{images.length}
                </span>
              </div>
              <div className="product-gallery__thumbs">
                {images.map((image, index) => (
                  <button
                    key={image.src}
                    type="button"
                    className={cx('product-gallery__thumb', media === index && 'is-active')}
                    onClick={() => setMedia(index)}
                    aria-label={`Show image ${index + 1} of ${images.length}`}
                    aria-pressed={media === index}
                  >
                    <img
                      src={asset(image.src)}
                      alt=""
                      width={220}
                      height={275}
                      style={image.pos ? { objectPosition: image.pos } : undefined}
                    />
                  </button>
                ))}
                <div className="product-gallery__origin">
                  <span className="eyebrow">Origin</span>
                  <p>{product.origin}</p>
                </div>
              </div>
            </div>

            <div className="product-info">
              <p className="eyebrow">
                {product.category} · {product.id.toUpperCase()}
                {category ? ` · Family ${category.index}` : ''}
              </p>
              <h1 className="product-info__title">{product.name}</h1>
              <p className="product-info__tagline">{product.tagline}</p>

              <div className="product-info__price">
                <span className="product-info__amount">{money(product.price)}</span>
                <span className="product-info__unit">
                  per {product.unit} · minimum {minOrderLabel(product.minQty, product.unit)}
                </span>
              </div>

              <div className="finish-picker">
                <div className="finish-picker__head">
                  <span className="field__label">Option</span>
                  <span className="finish-picker__selected">{finish.name}</span>
                </div>
                <div className="finish-picker__options" role="group" aria-label="Choose an option">
                  {product.finishes.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={cx('finish-option', option.id === finish.id && 'is-active')}
                      aria-pressed={option.id === finish.id}
                      onClick={() => setFinishId(option.id)}
                    >
                      <span className="swatch" style={{ background: option.swatch }} aria-hidden="true" />
                      {option.name}
                    </button>
                  ))}
                </div>
                <p className="finish-picker__note">{finish.note}</p>
              </div>

              <div className="product-buy">
                <div className="product-buy__qty">
                  <span className="field__label">
                    Quantity <span className="field__optional">({product.unit})</span>
                  </span>
                  <QuantityStepper
                    value={qty}
                    min={product.minQty}
                    onChange={setQty}
                    label={`Quantity of ${product.name} in ${product.unit}`}
                  />
                </div>
                <div className="product-buy__total">
                  <span className="field__label">Line total</span>
                  <strong>{money(lineTotal)}</strong>
                </div>
              </div>

              <div className="product-buy__actions">
                <button type="button" className="btn btn--oxide" onClick={handleAdd}>
                  Add to order — {money(lineTotal)}
                </button>
                <button type="button" className="btn btn--ghost" onClick={handleSample}>
                  {inSampleBox ? 'In your sample box' : 'Add to sample box'}
                </button>
              </div>

              <ul className="product-assurances">
                <li>
                  <Truck size={18} aria-hidden="true" />
                  <div>
                    <strong>Lead time — {product.leadTime}</strong>
                    <span>Confirmed in writing with your proforma invoice.</span>
                  </div>
                </li>
                <li>
                  <Package size={18} aria-hidden="true" />
                  <div>
                    <strong>Loaded by delivery date</strong>
                    <span>Palletised, bundled and labelled at our Shaq El-Thoaban yard.</span>
                  </div>
                </li>
                <li>
                  <Check size={18} aria-hidden="true" />
                  <div>
                    <strong>Complimentary sample</strong>
                    <span>This option can be sent in your sample pack.</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="product-story">
            <div className="product-story__copy">
              <p className="eyebrow">The material</p>
              <h2 className="display-sm">About {product.name}</h2>
              {product.description.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
              <div className="product-story__apps">
                <span className="field__label">Typical applications</span>
                <ul className="tag-list">
                  {product.applications.map((application) => (
                    <li key={application}>{application}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="product-story__specs">
              <p className="eyebrow">Specification</p>
              <dl className="spec-table">
                {product.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="spec-note">
                <h3>Care &amp; maintenance</h3>
                <p>{product.care}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Complete the package</p>
              <h2 className="display-md">
                Materials that go <em>with it on site.</em>
              </h2>
            </div>
            <Link to="/materials" className="text-link">
              All materials <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="product-grid product-grid--4">
            {related.map((item, index) => (
              <Reveal key={item.id} delay={index * 60}>
                <ProductCard product={item} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
