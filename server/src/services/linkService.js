import bcrypt from 'bcrypt';
import { customAlphabet } from 'nanoid';
import QRCode from 'qrcode';
import { Link } from '../models/Link.js';
import { Click } from '../models/Click.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { RESERVED_ALIASES, validateAndNormalizeUrl } from '../utils/urlValidator.js';

const LINK_PASSWORD_ROUNDS = 10;
const generateCode = customAlphabet('abcdefghijkmnpqrstuvwxyz23456789', 5);

function computeExpirationDate(expirationPreset, customExpiresAt) {
  if (!expirationPreset || expirationPreset === 'none') {
    return customExpiresAt ? new Date(customExpiresAt) : null;
  }
  const now = Date.now();
  if (expirationPreset === '1d') return new Date(now + 1 * 24 * 60 * 60 * 1000);
  if (expirationPreset === '7d') return new Date(now + 7 * 24 * 60 * 60 * 1000);
  if (expirationPreset === '30d') return new Date(now + 30 * 24 * 60 * 60 * 1000);
  if (expirationPreset === 'custom' && customExpiresAt) return new Date(customExpiresAt);
  return null;
}

async function generateUniqueShortCode() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateCode();
    if (RESERVED_ALIASES.has(candidate)) continue;
    const exists = await Link.exists({ shortCode: candidate });
    if (!exists) return candidate;
  }
  throw new AppError('Unable to generate a unique short code. Please retry.', 500, 'CODE_GENERATION_FAILED');
}

async function validateAndReserveAlias(alias, excludeLinkId = null) {
  const normalized = alias.trim().toLowerCase();
  if (RESERVED_ALIASES.has(normalized)) {
    throw new AppError(`The alias "${normalized}" is reserved and cannot be used.`, 409, 'RESERVED_ALIAS');
  }
  const query = { shortCode: normalized };
  if (excludeLinkId) {
    query._id = { $ne: excludeLinkId };
  }
  const existing = await Link.exists(query);
  if (existing) {
    throw new AppError(`The alias "${normalized}" is already taken.`, 409, 'ALIAS_CONFLICT');
  }
  return normalized;
}

export async function createShortLink(userId, payload) {
  const urlCheck = validateAndNormalizeUrl(payload.originalUrl);
  if (!urlCheck.valid) {
    throw new AppError(urlCheck.error, 400, 'INVALID_URL');
  }

  let shortCode;
  let customAlias = null;

  if (payload.customAlias && payload.customAlias.trim() !== '') {
    if (!userId) {
      throw new AppError('Sign in to create custom aliases.', 401, 'AUTH_REQUIRED_FOR_ALIAS');
    }
    shortCode = await validateAndReserveAlias(payload.customAlias);
    customAlias = shortCode;
  } else {
    shortCode = await generateUniqueShortCode();
  }

  const expiresAt = computeExpirationDate(payload.expirationPreset, payload.expiresAt);
  if (expiresAt && expiresAt.getTime() <= Date.now()) {
    throw new AppError('Expiration date must be in the future.', 400, 'INVALID_EXPIRATION');
  }

  let passwordHash = null;
  let hasPassword = false;
  if (payload.password && payload.password.trim() !== '') {
    passwordHash = await bcrypt.hash(payload.password.trim(), LINK_PASSWORD_ROUNDS);
    hasPassword = true;
  }

  let derivedTitle = payload.title?.trim() || '';
  if (!derivedTitle) {
    try {
      derivedTitle = new URL(urlCheck.url).hostname.replace(/^www\./, '');
    } catch {
      derivedTitle = 'Shortened Link';
    }
  }

  const link = await Link.create({
    userId: userId || null,
    originalUrl: urlCheck.url,
    shortCode,
    shortUrl: `${env.baseUrl}/${shortCode}`,
    customAlias,
    title: derivedTitle,
    description: payload.description?.trim() || '',
    expiresAt,
    passwordHash,
    hasPassword,
    isActive: true,
  });

  return link.toJSON();
}

