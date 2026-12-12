'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { ENQUIRY_CATEGORIES } from '@/access/enquiries'

export interface EnquiryState {
  status: 'idle' | 'success' | 'error'
  message: string
  reference?: string
}

const SUCCESS =
  'Thank you for contacting Urodin Tech Systems. Your enquiry has been received.'
const ERROR =
  'We could not submit your enquiry at this time. Please try again or contact us directly by email.'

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

  try {
    const payload = await getPayload({ config: await config })
    const data: Record<string, string> = { name, email, category, subject, message }
    if (organisation) data.organisation = organisation
    if (phone) data.phone = phone
    const created = await payload.create({
      collection: 'enquiries',
      data: data as never,
      overrideAccess: false,
    })
    return {
      status: 'success',
      message: SUCCESS,
      reference: typeof (created as { reference?: unknown }).reference === 'string' ? ((created as { reference?: string }).reference) : undefined,
    }
  } catch {
    return { status: 'error', message: ERROR }
  }
}
