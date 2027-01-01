import { useState } from 'react'
import type { CSSProperties } from 'react'
import { assetPath, rankOf } from '../lib'
import type { Project, Suit, UiStrings } from '../lib'
import { CaseStudyButton, ProjectDialog } from './CaseStudy'
import { SocialIcon, SuitIcon } from './SuitIcon'

const rankLabels = ['A', 'K', 'Q', 'J']

const webpOf = (file: string) => file.replace(/\.(jpe?g|png)$/i, '.webp')

function ProjectGallery({ images }: { images: Project['images'] }) {
  const [active, setActive] = useState(0)
  const image = images[active]
  return (
    <div className="project-gallery">
      <a className="project-shot" href={assetPath(image.src)} target="_blank" rel="noreferrer">
        <picture>
          <source srcSet={assetPath(webpOf(image.src))} type="image/webp" />
          <img src={assetPath(image.src)} width={1600} height={1000} loading="lazy" decoding="async" alt={image.alt} />
        </picture>
      </a>
      {images.length > 1 && (
        <div className="project-thumbs">
          {images.map((item, i) => (
            <button key={item.src} type="button" className={i === active ? 'is-active' : ''} aria-pressed={i === active} aria-label={item.alt} onClick={() => setActive(i)}>
              <picture>
                <source srcSet={assetPath(webpOf(item.src))} type="image/webp" />
                <img src={assetPath(item.src)} width={160} height={100} loading="lazy" decoding="async" alt="" />
              </picture>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function ProjectLink({ project, githubLabel, labels }: { project: Project; githubLabel: string; labels: UiStrings }) {
  if (!project.href) return null
  const isRepo = project.href.startsWith('https://github.com/')
  const label = isRepo ? githubLabel : labels.openDemo
  return (
    <a className="project-link" href={project.href} target="_blank" rel="noreferrer" aria-label={`${label}: ${project.name}`} title={label}>
      {isRepo ? <SocialIcon kind="github" /> : <span aria-hidden="true">↗</span>}
    </a>
  )
}

/** Opens the full card from the deck: screenshots and the long explanation. */
export function DetailsButton({ project, githubLabel, labels }: { project: Project; githubLabel: string; labels: UiStrings }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="details-open" aria-haspopup="dialog" aria-label={`${labels.details}: ${project.name}`} onClick={() => setOpen(true)}>
        {labels.details} <span aria-hidden="true">→</span>
      </button>
      {open && (
        <ProjectDialog project={project} labels={labels} className="details-dialog" onClose={() => setOpen(false)}>
          {project.images.length > 0 && <ProjectGallery images={project.images} />}
          <div className="details-body">
            <p className="project-description">{project.description}</p>
            <p className="project-detail">{project.detail}</p>
            <div className="project-bottom">
              <ul className="stack">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
              <ProjectLink project={project} githubLabel={githubLabel} labels={labels} />
            </div>
          </div>
        </ProjectDialog>
      )}
    </>
  )
}

export function ProjectCard({ project, index, label, labels }: { project: Project; index: number; label: string; labels: UiStrings }) {
  const featured = project.images.length > 0
  return (
    <article className={`project-card suit-${project.suit}${featured ? ' project-card-featured' : ''}`} data-reveal style={{ '--delay': `${index * 120}ms` } as CSSProperties}>
      <div className="project-body">
        <div className="card-topline">
          <span className="card-rank">{rankOf(index)}</span>
          <SuitIcon suit={project.suit} className="project-suit" />
        </div>
        <p className="card-eyebrow">{project.eyebrow}</p>
        <h3>{project.name}</h3>
        <p className="project-description">{project.description}</p>
        <p className="project-detail">{project.detail}</p>
        <CaseStudyButton project={project} labels={labels} />
        <div className="project-bottom">
          <ul className="stack">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
          <ProjectLink project={project} githubLabel={label} labels={labels} />
        </div>
      </div>
      {featured && <ProjectGallery images={project.images} />}
    </article>
  )
}

export function SkillCard({ suit, title, items, index }: { suit: Suit; title: string; items: string; index: number }) {
  const list = items.split('·').map((item) => item.trim()).filter(Boolean)
  const rank = rankLabels[index % rankLabels.length]
  return (
    <article className={`skill-card suit-${suit}`} data-reveal style={{ '--delay': `${index * 90}ms` } as CSSProperties}>
      <SuitIcon suit={suit} className="skill-watermark" />
      <span className="skill-corner" aria-hidden="true">{rank}<SuitIcon suit={suit} className={`suit suit-${suit}`} /></span>
      <h3 className="skill-title">{title}</h3>
      <ul className="skill-items">{list.map((item) => <li key={item}>{item}</li>)}</ul>
      <span className="skill-corner bottom" aria-hidden="true">{rank}<SuitIcon suit={suit} className={`suit suit-${suit}`} /></span>
    </article>
  )
}

type TimelineProps = {
  suit: Suit
  title: string
  detail: string
  step: number
  logo?: string | null
  href?: string | null
  hrefLabel?: string
}

export function TimelineCard({ suit, title, detail, step, logo = null, href = null, hrefLabel = '' }: TimelineProps) {
  const webp = logo && !logo.endsWith('.svg') ? webpOf(logo) : null
  return (
    <li className={`timeline-card${logo ? ' timeline-card-featured' : ''}`} data-reveal style={{ '--delay': `${(step - 1) * 90}ms` } as CSSProperties}>
      <span className="timeline-node" aria-hidden="true"><SuitIcon suit={suit} className={`suit-${suit}`} /></span>
      <span className="timeline-step" aria-hidden="true">{String(step).padStart(2, '0')}</span>
      <h3>{title}</h3>
      <p>{detail}</p>
      {href && href.includes('linkedin.com') && <p><a className="text-link timeline-linkedin" href={href} target="_blank" rel="noreferrer"><SocialIcon kind="linkedin" /> LinkedIn <span aria-hidden="true">↗</span></a></p>}
      {href && !href.includes('linkedin.com') && <p><a className="text-link" href={href} target="_blank" rel="noreferrer">{hrefLabel} <span aria-hidden="true">↗</span></a></p>}
      {logo && (
        <picture className="timeline-logo-plate">
          {webp && <source srcSet={assetPath(webp)} type="image/webp" />}
          <img className="timeline-logo-bottom" src={assetPath(logo)} width={272} height={75} loading="lazy" decoding="async" alt={title.split(' · ').pop() ?? ''} />
        </picture>
      )}
    </li>
  )
}

type CredentialProps = {
  suit: Suit
  kicker: string
  title: string
  detail: string
  href: string | null
  hrefLabel: string
}

export function CredentialChip({ suit, kicker, title, detail, href, hrefLabel }: CredentialProps) {
  const linkedin = href?.includes('linkedin.com')
  return (
    <li className="credential" data-reveal>
      <span className={`poker-chip suit-${suit}`} aria-hidden="true"><SuitIcon suit={suit} /></span>
      <div className="credential-body">
        <p className="credential-kicker">{kicker}</p>
        <h3>{title}</h3>
        {detail && <p>{detail}</p>}
        {href && <a className="text-link credential-link" href={href} target="_blank" rel="noreferrer">{linkedin ? <><SocialIcon kind="linkedin" /> LinkedIn</> : hrefLabel} <span aria-hidden="true">↗</span></a>}
      </div>
    </li>
  )
}
