import type { Metadata } from 'next'
import Link from 'next/link'
import { getPublished, getPublishedBySlug, str } from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { PageHeader, Container, CtaBand, StatusPill } from '@/components/content/PageBits'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Projects & References',
  description:
    'Selected UTS project work: Excel business management systems for Stacks Trading and F&S Collection, and the historical Anek Construction website reference.',
  robots: { index: false, follow: false },
}

export default async function ProjectsPage() {
  const [projects, landing] = await Promise.all([
    getPublished('projects'),
    getPublishedBySlug('pages', 'projects'),
  ])
  return (
    <>
      <PageHeader
        eyebrow="Projects"
        title="Projects & References"
        intro={
          <>
            Practical solutions built around real requirements. Our project work demonstrates how we
            approach business systems, digital platforms and practical technology requirements.
          </>
        }
      />
      <Container className="py-12">
        {landing?.body ? (
          <RichText data={landing.body as never} className="richtext mb-8 max-w-3xl" />
        ) : (
          <p className="mb-8 max-w-3xl text-[17px] leading-relaxed text-slate-600">
            The references below distinguish completed solutions from ongoing proprietary product
            development.
          </p>
        )}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {projects.map((p, i) => {
            const historical = str(p.projectStatusLabel).toLowerCase().includes('historical')
            return (
              <article key={p.id} className={i > 0 ? 'border-t border-slate-200' : ''}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="group grid gap-3 p-5 hover:bg-slate-50 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-navy group-hover:text-electric">
                        {p.title}
                      </h2>
                      <StatusPill tone={historical ? 'history' : 'done'}>
                        {str(p.projectStatusLabel)}
                      </StatusPill>
                    </div>
                    <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                      {str(p.projectCategory)}
                    </p>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                      {str(p.summary)}
                    </p>
                    {str(p.technology) ? (
                      <p className="mt-2 text-xs text-slate-500">Technology: {str(p.technology)}</p>
                    ) : null}
                  </div>
                  <span className="text-sm font-semibold text-electric">View reference →</span>
                </Link>
              </article>
            )
          })}
        </div>
      </Container>
      <CtaBand
        heading="Have a similar project in mind?"
        copy="If your organisation needs a business management system, website, software application or another practical technology solution, we would be interested in understanding your requirements."
        label="Discuss a Project"
        href="/contact"
      />
    </>
  )
}
