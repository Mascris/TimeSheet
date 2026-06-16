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
        i.*,
        json_build_object('title', m.title) AS mission,
        json_build_object(
          'total_cost', mr.total_cost,
          'total_hours', mr.total_hours
        ) AS report
      FROM public.invoices i
      JOIN public.missions m ON m.id = i.mission_id
      JOIN public.mission_reports mr ON mr.id = i.report_id
      WHERE i.director_id = $1
      ORDER BY i.created_at DESC`,
      [user.id],
    )

    return NextResponse.json(result.rows)
  } catch (error) {
    console.error('Failed to fetch invoices:', error)
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { report_id } = body

  try {
    const reportResult = await query(
      `SELECT
        mr.*,
        m.margin_percentage
       FROM public.mission_reports mr
       JOIN public.missions m ON m.id = mr.mission_id
       WHERE mr.id = $1 AND mr.director_id = $2`,
      [report_id, user.id],
    )

    if (reportResult.rows.length === 0) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }

    const report = reportResult.rows[0]
    const marginAmount =
      (Number(report.total_cost) * Number(report.margin_percentage || 0)) / 100
    const invoiceTotal = Number(report.total_cost) + marginAmount
    const invoiceNumber = `INV-${Date.now()}`

    const invoiceResult = await query(
      `INSERT INTO public.invoices (
        report_id, mission_id, director_id, invoice_number, total_amount, status
      ) VALUES ($1, $2, $3, $4, $5, 'Draft')
      RETURNING *`,
      [report_id, report.mission_id, user.id, invoiceNumber, invoiceTotal],
    )

    await query(
      `UPDATE public.mission_reports
       SET margin_amount = $1, updated_at = NOW()
       WHERE id = $2`,
      [marginAmount, report_id],
    )

    return NextResponse.json(invoiceResult.rows[0], { status: 201 })
  } catch (error) {
    console.error('Failed to create invoice:', error)
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const user = await getAuthenticatedUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { invoice_id, status } = body

  try {
    const invoiceResult = await query(
      `UPDATE public.invoices
       SET status = $1, updated_at = NOW()
       WHERE id = $2 AND director_id = $3
       RETURNING mission_id`,
      [status, invoice_id, user.id],
    )

    if (invoiceResult.rows.length === 0) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    if (status === 'Sent') {
      await query(
        `UPDATE public.missions
         SET status = 'Invoiced', updated_at = NOW()
         WHERE id = $1`,
        [invoiceResult.rows[0].mission_id],
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to update invoice:', error)
    return NextResponse.json({ error: 'Failed to update invoice' }, { status: 500 })
  }
}
