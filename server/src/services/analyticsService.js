import mongoose from 'mongoose';
import { Link } from '../models/Link.js';
import { Click } from '../models/Click.js';
import { AppError } from '../utils/AppError.js';

function resolveDateFilter({ range = '30d', startDate, endDate }) {
  const now = new Date();
  if (range === 'custom' && (startDate || endDate)) {
    const filter = {};
    if (startDate) filter.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.$lte = end;
    }
    return Object.keys(filter).length > 0 ? filter : null;
  }
  if (range === '7d') return { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
  if (range === '30d') return { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
  if (range === '90d') return { $gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) };
  return null;
}

async function resolveScopedLinkIds(userId, linkId = null) {
  if (linkId && linkId !== 'all') {
    if (!mongoose.Types.ObjectId.isValid(linkId)) {
      throw new AppError('Invalid link identifier.', 400, 'INVALID_ID');
    }
    const target = await Link.findById(linkId).select('_id userId').lean();
    if (!target) {
      throw new AppError('Link not found.', 404, 'LINK_NOT_FOUND');
    }
    if (!target.userId || target.userId.toString() !== userId.toString()) {
      throw new AppError('Forbidden.', 403, 'FORBIDDEN');
    }
    return [target._id];
  }

  const userLinks = await Link.find({ userId }).select('_id').lean();
  return userLinks.map((l) => l._id);
}

function buildMatchStage(linkIds, dateParams) {
  const match = { linkId: { $in: linkIds } };
  const dateFilter = resolveDateFilter(dateParams);
  if (dateFilter) {
    match.clickedAt = dateFilter;
  }
  return match;
}

async function aggregateGroupedField(linkIds, dateParams, field) {
  if (linkIds.length === 0) return [];
  const match = buildMatchStage(linkIds, dateParams);

  const rows = await Click.aggregate([
    { $match: match },
    { $group: { _id: { $ifNull: [`$${field}`, 'Unknown'] }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);

  const total = rows.reduce((sum, r) => sum + r.count, 0);
  if (total === 0) return [];

  return rows.map((r) => ({
    label: r._id || 'Unknown',
    count: r.count,
    percentage: Math.round((r.count / total) * 100),
  }));
}

export async function getAnalyticsOverview(userId, params) {
  const linkIds = await resolveScopedLinkIds(userId, params.linkId);
  const totalLinks = await Link.countDocuments({ userId });
  const activeLinks = await Link.countDocuments({
    userId,
    isActive: true,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
  });

  if (linkIds.length === 0) {
    return {
      totalLinks,
      activeLinks,
      totalClicks: 0,
      uniqueVisitors: 0,
      avgClicksPerDay: 0,
      impressionsTracked: false,
      ctr: null,
    };
  }

  const match = buildMatchStage(linkIds, params);
  const [agg] = await Click.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalClicks: { $sum: 1 },
        uniqueSet: { $addToSet: '$visitorIdentifier' },
        firstClick: { $min: '$clickedAt' },
        lastClick: { $max: '$clickedAt' },
      },
    },
    {
      $project: {
        _id: 0,
        totalClicks: 1,
        uniqueVisitors: { $size: '$uniqueSet' },
        firstClick: 1,
        lastClick: 1,
      },
    },
  ]);

  const totalClicks = agg?.totalClicks || 0;
  const uniqueVisitors = agg?.uniqueVisitors || 0;

  let days = 1;
  if (params.range === '7d') days = 7;
  else if (params.range === '30d') days = 30;
  else if (params.range === '90d') days = 90;
  else if (agg?.firstClick && agg?.lastClick) {
    days = Math.max(
      1,
      Math.ceil((new Date(agg.lastClick).getTime() - new Date(agg.firstClick).getTime()) / (24 * 60 * 60 * 1000)) + 1
    );
  }

  return {
    totalLinks,
    activeLinks,
    totalClicks,
    uniqueVisitors,
    avgClicksPerDay: Number((totalClicks / days).toFixed(1)),
    impressionsTracked: false,
    ctr: null,
  };
}

export async function getClicksOverTime(userId, params) {
  const linkIds = await resolveScopedLinkIds(userId, params.linkId);
  if (linkIds.length === 0) return [];

  const match = buildMatchStage(linkIds, params);
  const rows = await Click.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$clickedAt' },
        },
        clicks: { $sum: 1 },
        uniqueSet: { $addToSet: '$visitorIdentifier' },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        isoDate: '$_id',
        clicks: 1,
        uniqueVisitors: { $size: '$uniqueSet' },
      },
    },
  ]);

  return rows.map((r) => ({
    date: new Date(`${r.isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      timeZone: 'UTC',
    }),
    isoDate: r.isoDate,
    clicks: r.clicks,
    uniqueVisitors: r.uniqueVisitors,
  }));
}

export async function getCountryAnalytics(userId, params) {
  const linkIds = await resolveScopedLinkIds(userId, params.linkId);
  return aggregateGroupedField(linkIds, params, 'country');
}

export async function getDeviceAnalytics(userId, params) {
  const linkIds = await resolveScopedLinkIds(userId, params.linkId);
  return aggregateGroupedField(linkIds, params, 'deviceType');
}

export async function getBrowserAnalytics(userId, params) {
  const linkIds = await resolveScopedLinkIds(userId, params.linkId);
  return aggregateGroupedField(linkIds, params, 'browser');
}

export async function getReferrerAnalytics(userId, params) {
  const linkIds = await resolveScopedLinkIds(userId, params.linkId);
  return aggregateGroupedField(linkIds, params, 'referrer');
}

export async function getFullAnalytics(userId, params) {
  const [overview, clicksOverTime, countries, devices, browsers, referrers] = await Promise.all([
    getAnalyticsOverview(userId, params),
    getClicksOverTime(userId, params),
    getCountryAnalytics(userId, params),
    getDeviceAnalytics(userId, params),
    getBrowserAnalytics(userId, params),
    getReferrerAnalytics(userId, params),
  ]);

  return {
    ...overview,
    clicksOverTime,
    countries,
    devices,
    browsers,
    referrers,
  };
}
