import { authErrorMessage, buildAuthUser, getPublicUser } from '@/lib/auth-server'
import { query } from '@/lib/db'
import jwt from 'jsonwebtoken'
import { NextResponse } from 'next/server'

const JWT_SECRET =
  process.env.SUPABASE_JWT_SECRET ||
  'super-secret-jwt-token-with-at-least-32-characters-long'

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'invalid_jwt', error_description: 'Unauthenticated' },
        { status: 401 },
      )
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload

    const userResult = await query('SELECT * FROM auth.users WHERE id = $1', [decoded.sub])
    if (userResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'user_not_found', error_description: 'User not found' },
        { status: 404 },
      )
    }

    const user = userResult.rows[0]
    const publicUser = await getPublicUser(user.id)

    return NextResponse.json(buildAuthUser(user, publicUser))
  } catch (error: unknown) {
    console.error('User retrieval error:', error)
    return NextResponse.json(
      { error: 'invalid_jwt', error_description: authErrorMessage(error, 'Invalid or expired token') },
      { status: 401 },
    )
  }
}
