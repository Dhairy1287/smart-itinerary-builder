import path from 'path'
import fs from 'fs/promises'
import { v4 as uuidv4 } from 'uuid'

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

interface UploadResult {
  url: string
  filename: string
}

interface UploadValidationResult {
  valid: boolean
  error?: string
}

/**
 * Validate an uploaded profile image.
 */
export function validateProfileImage(file: File): UploadValidationResult {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: JPEG, PNG, WebP, GIF`,
    }
  }

  const ext = path.extname(file.name).toLowerCase()
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Invalid file extension. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`,
    }
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File too large. Maximum size is 5MB`,
    }
  }

  return { valid: true }
}

/**
 * Upload a profile image using the configured storage mode.
 * Sanitizes filenames to prevent path traversal attacks.
 */
export async function uploadProfileImage(file: File): Promise<UploadResult> {
  const mode = process.env.STORAGE_MODE ?? 'local'

  // Sanitize extension — never trust the client-supplied filename
  const ext = path.extname(file.name).toLowerCase()
  const safeExt = ALLOWED_EXTENSIONS.includes(ext) ? ext : '.jpg'
  const safeFilename = `${uuidv4()}${safeExt}`

  if (mode === 'local') {
    return uploadLocal(file, safeFilename)
  }

  // Default to local for now; extend with Supabase storage if STORAGE_MODE=supabase
  return uploadLocal(file, safeFilename)
}

async function uploadLocal(file: File, filename: string): Promise<UploadResult> {
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'profiles')
  await fs.mkdir(uploadDir, { recursive: true })

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const filePath = path.join(uploadDir, filename)

  await fs.writeFile(filePath, buffer)

  return {
    url: `/uploads/profiles/${filename}`,
    filename,
  }
}

async function uploadLocalTrips(file: File, filename: string): Promise<UploadResult> {
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'trips')
  await fs.mkdir(uploadDir, { recursive: true })

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const filePath = path.join(uploadDir, filename)

  await fs.writeFile(filePath, buffer)

  return {
    url: `/uploads/trips/${filename}`,
    filename,
  }
}

export function validateTripCoverImage(file: File): UploadValidationResult {
  return validateProfileImage(file)
}

export async function uploadTripCoverImage(file: File): Promise<UploadResult> {
  const mode = process.env.STORAGE_MODE ?? 'local'
  const ext = path.extname(file.name).toLowerCase()
  const safeExt = ALLOWED_EXTENSIONS.includes(ext) ? ext : '.jpg'
  const safeFilename = `${uuidv4()}${safeExt}`

  if (mode === 'local') {
    return uploadLocalTrips(file, safeFilename)
  }

  return uploadLocalTrips(file, safeFilename)
}
