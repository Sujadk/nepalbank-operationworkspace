/**
 * logger.ts — Simple file-based logger
 *
 * Appends JSON log lines to /logs/app.log
 * Also prints to console in development.
 */

import fs from 'fs'
import path from 'path'
import type { LogLevel } from './types'

const LOGS_DIR = path.join(process.cwd(), 'logs')
const LOG_FILE = path.join(LOGS_DIR, 'app.log')
const MAX_LOG_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB — rotate after this

function ensureLogsDir(): void {
  if (!fs.existsSync(LOGS_DIR)) {
    fs.mkdirSync(LOGS_DIR, { recursive: true })
  }
}

function rotateIfNeeded(): void {
  try {
    if (fs.existsSync(LOG_FILE)) {
      const { size } = fs.statSync(LOG_FILE)
      if (size > MAX_LOG_SIZE_BYTES) {
        const archive = LOG_FILE.replace('.log', `-${Date.now()}.log`)
        fs.renameSync(LOG_FILE, archive)
      }
    }
  } catch {
    // Non-fatal: rotation failure shouldn't crash the app
  }
}

function write(level: LogLevel, message: string, data?: unknown): void {
  ensureLogsDir()
  rotateIfNeeded()

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(data !== undefined ? { data } : {}),
  }

  try {
    fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + '\n', 'utf-8')
  } catch {
    // Silently fail — logging should never break the app
  }

  if (process.env.NODE_ENV === 'development') {
    const icons: Record<LogLevel, string> = { info: 'ℹ', warn: '⚠', error: '✖' }
    const icon = icons[level]
    if (level === 'error') {
      console.error(`${icon} [${entry.timestamp}] ${message}`, data ?? '')
    } else if (level === 'warn') {
      console.warn(`${icon} [${entry.timestamp}] ${message}`, data ?? '')
    } else {
      console.log(`${icon} [${entry.timestamp}] ${message}`, data ?? '')
    }
  }
}

export const logger = {
  info:  (message: string, data?: unknown) => write('info',  message, data),
  warn:  (message: string, data?: unknown) => write('warn',  message, data),
  error: (message: string, data?: unknown) => write('error', message, data),
}
