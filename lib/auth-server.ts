import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'
import jwt from 'jsonwebtoken'
import { query } from '@/lib/db'

const JWT_SECRET =
  process.env.SUPABASE_JWT_SECRET ||
  'super-secret-jwt-token-with-at-least-32-characters-long'

export type PublicUser = {
  id: string
  email: string
  full_name: string | null
  role: string | null
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string | null): boolean {
  if (!stored) {
    return false
  }

  const [salt, hash] = stored.split(':')
  if (!salt || !hash) {
    return false
  }

  const hashBuffer = scryptSync(password, salt, 64)
  const storedBuffer = Buffer.from(hash, 'hex')

  if (hashBuffer.length !== storedBuffer.length) {
    return false
  }

  return timingSafeEqual(hashBuffer, storedBuffer)
}

export function buildAuthUser(
  user: { id: string; email: string; email_confirmed_at?: Date | string | null },
  publicUser: Partial<PublicUser>,
) {
  const confirmedAt = user.email_confirmed_at
    ? new Date(user.email_confirmed_at).toISOString()
    : null

  return {
    id: user.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: user.email,
    email_confirmed_at: confirmedAt,
    phone: '',
    confirmed_at: confirmedAt,
    last_sign_in_at: confirmedAt ? new Date().toISOString() : null,
    app_metadata: {
      provider: 'email',
      providers: ['email'],
    },
    user_metadata: {
      full_name: publicUser.full_name ?? null,
      role: publicUser.role ?? 'collaborator',
    },
  }
}

export function buildSignupResponse(
  user: { id: string; email: string },
  publicUser: Partial<PublicUser>,
  confirmationSentAt: string,
) {
  return {
    ...buildAuthUser({ ...user, email_confirmed_at: null }, publicUser),
    confirmation_sent_at: confirmationSentAt,
  }
}

export function createAccessToken(user: { id: string; email: string }, publicUser: Partial<PublicUser>) {
  return jwt.sign(
    {
      aud: 'authenticated',
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
      sub: user.id,
      email: user.email,
      role: 'authenticated',
      user_metadata: {
        full_name: publicUser.full_name ?? null,
        role: publicUser.role ?? 'collaborator',
      },
    },
    JWT_SECRET,
  )
}

export function createRefreshToken(userId: string) {
  return jwt.sign(
    {
      sub: userId,
      type: 'refresh',
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30,
    },
    JWT_SECRET,
  )
}

export function buildSessionResponse(user: { id: string; email: string }, publicUser: Partial<PublicUser>) {
  const accessToken = createAccessToken(user, publicUser)
  const refreshToken = createRefreshToken(user.id)
  const authUser = buildAuthUser(user, publicUser)

  return {
    access_token: accessToken,
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    refresh_token: refreshToken,
    user: authUser,
  }
}

export async function getPublicUser(userId: string): Promise<Partial<PublicUser>> {
  const publicUserResult = await query('SELECT * FROM public.users WHERE id = $1', [userId])
  return publicUserResult.rows[0] || {}
}

export function authErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'string' && error.trim()) {
    return error
  }

  if (error && typeof error === 'object') {
    const record = error as Record<string, unknown>

    if (typeof record.message === 'string' && record.message.trim() && record.message !== '{}') {
      return record.message
    }

    if (typeof record.error === 'string' && record.error.trim()) {
      return record.error
    }

    if (typeof record.msg === 'string' && record.msg.trim()) {
      return record.msg
    }
  }

  return fallback
}
