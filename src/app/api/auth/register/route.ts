import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/password'
import { registerSchema } from '@/lib/validations'
import { validateProfileImage, uploadProfileImage } from '@/lib/storage'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()

    // Extract fields
    const rawData = {
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string || undefined,
      city: formData.get('city') as string || undefined,
      country: formData.get('country') as string || undefined,
      additionalInformation: formData.get('additionalInformation') as string || undefined,
      password: formData.get('password') as string,
      confirmPassword: formData.get('confirmPassword') as string,
    }

    // Server-side validation
    const parsed = registerSchema.safeParse(rawData)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fields: parsed.error.flatten().fieldErrors },
        { status: 422 }
      )
    }

    const { firstName, lastName, email, phone, city, country, additionalInformation, password } = parsed.data

    // Check duplicate email — returns generic error to avoid user enumeration
    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      select: { id: true },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      )
    }

    // Handle profile image upload
    let profileImageUrl: string | undefined
    const profileImageFile = formData.get('profileImage') as File | null

    if (profileImageFile && profileImageFile.size > 0) {
      const validation = validateProfileImage(profileImageFile)
      if (!validation.valid) {
        return NextResponse.json(
          { error: validation.error },
          { status: 422 }
        )
      }

      const uploadResult = await uploadProfileImage(profileImageFile)
      profileImageUrl = uploadResult.url
    }

    // Hash password — never store plaintext
    const passwordHash = await hashPassword(password)

    // Create user
    const user = await prisma.user.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.toLowerCase().trim(),
        phone: phone?.trim(),
        city: city?.trim(),
        country: country?.trim(),
        additionalInformation: additionalInformation?.trim(),
        profileImage: profileImageUrl,
        passwordHash,
        role: 'USER',
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
      },
    })

    return NextResponse.json(
      {
        message: 'Account created successfully',
        user: { id: user.id, email: user.email, name: `${user.firstName} ${user.lastName}` },
      },
      { status: 201 }
    )
  } catch (error) {
    // Never expose database errors to the client
    console.error('[Register API Error]', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    )
  }
}
