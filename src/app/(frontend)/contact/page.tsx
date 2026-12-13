import type { Metadata } from 'next'
import { COMPANY } from '@/lib/brand'
import { PageHeader, Container } from '@/components/content/PageBits'
import { SocialLinks } from '@/components/layout/SocialLinks'
import { EnquiryForm } from './EnquiryForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Contact UTS',
  description:
    'Contact Urodin Tech Systems in Lilongwe, Malawi to discuss business systems, software development, websites or IT infrastructure support.',
  robots: { index: false, follow: false },
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string }>
}) {
  const { area } = await searchParams
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Contact UTS"
        intro={
          <>
            Let&rsquo;s talk about your technology requirements. Whether you are exploring a
            business management system, software development, a website or IT infrastructure
            support, we would be glad to hear about your requirements.
          </>
        }
      />
      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr]">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-navy">Urodin Tech Systems</h2>
              <p className="mt-1 text-[15px] text-slate-600">{COMPANY.location}</p>
              <address className="mt-4 space-y-3 text-[15px] not-italic text-slate-700">
                <p>
                  Email:{' '}
                  <a
                    href={COMPANY.emailHref}
                    className="font-medium text-electric hover:text-corporate-blue"
                  >
                    {COMPANY.email}
                  </a>
                </p>
                <p>
                  Telephone:{' '}
                  <a
                    href={COMPANY.phoneHref}
                    className="font-medium text-electric hover:text-corporate-blue"
                  >
                    {COMPANY.phoneDisplay}
                  </a>
                </p>
              </address>
            </div>
            <div className="flex flex-col gap-3">
              <a
                href={COMPANY.emailHref}
                className="inline-flex items-center justify-center rounded-lg bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-corporate-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
              >
                Send an Email
              </a>
              <a
                href={COMPANY.phoneHref}
                className="inline-flex items-center justify-center rounded-lg border-2 border-navy px-6 py-3 text-sm font-semibold text-navy hover:bg-navy/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
              >
                Call UTS
              </a>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-navy">Connect with UTS</h3>
              <SocialLinks className="mt-3" />
            </div>
            <p className="text-sm leading-relaxed text-slate-500">{COMPANY.tagline}</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-navy">Send Us an Enquiry</h2>
            <p className="mt-1.5 mb-6 text-sm text-slate-600">
              Fields marked * are required. We reply to enquiries received through this form by
              email.
            </p>
            <EnquiryForm defaultArea={area} />
          </div>
        </div>
      </Container>
    </>
  )
}
