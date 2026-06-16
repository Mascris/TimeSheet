import { getAuthenticatedUser } from '@/lib/session'
import { query } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  const user = await getAuthenticatedUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const result = await query(
      `SELECT * FROM public.clients
       WHERE director_id = $1
       ORDER BY created_at DESC`,
      [user.id],
    )

    return NextResponse.json(result.rows)
  } catch (error) {
    console.error('Failed to fetch clients:', error)
    return NextResponse.json({ error: 'Failed to fetch clients' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  try {
    const result = await query(
      `INSERT INTO public.clients (
        director_id, name, contact_person, email, phone, company
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [
        user.id,
        body.name,
        body.contact_person,
        body.email,
        body.phone,
        body.company,
      ],
    )

    return NextResponse.json(result.rows[0], { status: 201 })
  } catch (error) {
    console.error('Failed to create client:', error)
    return NextResponse.json({ error: 'Failed to create client' }, { status: 500 })
  }
}
