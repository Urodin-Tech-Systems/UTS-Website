import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublishedBySlug, meta, str } from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { Container, CtaBand } from '@/components/content/PageBits'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const doc = await getPublishedBySlug('services', slug)
  const m = meta(doc, 'Service', 'UTS technology services.')
  return { ...m, robots: { index: false, follow: false } }
}

export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = await getPublishedBySlug('services', slug)
  if (!doc) notFound()
  return (
    <>
      <Container className="py-10 lg:py-12">
        <p className="text-sm">
          <Link href="/services" className="font-medium text-electric hover:text-corporate-blue">
            ← All services
          </Link>
        </p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          {doc.title}
        </h1>
        {str(doc.summary) ? (
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-600">
            {str(doc.summary)}
          </p>
        ) : null}
        <div className="mt-8 max-w-3xl">
          <RichText data={doc.body as never} className="richtext" />
          {str(doc.note) ? (
            <aside className="mt-8 rounded-lg border-l-4 border-electric bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
              <strong className="text-navy">Please note: </strong>
              {str(doc.note)}
            </aside>
          ) : null}
        </div>
      </Container>
      <CtaBand
        heading="Let's discuss what your organisation needs."
        copy="Tell us about the process, system or technology challenge you want to address. We can discuss the requirement and determine an appropriate scope of work."
        label="Make an Enquiry"
        href="/contact"
      />
    </>
  )
}
