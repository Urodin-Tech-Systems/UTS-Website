import { afterEach, describe, expect, it } from 'vitest'

import { getServerUrl, isBuildPhase, isSecureDeployment, requireEnv } from '../../src/lib/env'

const original = { ...process.env }

afterEach(() => {
  process.env = { ...original }
})

describe('requireEnv', () => {
  it('returns a set value', () => {
    process.env.UTS_TEST_VALUE = 'abc'
    expect(requireEnv('UTS_TEST_VALUE')).toBe('abc')
  })

  it('throws a helpful error when missing or blank', () => {
    delete process.env.UTS_TEST_VALUE
    expect(() => requireEnv('UTS_TEST_VALUE')).toThrow(/UTS_TEST_VALUE/)
    process.env.UTS_TEST_VALUE = '   '
    expect(() => requireEnv('UTS_TEST_VALUE')).toThrow(/UTS_TEST_VALUE/)
  })
})

describe('getServerUrl', () => {
  it('defaults to local development and never assumes a production domain', () => {
    delete process.env.NEXT_PUBLIC_SERVER_URL
    expect(getServerUrl()).toBe('http://localhost:3000')
  })

  it('uses the configured URL and trims trailing slashes', () => {
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.test///'
    expect(getServerUrl()).toBe('https://example.test')
  })
})

describe('isBuildPhase', () => {
  it('is true only during the production build phase', () => {
    process.env.NEXT_PHASE = 'phase-production-build'
    expect(isBuildPhase()).toBe(true)
    process.env.NEXT_PHASE = 'phase-production-server'
    expect(isBuildPhase()).toBe(false)
  })
})

describe('isSecureDeployment', () => {
  it('is false for local HTTP and true for HTTPS URLs', () => {
    delete process.env.NEXT_PUBLIC_SERVER_URL
    expect(isSecureDeployment()).toBe(false)
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.test'
    expect(isSecureDeployment()).toBe(true)
    process.env.NEXT_PUBLIC_SERVER_URL = 'HTTPS://EXAMPLE.TEST'
    expect(isSecureDeployment()).toBe(true)
  })
})
