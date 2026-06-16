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
import { FileDown } from 'lucide-react'

interface Invoice {
  id: string
  invoice_number: string
  mission_id: string
  status: string
  total_amount: number
  created_at: string
  mission: { title: string }
  report: { total_cost: number; total_hours: number }
}

interface User {
  id: string
  email: string
  full_name: string
}

export default function InvoicesPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [invoices, setInvoices] = useState<Invoice[]>([])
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

        const response = await fetch('/api/invoices')
        if (response.ok) {
          const invoicesData = await response.json()
          setInvoices(Array.isArray(invoicesData) ? invoicesData : [])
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

  const handleMarkAsSent = async (invoiceId: string) => {
    try {
      const response = await fetch('/api/invoices', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoice_id: invoiceId,
          status: 'Sent',
        }),
      })

      if (response.ok) {
        window.location.reload()
      }
    } catch (error) {
      console.error('Failed to mark invoice as sent:', error)
    }
  }

  const handleDownloadPDF = (invoice: Invoice) => {
    // Create a simple PDF content
    const pdfContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1>INVOICE</h1>
        <p><strong>Invoice Number:</strong> ${invoice.invoice_number}</p>
        <p><strong>Mission:</strong> ${invoice.mission?.title}</p>
        <p><strong>Date:</strong> ${new Date(invoice.created_at).toLocaleDateString()}</p>
        <hr/>
        <p><strong>Total Hours:</strong> ${invoice.report?.total_hours.toFixed(1)}h</p>
        <p><strong>Base Cost:</strong> $${invoice.report?.total_cost.toFixed(2)}</p>
        <h2>Total Amount: $${invoice.total_amount.toFixed(2)}</h2>
        <p style="margin-top: 30px; font-size: 12px; color: #666;">
          This is a computer-generated invoice.
        </p>
      </div>
    `

    // Use html2pdf to generate PDF
    if (typeof window !== 'undefined' && (window as any).html2pdf) {
      const element = document.createElement('div')
      element.innerHTML = pdfContent
      ;(window as any).html2pdf().set({ margin: 10 }).from(element).save(`${invoice.invoice_number}.pdf`)
    } else {
      // Fallback: just log the content
      console.log('PDF Library not loaded, invoice content:', pdfContent)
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
    Sent: 'bg-yellow-100 text-yellow-800',
    Paid: 'bg-green-100 text-green-800',
  }

  return (
    <div className="flex min-h-screen flex-col">
      {user && <DashboardNav user={user} onLogout={handleLogout} />}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto max-w-6xl px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Invoices</h1>
            <p className="text-muted-foreground">
              Manage and track your invoices
            </p>
          </div>

          {invoices.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No invoices yet</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>All Invoices</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Mission</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-mono font-medium">
                            {invoice.invoice_number}
                          </TableCell>
                          <TableCell>{invoice.mission?.title}</TableCell>
                          <TableCell>
                            <Badge className={statusColors[invoice.status]}>
                              {invoice.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            ${invoice.total_amount.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-2"
                                onClick={() => handleDownloadPDF(invoice)}
                              >
                                <FileDown className="h-4 w-4" />
                                PDF
                              </Button>
                              {invoice.status === 'Draft' && (
                                <Button
                                  size="sm"
                                  onClick={() => handleMarkAsSent(invoice.id)}
                                >
                                  Mark Sent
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
