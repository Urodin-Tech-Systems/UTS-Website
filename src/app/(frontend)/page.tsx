import type { Metadata } from 'next'
import Link from 'next/link'
import {
  getPublished,
  getPublishedBySlug,
  getHomepageHero,
  str,
  type PublishedDoc,
} from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { SectionHeading, StatusPill, CtaBand, Container } from '@/components/content/PageBits'
import { Reveal } from '@/components/content/Reveal'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Urodin Tech Systems — Technology, Software & Business Systems in Malawi',
  description:
    'Urodin Tech Systems (UTS) designs practical business systems, develops software and provides IT services in Lilongwe, Malawi. Innovating Tomorrow. Empowering Business Today.',
  robots: { index: false, follow: false },
}

const FALLBACK_INTRO = [
  'Technology should solve real operational problems. At Urodin Tech Systems, we focus on understanding how organisations work and developing solutions that make their processes more organised, efficient and manageable.',
  'Our work spans business management systems, custom software, web platforms and IT infrastructure. We also develop our own software products around operational needs that extend beyond individual projects.',
]

export default async function HomePage() {
  const [hero, services, products, projects, homePage] = await Promise.all([
    getHomepageHero(),
    getPublished('services'),
    getPublished('products'),
    getPublished('projects'),
    getPublishedBySlug('pages', 'home'),
  ])
  const linkLabel = (d: PublishedDoc, fallback: string) => str(d.linkLabel) || fallback

  return (
    <>
      {/* Hero — compact, no full-screen treatment */}
      <section className="border-b border-slate-200">
        <Container className="py-12 lg:py-16">
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-navy sm:text-5xl">
            {hero.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">{hero.summary}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/services"
              className="inline-flex items-center justify-center rounded-lg bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-corporate-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
            >
              Explore Our Services
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-lg border-2 border-navy px-6 py-3 text-sm font-semibold text-navy hover:bg-navy/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
            >
              View Our Products
            </Link>
          </div>
        </Container>
      </section>

      {/* Intro — editorial */}
      <section className="bg-white">
        <Container className="py-12 lg:py-16">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
            <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Practical technology. Thoughtful solutions.
            </h2>
            <div className="max-w-3xl space-y-4 text-[17px] leading-relaxed text-slate-600">
              {homePage?.body ? (
                <RichText data={homePage.body as never} className="richtext" />
              ) : (
                FALLBACK_INTRO.map((p) => <p key={p.slice(0, 24)}>{p}</p>)
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Services overview */}
      <section className="border-t border-slate-200 bg-slate-50">
        <Container className="py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Services"
              title="What We Do"
              intro="We provide practical technology services for businesses, institutions and organisations looking to improve the way they work."
            />
          </div>
          {services.length ? (
            <Reveal>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((s) => (
                  <article
                    key={s.id}
                    className="card-lift flex flex-col rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <h3 className="text-[17px] font-semibold text-navy">{s.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {str(s.summary)}
                    </p>
                    <Link
                      href={`/services/${s.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-electric hover:text-corporate-blue"
                    >
                      {linkLabel(s, 'Explore service')} <span aria-hidden="true">→</span>
                    </Link>
                  </article>
                ))}
              </div>
            </Reveal>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
              Our service catalogue is being published. Please contact UTS to discuss your
              requirements.
            </p>
          )}
          <p className="mt-6">
            <Link
              href="/services"
              className="text-sm font-semibold text-electric hover:text-corporate-blue"
            >
              View all services →
            </Link>
          </p>
        </Container>
      </section>

      {/* Products overview */}
      <section className="bg-white">
        <Container className="py-12 lg:py-16">
          <SectionHeading
            eyebrow="Products"
            title="Technology We Are Building"
            intro="Alongside client-focused technology services, UTS develops proprietary software products addressing broader organisational and operational challenges."
          />
          <Reveal>
            <div className="grid gap-5 md:grid-cols-2">
              {products.map((p, i) => (
                <article
                  key={p.id}
                  className={
                    i === 0
                      ? 'card-lift rounded-xl bg-navy p-6 text-white sm:p-7'
                      : 'card-lift rounded-xl border-2 border-navy/10 bg-white p-6 sm:p-7'
                  }
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-bold">{p.title}</h3>
                    <StatusPill>In Development</StatusPill>
                  </div>
                  <p
                    className={
                      i === 0
                        ? 'mt-1 text-sm font-medium text-cyan'
                        : 'mt-1 text-sm font-medium text-electric'
                    }
                  >
                    {str(p.productCategory)}
                  </p>
                  <p
                    className={
                      i === 0
                        ? 'mt-3 text-[15px] leading-relaxed text-light-blue'
                        : 'mt-3 text-[15px] leading-relaxed text-slate-600'
                    }
                  >
                    {str(p.summary)}
                  </p>
                  <Link
                    href={`/products/${p.slug}`}
                    className={
                      i === 0
                        ? 'mt-5 inline-flex rounded-lg bg-cyan px-5 py-2.5 text-sm font-semibold text-navy hover:bg-cyan-blue'
                        : 'mt-5 inline-flex rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-corporate-blue'
                    }
                  >
                    Explore{' '}
                    {String(p.title)
                      .replace(/^UTS /, '')
                      .replace(/^MOVA.*$/, 'MOVA')}
                  </Link>
                </article>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Selected project work — editorial rows */}
      <section className="border-t border-slate-200 bg-slate-50">
        <Container className="py-12 lg:py-16">
          <SectionHeading
            eyebrow="Projects"
            title="Selected Project Work"
            intro="Our work includes practical business systems designed around real operating requirements, alongside ongoing development of proprietary technology products."
          />
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {projects.map((p, i) => (
              <article key={p.id} className={i > 0 ? 'border-t border-slate-200' : ''}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="group grid gap-2 p-5 transition-colors hover:bg-slate-50 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-navy group-hover:text-electric">
                        {p.title}
                      </h3>
                      {str(p.projectStatusLabel).toLowerCase().includes('historical') ? (
                        <StatusPill tone="history">{str(p.projectStatusLabel)}</StatusPill>
                      ) : (
                        <StatusPill tone="done">
                          {str(p.projectStatusLabel) || 'Completed'}
                        </StatusPill>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                      {str(p.projectCategory)}
                    </p>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                      {str(p.summary)}
                    </p>
                  </div>
                  <span
                    className="hidden text-electric transition-transform group-hover:translate-x-1 lg:block"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              </article>
            ))}
          </div>
          <p className="mt-6">
            <Link
              href="/projects"
              className="text-sm font-semibold text-electric hover:text-corporate-blue"
            >
              View Project References →
            </Link>
          </p>
        </Container>
      </section>

      <CtaBand
        heading="Have a technology requirement in mind?"
        copy="Whether you need a business management system, a website, software development or support with your IT environment, let's discuss the problem and identify a practical way forward."
        label="Contact UTS"
        href="/contact"
      />
    </>
  )
}
