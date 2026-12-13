import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublishedBySlug, meta, str } from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { Container, CtaBand, StatusPill } from '@/components/content/PageBits'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const doc = await getPublishedBySlug('projects', slug)
  const m = meta(doc, 'Project', 'UTS project reference.')
  return { ...m, robots: { index: false, follow: false } }
}

export default async function ProjectDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = await getPublishedBySlug('projects', slug)
  if (!doc) notFound()
  const historical = str(doc.projectStatusLabel).toLowerCase().includes('historical')
  const facts: Array<[string, string]> = [
    ['Category', str(doc.projectCategory)],
    ['Status', str(doc.projectStatusLabel)],
    ['Technology', str(doc.technology)],
  ].filter(([, v]) => Boolean(v)) as Array<[string, string]>
  return (
    <>
      <Container className="py-10 lg:py-12">
        <p className="text-sm">
          <Link href="/projects" className="font-medium text-electric hover:text-corporate-blue">
            ← All projects
          </Link>
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {doc.title}
          </h1>
          {str(doc.projectStatusLabel) ? (
            <StatusPill tone={historical ? 'history' : 'done'}>
              {str(doc.projectStatusLabel)}
            </StatusPill>
          ) : null}
        </div>
        {str(doc.summary) ? (
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-600">
            {str(doc.summary)}
          </p>
        ) : null}
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <RichText data={doc.body as never} className="richtext" />
          </div>
          {facts.length ? (
            <aside>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-navy">
                  Project facts
                </h2>
                <dl className="mt-3 space-y-3 text-sm">
                  {facts.map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-semibold text-navy">{k}</dt>
                      <dd className="text-slate-600">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {historical ? (
                <p className="mt-4 rounded-xl border border-slate-200 p-5 text-sm leading-relaxed text-slate-600">
                  This is a historical project reference. The website is no longer operational, so
                  no live link is provided.
                </p>
              ) : null}
            </aside>
          ) : null}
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
