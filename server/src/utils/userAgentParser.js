import crypto from 'node:crypto';

export function parseUserAgent(ua = '') {
  const s = String(ua).toLowerCase();
  if (!s.trim()) {
    return { deviceType: 'Unknown', browser: 'Unknown', operatingSystem: 'Unknown' };
  }

  let deviceType = 'Unknown';
  if (/tablet|ipad|playbook|silk/.test(s)) {
    deviceType = 'Tablet';
  } else if (/mobile|iphone|ipod|android.*mobile|windows phone/.test(s)) {
    deviceType = 'Mobile';
  } else if (/windows|macintosh|mac os|linux|x11|cros/.test(s)) {
    deviceType = 'Desktop';
  }

  let browser = 'Other';
  if (s.includes('edg/')) browser = 'Edge';
  else if (s.includes('chrome/') && !s.includes('edg/')) browser = 'Chrome';
  else if (s.includes('safari/') && !s.includes('chrome/')) browser = 'Safari';
  else if (s.includes('firefox/')) browser = 'Firefox';

  let operatingSystem = 'Other';
  if (s.includes('windows')) operatingSystem = 'Windows';
  else if (s.includes('mac os') || s.includes('macintosh')) operatingSystem = 'macOS';
  else if (s.includes('android')) operatingSystem = 'Android';
  else if (s.includes('iphone') || s.includes('ipad')) operatingSystem = 'iOS';
  else if (s.includes('linux')) operatingSystem = 'Linux';

  return { deviceType, browser, operatingSystem };
}

export function createVisitorIdentifier(ip = '', ua = '') {
  const daySalt = new Date().toISOString().slice(0, 10);
  return crypto
    .createHash('sha256')
    .update(`${ip}|${ua}|${daySalt}`)
    .digest('hex')
    .slice(0, 24);
}
