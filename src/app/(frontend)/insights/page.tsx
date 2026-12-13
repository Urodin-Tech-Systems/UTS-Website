import type { Metadata } from 'next'
import Link from 'next/link'
import { getPublished, getPublishedBySlug, str } from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { PageHeader, Container } from '@/components/content/PageBits'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Insights & Updates',
  description:
    'Insights and updates from Urodin Tech Systems on products, business systems, software engineering and IT infrastructure.',
  robots: { index: false, follow: false },
}

export default async function InsightsPage() {
  const [posts, landing] = await Promise.all([
    getPublished('posts'),
    getPublishedBySlug('pages', 'insights'),
  ])
  return (
    <>
      <PageHeader
        eyebrow="Insights"
        title="Insights & Updates"
        intro={
          <>
            Ideas, developments and practical technology perspectives. This is where UTS shares
            selected updates on its products, technology projects, business systems and practical
            approaches to digital improvement.
          </>
        }
      />
      <Container className="py-12">
        {landing?.body ? (
          <RichText data={landing.body as never} className="richtext mb-10 max-w-3xl" />
        ) : null}
        {posts.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <article
                key={p.id}
                className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md"
              >
                {p.updatedAt ? (
                  <p className="text-xs font-medium text-slate-500">
                    {new Date(p.updatedAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                ) : null}
                <h2 className="mt-2 text-[17px] font-semibold text-navy">
                  <Link href={`/insights/${p.slug}`} className="hover:text-electric">
                    {p.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{str(p.summary)}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
            <h2 className="text-xl font-semibold text-navy">More insights are on the way.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              We are preparing useful updates on our work, products and technology developments.
              Please check back as new content is published.
            </p>
          </div>
        )}
      </Container>
    </>
  )
}
