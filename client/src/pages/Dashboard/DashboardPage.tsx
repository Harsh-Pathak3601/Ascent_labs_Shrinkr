import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BarChart2,
  Check,
  Copy,
  Link2,
  MousePointerClick,
  Plus,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { DashboardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { ClicksAreaChart } from '../../components/charts/Charts';
import { useAuth } from '../../context/AuthContext';
import { useLinks } from '../../context/LinksContext';
import { useToast } from '../../context/ToastContext';
import { analyticsApi } from '../../services/apiClient';
import { formatDate, formatNumber, isValidUrl } from '../../utils/formatters';
import type { AnalyticsSummary, ShortLink } from '../../types';

function getLinkBadgeStatus(link: ShortLink): { label: string; variant: 'active' | 'expired' } {
  const isExpired = link.expiresAt ? new Date(link.expiresAt).getTime() <= Date.now() : false;
  if (!link.isActive) return { label: 'inactive', variant: 'expired' };
  if (isExpired) return { label: 'expired', variant: 'expired' };
  return { label: 'active', variant: 'active' };
}

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { links, isLoading: linksLoading, error: linksError, fetchLinks, createLink } = useLinks();
  const { showToast } = useToast();

  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [quickUrl, setQuickUrl] = useState('');
  const [quickAlias, setQuickAlias] = useState('');
  const [quickError, setQuickError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      await fetchLinks({ page: 1, limit: 10, sort: 'newest' });
      const summary = await analyticsApi.getSummary({ range: '7d' });
      setAnalytics(summary);
    } catch {
      // Errors handled via linksError or toast
    } finally {
      setAnalyticsLoading(false);
    }
  }, [fetchLinks]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleQuickShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickError('');
    if (!quickUrl.trim() || !isValidUrl(quickUrl)) {
      setQuickError('Please enter a valid destination URL.');
      return;
    }

    setIsCreating(true);
    try {
      const created = await createLink({
        originalUrl: quickUrl,
        customAlias: quickAlias.trim() || undefined,
      });
      setQuickUrl('');
      setQuickAlias('');
      showToast(`Created ${created.shortUrl}`, 'success');
      const summary = await analyticsApi.getSummary({ range: '7d' });
      setAnalytics(summary);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to shorten URL.';
      setQuickError(msg);
      showToast(msg, 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopy = async (id: string, shortUrl: string) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(id);
      showToast('Short link copied', 'success');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      showToast('Unable to copy link', 'error');
    }
  };

  if (linksLoading && analyticsLoading && links.length === 0) {
    return <DashboardSkeleton />;
  }

  if (linksError && links.length === 0) {
    return <ErrorState description={linksError} onRetry={loadDashboard} />;
  }

  const recentLinks = links.slice(0, 4);
  const topLinks = [...links].sort((a, b) => b.totalClicks - a.totalClicks).slice(0, 4);

  const stats = [
    {
      label: 'Total Links',
      value: formatNumber(analytics?.totalLinks ?? links.length),
      sub: `${analytics?.activeLinks ?? 0} active`,
      icon: Link2,
    },
    {
      label: 'Total Clicks (7d)',
      value: formatNumber(analytics?.totalClicks ?? 0),
      sub: 'Recorded redirects',
      icon: MousePointerClick,
    },
    {
      label: 'Unique Visitors (7d)',
      value: formatNumber(analytics?.uniqueVisitors ?? 0),
      sub: 'Privacy-hashed identifiers',
      icon: Users,
    },
    {
      label: 'Avg. Clicks / Day',
      value: formatNumber(analytics?.avgClicksPerDay ?? 0),
      sub: 'Last 7 days average',
      icon: BarChart2,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#563729]">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-sm text-[#7D5B4B] mt-1">
            Here&apos;s your live link and click overview.
          </p>
        </div>
        <Link to="/links">
          <Button leftIcon={<Plus className="w-4 h-4" />}>Manage Links</Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} tone="wheat" className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7D5B4B]">
                  {stat.label}
                </span>
                <span className="w-9 h-9 rounded-xl bg-[#FFF8E8] border border-[#563729]/12 flex items-center justify-center text-[#D76B36]">
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="font-display text-3xl font-bold text-[#563729] mt-3">{stat.value}</p>
              <p className="text-xs text-[#7D5B4B] mt-1">{stat.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Clicks Overview + Quick Shorten */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card tone="buttercream" className="lg:col-span-8 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#563729]">Clicks Overview</h2>
              <p className="text-xs text-[#7D5B4B]">Last 7 days recorded clicks</p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#D76B36] hover:underline"
            >
              <span>Full analytics</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {analytics && analytics.clicksOverTime.length > 0 ? (
            <ClicksAreaChart data={analytics.clicksOverTime} />
          ) : (
            <EmptyState
              title="No click data yet"
              description="Share one of your short links to start seeing daily click trends here."
            />
          )}
        </Card>

        <Card tone="wheat" className="lg:col-span-4 p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#563729]">Quick Shorten</h2>
            <p className="text-xs text-[#7D5B4B] mt-1">
              Create a new short link right from your dashboard.
            </p>

            <form onSubmit={handleQuickShorten} className="mt-5 space-y-4">
              <Input
                label="Destination URL"
                type="text"
                value={quickUrl}
                onChange={(e) => {
                  setQuickUrl(e.target.value);
                  if (quickError) setQuickError('');
                }}
                placeholder="https://example.com/your-page"
                error={quickError}
              />

              <Input
                label="Custom alias (optional)"
                type="text"
                value={quickAlias}
                onChange={(e) => setQuickAlias(e.target.value)}
                placeholder="e.g. winter-promo"
                helperText="Leave blank for an automatic short code."
              />

              <Button type="submit" isLoading={isCreating} className="w-full">
                Shorten Link
              </Button>
            </form>
          </div>
        </Card>
      </div>

      {/* Recent Links & Top Performing / Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card tone="buttercream" className="lg:col-span-8 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-[#563729]">Recent Links</h2>
            <Link to="/links" className="text-xs font-semibold text-[#D76B36] hover:underline">
              View all links
            </Link>
          </div>

          {recentLinks.length === 0 ? (
            <EmptyState
              title="No links created yet"
              description="Use Quick Shorten on the right to create your first short link."
            />
          ) : (
            <div className="divide-y divide-[#563729]/10">
              {recentLinks.map((link) => {
                const badge = getLinkBadgeStatus(link);
                return (
                  <div
                    key={link._id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm font-semibold text-[#D76B36]">
                          {link.shortUrl}
                        </span>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>
                      <p className="text-xs text-[#7D5B4B] truncate mt-0.5 max-w-md">
                        {link.originalUrl}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-bold text-[#563729]">
                          {formatNumber(link.totalClicks)} clicks
                        </p>
                        <p className="text-[11px] text-[#9E7D6D]">
                          {formatDate(link.createdAt)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleCopy(link._id, link.shortUrl)}
                        aria-label={`Copy ${link.shortUrl}`}
                        leftIcon={
                          copiedId === link._id ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )
                        }
                      >
                        {copiedId === link._id ? 'Copied' : 'Copy'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card tone="buttercream" className="lg:col-span-4 p-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-[#D76B36]" />
              <h2 className="font-display text-lg font-semibold text-[#563729]">
                Top Performing Links
              </h2>
            </div>
            {topLinks.length === 0 ? (
              <p className="text-xs text-[#7D5B4B]">No links yet.</p>
            ) : (
              <div className="space-y-3">
                {topLinks.map((l) => (
                  <div key={l._id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#563729] truncate">
                      /{l.shortCode}
                    </span>
                    <span className="font-bold text-[#D76B36] shrink-0">
                      {formatNumber(l.totalClicks)} clicks
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#563729]/10">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-[#D76B36]" />
              <h2 className="font-display text-lg font-semibold text-[#563729]">
                Recent Activity
              </h2>
            </div>
            {recentLinks.length === 0 ? (
              <p className="text-xs text-[#7D5B4B]">Activity will appear as you manage links.</p>
            ) : (
              <div className="space-y-3">
                {recentLinks.slice(0, 3).map((l) => (
                  <div key={l._id} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#D76B36] mt-1.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#563729] truncate">{l.title}</p>
                      <p className="font-mono text-[11px] text-[#D76B36] truncate">{l.shortUrl}</p>
                      <p className="text-[10px] text-[#9E7D6D]">{formatDate(l.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </motion.div>
  );
};
