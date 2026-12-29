import { ArrowRight, Layers, ShoppingBag, Trash2, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { FREE_FREIGHT_THRESHOLD, MAX_SAMPLES, PRODUCT_BY_ID, STANDARD_FREIGHT, findFinish } from '../data/products'
import { asset, cx, money } from '../lib/format'
import { useEscape, useLockBodyScroll } from '../lib/hooks'
import { QuantityStepper } from './QuantityStepper'

export function CartDrawer() {
  const {
    drawerOpen,
    drawerTab,
    closeDrawer,
    openDrawer,
    orderDetails,
    subtotal,
    setQuantity,
    removeFromOrder,
    sampleLines,
    removeSample,
    sampleCount,
  } = useStore()
  const closeRef = useRef<HTMLButtonElement>(null)

  useLockBodyScroll(drawerOpen)
  useEscape(drawerOpen, closeDrawer)

  useEffect(() => {
    if (drawerOpen) closeRef.current?.focus()
  }, [drawerOpen])

  if (!drawerOpen) return null

  const freeFreight = subtotal >= FREE_FREIGHT_THRESHOLD

  return (
    <div className="overlay-root">
      <button type="button" className="scrim" aria-label="Close panel" onClick={closeDrawer} tabIndex={-1} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Order and sample box">
        <div className="drawer__head">
          <div>
            <p className="eyebrow">AL-SALEM STORE</p>
            <h2 className="drawer__title">{drawerTab === 'order' ? 'Your order' : 'Your sample box'}</h2>
          </div>
          <button ref={closeRef} type="button" className="icon-close" onClick={closeDrawer} aria-label="Close panel">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="drawer__tabs" role="tablist" aria-label="Panels">
          <button
            type="button"
            role="tab"
            aria-selected={drawerTab === 'order'}
            className={cx('drawer__tab', drawerTab === 'order' && 'is-active')}
            onClick={() => openDrawer('order')}
          >
            <ShoppingBag size={15} aria-hidden="true" /> Order <span>{orderDetails.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={drawerTab === 'samples'}
            className={cx('drawer__tab', drawerTab === 'samples' && 'is-active')}
            onClick={() => openDrawer('samples')}
          >
            <Layers size={15} aria-hidden="true" /> Samples <span>{sampleCount}/{MAX_SAMPLES}</span>
          </button>
        </div>

        <div className="drawer__body">
          {drawerTab === 'order' ? (
            orderDetails.length === 0 ? (
              <div className="drawer__empty">
                <span className="drawer__empty-icon" aria-hidden="true">
                  <ShoppingBag size={26} strokeWidth={1.3} />
                </span>
                <h3>Nothing in your order yet.</h3>
                <p>Browse the catalogue and add materials in the grade or size you need. Every line is priced from the list.</p>
                <Link to="/materials" className="btn btn--full">
                  Explore materials <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="drawer__list">
                {orderDetails.map((line) => (
                  <li className="drawer-line" key={`${line.productId}:${line.finishId}`}>
                    <Link to={`/materials/${line.product.slug}`} className="drawer-line__thumb">
                      <img
                        src={asset(line.product.image)}
                        alt=""
                        width={72}
                        height={90}
                        style={line.product.imagePosition ? { objectPosition: line.product.imagePosition } : undefined}
                      />
                    </Link>
                    <div className="drawer-line__main">
                      <div className="drawer-line__top">
                        <div>
                          <h3>
                            <Link to={`/materials/${line.product.slug}`}>{line.product.name}</Link>
                          </h3>
                          <p>
                            {line.finish.name} · {money(line.product.price)} / {line.product.unit}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="drawer-line__remove"
                          onClick={() => removeFromOrder(line.productId, line.finishId)}
                          aria-label={`Remove ${line.product.name} (${line.finish.name}) from order`}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                      <div className="drawer-line__bottom">
                        <QuantityStepper
                          compact
                          value={line.quantity}
                          min={line.product.minQty}
                          onChange={(value) => setQuantity(line.productId, line.finishId, value)}
                          label={`${line.product.name} quantity in ${line.product.unit}`}
                        />
                        <span className="drawer-line__total">{money(line.lineTotal)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : sampleLines.length === 0 ? (
            <div className="drawer__empty">
              <span className="drawer__empty-icon" aria-hidden="true">
                <Layers size={26} strokeWidth={1.3} />
              </span>
              <h3>No samples chosen yet.</h3>
              <p>
                Pick up to {MAX_SAMPLES} samples and we’ll prepare a sample pack for you — complimentary, dispatched in two
                working days.
              </p>
              <Link to="/samples" className="btn btn--full">
                Build a sample box <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <>
              <p className="drawer__hint">
                {MAX_SAMPLES - sampleCount === 0
                  ? 'Your box is full — six samples is the maximum.'
                  : `You can add ${MAX_SAMPLES - sampleCount} more ${MAX_SAMPLES - sampleCount === 1 ? 'sample' : 'samples'} to this box.`}
              </p>
              <ul className="drawer__list">
                {sampleLines.map((line) => {
                  const product = PRODUCT_BY_ID.get(line.productId)
                  const finish = product ? findFinish(product, line.finishId) : undefined
                  if (!product || !finish) return null
                  return (
                    <li className="drawer-sample" key={`${line.productId}:${line.finishId}`}>
                      <Link to={`/materials/${product.slug}`} className="drawer-sample__thumb">
                        <img src={asset(product.image)} alt="" width={56} height={70} />
                      </Link>
                      <div className="drawer-sample__text">
                        <h3>{product.name}</h3>
                        <p>
                          <span className="swatch swatch--sm" style={{ background: finish.swatch }} aria-hidden="true" />
                          {finish.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="drawer-line__remove"
                        onClick={() => removeSample(line.productId, line.finishId)}
                        aria-label={`Remove ${product.name} (${finish.name}) from sample box`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>

        {drawerTab === 'order' && orderDetails.length > 0 && (
          <div className="drawer__foot">
            <div className="drawer__row">
              <span>Subtotal</span>
              <strong>{money(subtotal)}</strong>
            </div>
            <p className="drawer__note">
              {freeFreight
                ? 'Standard delivery is complimentary on this order.'
                : `Standard delivery from ${money(STANDARD_FREIGHT)}, complimentary over ${money(FREE_FREIGHT_THRESHOLD)}. Confirmed on your proforma invoice.`}
            </p>
            <Link to="/checkout" className="btn btn--full">
              Review order request <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <button type="button" className="btn btn--text" onClick={closeDrawer}>
              Continue browsing
            </button>
          </div>
        )}

        {drawerTab === 'samples' && (
          <div className="drawer__foot">
            <div className="sample-dots" aria-hidden="true">
              {Array.from({ length: MAX_SAMPLES }, (_, index) => (
                <span key={index} className={cx('sample-dots__dot', index < sampleCount && 'is-filled')} />
              ))}
              <span className="sample-dots__label">
                {sampleCount} of {MAX_SAMPLES} samples
              </span>
            </div>
            <Link to="/samples" className="btn btn--full">
              {sampleLines.length > 0 ? 'Review & request samples' : 'Build a sample box'} <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <button type="button" className="btn btn--text" onClick={closeDrawer}>
              Continue browsing
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
