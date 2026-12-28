import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { PROCESS_STEPS, PROJECTS, STATS } from '../data/content'
import { CATEGORIES, PRODUCTS, PRODUCT_BY_SLUG, productsInCategory } from '../data/products'
import { asset, money } from '../lib/format'
import { usePageTitle } from '../lib/hooks'

const featured = PRODUCTS.filter((product) => product.featured)

export function Home() {
  usePageTitle('')
  const project = PROJECTS[0]

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="hero">
        <img
          className="hero__img"
          src={asset('hero-brutalist.webp')}
          alt="Looking up between raw concrete towers towards a pale sky"
          fetchPriority="high"
        />
        <div className="hero__shade" aria-hidden="true" />
        <div className="container hero__inner">
          <p className="hero__eyebrow">STRATA — Architectural Materials · Cairo · Since 2016</p>
          <h1 className="hero__title">
            The raw materials
            <br />
            of <em>remarkable</em>
            <br />
            buildings.
          </h1>
          <div className="hero__bottom">
            <p className="hero__lead">
              Hand-finished concrete, stone, timber, metal and glass — sourced from workshops we know and
              delivered to studios across the world.
            </p>
            <div className="hero__actions">
              <Link to="/materials" className="btn btn--light">
                Explore the library <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/samples" className="btn btn--outline-light">
                Order samples
              </Link>
            </div>
          </div>
        </div>
        <p className="hero__caption" aria-hidden="true">
          Fig. 01 — Board-formed concrete, in application
        </p>
      </section>

      {/* ----------------------------------------------------------- stats */}
      <section className="stats-bar" aria-label="STRATA at a glance">
        <div className="container stats-bar__inner">
          {STATS.map((stat) => (
            <div className="stat" key={stat.label}>
              <span className="stat__value">{stat.value}</span>
              <span className="stat__label">{stat.label}</span>
            </div>
          ))}
          <p className="stats-bar__note">
            Sample boxes are hand-cut in our Cairo workshop and dispatched within two working days.
          </p>
        </div>
      </section>

      {/* -------------------------------------------------------- manifesto */}
      <section className="section manifesto">
        <div className="container manifesto__grid">
          <p className="eyebrow manifesto__eyebrow">01 — The library</p>
          <Reveal className="manifesto__body">
            <h2 className="display-lg">
              We source slowly, finish by hand, and stand behind <em>every square metre.</em>
            </h2>
            <div className="manifesto__cols">
              <p>
                STRATA began in a stone yard in Shaq El-Thoaban, cutting travertine for friends’ apartments. A
                decade later we work with quarries, forests and foundries across Egypt, Türkiye, Italy and Northern
                Europe — but the method hasn’t changed.
              </p>
              <p>
                We choose the block ourselves, finish it in our own workshop, and send a sample so you can hold it
                before you commit. What arrives on site is what you approved in your hand: nothing more uniform,
                nothing less considered.
              </p>
            </div>
            <Link to="/collections" className="text-link">
              Explore the six collections <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ categories */}
      <section className="section section--flush-top">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">02 — Browse by family</p>
              <h2 className="display-md">Six families, one standard.</h2>
            </div>
            <Link to="/collections" className="text-link">
              All collections <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="category-grid">
            {CATEGORIES.map((category, index) => {
              const items = productsInCategory(category.slug)
              const from = Math.min(...items.map((item) => item.price))
              return (
                <Reveal key={category.slug} delay={(index % 3) * 80}>
                  <Link to={`/materials?category=${category.slug}`} className="category-tile">
                    <img src={asset(category.image)} alt="" loading="lazy" width={1400} height={900} />
                    <span className="category-tile__shade" aria-hidden="true" />
                    <span className="category-tile__index">{category.index}</span>
                    <span className="category-tile__arrow" aria-hidden="true">
                      <ArrowUpRight size={20} />
                    </span>
                    <div className="category-tile__content">
                      <h3 className="category-tile__name">{category.name}</h3>
                      <p className="category-tile__tagline">{category.tagline}</p>
                      <p className="category-tile__meta">
                        {items.length} materials · from {money(from)}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- featured */}
      <section className="section section--sand">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">03 — Selected materials</p>
              <h2 className="display-md">
                The ones specifiers <em>come back for.</em>
              </h2>
            </div>
            <Link to="/materials" className="text-link">
              View all {PRODUCTS.length} materials <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="product-grid product-grid--4">
            {featured.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- process */}
      <section className="section">
        <div className="container process">
          <Reveal className="process__media">
            <img
              src={asset('project-salon-verde.webp')}
              alt="Warm timber-lined lounge at Salon Verde, Cairo"
              loading="lazy"
              width={1600}
              height={1100}
            />
            <div className="process__caption">
              <span>Salon Verde</span>
              <span>Cairo · 2023</span>
            </div>
          </Reveal>
          <div className="process__content">
            <p className="eyebrow">04 — From block to building</p>
            <h2 className="display-md">
              A material only earns its place once it is <em>in the room.</em>
            </h2>
            <p className="lead">
              Four steps, one team. The people who cut your sample are the people who check your crate before it
              leaves the yard.
            </p>
            <ol className="process__steps">
              {PROCESS_STEPS.map((step) => (
                <li key={step.index}>
                  <span className="process__step-index">{step.index}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link to="/samples" className="btn">
              Start with a sample box <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- project */}
      <section className="section section--flush-top">
        <div className="container">
          <Reveal className="project-feature">
            <div className="project-feature__media">
              <img
                src={asset(project.image)}
                alt="Curved timber-clad house at Casa Atlântica, Comporta"
                loading="lazy"
                width={1600}
                height={1100}
                style={{ objectPosition: project.imagePosition }}
              />
              <p className="project-feature__tag">Featured project</p>
            </div>
            <div className="project-feature__body">
              <p className="eyebrow">05 — In application</p>
              <h2 className="display-md">{project.title}</h2>
              <p className="project-feature__meta">
                {project.location} · {project.year} · {project.typology}
              </p>
              <p className="lead">{project.summary}</p>
              <blockquote className="project-feature__quote">
                <p>“{project.quote}”</p>
                <cite>{project.attribution}</cite>
              </blockquote>
              <ul className="material-chips">
                {project.materials.map((material) => {
                  const item = PRODUCT_BY_SLUG.get(material.slug)
                  if (!item) return null
                  return (
                    <li key={material.slug}>
                      <Link to={`/materials/${item.slug}`}>
                        {item.name} <span>{material.note}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <Link to="/projects" className="text-link">
                View all projects <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------------- trade */}
      <section className="trade-banner">
        <img
          className="trade-banner__img"
          src={asset('trade-hero.webp')}
          alt=""
          loading="lazy"
          width={1600}
          height={1100}
        />
        <div className="trade-banner__shade" aria-hidden="true" />
        <div className="container trade-banner__inner">
          <p className="eyebrow eyebrow--light">06 — Trade program</p>
          <h2 className="display-lg">
            Specify with <em>confidence.</em>
          </h2>
          <p className="trade-banner__lead">
            Trade pricing, a named materials advisor and Net 30 terms for practices that specify STRATA. From the
            first sample to the final delivery, one team looks after your project.
          </p>
          <ul className="trade-banner__points">
            <li>8–20% trade pricing</li>
            <li>Priority production slots</li>
            <li>Net 30 credit on approval</li>
          </ul>
          <div className="trade-banner__actions">
            <Link to="/trade" className="btn btn--light">
              Apply to the trade program <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/contact" className="btn btn--outline-light">
              Talk to the trade desk
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
