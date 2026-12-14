import type { Metadata } from 'next'
import Link from 'next/link'
import { getPublished, getPublishedBySlug, str, lines } from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { PageHeader, Container, CtaBand, StatusPill } from '@/components/content/PageBits'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'UTS Products',
  description:
    'UTS proprietary software in development: OpsPilot for IT operations and MOVA for operations and workflow management.',
  robots: { index: false, follow: false },
}

export default async function ProductsPage() {
  const [products, landing] = await Promise.all([
    getPublished('products'),
    getPublishedBySlug('pages', 'products'),
  ])
  return (
    <>
      <PageHeader
        eyebrow="Products"
        title="UTS Products"
        intro={
          <>
            Developing software for operational challenges. UTS develops proprietary software
            products with a focus on practical organisational and technology needs.
          </>
        }
      />
      <Container className="py-12">
        {landing?.body ? (
          <RichText data={landing.body as never} className="richtext mb-10 max-w-3xl" />
        ) : (
          <p className="mb-10 max-w-3xl text-[17px] leading-relaxed text-slate-600">
            Each product has a distinct purpose and development direction. Our products are being
            developed progressively, with attention to architecture, security, usability and
            long-term maintainability.
          </p>
        )}
        <div className="space-y-6">
          {products.map((p, i) => (
            <article
              key={p.id}
              className={
                i === 0
                  ? 'grid gap-6 rounded-2xl bg-navy p-6 text-white sm:p-8 lg:grid-cols-[1.5fr_1fr]'
                  : 'grid gap-6 rounded-2xl border-2 border-navy/10 bg-white p-6 sm:p-8 lg:grid-cols-[1.5fr_1fr]'
              }
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold tracking-tight">{p.title}</h2>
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
                      ? 'mt-3 max-w-2xl leading-relaxed text-light-blue'
                      : 'mt-3 max-w-2xl leading-relaxed text-slate-600'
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
              </div>
              <div className={i === 0 ? 'text-sm text-light-blue' : 'text-sm text-slate-600'}>
                <h3 className={i === 0 ? 'font-semibold text-white' : 'font-semibold text-navy'}>
                  Development direction
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {lines(p.features)
                    .slice(0, 5)
                    .map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                </ul>
                {str(p.technologyFoundation) ? (
                  <p className="mt-4">
                    <span className="font-semibold">Technology foundation: </span>
                    {str(p.technologyFoundation)}
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </Container>
      <CtaBand
        heading="Interested in the direction of our products?"
        copy="We welcome conversations with organisations interested in the problems our products are being developed to address."
        label="Contact UTS"
        href="/contact"
      />
    </>
  )
}
