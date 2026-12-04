const UNSAFE_PROTOCOLS = ['javascript:', 'data:', 'file:', 'vbscript:', 'blob:', 'about:'];

/**
 * Validates and normalizes destination URLs.
 * Only legitimate http: and https: URLs are allowed to prevent open-redirect / XSS schemes.
 */
export function validateAndNormalizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { valid: false, error: 'Destination URL is required.' };
  }

  const trimmed = rawUrl.trim();
  const lower = trimmed.toLowerCase();

  for (const scheme of UNSAFE_PROTOCOLS) {
    if (lower.startsWith(scheme)) {
      return { valid: false, error: `Unsafe URL scheme (${scheme}) is not permitted.` };
    }
  }

  const candidate =
    lower.startsWith('http://') || lower.startsWith('https://')
      ? trimmed
      : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, error: 'Only HTTP and HTTPS URLs are allowed.' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, error: 'URL must include a valid domain name.' };
    }
    if (parsed.username || parsed.password) {
      return { valid: false, error: 'URLs with embedded credentials are not allowed.' };
    }
    return { valid: true, url: parsed.toString() };
  } catch {
    return { valid: false, error: 'Please provide a valid HTTP or HTTPS URL.' };
  }
}

export const RESERVED_ALIASES = new Set([
  'admin',
  'login',
  'signup',
  'register',
  'logout',
  'dashboard',
  'links',
  'analytics',
  'settings',
  'api',
  'auth',
  'health',
  'forgot-password',
  'reset-password',
  'expired',
  'not-found',
  '404',
  'p',
  'qr',
]);

