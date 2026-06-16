import { getAuthenticatedUser } from '@/lib/session'
import { query } from '@/lib/db'
import { NextResponse } from 'next/server'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser()
  const { id } = await context.params

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const missionResult = await query(
      `SELECT
        m.*,
        json_build_object('name', c.name) AS client
      FROM public.missions m
      JOIN public.clients c ON c.id = m.client_id
      WHERE m.id = $1 AND m.director_id = $2`,
      [id, user.id],
    )

    if (missionResult.rows.length === 0) {
      return NextResponse.json({ error: 'Mission not found' }, { status: 404 })
    }

    const declarationsResult = await query(
      `SELECT
        td.hours,
        td.user_id,
        json_build_object(
          'hourly_rate_senior', u.hourly_rate_senior,
          'hourly_rate_junior', u.hourly_rate_junior
        ) AS user
      FROM public.time_declarations td
      JOIN public.users u ON u.id = td.user_id
      WHERE td.mission_id = $1`,
      [id],
    )

    return NextResponse.json({
      mission: missionResult.rows[0],
      declarations: declarationsResult.rows,
    })
  } catch (error) {
    console.error('Failed to fetch mission:', error)
    return NextResponse.json({ error: 'Failed to fetch mission' }, { status: 500 })
  }
}
