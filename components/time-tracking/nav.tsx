import { Button } from '@/components/ui/button'
import { LogOut, Clock } from 'lucide-react'
import Link from 'next/link'

interface TimeTrackingNavProps {
  user: {
    email: string
    full_name: string
    role: string
  }
  onLogout: () => void
}

export default function TimeTrackingNav({
  user,
  onLogout,
}: TimeTrackingNavProps) {
  return (
    <nav className="border-b bg-white">
      <div className="container mx-auto max-w-4xl px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="h-6 w-6 text-blue-600" />
              <h1 className="text-xl font-bold">TimeSheet</h1>
            </div>
            {user.role === 'director' && (
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  Dashboard
                </Button>
              </Link>
            )}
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
