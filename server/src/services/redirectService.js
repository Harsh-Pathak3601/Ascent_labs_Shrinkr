import bcrypt from 'bcrypt';
import { Link } from '../models/Link.js';
import { Click } from '../models/Click.js';
import { createVisitorIdentifier, parseUserAgent } from '../utils/userAgentParser.js';

export async function findLinkForRedirect(shortCode) {
  return Link.findOne({ shortCode: shortCode.toLowerCase() }).select('+passwordHash');
}

export function isLinkExpired(link) {
  if (!link.isActive) return true;
  if (link.expiresAt && new Date(link.expiresAt).getTime() <= Date.now()) {
    return true;
  }
  return false;
}

export async function verifyLinkPassword(link, password) {
  if (!link.hasPassword || !link.passwordHash) return true;
  return bcrypt.compare(password, link.passwordHash);
}

export async function recordLinkClick(link, req) {
  const uaString = req.headers['user-agent'] || '';
  const { deviceType, browser, operatingSystem } = parseUserAgent(uaString);
  const ip = req.ip || req.headers['x-forwarded-for'] || '';
  const visitorIdentifier = createVisitorIdentifier(String(ip), uaString);

  let referrer = 'Direct';
  const rawRef = req.headers.referer || req.headers.referrer;
  if (rawRef) {
    try {
      referrer = new URL(rawRef).hostname.replace(/^www\./, '');
    } catch {
      referrer = 'Direct';
    }
  }

  // Only record country/city if provided by edge/CDN proxy headers; never fabricate
  const rawCountry =
    req.headers['cf-ipcountry'] ||
    req.headers['x-vercel-ip-country'] ||
    req.headers['x-country'];
  const country =
    rawCountry && String(rawCountry).toUpperCase() !== 'XX'
      ? String(rawCountry).toUpperCase()
      : 'Unknown';

  const rawCity = req.headers['x-vercel-ip-city'] || req.headers['x-city'];
  const city = rawCity ? decodeURIComponent(String(rawCity)) : null;

  const alreadyVisited = await Click.exists({
    linkId: link._id,
    visitorIdentifier,
  });

  await Click.create({
    linkId: link._id,
    clickedAt: new Date(),
    country,
    city,
    deviceType,
    browser,
    operatingSystem,
    referrer,
    visitorIdentifier,
  });

  const inc = { totalClicks: 1 };
  if (!alreadyVisited) {
    inc.uniqueVisitors = 1;
  }

  await Link.updateOne({ _id: link._id }, { $inc: inc });
}
