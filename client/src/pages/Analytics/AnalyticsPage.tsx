import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart2,
  Globe,
  Laptop,
  Link2,
  MousePointerClick,
  Share2,
  Users,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { DashboardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { ClicksAreaChart, DistributionBarList, DonutChart } from '../../components/charts/Charts';
import { useLinks } from '../../context/LinksContext';
import { analyticsApi } from '../../services/apiClient';
import { formatNumber } from '../../utils/formatters';
import type { AnalyticsSummary, DateRangeOption } from '../../types';

const DATE_RANGES: { key: DateRangeOption; label: string }[] = [
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '90d', label: '90 days' },
  { key: 'all', label: 'All time' },
  { key: 'custom', label: 'Custom' },
];

export const AnalyticsPage: React.FC = () => {
  const { links, fetchLinks } = useLinks();
  const [searchParams, setSearchParams] = useSearchParams();
  const [range, setRange] = useState<DateRangeOption>('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedLinkId = searchParams.get('link') || 'all';

  useEffect(() => {
    if (links.length === 0) {
      fetchLinks({ page: 1, limit: 50 });
    }
  }, [links.length, fetchLinks]);

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const summary = await analyticsApi.getSummary({
        range,
        linkId: selectedLinkId,
        startDate: range === 'custom' ? startDate : undefined,
        endDate: range === 'custom' ? endDate : undefined,
      });
      setData(summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analytics.');
    } finally {
      setIsLoading(false);
    }
  }, [range, selectedLinkId, startDate, endDate]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (isLoading && !data) {
    return <DashboardSkeleton />;
  }

  if (error && !data) {
    return <ErrorState description={error} onRetry={loadAnalytics} />;
  }

  const kpis = [
    {
      label: 'Total Clicks',
      value: formatNumber(data?.totalClicks ?? 0),
      icon: MousePointerClick,
    },
    {
      label: 'Unique Visitors',
      value: formatNumber(data?.uniqueVisitors ?? 0),
      icon: Users,
    },
    {
      label: 'Avg. Clicks / Day',
      value: formatNumber(data?.avgClicksPerDay ?? 0),
      icon: BarChart2,
    },
    {
      label: 'Active Links',
      value: formatNumber(data?.activeLinks ?? 0),
      icon: Link2,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#563729]">
            Link Analytics
          </h1>
          <p className="text-sm text-[#7D5B4B] mt-1">
            Real-time click aggregations computed from your MongoDB click events.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <select
            value={selectedLinkId}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'all') {
                searchParams.delete('link');
                setSearchParams(searchParams);
              } else {
                setSearchParams({ link: val });
              }
            }}
            aria-label="Filter analytics by link"
            className="w-full sm:w-auto max-w-full rounded-xl bg-[#FFFBF2] border border-[#563729]/18 px-3.5 py-2 text-xs font-semibold text-[#563729] focus:outline-none focus:border-[#D76B36] cursor-pointer"
          >
            <option value="all">All Links</option>
            {links.map((l) => (
              <option key={l._id} value={l._id}>
                /{l.shortCode} — {l.title}
              </option>
            ))}
          </select>

          <div className="inline-flex flex-wrap rounded-xl bg-[#F0DFC2]/70 border border-[#563729]/15 p-1">
            {DATE_RANGES.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setRange(opt.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  range === opt.key
                    ? 'bg-[#D76B36] text-[#FFF8E8] shadow-warm-sm'
                    : 'text-[#563729] hover:bg-[#FFF8E8]/60'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {range === 'custom' && (
        <Card tone="wheat" className="p-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#563729]">
            <span>From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg bg-[#FFFBF2] border border-[#563729]/20 px-2.5 py-1.5"
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#563729]">
            <span>To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg bg-[#FFFBF2] border border-[#563729]/20 px-2.5 py-1.5"
            />
          </div>
        </Card>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} tone="wheat" className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7D5B4B]">
                  {kpi.label}
                </span>
                <span className="w-9 h-9 rounded-xl bg-[#FFF8E8] border border-[#563729]/12 flex items-center justify-center text-[#D76B36]">
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="font-display text-3xl font-bold text-[#563729] mt-3">{kpi.value}</p>
            </Card>
          );
        })}
      </div>

      {/* Clicks Over Time */}
      <Card tone="buttercream" className="p-6">
        <div className="mb-4">
          <h2 className="font-display text-xl font-semibold text-[#563729]">Clicks Over Time</h2>
          <p className="text-xs text-[#7D5B4B]">
            Daily aggregated clicks and unique visitors for the selected range.
          </p>
        </div>
        {data && data.clicksOverTime.length > 0 ? (
          <ClicksAreaChart data={data.clicksOverTime} height={260} />
        ) : (
          <EmptyState
            title="No clicks recorded in this range"
            description="Once visitors open your short links, daily click trends will appear here."
          />
        )}
      </Card>

      {/* Distributions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card tone="buttercream" className="p-6">
          <div className="flex items-center gap-2 mb-5">
            <Globe className="w-4 h-4 text-[#D76B36]" />
            <h2 className="font-display text-lg font-semibold text-[#563729]">
              Country Distribution
            </h2>
          </div>
          {data && data.countries.length > 0 ? (
            <DistributionBarList items={data.countries} accentColor="#D76B36" />
          ) : (
            <p className="text-xs text-[#7D5B4B]">No country data recorded yet.</p>
          )}
        </Card>

        <Card tone="buttercream" className="p-6">
          <div className="flex items-center gap-2 mb-5">
            <Laptop className="w-4 h-4 text-[#D76B36]" />
            <h2 className="font-display text-lg font-semibold text-[#563729]">
              Device Distribution
            </h2>
          </div>
          {data && data.devices.length > 0 ? (
            <DonutChart items={data.devices} />
          ) : (
            <p className="text-xs text-[#7D5B4B]">No device data recorded yet.</p>
          )}
        </Card>

        <Card tone="buttercream" className="p-6">
          <div className="flex items-center gap-2 mb-5">
            <Globe className="w-4 h-4 text-[#D76B36]" />
            <h2 className="font-display text-lg font-semibold text-[#563729]">
              Browser Distribution
            </h2>
          </div>
          {data && data.browsers.length > 0 ? (
            <DistributionBarList items={data.browsers} accentColor="#C25A27" />
          ) : (
            <p className="text-xs text-[#7D5B4B]">No browser data recorded yet.</p>
          )}
        </Card>

        <Card tone="buttercream" className="p-6">
          <div className="flex items-center gap-2 mb-5">
            <Share2 className="w-4 h-4 text-[#D76B36]" />
            <h2 className="font-display text-lg font-semibold text-[#563729]">Top Referrers</h2>
          </div>
          {data && data.referrers.length > 0 ? (
            <DistributionBarList items={data.referrers} accentColor="#8A5A44" />
          ) : (
            <p className="text-xs text-[#7D5B4B]">No referrer data recorded yet.</p>
          )}
        </Card>
      </div>
    </motion.div>
  );
};