export async function listUserLinks(userId, queryParams) {
  const { page, limit, search, status, sort } = queryParams;
  const filter = { userId };

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ shortCode: regex }, { originalUrl: regex }, { title: regex }];
  }

  const now = new Date();
  if (status === 'active') {
    filter.isActive = true;
    filter.$and = [{ $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] }];
  } else if (status === 'expired') {
    filter.expiresAt = { $ne: null, $lte: now };
  } else if (status === 'inactive') {
    filter.isActive = false;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    most_clicks: { totalClicks: -1, createdAt: -1 },
    least_clicks: { totalClicks: 1, createdAt: -1 },
  };

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Link.find(filter).sort(sortMap[sort] || sortMap.newest).skip(skip).limit(limit),
    Link.countDocuments(filter),
  ]);

  return {
    items: items.map((doc) => doc.toJSON()),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getUserLinkById(userId, linkId) {
  const link = await Link.findById(linkId);
  if (!link) {
    throw new AppError('Link not found.', 404, 'LINK_NOT_FOUND');
  }
  if (!link.userId || link.userId.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to access this link.', 403, 'FORBIDDEN');
  }
  return link.toJSON();
}

export async function updateUserLink(userId, linkId, updates) {
  const link = await Link.findById(linkId).select('+passwordHash');
  if (!link) {
    throw new AppError('Link not found.', 404, 'LINK_NOT_FOUND');
  }
  if (!link.userId || link.userId.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to modify this link.', 403, 'FORBIDDEN');
  }

  if (updates.originalUrl !== undefined) {
    const urlCheck = validateAndNormalizeUrl(updates.originalUrl);
    if (!urlCheck.valid) {
      throw new AppError(urlCheck.error, 400, 'INVALID_URL');
    }
    link.originalUrl = urlCheck.url;
  }

  if (updates.customAlias !== undefined && updates.customAlias !== link.shortCode) {
    const availableAlias = await validateAndReserveAlias(updates.customAlias, link._id);
    link.shortCode = availableAlias;
    link.customAlias = availableAlias;
    link.shortUrl = `${env.baseUrl}/${availableAlias}`;
  }

  if (updates.title !== undefined) link.title = updates.title;
  if (updates.description !== undefined) link.description = updates.description;
  if (updates.isActive !== undefined) link.isActive = updates.isActive;

  if (updates.expirationPreset !== undefined || updates.expiresAt !== undefined) {
    const nextExpiry = computeExpirationDate(updates.expirationPreset, updates.expiresAt);
    link.expiresAt = nextExpiry;
  }

  if (updates.password === null || updates.password === '') {
    link.passwordHash = null;
    link.hasPassword = false;
  } else if (typeof updates.password === 'string' && updates.password.length >= 4) {
    link.passwordHash = await bcrypt.hash(updates.password, LINK_PASSWORD_ROUNDS);
    link.hasPassword = true;
  }

  await link.save();
  return link.toJSON();
}

export async function deleteUserLink(userId, linkId) {
  const link = await Link.findById(linkId);
  if (!link) {
    throw new AppError('Link not found.', 404, 'LINK_NOT_FOUND');
  }
  if (!link.userId || link.userId.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to delete this link.', 403, 'FORBIDDEN');
  }

  await Promise.all([Link.deleteOne({ _id: link._id }), Click.deleteMany({ linkId: link._id })]);
}

export async function toggleUserLinkActive(userId, linkId) {
  const link = await Link.findById(linkId);
  if (!link) {
    throw new AppError('Link not found.', 404, 'LINK_NOT_FOUND');
  }
  if (!link.userId || link.userId.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to modify this link.', 403, 'FORBIDDEN');
  }

  link.isActive = !link.isActive;
  await link.save();
  return link.toJSON();
}

export async function generateLinkQrPngBuffer(shortUrl) {
  return QRCode.toBuffer(shortUrl, {
    type: 'png',
    width: 320,
    margin: 2,
    color: {
      dark: '#563729',
      light: '#FFF8E8',
    },
  });
}

export async function generateLinkQrDataUrl(shortUrl) {
  return QRCode.toDataURL(shortUrl, {
    width: 320,
    margin: 2,
    color: {
      dark: '#563729',
      light: '#FFF8E8',
    },
  });
}
