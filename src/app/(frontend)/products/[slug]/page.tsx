import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublished, getPublishedBySlug, meta, str, lines } from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { Container, CtaBand, StatusPill } from '@/components/content/PageBits'
import { Reveal } from '@/components/content/Reveal'
import { PRODUCT_VISUALS } from '@/lib/product-visuals'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const doc = await getPublishedBySlug('products', slug)
  const m = meta(doc, 'Product', 'UTS product in development.')
  return { ...m, robots: { index: false, follow: false } }
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null
  return (
    <div>
      <h2 className="text-lg font-semibold text-navy">{title}</h2>
      <ul className="mt-3 grid gap-x-8 gap-y-2 text-[15px] text-slate-700 sm:grid-cols-2">
        {items.map((f) => (
          <li key={f} className="flex gap-2">
            <span className="text-electric" aria-hidden="true">
              —
            </span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = await getPublishedBySlug('products', slug)
  if (!doc) notFound()
  const isOpsPilot = slug === 'opspilot'
  const visuals = PRODUCT_VISUALS[slug] ?? []
  return (
    <>
      <Container className="py-10 lg:py-12">
        <p className="text-sm">
          <Link href="/products" className="font-medium text-electric hover:text-corporate-blue">
            ← All products
          </Link>
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">{doc.title}</h1>
          <StatusPill>In Development</StatusPill>
        </div>
        {str(doc.productCategory) ? (
          <p className="mt-1.5 font-medium text-electric">{str(doc.productCategory)}</p>
        ) : null}
        {str(doc.summary) ? (
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-600">
            {str(doc.summary)}
          </p>
        ) : null}
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <RichText data={doc.body as never} className="richtext" />
            {visuals.length ? (
              <Reveal className="mt-10">
                <h2 className="text-lg font-semibold text-navy">
                  From the current development build
                </h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  {visuals.map((visual) => (
                    <figure
                      key={visual.src}
                      className="card-lift overflow-hidden rounded-xl border border-slate-200"
                    >
                      {/* Native img with explicit dimensions avoids layout shift;
                          screenshots are versioned static assets. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={visual.src}
                        alt={visual.alt}
                        width={1280}
                        height={800}
                        className="aspect-[16/10] w-full object-cover object-top"
                      />
                      <figcaption className="bg-slate-50 px-4 py-3 text-sm text-slate-600">
                        {visual.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </Reveal>
            ) : null}
            <div className="mt-10 space-y-8">
              <ListBlock title="Development direction" items={lines(doc.features)} />
              <ListBlock title="Design principles" items={lines(doc.designPrinciples)} />
            </div>
          </div>
          <aside className="space-y-4">
            {str(doc.developmentPosition) ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-navy">
                  Current development position
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {str(doc.developmentPosition)}
                </p>
              </div>
            ) : null}
            {str(doc.technologyFoundation) ? (
              <div className="rounded-xl border border-slate-200 p-5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-navy">
                  Technology foundation
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {str(doc.technologyFoundation)}
                </p>
              </div>
            ) : null}
            {str(doc.importantNote) ? (
              <div
                className={
                  isOpsPilot
                    ? 'rounded-xl bg-navy p-5 text-sm leading-relaxed text-light-blue'
                    : 'rounded-xl border-2 border-electric/30 bg-electric/5 p-5 text-sm leading-relaxed text-slate-700'
                }
              >
                <h2
                  className={
                    isOpsPilot
                      ? 'text-sm font-bold uppercase tracking-wide text-white'
                      : 'text-sm font-bold uppercase tracking-wide text-navy'
                  }
                >
                  Important
                </h2>
                <p className="mt-2">{str(doc.importantNote)}</p>
              </div>
            ) : null}
          </aside>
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
