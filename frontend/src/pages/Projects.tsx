import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '../components/Reveal'
import { PROJECTS } from '../data/content'
import { PRODUCT_BY_SLUG } from '../data/products'
import { asset } from '../lib/format'
import { usePageTitle } from '../lib/hooks'

export function Projects() {
  usePageTitle('Projects')
  const [featured, ...rest] = PROJECTS

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__grid">
          <div>
            <p className="eyebrow">Projects</p>
            <h1 className="display-xl page-hero__title">
              In <em>application.</em>
            </h1>
          </div>
          <div className="page-hero__aside">
            <p className="lead">
              A material only proves itself once it is built. A few recent projects where our stone, timber, metal and
              glass do the quiet work — and the architects who specified them say it better than we can.
            </p>
            <p className="page-hero__meta">Portugal · Japan · United States · Egypt</p>
          </div>
        </div>
      </section>

      {featured && (
        <section className="section section--flush">
          <div className="container">
            <Reveal className="project-feature project-feature--wide">
              <div className="project-feature__media">
                <img
                  src={asset(featured.image)}
                  alt={`${featured.title} — ${featured.typology} in ${featured.location}`}
                  width={1600}
                  height={1100}
                  style={{ objectPosition: featured.imagePosition }}
                />
                <p className="project-feature__tag">Featured project</p>
              </div>
              <div className="project-feature__body">
                <p className="eyebrow">
                  {featured.location} · {featured.year}
                </p>
                <h2 className="display-md">{featured.title}</h2>
                <p className="project-feature__meta">{featured.typology}</p>
                <p className="lead">{featured.summary}</p>
                <p>{featured.story}</p>
                <blockquote className="project-feature__quote">
                  <p>“{featured.quote}”</p>
                  <cite>{featured.attribution}</cite>
                </blockquote>
                <ul className="material-chips">
                  {featured.materials.map((material) => {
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
              </div>
            </Reveal>
          </div>
        </section>
      )}

      <section className="section section--flush-top">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">More from the archive</p>
              <h2 className="display-md">
                Built to be <em>lived in.</em>
              </h2>
            </div>
            <Link to="/materials" className="text-link">
              Explore the materials <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="project-grid">
            {rest.map((project, index) => (
              <Reveal key={project.slug} as="article" delay={index * 80} className="project-card">
                <div className="project-card__media">
                  <img
                    src={asset(project.image)}
                    alt={`${project.title} — ${project.typology} in ${project.location}`}
                    loading="lazy"
                    width={1600}
                    height={1100}
                    style={{ objectPosition: project.imagePosition }}
                  />
                  <span className="project-card__year">{project.year}</span>
                </div>
                <div className="project-card__body">
                  <p className="eyebrow">
                    {project.location} · {project.typology}
                  </p>
                  <h3 className="display-sm">{project.title}</h3>
                  <p>{project.summary}</p>
                  <blockquote className="project-card__quote">
                    <p>“{project.quote}”</p>
                    <cite>{project.attribution}</cite>
                  </blockquote>
                  <ul className="material-chips material-chips--compact">
                    {project.materials.map((material) => {
                      const item = PRODUCT_BY_SLUG.get(material.slug)
                      if (!item) return null
                      return (
                        <li key={material.slug}>
                          <Link to={`/materials/${item.slug}`}>{item.name}</Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <p className="eyebrow eyebrow--light">Have a project in mind?</p>
            <h2 className="display-md">
              Bring us your <em>drawings.</em>
            </h2>
            <p>
              Trade account holders get trade pricing, a named materials advisor and priority production. Tell us what
              you’re building.
            </p>
          </div>
          <div className="cta-band__actions">
            <Link to="/trade" className="btn btn--light">
              Apply to the trade program <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/samples" className="btn btn--outline-light">
              Order samples
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
