import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublishedBySlug, meta, str } from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { Container } from '@/components/content/PageBits'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const doc = await getPublishedBySlug('posts', slug)
  const m = meta(doc, 'Insight', 'UTS insights and updates.')
  return { ...m, robots: { index: false, follow: false } }
}

export default async function InsightDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = await getPublishedBySlug('posts', slug)
  if (!doc) notFound()
  return (
    <Container className="py-10 lg:py-12">
      <p className="text-sm">
        <Link href="/insights" className="font-medium text-electric hover:text-corporate-blue">
          ← All insights
        </Link>
      </p>
      <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-navy sm:text-4xl">
        {doc.title}
      </h1>
      {str(doc.summary) ? (
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-600">{str(doc.summary)}</p>
      ) : null}
      <div className="mt-8 max-w-3xl">
        <RichText data={doc.body as never} className="richtext" />
      </div>
    </Container>
  )
}
