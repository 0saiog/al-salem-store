import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '../components/Reveal'
import { CATEGORIES, PRODUCTS, productsInCategory } from '../data/products'
import { asset, cx, money } from '../lib/format'
import { usePageTitle } from '../lib/hooks'

export function Collections() {
  usePageTitle('Collections')

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__grid">
          <div>
            <p className="eyebrow">Collections</p>
            <h1 className="display-xl page-hero__title">
              Six ways to <em>build.</em>
            </h1>
          </div>
          <div className="page-hero__aside">
            <p className="lead">
              Every family is a small, deliberately edited collection — nothing we wouldn’t specify ourselves. Each
              one is finished in our workshop, sampled by hand and priced by the square metre, panel or block.
            </p>
            <p className="page-hero__meta">
              {CATEGORIES.length} collections · {PRODUCTS.length} materials · {PRODUCTS.length * 3} finishes
            </p>
          </div>
        </div>
      </section>

      <section className="collections">
        <div className="container">
          {CATEGORIES.map((category, index) => {
            const items = productsInCategory(category.slug)
            const from = Math.min(...items.map((item) => item.price))
            return (
              <Reveal
                key={category.slug}
                as="article"
                className={cx('collection-row', index % 2 === 1 && 'collection-row--flip')}
              >
                <Link
                  to={`/materials?category=${category.slug}`}
                  className="collection-row__media"
                  aria-label={`Explore ${category.name}`}
                >
                  <img
                    src={asset(category.image)}
                    alt={`${category.name} collection`}
                    loading="lazy"
                    width={1400}
                    height={900}
                  />
                  <span className="collection-row__index" aria-hidden="true">
                    {category.index}
                  </span>
                </Link>
                <div className="collection-row__body">
                  <p className="eyebrow">
                    Collection {category.index} · {items.length} materials
                  </p>
                  <h2 className="display-md">{category.name}</h2>
                  <p className="lead">{category.editorial}</p>

                  <div className="palette">
                    <span className="palette__label">Palette</span>
                    <span className="palette__swatches" aria-hidden="true">
                      {category.palette.map((color) => (
                        <span key={color} className="palette__swatch" style={{ background: color }} />
                      ))}
                    </span>
                  </div>

                  <ul className="collection-row__list">
                    {items.map((item) => (
                      <li key={item.id}>
                        <Link to={`/materials/${item.slug}`}>
                          <span className="collection-row__item-name">{item.name}</span>
                          <span className="collection-row__item-meta">
                            {money(item.price)} / {item.unit} <ArrowUpRight size={14} aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <div className="collection-row__foot">
                    <Link to={`/materials?category=${category.slug}`} className="btn btn--ghost">
                      Explore {category.name} <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <span className="collection-row__from">From {money(from)}</span>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <p className="eyebrow eyebrow--light">Between two collections?</p>
            <h2 className="display-md">
              Compare finishes <em>side by side.</em>
            </h2>
            <p>
              Order up to six samples and judge them in your own light. Complimentary, hand-cut and dispatched within
              two working days.
            </p>
          </div>
          <Link to="/samples" className="btn btn--light">
            Order samples <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  )
}
