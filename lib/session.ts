import { createClient } from '@/lib/supabase/server'

type AuthUser = {
  id: string
  email?: string
  user_metadata?: {
    full_name?: string
    role?: string
  }
}

export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
}
