/**
 * storage.ts — File-based JSON storage utilities
 *
 * All data is stored as individual JSON files under /data/<collection>/<id>.json
 * This module provides typed read/write/delete/list operations.
 */

import fs from 'fs'
import path from 'path'

const PROJECT_ROOT = process.cwd()
const DATA_ROOT = path.join(PROJECT_ROOT, 'data')

// ── Internal helpers ──────────────────────────

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
  }
}

function collectionPath(collection: string): string {
  return path.join(DATA_ROOT, collection)
}

function filePath(collection: string, id: string): string {
  return path.join(collectionPath(collection), `${id}.json`)
}

// ── Public API ────────────────────────────────

/**
 * Read and parse a JSON file at an absolute or relative path.
 * Returns null if the file does not exist or is unreadable.
 */
export function readJSON<T>(absOrRelPath: string): T | null {
  try {
    const full = path.isAbsolute(absOrRelPath)
      ? absOrRelPath
      : path.join(PROJECT_ROOT, absOrRelPath)
    if (!fs.existsSync(full)) return null
    return JSON.parse(fs.readFileSync(full, 'utf-8')) as T
  } catch {
    return null
  }
}

/**
 * Serialize data to JSON and write to the given path.
 * Creates any missing parent directories automatically.
 */
export function writeJSON<T>(absOrRelPath: string, data: T): void {
  const full = path.isAbsolute(absOrRelPath)
    ? absOrRelPath
    : path.join(PROJECT_ROOT, absOrRelPath)
  ensureDir(path.dirname(full))
  fs.writeFileSync(full, JSON.stringify(data, null, 2), 'utf-8')
}

/**
 * Delete a file. Returns true if deleted, false if not found.
 */
export function deleteFile(absOrRelPath: string): boolean {
  try {
    const full = path.isAbsolute(absOrRelPath)
      ? absOrRelPath
      : path.join(PROJECT_ROOT, absOrRelPath)
    if (!fs.existsSync(full)) return false
    fs.unlinkSync(full)
    return true
  } catch {
    return false
  }
}

// ── Collection helpers ────────────────────────
// These operate on /data/<collection>/<id>.json

/**
 * Write a record to a collection.
 * data/<collection>/<id>.json
 */
export function saveRecord<T>(collection: string, id: string, data: T): void {
  ensureDir(collectionPath(collection))
  writeJSON(filePath(collection, id), data)
}

/**
 * Read a single record from a collection by ID.
 */
export function getRecord<T>(collection: string, id: string): T | null {
  return readJSON<T>(filePath(collection, id))
}

/**
 * Delete a record from a collection.
 */
export function deleteRecord(collection: string, id: string): boolean {
  return deleteFile(filePath(collection, id))
}

/**
 * List all records in a collection, sorted newest first.
 * Skips files that fail to parse.
 */
export function listRecords<T extends { created_at?: string }>(
  collection: string
): T[] {
  const dir = collectionPath(collection)
  ensureDir(dir)
  try {
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))

    const records = files
      .map((file) => {
        try {
          return JSON.parse(
            fs.readFileSync(path.join(dir, file), 'utf-8')
          ) as T
        } catch {
          return null
        }
      })
      .filter((r): r is T => r !== null)

    // Sort newest first
    return records.sort((a, b) => {
      const da = a.created_at ? new Date(a.created_at).getTime() : 0
      const db = b.created_at ? new Date(b.created_at).getTime() : 0
      return db - da
    })
  } catch {
    return []
  }
}

/**
 * Check if a record exists.
 */
export function recordExists(collection: string, id: string): boolean {
  return fs.existsSync(filePath(collection, id))
}

/**
 * Count records in a collection.
 */
export function countRecords(collection: string): number {
  const dir = collectionPath(collection)
  if (!fs.existsSync(dir)) return 0
  try {
    return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).length
  } catch {
    return 0
  }
}
