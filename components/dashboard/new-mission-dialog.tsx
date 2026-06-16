'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus } from 'lucide-react'

interface Client {
  id: string
  name: string
}

export default function NewMissionDialog() {
  const [open, setOpen] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    client_id: '',
    budget: '',
    margin_percentage: '',
  })

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await fetch('/api/clients')
        if (!response.ok) {
          setClients([])
          return
        }

        const data = await response.json()
        setClients(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Failed to fetch clients:', error)
        setClients([])
      }
    }

    if (open) {
      fetchClients()
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/missions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          client_id: formData.client_id,
          budget: formData.budget ? parseFloat(formData.budget) : null,
          margin_percentage: formData.margin_percentage
            ? parseFloat(formData.margin_percentage)
            : 0,
        }),
      })

      if (response.ok) {
        setFormData({
          title: '',
          description: '',
          client_id: '',
          budget: '',
          margin_percentage: '',
        })
        setOpen(false)
        // Trigger a refresh of the mission list
        window.location.reload()
      }
    } catch (error) {
      console.error('Failed to create mission:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Mission
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Mission</DialogTitle>
          <DialogDescription>
            Start a new project and assign your team
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Mission Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="e.g., Website Redesign"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="client">Client</Label>
            <Select
              value={formData.client_id}
              onValueChange={(value) =>
                setFormData({ ...formData, client_id: value })
              }
            >
              <SelectTrigger id="client">
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="budget">Budget ($)</Label>
            <Input
              id="budget"
              type="number"
              value={formData.budget}
              onChange={(e) =>
                setFormData({ ...formData, budget: e.target.value })
              }
              placeholder="10000"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="margin">Margin (%)</Label>
            <Input
              id="margin"
              type="number"
              value={formData.margin_percentage}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  margin_percentage: e.target.value,
                })
              }
              placeholder="20"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Project details..."
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating...' : 'Create Mission'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
