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

  try {
    const params: string[] = [user.id]
    let sql = `
      SELECT
        mr.*,
        json_build_object('title', m.title) AS mission
      FROM public.mission_reports mr
      JOIN public.missions m ON m.id = mr.mission_id
      WHERE mr.director_id = $1
    `

    if (missionId) {
      params.push(missionId)
      sql += ` AND mr.mission_id = $2`
    }

    sql += ' ORDER BY mr.created_at DESC'

    const result = await query(sql, params)
    return NextResponse.json(result.rows)
  } catch (error) {
    console.error('Failed to fetch reports:', error)
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const missionId = body.mission_id

  try {
    const declarationsResult = await query(
      `SELECT td.hours, u.hourly_rate_senior
       FROM public.time_declarations td
       JOIN public.users u ON u.id = td.user_id
       WHERE td.mission_id = $1`,
      [missionId],
    )

    const declarations = declarationsResult.rows
    const totalHours = declarations.reduce(
      (sum, declaration) => sum + Number(declaration.hours),
      0,
    )
    const totalCost = declarations.reduce(
      (sum, declaration) =>
        sum + Number(declaration.hours) * Number(declaration.hourly_rate_senior || 0),
      0,
    )

    const result = await query(
      `INSERT INTO public.mission_reports (
        mission_id, director_id, status, total_hours, total_cost, provisional_cost
      ) VALUES ($1, $2, 'Draft', $3, $4, $4)
      RETURNING *`,
      [missionId, user.id, totalHours, totalCost],
    )

    return NextResponse.json(result.rows[0], { status: 201 })
  } catch (error) {
    console.error('Failed to create report:', error)
    return NextResponse.json({ error: 'Failed to create report' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const user = await getAuthenticatedUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { report_id, action } = body

  if (action !== 'validate') {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  }

  try {
    const reportResult = await query(
      `UPDATE public.mission_reports
       SET status = 'Validated', validated_at = NOW(), updated_at = NOW()
       WHERE id = $1 AND director_id = $2
       RETURNING mission_id`,
      [report_id, user.id],
    )

    if (reportResult.rows.length === 0) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }

    await query(
      `UPDATE public.missions
       SET status = 'Report', updated_at = NOW()
       WHERE id = $1`,
      [reportResult.rows[0].mission_id],
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to validate report:', error)
    return NextResponse.json({ error: 'Failed to validate report' }, { status: 500 })
  }
}
