import Link from 'next/link'
import { Container } from '@/components/content/PageBits'

export default function NotFound() {
  return (
    <Container className="py-20 text-center">
      <h1 className="text-3xl font-bold text-navy">Page not found</h1>
      <p className="mx-auto mt-3 max-w-md text-slate-600">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-lg bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-corporate-blue"
      >
        Return to the home page
      </Link>
    </Container>
  )
}
