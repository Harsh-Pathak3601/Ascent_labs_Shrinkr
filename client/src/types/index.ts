export type LinkStatus = 'active' | 'expired' | 'inactive';

export interface ShortLink {
  _id: string;
  userId: string | null;
  shortCode: string;
  shortUrl: string;
  customAlias?: string | null;
  originalUrl: string;
  title: string;
  description?: string;
  totalClicks: number;
  uniqueVisitors: number;
  isActive: boolean;
  hasPassword: boolean;
  createdAt: string;
  updatedAt: string;
  expiresAt: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TimeSeriesPoint {
  date: string;
  isoDate?: string;
  clicks: number;
  uniqueVisitors: number;
}

export interface DistributionItem {
  label: string;
  count: number;
  percentage: number;
}

export interface AnalyticsSummary {
  totalLinks: number;
  activeLinks: number;
  totalClicks: number;
  uniqueVisitors: number;
  avgClicksPerDay: number;
  impressionsTracked: boolean;
  ctr: number | null;
  clicksOverTime: TimeSeriesPoint[];
  countries: DistributionItem[];
  devices: DistributionItem[];
  browsers: DistributionItem[];
  referrers: DistributionItem[];
}

export type DateRangeOption = '7d' | '30d' | '90d' | 'all' | 'custom';

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
}
