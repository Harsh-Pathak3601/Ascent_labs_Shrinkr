import { z } from 'zod';

const aliasRegex = /^[a-zA-Z0-9_-]{3,40}$/;

export const createLinkSchema = z.object({
  originalUrl: z.string().trim().min(1, 'Destination URL is required.'),
  customAlias: z
    .string()
    .trim()
    .regex(aliasRegex, 'Alias must be 3-40 characters (letters, numbers, - or _).')
    .optional()
    .or(z.literal('')),
  title: z.string().trim().max(160).optional(),
  description: z.string().trim().max(400).optional(),
  expirationPreset: z.enum(['none', '1d', '7d', '30d', 'custom']).optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  password: z.string().min(4, 'Link password must be at least 4 characters.').max(64).optional().or(z.literal('')),
});

export const updateLinkSchema = z.object({
  originalUrl: z.string().trim().min(1).optional(),
  customAlias: z
    .string()
    .trim()
    .regex(aliasRegex, 'Alias must be 3-40 characters (letters, numbers, - or _).')
    .optional(),
  title: z.string().trim().max(160).optional(),
  description: z.string().trim().max(400).optional(),
  expirationPreset: z.enum(['none', '1d', '7d', '30d', 'custom']).optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(4).max(64).nullable().optional().or(z.literal('')),
});

export const listLinksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional().default(''),
  status: z.enum(['all', 'active', 'expired', 'inactive']).optional().default('all'),
  sort: z.enum(['newest', 'oldest', 'most_clicks', 'least_clicks']).optional().default('newest'),
});

export const verifyLinkPasswordSchema = z.object({
  password: z.string().min(1, 'Password is required.'),
});

