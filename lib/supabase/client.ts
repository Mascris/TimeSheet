import { createBrowserClient } from '@supabase/ssr'

function getSupabaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  if (typeof window !== 'undefined') {
    if (!configuredUrl || configuredUrl.includes('localhost:54321')) {
      return `${window.location.origin}/api/supabase`
    }

    if (configuredUrl.startsWith('/')) {
      return `${window.location.origin}${configuredUrl}`
    }
  }

  return configuredUrl || 'http://localhost:3000/api/supabase'
}

export function createClient() {
  return createBrowserClient(
    getSupabaseUrl(),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
