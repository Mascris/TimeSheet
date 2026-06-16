export function getAuthErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof error === 'string' && error.trim()) {
    return error
  }

  if (error && typeof error === 'object') {
    const record = error as Record<string, unknown>

    if (typeof record.message === 'string') {
      const message = record.message.trim()
      if (message && message !== '{}') {
        return message
      }
    }

    if (typeof record.error === 'string' && record.error.trim()) {
      if (record.error === 'email_not_confirmed') {
        return 'Please confirm your email before signing in. Check your inbox for the confirmation link.'
      }
      return record.error
    }

    if (typeof record.error_description === 'string' && record.error_description.trim()) {
      return record.error_description
    }
  }

  return fallback
}
