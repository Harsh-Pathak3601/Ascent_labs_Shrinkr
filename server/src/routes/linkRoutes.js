import { Router } from 'express';
import {
  createLink,
  deleteLink,
  getLink,
  getLinkQr,
  listLinks,
  shortenPublicOrAuth,
  toggleLink,
  updateLink,
} from '../controllers/linkController.js';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';
import { shortenLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateBody, validateQuery } from '../middleware/validateMiddleware.js';
import {
  createLinkSchema,
  listLinksQuerySchema,
  updateLinkSchema,
} from '../validators/linkValidators.js';

const router = Router();

// Public or authenticated quick-shorten endpoint
router.post('/shorten', shortenLimiter, optionalAuth, validateBody(createLinkSchema), shortenPublicOrAuth);

// Authenticated link management endpoints
router.use(requireAuth);
router.post('/', shortenLimiter, validateBody(createLinkSchema), createLink);
router.get('/', validateQuery(listLinksQuerySchema), listLinks);
router.get('/:id', getLink);
router.patch('/:id', validateBody(updateLinkSchema), updateLink);
router.delete('/:id', deleteLink);
router.post('/:id/toggle', toggleLink);
router.get('/:id/qr', getLinkQr);

export default router;
