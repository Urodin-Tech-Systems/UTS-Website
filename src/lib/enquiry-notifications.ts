/**
 * Enquiry notification boundary (business-email readiness).
 *
 * The database record is the record of truth for every enquiry: an enquiry
 * is stored successfully independently of email delivery, and this helper
 * never throws, so email can never make a stored enquiry disappear (SRS
 * requirement; see docs/business-email-readiness.md).
 *
 * Delivery is deliberately unconfigured until the owner selects a domain
 * and a sending provider: without `EMAIL_ADMIN_RECIPIENT` and
 * `EMAIL_FROM_ADDRESS` this is a safe no-op. When configured it delegates to
 * Payload's email adapter, so the provider stays replaceable through
 * configuration rather than application code.
 */

export interface EnquiryNotification {
  reference?: string | null
  category: string
  subject: string
  name: string
  email: string
}

interface NotifyLogger {
  logger: { error: (entry: Record<string, unknown>) => void }
}

export async function notifyNewEnquiry(
  payload: NotifyLogger & {
    sendEmail: (message: Record<string, unknown>) => Promise<unknown>
  },
  enquiry: EnquiryNotification,
): Promise<{ sent: boolean; reason: string }> {
  const adminRecipient = process.env.EMAIL_ADMIN_RECIPIENT?.trim()
  const from = process.env.EMAIL_FROM_ADDRESS?.trim()
  if (!adminRecipient || !from) {
    return { sent: false, reason: 'not-configured' }
  }
  const replyTo = process.env.EMAIL_REPLY_TO?.trim() || enquiry.email
  try {
    await payload.sendEmail({
      to: adminRecipient,
      from,
      replyTo,
      subject: `Website enquiry${enquiry.reference ? ` ${enquiry.reference}` : ''}: ${enquiry.subject}`,
      text: [
        `New website enquiry received.`,
        `Category: ${enquiry.category}`,
        `From: ${enquiry.name} <${enquiry.email}>`,
        `Subject: ${enquiry.subject}`,
        enquiry.reference ? `Reference: ${enquiry.reference}` : undefined,
        '',
        'Open the CMS Enquiries collection to view the full message.',
      ]
        .filter(Boolean)
        .join('\n'),
    })
    return { sent: true, reason: 'sent' }
  } catch (error) {
    // Structured log only: error name, never the enquiry body or other
    // personal fields.
    payload.logger.error({
      msg: 'enquiry_notification_failed',
      errorName: error instanceof Error ? error.name : 'UnknownError',
    })
    return { sent: false, reason: 'send-failed' }
  }
}
