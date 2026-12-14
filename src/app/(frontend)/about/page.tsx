import type { Metadata } from 'next'
import { getPublishedBySlug } from '@/lib/content'
import { RichText } from '@/components/content/RichText'
import { PageHeader, Container, CtaBand } from '@/components/content/PageBits'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'About Urodin Tech Systems',
  description:
    'About Urodin Tech Systems (UTS), a Malawi-based technology and software engineering business. Innovating Tomorrow. Empowering Business Today.',
  robots: { index: false, follow: false },
}

const FALLBACK = [
  'Urodin Tech Systems (UTS) is a Malawi-based technology and software engineering business focused on developing practical digital solutions and providing technology services.',
  'We work across business information systems, software development, web platforms and IT infrastructure. Our interest is not simply in introducing technology, but in making it useful within the way organisations actually operate.',
  'Our work combines solution design, application development, business process understanding and practical technology implementation.',
  'As an emerging business, we are building our service capability and proprietary product portfolio through focused development, real project work and continuous technical improvement.',
]

export default async function AboutPage() {
  const doc = await getPublishedBySlug('pages', 'about')
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="About Urodin Tech Systems"
        intro={<>Building practical technology solutions for business and organisational needs.</>}
      />
      <Container className="py-12">
        <article className="max-w-3xl">
          {doc?.body ? (
            <RichText data={doc.body as never} className="richtext" />
          ) : (
            <div className="richtext">
              <h2>Who We Are</h2>
              {FALLBACK.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
              <h2>Our Vision</h2>
              <p>
                To become a recognised technology business delivering useful software products and
                dependable digital solutions that contribute to business and institutional
                development.
              </p>
              <h2>Our Mission</h2>
              <p>
                To design, develop and deliver reliable, practical and cost-conscious technology
                products and services that help businesses and institutions improve operations,
                manage resources, connect systems and achieve sustainable digital transformation.
              </p>
            </div>
          )}
        </article>
      </Container>
      <CtaBand
        heading="Have a technology requirement in mind?"
        copy="Whether you need a business management system, a website, software development or support with your IT environment, let's discuss the problem and identify a practical way forward."
        label="Contact UTS"
        href="/contact"
      />
    </>
  )
}
