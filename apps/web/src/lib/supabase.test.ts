import { describe, expect, it } from 'vitest'
import { parseSupabaseConfig } from './supabase'

describe('parseSupabaseConfig', () => {
  it('requires both URL and publishable key', () => {
    expect(parseSupabaseConfig(undefined, undefined)).toBeNull()
    expect(parseSupabaseConfig('https://project.supabase.co', '')).toBeNull()
  })

  it('accepts HTTPS Supabase configuration', () => {
    expect(parseSupabaseConfig(' https://project.supabase.co ', ' publishable-key ')).toEqual({
      url: 'https://project.supabase.co',
      publishableKey: 'publishable-key',
    })
  })

  it('rejects insecure remote URLs but permits localhost development', () => {
    expect(parseSupabaseConfig('http://project.supabase.co', 'key')).toBeNull()
    expect(parseSupabaseConfig('http://localhost:54321', 'key')).toEqual({
      url: 'http://localhost:54321',
      publishableKey: 'key',
    })
  })
})
