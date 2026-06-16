import { connect } from 'net'
import { connect as tlsConnect } from 'tls'

type SendEmailOptions = {
  to: string
  subject: string
  text: string
  html: string
}

function getAppUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass) {
    return null
  }

  return {
    host,
    port: Number(process.env.SMTP_PORT || 587),
    user,
    pass,
    from: process.env.SMTP_FROM || user,
    secure: process.env.SMTP_SECURE === 'true',
  }
}

async function readResponse(socket: NodeJS.ReadableStream): Promise<string> {
  return new Promise((resolve, reject) => {
    const onData = (chunk: Buffer | string) => {
      cleanup()
      resolve(chunk.toString())
    }
    const onError = (error: Error) => {
      cleanup()
      reject(error)
    }
    const cleanup = () => {
      socket.off('data', onData)
      socket.off('error', onError)
    }

    socket.once('data', onData)
    socket.once('error', onError)
  })
}

async function sendCommand(
  socket: NodeJS.ReadWriteStream,
  command: string,
): Promise<string> {
  socket.write(`${command}\r\n`)
  return readResponse(socket)
}

async function sendEmailViaSmtp(options: SendEmailOptions): Promise<void> {
  const config = getSmtpConfig()
  if (!config) {
    throw new Error('SMTP is not configured')
  }

  const socket = config.secure
    ? tlsConnect({ host: config.host, port: config.port })
    : connect({ host: config.host, port: config.port })

  await new Promise<void>((resolve, reject) => {
    socket.once('ready', resolve)
    socket.once('error', reject)
  })

  try {
    await readResponse(socket)

    await sendCommand(socket, `EHLO ${config.host}`)

    if (!config.secure) {
      await sendCommand(socket, 'STARTTLS')
      const secureSocket = tlsConnect({ socket })
      await new Promise<void>((resolve, reject) => {
        secureSocket.once('secureConnect', resolve)
        secureSocket.once('error', reject)
      })
      await sendCommand(secureSocket, `EHLO ${config.host}`)
      await sendCommand(secureSocket, 'AUTH LOGIN')
      await sendCommand(secureSocket, Buffer.from(config.user).toString('base64'))
      await sendCommand(secureSocket, Buffer.from(config.pass).toString('base64'))
      await sendCommand(secureSocket, `MAIL FROM:<${config.from}>`)
      await sendCommand(secureSocket, `RCPT TO:<${options.to}>`)
      await sendCommand(secureSocket, 'DATA')

      const message = [
        `From: TimeSheet <${config.from}>`,
        `To: ${options.to}`,
        `Subject: ${options.subject}`,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=utf-8',
        '',
        options.html,
        '.',
      ].join('\r\n')

      secureSocket.write(`${message}\r\n`)
      await readResponse(secureSocket)
      await sendCommand(secureSocket, 'QUIT')
      secureSocket.end()
      return
    }

    await sendCommand(socket, 'AUTH LOGIN')
    await sendCommand(socket, Buffer.from(config.user).toString('base64'))
    await sendCommand(socket, Buffer.from(config.pass).toString('base64'))
    await sendCommand(socket, `MAIL FROM:<${config.from}>`)
    await sendCommand(socket, `RCPT TO:<${options.to}>`)
    await sendCommand(socket, 'DATA')

    const message = [
      `From: TimeSheet <${config.from}>`,
      `To: ${options.to}`,
      `Subject: ${options.subject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=utf-8',
      '',
      options.html,
      '.',
    ].join('\r\n')

    socket.write(`${message}\r\n`)
    await readResponse(socket)
    await sendCommand(socket, 'QUIT')
  } finally {
    socket.end()
  }
}

export async function sendConfirmationEmail(email: string, token: string) {
  const confirmUrl = `${getAppUrl()}/auth/confirm?token=${encodeURIComponent(token)}`
  const subject = 'Confirm your TimeSheet account'
  const text = `Confirm your account by opening this link: ${confirmUrl}`
  const html = `
    <p>Thanks for signing up for TimeSheet.</p>
    <p><a href="${confirmUrl}">Confirm your email address</a></p>
    <p>If you did not create this account, you can ignore this email.</p>
  `

  if (!getSmtpConfig()) {
    console.log(`[email] SMTP not configured. Confirmation link for ${email}:`)
    console.log(confirmUrl)
    return { sent: false, confirmUrl }
  }

  await sendEmailViaSmtp({ to: email, subject, text, html })
  return { sent: true, confirmUrl }
}
