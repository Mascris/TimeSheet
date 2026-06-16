import { getAuthenticatedUser } from '@/lib/session'
import { query } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const missionId = searchParams.get('mission_id')
  const forUserId = searchParams.get('user_id')

  try {
    if (missionId) {
      const result = await query(
        `SELECT
          td.*,
          json_build_object(
            'full_name', u.full_name,
            'hourly_rate_senior', u.hourly_rate_senior,
            'hourly_rate_junior', u.hourly_rate_junior
          ) AS user
        FROM public.time_declarations td
        JOIN public.users u ON u.id = td.user_id
        WHERE td.mission_id = $1
        ORDER BY td.declaration_date DESC`,
        [missionId],
      )

      return NextResponse.json(result.rows)
    }

    const result = await query(
      `SELECT
        td.*,
        json_build_object('title', m.title) AS mission
      FROM public.time_declarations td
      JOIN public.missions m ON m.id = td.mission_id
      WHERE td.user_id = $1
      ORDER BY td.declaration_date DESC
      LIMIT 50`,
      [forUserId || user.id],
    )

    return NextResponse.json(result.rows)
  } catch (error) {
    console.error('Failed to fetch time declarations:', error)
    return NextResponse.json({ error: 'Failed to fetch time declarations' }, { status: 500 })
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
      `INSERT INTO public.time_declarations (
        user_id, mission_id, task_id, declaration_date, hours, notes
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [
        user.id,
        body.mission_id,
        body.task_id || null,
        body.declaration_date,
        body.hours,
        body.notes || null,
      ],
    )

    return NextResponse.json(result.rows[0], { status: 201 })
  } catch (error) {
    console.error('Failed to create time declaration:', error)
    return NextResponse.json({ error: 'Failed to create time declaration' }, { status: 500 })
  }
}
