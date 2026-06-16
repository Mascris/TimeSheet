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
      `SELECT
        m.*,
        json_build_object('name', c.name, 'email', c.email) AS client
      FROM public.missions m
      JOIN public.clients c ON c.id = m.client_id
      WHERE m.director_id = $1
      ORDER BY m.created_at DESC`,
      [user.id],
    )

    return NextResponse.json(result.rows)
  } catch (error) {
    console.error('Failed to fetch missions:', error)
    return NextResponse.json({ error: 'Failed to fetch missions' }, { status: 500 })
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
      `INSERT INTO public.missions (
        director_id, client_id, title, description, budget, margin_percentage, status
      ) VALUES ($1, $2, $3, $4, $5, $6, 'Planning')
      RETURNING *`,
      [
        user.id,
        body.client_id,
        body.title,
        body.description,
        body.budget,
        body.margin_percentage || 0,
      ],
    )

    return NextResponse.json(result.rows[0], { status: 201 })
  } catch (error) {
    console.error('Failed to create mission:', error)
    return NextResponse.json({ error: 'Failed to create mission' }, { status: 500 })
  }
}
