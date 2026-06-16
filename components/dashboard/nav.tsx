import { Button } from '@/components/ui/button'
import { LogOut, Clock } from 'lucide-react'
import Link from 'next/link'

interface DashboardNavProps {
  user: {
    email: string
    full_name: string
  }
  onLogout: () => void
}

export default function DashboardNav({ user, onLogout }: DashboardNavProps) {
  return (
    <nav className="border-b bg-white">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2">
              <Clock className="h-6 w-6 text-blue-600" />
              <h1 className="text-xl font-bold">TimeSheet</h1>
            </Link>
            <div className="flex gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">Missions</Button>
              </Link>
              <Link href="/dashboard/clients">
                <Button variant="ghost" size="sm">Clients</Button>
              </Link>
              <Link href="/dashboard/reports">
                <Button variant="ghost" size="sm">Reports</Button>
              </Link>
              <Link href="/dashboard/invoices">
                <Button variant="ghost" size="sm">Invoices</Button>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-sm">
              <p className="font-medium">{user.full_name}</p>
              <p className="text-muted-foreground text-xs">{user.email}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
