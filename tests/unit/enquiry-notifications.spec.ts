import { afterEach, describe, expect, it, vi } from 'vitest'

import { notifyNewEnquiry, type EnquiryNotification } from '../../src/lib/enquiry-notifications'

const enquiry: EnquiryNotification = {
  reference: 'UTS-TEST-1',
  category: 'general',
  subject: 'Project question',
  name: 'Test Visitor',
  email: 'visitor@example.test',
}

const savedEnv = { ...process.env }
afterEach(() => {
  process.env = { ...savedEnv }
})

function mockPayload(sendEmail: ReturnType<typeof vi.fn>) {
  return {
    sendEmail,
    logger: { error: vi.fn() },
  }
}

describe('notifyNewEnquiry', () => {
  it('is a safe no-op when email is not configured', async () => {
    delete process.env.EMAIL_ADMIN_RECIPIENT
    delete process.env.EMAIL_FROM_ADDRESS
    const sendEmail = vi.fn()
    const payload = mockPayload(sendEmail)
    const result = await notifyNewEnquiry(payload as never, enquiry)
    expect(result).toEqual({ sent: false, reason: 'not-configured' })
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('sends through Payload when configured and honours reply-to', async () => {
    process.env.EMAIL_ADMIN_RECIPIENT = 'enquiries@example.test'
    process.env.EMAIL_FROM_ADDRESS = 'website@example.test'
    process.env.EMAIL_REPLY_TO = 'reply@example.test'
    const sendEmail = vi.fn().mockResolvedValue(undefined)
    const payload = mockPayload(sendEmail)
    const result = await notifyNewEnquiry(payload as never, enquiry)
    expect(result.sent).toBe(true)
    expect(sendEmail).toHaveBeenCalledTimes(1)
    const message = sendEmail.mock.calls[0][0] as Record<string, unknown>
    expect(message.to).toBe('enquiries@example.test')
    expect(message.replyTo).toBe('reply@example.test')
    expect(String(message.subject)).toContain('UTS-TEST-1')
    expect(String(message.text)).not.toContain('enquiry body')
  })

  it('never throws when sending fails and logs only the error name', async () => {
    process.env.EMAIL_ADMIN_RECIPIENT = 'enquiries@example.test'
    process.env.EMAIL_FROM_ADDRESS = 'website@example.test'
    delete process.env.EMAIL_REPLY_TO
    const sendEmail = vi.fn().mockRejectedValue(new Error('smtp unavailable'))
    const payload = mockPayload(sendEmail)
    const result = await notifyNewEnquiry(payload as never, enquiry)
    expect(result).toEqual({ sent: false, reason: 'send-failed' })
    expect(payload.logger.error).toHaveBeenCalledWith({
      msg: 'enquiry_notification_failed',
      errorName: 'Error',
    })
  })
})
