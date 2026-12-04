import { Router } from 'express';
import {
  getAnalytics,
  getBrowsers,
  getClicks,
  getCountries,
  getDevices,
  getLinkAnalytics,
  getOverview,
  getReferrers,
} from '../controllers/analyticsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', getAnalytics);
router.get('/overview', getOverview);
router.get('/clicks', getClicks);
router.get('/countries', getCountries);
router.get('/devices', getDevices);
router.get('/browsers', getBrowsers);
router.get('/referrers', getReferrers);
router.get('/links/:id', getLinkAnalytics);

export default router;
