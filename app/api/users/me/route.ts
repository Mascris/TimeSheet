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
        u.id,
        u.email,
        u.full_name,
        u.role,
        u.hourly_rate_senior,
        u.hourly_rate_junior
      FROM public.users u
      WHERE u.id = $1`,
      [user.id],
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json(result.rows[0])
  } catch (error) {
    console.error('Failed to fetch user profile:', error)
    return NextResponse.json({ error: 'Failed to fetch user profile' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const user = await getAuthenticatedUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  try {
    const result = await query(
      `UPDATE public.users
       SET hourly_rate_senior = $1,
           hourly_rate_junior = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [
        body.hourly_rate_senior ?? 0,
        body.hourly_rate_junior ?? 0,
        user.id,
      ],
    )

    return NextResponse.json(result.rows[0])
  } catch (error) {
    console.error('Failed to update user profile:', error)
    return NextResponse.json({ error: 'Failed to update user profile' }, { status: 500 })
  }
}
