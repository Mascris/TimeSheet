'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import TimeTrackingNav from '@/components/time-tracking/nav'
import TimeDeclarationForm from '@/components/time-tracking/declaration-form'
import TimeHistory from '@/components/time-tracking/history'

interface User {
  id: string
  email: string
  full_name: string
  role: string
}

export default function TimeTrackingPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        console.log('[v0] Time tracking - user:', user?.id, 'role:', user?.user_metadata?.role)

        if (!user) {
          router.push('/auth/login')
          return
        }

        // Set user from auth metadata only - don't query database
        setUser({
          id: user.id,
          email: user.email || '',
          full_name: user.user_metadata?.full_name || 'User',
          role: user.user_metadata?.role || 'collaborator',
        })
        setLoading(false)
      } catch (err) {
        console.error('[v0] Time tracking auth error:', err)
        setError('Failed to load time tracking: ' + (err instanceof Error ? err.message : 'Unknown error'))
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.href = '/auth/login'}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TimeTrackingNav user={user} onLogout={handleLogout} />
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Time Tracking</h1>
            <p className="text-muted-foreground">
              Log your hours on missions and tasks
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <TimeDeclarationForm userId={user.id} />
            </div>
            <div className="lg:col-span-2">
              <TimeHistory userId={user.id} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
