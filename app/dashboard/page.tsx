'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import DashboardNav from '@/components/dashboard/nav'
import MissionList from '@/components/dashboard/mission-list'
import NewMissionDialog from '@/components/dashboard/new-mission-dialog'

interface User {
  id: string
  email: string
  full_name: string
  role: string
}

export default function DashboardPage() {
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

        console.log('[v0] Dashboard - user:', user?.id, 'role:', user?.user_metadata?.role)

        if (!user) {
          router.push('/auth/login')
          return
        }

        // Check if user is a director
        const userRole = user.user_metadata?.role || 'collaborator'

        if (userRole !== 'director') {
          console.log('[v0] User is not director, redirecting')
          router.push('/time-tracking')
          return
        }

        // Set user from auth metadata only - don't query database
        setUser({
          id: user.id,
          email: user.email || '',
          full_name: user.user_metadata?.full_name || 'User',
          role: 'director',
        })
        setLoading(false)
      } catch (err) {
        console.error('[v0] Dashboard auth error:', err)
        setError('Failed to load dashboard: ' + (err instanceof Error ? err.message : 'Unknown error'))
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
      <DashboardNav user={user} onLogout={handleLogout} />
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto max-w-6xl px-4 py-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Missions</h1>
              <p className="text-muted-foreground">
                Manage your projects and track time
              </p>
            </div>
            <NewMissionDialog />
          </div>

          <MissionList />
        </div>
      </main>
    </div>
  )
}
