import { createHash, randomBytes, timingSafeEqual } from 'crypto'

/**
 * Hash a password using SHA-256 + salt (compatible with SQLite/bun runtime)
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = createHash('sha256')
    .update(salt + password)
    .digest('hex')
  return `${salt}:${hash}`
}

/**
 * Verify a password against a stored hash
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':')
  if (!salt || !hash) return false
  
  const verifyHash = createHash('sha256')
    .update(salt + password)
    .digest('hex')
  
  try {
    return timingSafeEqual(
      Buffer.from(hash, 'hex'),
      Buffer.from(verifyHash, 'hex')
    )
  } catch {
    return false
  }
}
