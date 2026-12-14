import type { Metadata } from 'next'
import Link from 'next/link'
import { getPublished, getPublishedBySlug, str } from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { PageHeader, Container, CtaBand } from '@/components/content/PageBits'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Technology Services',
  description:
    'UTS technology services: business management systems, software development, websites, IT infrastructure, integration and technology advisory.',
  robots: { index: false, follow: false },
}

export default async function ServicesPage() {
  const [services, landing] = await Promise.all([
    getPublished('services'),
    getPublishedBySlug('pages', 'services'),
  ])
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Technology Services"
        intro={
          <>
            Technology solutions shaped around your operational needs. UTS provides software,
            business systems and IT services for organisations seeking practical ways to improve
            their operations and make better use of technology.
          </>
        }
      />
      <Container className="py-12">
        {landing?.body ? (
          <RichText data={landing.body as never} className="richtext mb-10 max-w-3xl" />
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <article
              key={s.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md"
            >
              <h2 className="text-[17px] font-semibold text-navy">{s.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{str(s.summary)}</p>
              <Link
                href={`/services/${s.slug}`}
                className="mt-4 text-sm font-semibold text-electric hover:text-corporate-blue"
              >
                {str(s.linkLabel) || 'Explore service'} →
              </Link>
            </article>
          ))}
        </div>
        {services.length === 0 ? (
          <p className="text-slate-500">
            Service details are being published. Please contact UTS directly.
          </p>
        ) : null}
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
