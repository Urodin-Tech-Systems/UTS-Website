'use client'

import { useActionState } from 'react'
import { submitEnquiry, type EnquiryState } from './actions'

export const AREA_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'business-management-systems', label: 'Business Management Systems' },
  { value: 'software-development', label: 'Software Development' },
  { value: 'website-development', label: 'Website Development' },
  { value: 'it-infrastructure', label: 'IT Infrastructure and Systems' },
  { value: 'systems-integration', label: 'Systems Integration and Automation' },
  { value: 'technology-advisory', label: 'Technology Advisory' },
  { value: 'opspilot', label: 'OpsPilot' },
  { value: 'mova', label: 'MOVA' },
  { value: 'partnership', label: 'Partnership or Collaboration' },
  { value: 'other', label: 'Other' },
]

const initial: EnquiryState = { status: 'idle', message: '' }

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-navy placeholder:text-slate-400 focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/25'
const labelCls = 'mb-1.5 block text-sm font-medium text-navy'

export function EnquiryForm({ defaultArea }: { defaultArea?: string }) {
  const [state, action, pending] = useActionState(submitEnquiry, initial)
  const areaDefault = AREA_OPTIONS.some((o) => o.value === defaultArea) ? defaultArea : ''

  if (state.status === 'success') {
    return (
      <div role="status" className="rounded-xl border border-emerald-600/30 bg-emerald-50 p-6">
        <h2 className="text-lg font-semibold text-emerald-900">Enquiry received</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-emerald-900">{state.message}</p>
        {state.reference ? (
          <p className="mt-3 text-sm text-emerald-800">
            Reference: <span className="font-semibold">{state.reference}</span>
          </p>
        ) : null}
      </div>
    )
  }

  return (
    <form action={action} noValidate={false} className="space-y-5">
      {state.status === 'error' ? (
        <p
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.message}
        </p>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className={labelCls}>
            Full name{' '}
            <span aria-hidden="true" className="text-electric">
              *
            </span>
          </label>
          <input
            id="enq-name"
            name="name"
            type="text"
            required
            maxLength={200}
            autoComplete="name"
            className={inputCls}
            placeholder="Your full name"
          />
        </div>
        <div>
          <label htmlFor="enq-org" className={labelCls}>
            Organisation <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="enq-org"
            name="organisation"
            type="text"
            maxLength={200}
            autoComplete="organization"
            className={inputCls}
            placeholder="Organisation name"
          />
        </div>
        <div>
          <label htmlFor="enq-email" className={labelCls}>
            Email address{' '}
            <span aria-hidden="true" className="text-electric">
              *
            </span>
          </label>
          <input
            id="enq-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={inputCls}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="enq-phone" className={labelCls}>
            Phone number <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            maxLength={50}
            autoComplete="tel"
            className={inputCls}
            placeholder="+265 …"
          />
        </div>
        <div>
          <label htmlFor="enq-category" className={labelCls}>
            Area of interest{' '}
            <span aria-hidden="true" className="text-electric">
              *
            </span>
          </label>
          <select
            id="enq-category"
            name="category"
            required
            defaultValue={areaDefault}
            className={inputCls}
          >
            <option value="" disabled>
              Select an area…
            </option>
            {AREA_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="enq-subject" className={labelCls}>
            Subject{' '}
            <span aria-hidden="true" className="text-electric">
              *
            </span>
          </label>
          <input
            id="enq-subject"
            name="subject"
            type="text"
            required
            maxLength={300}
            className={inputCls}
            placeholder="What is this enquiry about?"
          />
        </div>
      </div>
      <div>
        <label htmlFor="enq-message" className={labelCls}>
          Message{' '}
          <span aria-hidden="true" className="text-electric">
            *
          </span>
        </label>
        <textarea
          id="enq-message"
          name="message"
          required
          rows={6}
          className={inputCls}
          placeholder="Tell us about your requirement, process or challenge…"
        />
      </div>
      {/* Honeypot anti-spam field — must stay empty */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center rounded-lg bg-navy px-7 py-3 text-sm font-semibold text-white hover:bg-corporate-blue disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
      >
        {pending ? 'Sending…' : 'Send Enquiry'}
      </button>
    </form>
  )
}
