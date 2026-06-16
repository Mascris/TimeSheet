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
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface Mission {
  id: string
  title: string
  status: string
  budget: number
  client: { name: string }
  created_at: string
}

const statusColors: Record<string, string> = {
  Planning: 'bg-blue-100 text-blue-800',
  Execution: 'bg-yellow-100 text-yellow-800',
  Report: 'bg-purple-100 text-purple-800',
  Invoiced: 'bg-green-100 text-green-800',
}

export default function MissionList() {
  const [missions, setMissions] = useState<Mission[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const response = await fetch('/api/missions')
        if (!response.ok) {
          setMissions([])
          return
        }

        const data = await response.json()
        setMissions(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Failed to fetch missions:', error)
        setMissions([])
      } finally {
        setLoading(false)
      }
    }

    fetchMissions()
  }, [])

  if (loading) {
    return <div className="text-center py-8">Loading missions...</div>
  }

  if (missions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">No missions yet. Create one to get started!</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Budget</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {missions.map((mission) => (
            <TableRow key={mission.id}>
              <TableCell className="font-medium">{mission.title}</TableCell>
              <TableCell>{mission.client?.name || 'N/A'}</TableCell>
              <TableCell>
                <Badge className={statusColors[mission.status]}>
                  {mission.status}
                </Badge>
              </TableCell>
              <TableCell>
                {mission.budget ? `$${mission.budget.toLocaleString()}` : '—'}
              </TableCell>
              <TableCell className="text-right">
                <Link href={`/dashboard/missions/${mission.id}`}>
                  <Button variant="outline" size="sm">
                    View
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
