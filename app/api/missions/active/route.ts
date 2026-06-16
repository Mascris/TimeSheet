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
      `SELECT id, title
       FROM public.missions
       WHERE status IN ('Execution', 'Report')
       ORDER BY created_at DESC
       LIMIT 50`,
    )

    return NextResponse.json(result.rows)
  } catch (error) {
    console.error('Failed to fetch active missions:', error)
    return NextResponse.json({ error: 'Failed to fetch missions' }, { status: 500 })
  }
}
