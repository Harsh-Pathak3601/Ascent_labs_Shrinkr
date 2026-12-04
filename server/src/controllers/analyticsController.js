import {
  getAnalyticsOverview,
  getBrowserAnalytics,
  getClicksOverTime,
  getCountryAnalytics,
  getDeviceAnalytics,
  getFullAnalytics,
  getReferrerAnalytics,
} from '../services/analyticsService.js';

function extractParams(req) {
  return {
    range: req.query.range || '30d',
    startDate: req.query.startDate || null,
    endDate: req.query.endDate || null,
    linkId: req.params.id || req.query.linkId || null,
  };
}

export async function getAnalytics(req, res, next) {
  try {
    const data = await getFullAnalytics(req.user._id, extractParams(req));
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getOverview(req, res, next) {
  try {
    const data = await getAnalyticsOverview(req.user._id, extractParams(req));
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getClicks(req, res, next) {
  try {
    const clicksOverTime = await getClicksOverTime(req.user._id, extractParams(req));
    res.status(200).json({ success: true, data: { clicksOverTime } });
  } catch (err) {
    next(err);
  }
}

export async function getCountries(req, res, next) {
  try {
    const countries = await getCountryAnalytics(req.user._id, extractParams(req));
    res.status(200).json({ success: true, data: { countries } });
  } catch (err) {
    next(err);
  }
}

export async function getDevices(req, res, next) {
  try {
    const devices = await getDeviceAnalytics(req.user._id, extractParams(req));
    res.status(200).json({ success: true, data: { devices } });
  } catch (err) {
    next(err);
  }
}

export async function getBrowsers(req, res, next) {
  try {
    const browsers = await getBrowserAnalytics(req.user._id, extractParams(req));
    res.status(200).json({ success: true, data: { browsers } });
  } catch (err) {
    next(err);
  }
}

export async function getReferrers(req, res, next) {
  try {
    const referrers = await getReferrerAnalytics(req.user._id, extractParams(req));
    res.status(200).json({ success: true, data: { referrers } });
  } catch (err) {
    next(err);
  }
}

export async function getLinkAnalytics(req, res, next) {
  try {
    const data = await getFullAnalytics(req.user._id, extractParams(req));
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
