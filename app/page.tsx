'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function Home() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        console.log('[v0] User check:', { user: user?.id, role: user?.user_metadata?.role })

        if (!user) {
          console.log('[v0] No user, redirecting to login')
          router.push('/auth/login')
          return
        }

        // Get user role from metadata
        const userRole = user.user_metadata?.role || 'collaborator'
        console.log('[v0] User role:', userRole)

        // Redirect based on role
        if (userRole === 'director') {
          console.log('[v0] Redirecting to dashboard')
          router.push('/dashboard')
        } else {
          console.log('[v0] Redirecting to time-tracking')
          router.push('/time-tracking')
        }
      } catch (err) {
        console.error('[v0] Auth check error:', err)
        setError('An error occurred. Please try logging in again.')
      }
    }

    checkAuth()
  }, [router])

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

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>Loading...</p>
    </div>
  )
}
