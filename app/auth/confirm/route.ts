import { query } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token')

  if (!token) {
    return NextResponse.redirect(
      new URL('/auth/login?error=missing_confirmation_token', request.url),
    )
  }

  const result = await query(
    `UPDATE auth.users
     SET email_confirmed_at = NOW(), confirmation_token = NULL
     WHERE confirmation_token = $1
     RETURNING email`,
    [token],
  )

  if (result.rows.length === 0) {
    return NextResponse.redirect(
      new URL('/auth/login?error=invalid_confirmation_token', request.url),
    )
  }

  return NextResponse.redirect(
    new URL('/auth/login?confirmed=1', request.url),
  )
}
