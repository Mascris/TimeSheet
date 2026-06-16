import {
  authErrorMessage,
  buildSessionResponse,
  getPublicUser,
  verifyPassword,
} from '@/lib/auth-server'
import { query } from '@/lib/db'
import jwt from 'jsonwebtoken'
import { NextResponse } from 'next/server'

const JWT_SECRET =
  process.env.SUPABASE_JWT_SECRET ||
  'super-secret-jwt-token-with-at-least-32-characters-long'

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const grantType = searchParams.get('grant_type')
    const body = await request.json()

    if (grantType === 'password') {
      const { email, password } = body

      if (!email || !password) {
        return NextResponse.json(
          { error: 'invalid_credentials', error_description: 'Missing email or password' },
          { status: 400 },
        )
      }

      const userResult = await query('SELECT * FROM auth.users WHERE email = $1', [email])
      if (userResult.rows.length === 0) {
        return NextResponse.json(
          { error: 'invalid_credentials', error_description: 'Invalid login credentials' },
          { status: 400 },
        )
      }

      const user = userResult.rows[0]

      if (!verifyPassword(password, user.encrypted_password)) {
        return NextResponse.json(
          { error: 'invalid_credentials', error_description: 'Invalid login credentials' },
          { status: 400 },
        )
      }

      if (!user.email_confirmed_at) {
        return NextResponse.json(
          {
            error: 'email_not_confirmed',
            error_description: 'Please confirm your email before signing in. Check your inbox for the confirmation link.',
          },
          { status: 400 },
        )
      }

      const publicUser = await getPublicUser(user.id)
      return NextResponse.json(buildSessionResponse(user, publicUser))
    }

    if (grantType === 'refresh_token') {
      const { refresh_token: refreshToken } = body

      if (!refreshToken) {
        return NextResponse.json(
          { error: 'invalid_grant', error_description: 'Refresh token required' },
          { status: 400 },
        )
      }

      let decoded: jwt.JwtPayload
      try {
        decoded = jwt.verify(refreshToken, JWT_SECRET) as jwt.JwtPayload
      } catch {
        return NextResponse.json(
          { error: 'invalid_grant', error_description: 'Invalid refresh token' },
          { status: 401 },
        )
      }

      if (decoded.type !== 'refresh' || !decoded.sub) {
        return NextResponse.json(
          { error: 'invalid_grant', error_description: 'Invalid refresh token' },
          { status: 401 },
        )
      }

      const userResult = await query('SELECT * FROM auth.users WHERE id = $1', [decoded.sub])
      if (userResult.rows.length === 0) {
        return NextResponse.json(
          { error: 'invalid_grant', error_description: 'User not found' },
          { status: 401 },
        )
      }

      const user = userResult.rows[0]
      const publicUser = await getPublicUser(user.id)
      return NextResponse.json(buildSessionResponse(user, publicUser))
    }

    return NextResponse.json(
      { error: 'unsupported_grant_type', error_description: 'Unsupported grant type' },
      { status: 400 },
    )
  } catch (error: unknown) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'auth_failed', error_description: authErrorMessage(error, 'Authentication failed') },
      { status: 500 },
    )
  }
}
