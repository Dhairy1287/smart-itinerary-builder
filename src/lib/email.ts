import nodemailer from 'nodemailer'

interface SendPasswordResetEmailOptions {
  to: string
  resetUrl: string
  firstName?: string
}

/**
 * Send a password reset email.
 *
 * In development (EMAIL_MODE=console), the reset URL is logged to the console
 * instead of actually sending an email. This makes development easy without
 * needing a real mail server.
 *
 * In production (EMAIL_MODE=smtp), uses real SMTP configuration from env vars.
 * Never hardcode SMTP credentials in source code.
 */
export async function sendPasswordResetEmail({
  to,
  resetUrl,
  firstName,
}: SendPasswordResetEmailOptions): Promise<void> {
  const mode = process.env.EMAIL_MODE ?? 'console'
  const from = process.env.EMAIL_FROM ?? 'noreply@globetrotter.com'
  const greeting = firstName ? `Hi ${firstName}` : 'Hi there'

  const subject = 'Reset your GlobeTrotter password'
  const htmlBody = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); padding: 40px 40px 30px; text-align: center;">
        <h1 style="color: #ffffff; font-size: 28px; margin: 0; letter-spacing: -0.5px;">
          🌍 GlobeTrotter
        </h1>
        <p style="color: #94a3b8; margin: 8px 0 0; font-size: 14px;">Your passport to adventure</p>
      </div>
      
      <div style="padding: 40px;">
        <h2 style="color: #0f172a; font-size: 22px; margin: 0 0 16px;">Password Reset Request</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">${greeting},</p>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          We received a request to reset your password. Click the button below to choose a new password.
          This link will expire in <strong>1 hour</strong>.
        </p>
        
        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetUrl}" 
             style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); 
                    color: #ffffff; 
                    padding: 14px 32px; 
                    border-radius: 8px; 
                    text-decoration: none; 
                    font-size: 16px; 
                    font-weight: 600;
                    display: inline-block;">
            Reset My Password
          </a>
        </div>
        
        <p style="color: #64748b; font-size: 14px; line-height: 1.6;">
          If you didn't request a password reset, you can safely ignore this email. 
          Your password will not be changed.
        </p>
        
        <p style="color: #64748b; font-size: 13px; margin-top: 24px;">
          Or copy this link to your browser:<br>
          <a href="${resetUrl}" style="color: #6366f1; word-break: break-all;">${resetUrl}</a>
        </p>
      </div>
      
      <div style="background: #f8fafc; padding: 24px 40px; border-top: 1px solid #e2e8f0;">
        <p style="color: #94a3b8; font-size: 12px; margin: 0; text-align: center;">
          © ${new Date().getFullYear()} GlobeTrotter. All rights reserved.<br>
          This email was sent to ${to}
        </p>
      </div>
    </div>
  `

  const textBody = `
${greeting},

We received a request to reset your GlobeTrotter password.

Reset your password by clicking the link below:
${resetUrl}

This link expires in 1 hour.

If you didn't request a password reset, you can ignore this email.

— The GlobeTrotter Team
  `.trim()

  if (mode === 'console') {
    // DEV MODE: Log to console instead of sending email
    // This is clearly marked as development-only output
    console.log('\n' + '='.repeat(70))
    console.log('📧 DEV MODE — Password Reset Email (not actually sent)')
    console.log('='.repeat(70))
    console.log(`To:      ${to}`)
    console.log(`From:    ${from}`)
    console.log(`Subject: ${subject}`)
    console.log('-'.repeat(70))
    console.log(`Reset URL: ${resetUrl}`)
    console.log('='.repeat(70) + '\n')
    return
  }

  // PRODUCTION: Send via SMTP
  const host = process.env.SMTP_HOST
  const port = parseInt(process.env.SMTP_PORT ?? '587', 10)
  const user = process.env.SMTP_USER
  const password = process.env.SMTP_PASSWORD

  if (!host || !user || !password) {
    throw new Error('SMTP configuration is incomplete. Check SMTP_HOST, SMTP_USER, SMTP_PASSWORD env vars.')
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass: password },
    // Do not log credentials
  })

  await transporter.sendMail({
    from: `"GlobeTrotter" <${from}>`,
    to,
    subject,
    text: textBody,
    html: htmlBody,
  })
}
