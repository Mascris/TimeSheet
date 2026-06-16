'use client'

import { useEffect, useState } from 'react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Mission {
  id: string
  title: string
}

interface TimeDeclarationFormProps {
  userId: string
}

export default function TimeDeclarationForm({
  userId,
}: TimeDeclarationFormProps) {
  const [missions, setMissions] = useState<Mission[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    mission_id: '',
    declaration_date: new Date().toISOString().split('T')[0],
    hours: '',
    notes: '',
  })

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const response = await fetch('/api/missions/active')
        if (!response.ok) {
          setMissions([])
          return
        }

        const data = await response.json()
        setMissions(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Failed to fetch missions:', error)
        setMissions([])
      }
    }

    fetchMissions()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/time-declarations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          mission_id: formData.mission_id,
          declaration_date: formData.declaration_date,
          hours: parseFloat(formData.hours),
          notes: formData.notes || null,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create time declaration')
      }

      setFormData({
        mission_id: '',
        declaration_date: new Date().toISOString().split('T')[0],
        hours: '',
        notes: '',
      })

      window.location.reload()
    } catch (error) {
      console.error('Failed to create time declaration:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Log Time</CardTitle>
        <CardDescription>
          Record your hours on missions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="mission">Mission</Label>
            <Select
              value={formData.mission_id}
              onValueChange={(value) =>
                setFormData({ ...formData, mission_id: value })
              }
            >
              <SelectTrigger id="mission">
                <SelectValue placeholder="Select a mission" />
              </SelectTrigger>
              <SelectContent>
                {missions.map((mission) => (
                  <SelectItem key={mission.id} value={mission.id}>
                    {mission.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.declaration_date}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  declaration_date: e.target.value,
                })
              }
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="hours">Hours</Label>
            <Input
              id="hours"
              type="number"
              step="0.5"
              min="0.5"
              value={formData.hours}
              onChange={(e) =>
                setFormData({ ...formData, hours: e.target.value })
              }
              placeholder="8"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Input
              id="notes"
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              placeholder="What did you work on?"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving...' : 'Log Time'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
