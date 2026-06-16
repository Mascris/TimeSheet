'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import MissionTimeLog from '@/components/dashboard/mission-time-log'
import MissionCostSummary from '@/components/dashboard/mission-cost-summary'
import { ArrowLeft } from 'lucide-react'

interface Mission {
  id: string
  title: string
  description: string
  status: string
  budget: number
  margin_percentage: number
  client: { name: string }
  created_at: string
}

const statusColors: Record<string, string> = {
  Planning: 'bg-blue-100 text-blue-800',
  Execution: 'bg-yellow-100 text-yellow-800',
  Report: 'bg-purple-100 text-purple-800',
  Invoiced: 'bg-green-100 text-green-800',
}

export default function MissionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const missionId = params.id as string

  const [mission, setMission] = useState<Mission | null>(null)
  const [loading, setLoading] = useState(true)
  const [totalHours, setTotalHours] = useState(0)
  const [totalCost, setTotalCost] = useState(0)

  const handleCreateReport = async () => {
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mission_id: missionId }),
      })

      if (response.ok) {
        router.push('/dashboard/reports')
      }
    } catch (error) {
      console.error('Failed to create report:', error)
    }
  }

  useEffect(() => {
    const fetchMission = async () => {
      try {
        const response = await fetch(`/api/missions/${missionId}`)
        if (!response.ok) {
          return
        }

        const data = await response.json()
        if (data.mission) {
          setMission(data.mission)

          const declarations = Array.isArray(data.declarations) ? data.declarations : []
          const hours = declarations.reduce(
            (sum: number, declaration: { hours: number }) => sum + Number(declaration.hours),
            0,
          )
          setTotalHours(hours)

          const cost = declarations.reduce(
            (sum: number, declaration: { hours: number; user?: { hourly_rate_senior?: number } }) => {
              const rate = declaration.user?.hourly_rate_senior || 0
              return sum + Number(declaration.hours) * rate
            },
            0,
          )
          setTotalCost(cost)
        }
      } catch (error) {
        console.error('Failed to fetch mission:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMission()
  }, [missionId])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  if (!mission) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <p className="text-muted-foreground">Mission not found</p>
        <Button onClick={() => router.back()} className="mt-4">
          Go Back
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{mission.title}</h1>
          <p className="text-muted-foreground">{mission.client.name}</p>
        </div>
        {mission.status === 'Execution' && (
          <Button
            onClick={() => handleCreateReport()}
            className="gap-2"
          >
            Create Report
          </Button>
        )}
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Mission Details</CardTitle>
                </div>
                <Badge className={statusColors[mission.status]}>
                  {mission.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {mission.description && (
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p>{mission.description}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Budget</p>
                  <p className="text-lg font-semibold">
                    ${mission.budget?.toLocaleString() || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Margin</p>
                  <p className="text-lg font-semibold">
                    {mission.margin_percentage}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <MissionCostSummary
            totalHours={totalHours}
            totalCost={totalCost}
            budget={mission.budget}
            marginPercentage={mission.margin_percentage}
          />
        </div>

        <MissionTimeLog missionId={missionId} />
      </div>
    </div>
  )
}
