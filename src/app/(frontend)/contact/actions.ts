'use server'

import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { ENQUIRY_CATEGORIES } from '@/access/enquiries'
import { getClientIp } from '@/access/rate-limit'
import { notifyNewEnquiry } from '@/lib/enquiry-notifications'

export interface EnquiryState {
  status: 'idle' | 'success' | 'error'
  message: string
  reference?: string
}

const SUCCESS = 'Thank you for contacting Urodin Tech Systems. Your enquiry has been received.'
const ERROR =
  'We could not submit your enquiry at this time. Please try again or contact us directly by email.'
const RATE_LIMITED =
  'Too many submission attempts. Please wait a few minutes and try again, or contact us directly by email.'

function field(formData: FormData, name: string): string {
  const v = formData.get(name)
  return typeof v === 'string' ? v.trim() : ''
}

export async function submitEnquiry(
  _prev: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  // Honeypot: real visitors never see the `website` field.
  if (field(formData, 'website')) return { status: 'error', message: ERROR }

  const name = field(formData, 'name')
  const organisation = field(formData, 'organisation')
  const email = field(formData, 'email')
  const phone = field(formData, 'phone')
  const category = field(formData, 'category')
  const subject = field(formData, 'subject')
  const message = field(formData, 'message')

  const valid =
    name.length > 0 &&
    name.length <= 200 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    (ENQUIRY_CATEGORIES as readonly string[]).includes(category) &&
    subject.length > 0 &&
    subject.length <= 300 &&
    message.length > 0 &&
    message.length <= 10000 &&
    organisation.length <= 200 &&
    phone.length <= 50
  if (!valid) return { status: 'error', message: ERROR }

  let payload: Awaited<ReturnType<typeof getPayload>> | undefined
  try {
    payload = await getPayload({ config: await config })

    // BR-10: this action does not pre-consume rate-limit buckets. The
    // Enquiries beforeValidate hook counts every genuine HTTP create
    // exactly once — including this server action's internal create — and
    // throws 429 when exhausted (caught below). We only resolve the client
    // key server-side from the real request headers and carry it into the
    // synthetic request context, so per-client buckets still apply when
    // proxy headers are trusted. headers() is only available inside a
    // request; fall back to the `direct` client key.
    let ip = 'direct'
    try {
      ip = getClientIp(await headers())
    } catch {
      ip = 'direct'
    }

    const data: Record<string, string> = { name, email, category, subject, message }
    if (organisation) data.organisation = organisation
    if (phone) data.phone = phone
    const created = await payload.create({
      collection: 'enquiries',
      data: data as never,
      overrideAccess: false,
      // Server-controlled request context: host marks this as a genuine
      // HTTP-originated create for the hook's rate limiter, and the
      // server-resolved client key is carried as x-forwarded-for. No
      // exemption marker is used — the hook always counts the attempt.
      req: {
        headers: new Headers({
          host: 'localhost',
          'x-forwarded-for': ip,
        }),
        payload,
        user: undefined,
      } as never,
    })
    // Business-email boundary: notify only after the enquiry is stored.
    // notifyNewEnquiry never throws, and is a no-op until an email provider
    // is configured, so the stored enquiry is unaffected either way.
    const createdRecord = created as {
      reference?: unknown
      category?: unknown
      subject?: unknown
      name?: unknown
      email?: unknown
    }
    await notifyNewEnquiry(payload as never, {
      reference: typeof createdRecord.reference === 'string' ? createdRecord.reference : undefined,
      category: typeof createdRecord.category === 'string' ? createdRecord.category : category,
      subject: typeof createdRecord.subject === 'string' ? createdRecord.subject : subject,
      name: typeof createdRecord.name === 'string' ? createdRecord.name : name,
      email: typeof createdRecord.email === 'string' ? createdRecord.email : email,
    })
    return {
      status: 'success',
      message: SUCCESS,
      reference:
        typeof (created as { reference?: unknown }).reference === 'string'
          ? (created as { reference?: string }).reference
          : undefined,
    }
  } catch (error) {
    if ((error as { status?: unknown })?.status === 429) {
      return { status: 'error', message: RATE_LIMITED }
    }
    // Structured failure log: error name only — never the enquiry body
    // or personal fields.
    payload?.logger.error({
      msg: 'enquiry_submission_failed',
      errorName: error instanceof Error ? error.name : 'UnknownError',
    })
    return { status: 'error', message: ERROR }
  }
}
