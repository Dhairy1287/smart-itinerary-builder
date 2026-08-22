import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashToken } from '@/lib/tokens'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const rawToken = searchParams.get('token')

    if (!rawToken) {
      return NextResponse.json(
        { valid: false, error: 'MISSING_TOKEN' },
        { status: 400 }
      )
    }

    const tokenHash = hashToken(rawToken)

    const tokenRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { expiresAt: true, usedAt: true },
    })

    if (!tokenRecord) {
      return NextResponse.json({ valid: false, error: 'INVALID_TOKEN' }, { status: 200 })
    }

    if (tokenRecord.usedAt !== null) {
      return NextResponse.json({ valid: false, error: 'TOKEN_USED' }, { status: 200 })
    }

    if (new Date() > tokenRecord.expiresAt) {
      return NextResponse.json({ valid: false, error: 'TOKEN_EXPIRED' }, { status: 200 })
    }

    return NextResponse.json({ valid: true }, { status: 200 })
  } catch (error) {
    console.error('[ValidateResetToken Error]', error)
    return NextResponse.json(
      { valid: false, error: 'SERVER_ERROR' },
      { status: 500 }
    )
  }
}
