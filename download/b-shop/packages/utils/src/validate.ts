// ============================================================
// @b-shop/utils — Validation Utilities
// ============================================================

/**
 * التحقق من صحة البريد الإلكتروني
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}

/**
 * التحقق من قوة كلمة المرور
 */
export function getPasswordStrength(password: string): {
  score: number;
  level: 'weak' | 'medium' | 'strong';
  label: string;
} {
  let score = 0;

  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 3) {
    return { score, level: 'weak', label: 'ضعيفة' };
  }
  if (score <= 5) {
    return { score, level: 'medium', label: 'متوسطة' };
  }
  return { score, level: 'strong', label: 'قوية' };
}

/**
 * التحقق من رقم الهاتف الدولي
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^\+?[1-9]\d{7,14}$/;
  return phoneRegex.test(phone);
}

/**
 * التحقق من URL صالح
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
