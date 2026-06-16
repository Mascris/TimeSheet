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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface TimeEntry {
  id: string
  declaration_date: string
  hours: number
  notes: string
  user: {
    full_name: string
    hourly_rate_senior: number
    hourly_rate_junior: number
  }
}

interface MissionTimeLogProps {
  missionId: string
}

export default function MissionTimeLog({ missionId }: MissionTimeLogProps) {
  const [entries, setEntries] = useState<TimeEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const response = await fetch(`/api/time-declarations?mission_id=${missionId}`)
        if (!response.ok) {
          setEntries([])
          return
        }

        const data = await response.json()
        setEntries(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Failed to fetch time entries:', error)
        setEntries([])
      } finally {
        setLoading(false)
      }
    }

    fetchEntries()
  }, [missionId])

  if (loading) {
    return <div className="text-center py-8">Loading time entries...</div>
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <p className="text-muted-foreground">No time logged yet</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Time Log</CardTitle>
        <CardDescription>All time entries for this mission</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Collaborator</TableHead>
                <TableHead className="text-right">Hours</TableHead>
                <TableHead className="text-right">Cost</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const rate = entry.user?.hourly_rate_senior || 0
                const cost = entry.hours * rate
                return (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">
                      {new Date(entry.declaration_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{entry.user?.full_name || 'Unknown'}</TableCell>
                    <TableCell className="text-right">{entry.hours}h</TableCell>
                    <TableCell className="text-right font-medium">
                      ${cost.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {entry.notes || '—'}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
