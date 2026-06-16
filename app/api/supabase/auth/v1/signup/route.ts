import {
  authErrorMessage,
  buildSessionResponse,
  buildSignupResponse,
  getPublicUser,
  hashPassword,
} from '@/lib/auth-server'
import { sendConfirmationEmail } from '@/lib/email'
import { query } from '@/lib/db'
import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, data } = body
    const { full_name, role } = data || {}

    if (!email || !password) {
      return NextResponse.json(
        { error: 'missing_email_or_password', error_description: 'Missing email or password' },
        { status: 400 },
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'weak_password', error_description: 'Password must be at least 6 characters' },
        { status: 400 },
      )
    }

    const existing = await query('SELECT id FROM auth.users WHERE email = $1', [email])
    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'user_already_exists', error_description: 'An account with this email already exists' },
        { status: 422 },
      )
    }

    const userId = uuidv4()
    const encryptedPassword = hashPassword(password)
    const confirmationToken = randomBytes(32).toString('hex')

    await query(
      `INSERT INTO auth.users (
        id, email, encrypted_password, confirmation_token, confirmation_sent_at, created_at
      ) VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [userId, email, encryptedPassword, confirmationToken],
    )

    await query(
      'INSERT INTO public.users (id, email, full_name, role, created_at, updated_at) VALUES ($1, $2, $3, $4, NOW(), NOW())',
      [userId, email, full_name, role || 'collaborator'],
    )

    const user = { id: userId, email }
    const publicUser = await getPublicUser(userId)

    try {
      await sendConfirmationEmail(email, confirmationToken)
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError)
    }

    return NextResponse.json(
      buildSignupResponse(user, publicUser, new Date().toISOString()),
    )
  } catch (error: unknown) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'signup_failed', error_description: authErrorMessage(error, 'Could not create account') },
      { status: 500 },
    )
  }
}
