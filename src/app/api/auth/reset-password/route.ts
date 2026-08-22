import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashToken } from '@/lib/tokens'
import { hashPassword } from '@/lib/password'
import { resetPasswordSchema } from '@/lib/validations'

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // Server-side validation
    const parsed = resetPasswordSchema.safeParse(body)
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors
      return NextResponse.json(
        { error: 'Validation failed', fields: fieldErrors },
        { status: 422 }
      )
    }

    const { token: rawToken, password } = parsed.data

    // Hash the supplied token to look up in DB
    const tokenHash = hashToken(rawToken)

    // Find matching token record
    const tokenRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, email: true } } },
    })

    // Check all token validity conditions
    if (!tokenRecord) {
      return NextResponse.json(
        { error: 'INVALID_TOKEN', message: 'This reset link is invalid or has expired.' },
        { status: 400 }
      )
    }

    if (tokenRecord.usedAt !== null) {
      return NextResponse.json(
        { error: 'TOKEN_USED', message: 'This reset link has already been used.' },
        { status: 400 }
      )
    }

    if (new Date() > tokenRecord.expiresAt) {
      return NextResponse.json(
        { error: 'TOKEN_EXPIRED', message: 'This reset link has expired. Please request a new one.' },
        { status: 400 }
      )
    }

    const userId = tokenRecord.userId

    // Hash new password
    const newPasswordHash = await hashPassword(password)

    // Perform password update + token invalidation in a transaction
    await prisma.$transaction([
      // Update the user's password
      prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      }),
      // Mark this token as used
      prisma.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: { usedAt: new Date() },
      }),
      // Invalidate ALL other reset tokens for this user
      prisma.passwordResetToken.deleteMany({
        where: {
          userId,
          id: { not: tokenRecord.id },
        },
      }),
    ])

    return NextResponse.json(
      { message: 'Your password has been reset successfully.' },
      { status: 200 }
    )
  } catch (error) {
    console.error('[ResetPassword API Error]', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    )
  }
}
