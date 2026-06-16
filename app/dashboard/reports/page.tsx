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
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import DashboardNav from '@/components/dashboard/nav'
import { useRouter } from 'next/navigation'

interface Report {
  id: string
  mission_id: string
  status: string
  total_hours: number
  total_cost: number
  provisional_cost: number
  created_at: string
  validated_at: string
  mission: { title: string }
}

interface User {
  id: string
  email: string
  full_name: string
}

export default function ReportsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser()

        if (!authUser) {
          router.push('/auth/login')
          return
        }

        setUser({
          id: authUser.id,
          email: authUser.email || '',
          full_name: authUser.user_metadata?.full_name || 'User',
        })

        const response = await fetch('/api/reports')
        if (response.ok) {
          const reportsData = await response.json()
          setReports(Array.isArray(reportsData) ? reportsData : [])
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  const handleValidate = async (reportId: string) => {
    try {
      const response = await fetch('/api/reports', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          report_id: reportId,
          action: 'validate',
        }),
      })

      if (response.ok) {
        // Refresh reports
        window.location.reload()
      }
    } catch (error) {
      console.error('Failed to validate report:', error)
    }
  }

  const handleCreateInvoice = async (reportId: string) => {
    try {
      const response = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: reportId }),
      })

      if (response.ok) {
        router.push('/dashboard/invoices')
      }
    } catch (error) {
      console.error('Failed to create invoice:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  const statusColors: Record<string, string> = {
    Draft: 'bg-blue-100 text-blue-800',
    Validated: 'bg-green-100 text-green-800',
  }

  return (
    <div className="flex min-h-screen flex-col">
      {user && <DashboardNav user={user} onLogout={handleLogout} />}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto max-w-6xl px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Mission Reports</h1>
            <p className="text-muted-foreground">
              Review and validate mission costs
            </p>
          </div>

          {reports.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No reports yet</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>All Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Mission</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Total Hours</TableHead>
                        <TableHead className="text-right">Total Cost</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reports.map((report) => (
                        <TableRow key={report.id}>
                          <TableCell className="font-medium">
                            {report.mission?.title}
                          </TableCell>
                          <TableCell>
                            <Badge className={statusColors[report.status]}>
                              {report.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {report.total_hours.toFixed(1)}h
                          </TableCell>
                          <TableCell className="text-right">
                            ${report.total_cost.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              {report.status === 'Draft' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleValidate(report.id)}
                                >
                                  Validate
                                </Button>
                              )}
                              {report.status === 'Validated' && (
                                <Button
                                  size="sm"
                                  onClick={() => handleCreateInvoice(report.id)}
                                >
                                  Create Invoice
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
