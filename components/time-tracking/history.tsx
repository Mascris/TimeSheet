'use client'

import { useEffect, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface TimeDeclaration {
  id: string
  mission_id: string
  declaration_date: string
  hours: number
  notes: string
  mission: { title: string }
}

interface TimeHistoryProps {
  userId: string
}

export default function TimeHistory({ userId }: TimeHistoryProps) {
  const [declarations, setDeclarations] = useState<TimeDeclaration[]>([])
  const [loading, setLoading] = useState(true)
  const [totalHours, setTotalHours] = useState(0)

  useEffect(() => {
    const fetchDeclarations = async () => {
      try {
        const response = await fetch(`/api/time-declarations?user_id=${userId}`)
        if (!response.ok) {
          setDeclarations([])
          setTotalHours(0)
          return
        }

        const data = await response.json()
        const rows = Array.isArray(data) ? data : []
        setDeclarations(rows)
        const total = rows.reduce((sum, declaration) => sum + Number(declaration.hours), 0)
        setTotalHours(total)
      } catch (error) {
        console.error('Failed to fetch declarations:', error)
        setDeclarations([])
        setTotalHours(0)
      } finally {
        setLoading(false)
      }
    }

    fetchDeclarations()
  }, [userId])

  if (loading) {
    return <div className="text-center py-8">Loading time history...</div>
  }

  if (declarations.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              No time declarations yet. Start logging your hours!
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Time History</CardTitle>
            <CardDescription>Your logged time entries</CardDescription>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total Hours</p>
            <p className="text-2xl font-bold">{totalHours.toFixed(1)}h</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Mission</TableHead>
                <TableHead className="text-right">Hours</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {declarations.map((declaration) => (
                <TableRow key={declaration.id}>
                  <TableCell className="font-medium">
                    {new Date(
                      declaration.declaration_date
                    ).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{declaration.mission?.title || 'N/A'}</TableCell>
                  <TableCell className="text-right font-medium">
                    {declaration.hours}h
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {declaration.notes || '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
