import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type SupabaseConfig = {
  url: string
  publishableKey: string
}

export function parseSupabaseConfig(url?: string, publishableKey?: string): SupabaseConfig | null {
  const normalizedUrl = url?.trim()
  const normalizedKey = publishableKey?.trim()

  if (!normalizedUrl || !normalizedKey) return null

  try {
    const parsedUrl = new URL(normalizedUrl)
    if (parsedUrl.protocol !== 'https:' && parsedUrl.hostname !== 'localhost') return null
  } catch {
    return null
  }

  return { url: normalizedUrl, publishableKey: normalizedKey }
}

const config = parseSupabaseConfig(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)

let client: SupabaseClient | null = null

export const isSupabaseConfigured = config !== null

export function getSupabaseClient(): SupabaseClient | null {
  if (!config) return null

  client ??= createClient(config.url, config.publishableKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
  })

  return client
}
