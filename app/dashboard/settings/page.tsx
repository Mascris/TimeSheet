'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import DashboardNav from '@/components/dashboard/nav'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  email: string
  full_name: string
  hourly_rate_senior: number
  hourly_rate_junior: number
}

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    hourly_rate_senior: '',
    hourly_rate_junior: '',
  })

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser()

        if (!authUser) {
          router.push('/auth/login')
          return
        }

        const response = await fetch('/api/users/me')
        if (response.ok) {
          const userData = await response.json()
          setUser(userData)
          setFormData({
            hourly_rate_senior: userData.hourly_rate_senior?.toString() || '',
            hourly_rate_junior: userData.hourly_rate_junior?.toString() || '',
          })
        }
      } catch (error) {
        console.error('Failed to fetch user:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [router])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const response = await fetch('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hourly_rate_senior: parseFloat(formData.hourly_rate_senior) || 0,
          hourly_rate_junior: parseFloat(formData.hourly_rate_junior) || 0,
        }),
      })

      if (!response.ok) throw new Error('Failed to save settings')
      
      // Show success message
      alert('Settings saved successfully!')
    } catch (error) {
      console.error('Failed to save settings:', error)
      alert('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      {user && <DashboardNav user={user} onLogout={handleLogout} />}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto max-w-2xl px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-muted-foreground">
              Manage your hourly rates and preferences
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Hourly Rates</CardTitle>
              <CardDescription>
                Set your default hourly rates for senior and junior collaborators. These rates will be used to calculate project costs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-2">
                  <Label htmlFor="senior">Senior Collaborator Rate ($/hour)</Label>
                  <Input
                    id="senior"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.hourly_rate_senior}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        hourly_rate_senior: e.target.value,
                      })
                    }
                    placeholder="75.00"
                  />
                  <p className="text-xs text-muted-foreground">
                    Default: ${user?.hourly_rate_senior || 0}
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="junior">Junior Collaborator Rate ($/hour)</Label>
                  <Input
                    id="junior"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.hourly_rate_junior}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        hourly_rate_junior: e.target.value,
                      })
                    }
                    placeholder="45.00"
                  />
                  <p className="text-xs text-muted-foreground">
                    Default: ${user?.hourly_rate_junior || 0}
                  </p>
                </div>

                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Settings'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Full Name</p>
                <p className="font-medium">{user?.full_name}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
