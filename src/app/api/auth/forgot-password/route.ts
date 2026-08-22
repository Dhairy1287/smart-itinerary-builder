import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateResetToken, getTokenExpiry } from '@/lib/tokens'
import { sendPasswordResetEmail } from '@/lib/email'
import { forgotPasswordSchema } from '@/lib/validations'

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // Server-side validation
    const parsed = forgotPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 422 }
      )
    }

    const { email } = parsed.data
    const normalizedEmail = email.toLowerCase().trim()

    // SECURITY: Always return the same generic message regardless of whether
    // the email exists — this prevents account enumeration attacks.
    const genericMessage = "If an account exists for this email, a password reset link has been sent."

    // Look up user silently
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, email: true, firstName: true },
    })

    // If no user found, return generic success — don't reveal account existence
    if (!user) {
      return NextResponse.json({ message: genericMessage }, { status: 200 })
    }

    // Generate cryptographically secure token
    const { rawToken, tokenHash } = generateResetToken()
    const expiresAt = getTokenExpiry(1) // 1 hour

    // Invalidate any existing tokens for this user (prevents token accumulation)
    await prisma.passwordResetToken.deleteMany({
      where: { userId: user.id },
    })

    // Store ONLY the hash — never the raw token
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    })

    // Build reset URL
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const resetUrl = `${appUrl}/reset-password?token=${rawToken}`

    // Send email — handle failures gracefully
    try {
      await sendPasswordResetEmail({
        to: user.email,
        resetUrl,
        firstName: user.firstName,
      })
    } catch (emailError) {
      // Log the error server-side but don't expose it to the user
      // Also rollback the token since email delivery failed
      console.error('[ForgotPassword] Email send failed:', emailError)
      await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } })
      // Still return generic message — don't reveal email failure details
      return NextResponse.json({ message: genericMessage }, { status: 200 })
    }

    return NextResponse.json({ message: genericMessage }, { status: 200 })
  } catch (error) {
    console.error('[ForgotPassword API Error]', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    )
  }
}
