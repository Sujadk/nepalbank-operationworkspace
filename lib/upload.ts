/**
 * upload.ts — File upload handling
 *
 * Saves uploaded files to /uploads/<subfolder>/
 * Returns metadata that can be stored alongside task/meeting records.
 */

import fs from 'fs'
import path from 'path'
import { generateId } from './id'
import type { UploadedFile } from './types'

const UPLOADS_DIR = path.join(process.cwd(), 'uploads')

// Allowed MIME types
const ALLOWED_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/pdf',
  'text/plain', 'text/csv',
  'application/json',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',       // .xlsx
  'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/webm',
  'video/mp4', 'video/webm',
])

const MAX_SIZE_BYTES = parseInt(process.env.MAX_UPLOAD_SIZE_MB ?? '50') * 1024 * 1024

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

export class UploadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UploadError'
  }
}

/**
 * Save an uploaded File object to disk.
 *
 * @param file      - The Web API File object from FormData
 * @param subfolder - Optional subfolder inside /uploads (e.g. 'tasks', 'meetings')
 * @returns         - Metadata object describing the saved file
 */
export async function saveUploadedFile(
  file: File,
  subfolder?: string
): Promise<UploadedFile> {
  // Validate size
  if (file.size > MAX_SIZE_BYTES) {
    throw new UploadError(
      `File too large: ${(file.size / 1024 / 1024).toFixed(1)} MB (max ${MAX_SIZE_BYTES / 1024 / 1024} MB)`
    )
  }

  // Validate type
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new UploadError(`File type not allowed: ${file.type}`)
  }

  const id = generateId()
  const ext = path.extname(file.name) || ''
  const fileName = `${id}${ext}`
  const targetDir = subfolder
    ? path.join(UPLOADS_DIR, subfolder)
    : UPLOADS_DIR

  ensureDir(targetDir)

  const fullPath = path.join(targetDir, fileName)
  const buffer = Buffer.from(await file.arrayBuffer())
  fs.writeFileSync(fullPath, buffer)

  return {
    id,
    originalName: file.name,
    fileName,
    filePath: path.relative(process.cwd(), fullPath).replace(/\\/g, '/'),
    size: file.size,
    mimeType: file.type,
    uploaded_at: new Date().toISOString(),
  }
}

/**
 * Delete a previously uploaded file by its relative path.
 */
export function deleteUploadedFile(relativePath: string): boolean {
  try {
    const full = path.join(process.cwd(), relativePath)
    if (fs.existsSync(full)) {
      fs.unlinkSync(full)
      return true
    }
    return false
  } catch {
    return false
  }
}

/**
 * Get the absolute path for a relative upload path.
 */
export function resolveUploadPath(relativePath: string): string {
  return path.join(process.cwd(), relativePath)
}
