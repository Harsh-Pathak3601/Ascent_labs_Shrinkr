import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart2,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Lock,
  Plus,
  Power,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { DashboardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { useLinks } from '../../context/LinksContext';
import { useToast } from '../../context/ToastContext';
import { API_BASE_URL, linksApi } from '../../services/apiClient';
import { formatDate, formatNumber, isValidUrl } from '../../utils/formatters';
import type { ShortLink } from '../../types';

type FilterStatus = 'all' | 'active' | 'expired' | 'inactive';
type SortOption = 'newest' | 'oldest' | 'most_clicks' | 'least_clicks';
type ExpiryPreset = 'none' | '1d' | '7d' | '30d' | 'custom';

function getLinkBadge(link: ShortLink): { label: string; variant: 'active' | 'expired' } {
  const isExpired = link.expiresAt ? new Date(link.expiresAt).getTime() <= Date.now() : false;
  if (!link.isActive) return { label: 'inactive', variant: 'expired' };
  if (isExpired) return { label: 'expired', variant: 'expired' };
  return { label: 'active', variant: 'active' };
}

export const LinksPage: React.FC = () => {
  const {
    links,
    pagination,
    isLoading,
    error,
    globalSearch,
    setGlobalSearch,
    fetchLinks,
    createLink,
    updateLink,
    deleteLink,
    toggleLink,
  } = useLinks();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newAlias, setNewAlias] = useState('');
  const [newPreset, setNewPreset] = useState<ExpiryPreset>('none');
  const [newExpiry, setNewExpiry] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [createError, setCreateError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Edit modal
  const [editingLink, setEditingLink] = useState<ShortLink | null>(null);
  const [editUrl, setEditUrl] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editExpiry, setEditExpiry] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editError, setEditError] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // QR modal
  const [qrLink, setQrLink] = useState<ShortLink | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrLoading, setQrLoading] = useState(false);

  // Delete confirm modal
  const [deletingLink, setDeletingLink] = useState<ShortLink | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLinks({
        page,
        limit: 10,
        search: globalSearch,
        status: statusFilter,
        sort: sortBy,
      });
    }, 200);
    return () => clearTimeout(timer);
  }, [page, globalSearch, statusFilter, sortBy, fetchLinks]);

  const handleCopy = async (link: ShortLink) => {
    try {
      await navigator.clipboard.writeText(link.shortUrl);
      setCopiedId(link._id);
      showToast(`Copied ${link.shortUrl}`, 'success');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      showToast('Copy failed', 'error');
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    if (!newUrl.trim() || !isValidUrl(newUrl)) {
      setCreateError('Please enter a valid destination URL.');
      return;
    }
    setIsCreating(true);
    try {
      const created = await createLink({
        originalUrl: newUrl.trim(),
        title: newTitle.trim() || undefined,
        customAlias: newAlias.trim() || undefined,
        expirationPreset: newPreset,
        expiresAt: newPreset === 'custom' && newExpiry ? new Date(newExpiry).toISOString() : null,
        password: newPassword.trim() || undefined,
      });
      setCreateOpen(false);
      setNewUrl('');
      setNewTitle('');
      setNewAlias('');
      setNewPreset('none');
      setNewExpiry('');
      setNewPassword('');
      showToast(`Created ${created.shortUrl}`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create link.';
      setCreateError(msg);
      showToast(msg, 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const openEditModal = (link: ShortLink) => {
    setEditingLink(link);
    setEditUrl(link.originalUrl);
    setEditTitle(link.title);
    setEditCode(link.shortCode);
    setEditExpiry(link.expiresAt ? link.expiresAt.slice(0, 10) : '');
    setEditPassword('');
    setEditError('');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink) return;
    if (!editUrl.trim() || !isValidUrl(editUrl)) {
      setEditError('Please enter a valid URL.');
      return;
    }
    if (!editCode.trim()) {
      setEditError('Short alias cannot be empty.');
      return;
    }

    setIsSavingEdit(true);
    try {
      await updateLink(editingLink._id, {
        originalUrl: editUrl.trim(),
        title: editTitle.trim() || editingLink.title,
        customAlias: editCode.trim().toLowerCase(),
        expiresAt: editExpiry ? new Date(editExpiry).toISOString() : null,
        ...(editPassword.trim() ? { password: editPassword.trim() } : {}),
      });
      setEditingLink(null);
      showToast('Link updated successfully', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to update link.';
      setEditError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggle = async (link: ShortLink) => {
    try {
      const updated = await toggleLink(link._id);
      showToast(updated.isActive ? 'Link enabled' : 'Link disabled', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Toggle failed', 'error');
    }
  };

  const openQrModal = async (link: ShortLink) => {
    setQrLink(link);
    setQrDataUrl('');
    setQrLoading(true);
    try {
      const res = await linksApi.getQrDataUrl(link._id);
      setQrDataUrl(res.qrDataUrl);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to generate QR code', 'error');
    } finally {
      setQrLoading(false);
    }
  };

  const handleDownloadQr = () => {
    if (!qrLink || !qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `shrinkr-${qrLink.shortCode}.png`;
    a.click();
  };

  const confirmDelete = async () => {
    if (!deletingLink) return;
    try {
      await deleteLink(deletingLink._id);
      showToast(`Deleted ${deletingLink.shortUrl}`, 'info');
      setDeletingLink(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete link', 'error');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#563729]">My Links</h1>
          <p className="text-sm text-[#7D5B4B] mt-1">
            Search, filter, edit, and share all your shortened links.
          </p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setCreateOpen(true)}>
          Create New Link
        </Button>
      </div>

      {/* Filters & Search Bar */}
      <Card tone="wheat" className="p-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#7D5B4B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by title, short link, or destination..."
              aria-label="Filter links"
              className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-[#FFFBF2] border border-[#563729]/18 text-sm text-[#563729] placeholder:text-[#9E7D6D] focus:outline-none focus:ring-2 focus:ring-[#D76B36]/35 focus:border-[#D76B36]"
            />
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
            <div className="inline-flex flex-wrap rounded-xl bg-[#FFFBF2] border border-[#563729]/15 p-1">
              {(['all', 'active', 'expired', 'inactive'] as FilterStatus[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#D76B36] text-[#FFF8E8]'
                      : 'text-[#563729] hover:bg-[#F0DFC2]/60'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setPage(1);
              }}
              aria-label="Sort links"
              className="rounded-xl bg-[#FFFBF2] border border-[#563729]/18 px-3 py-2 text-xs font-semibold text-[#563729] focus:outline-none focus:border-[#D76B36] cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="most_clicks">Most clicks</option>
              <option value="least_clicks">Least clicks</option>
            </select>
          </div>
        </div>
      </Card>

      {isLoading && links.length === 0 ? (
        <DashboardSkeleton />
      ) : error && links.length === 0 ? (
        <ErrorState
          description={error}
          onRetry={() => fetchLinks({ page, limit: 10, search: globalSearch, status: statusFilter, sort: sortBy })}
        />
      ) : links.length === 0 ? (
        <EmptyState
          title="No matching links found"
          description="Create a new short link or adjust your search and filter criteria."
          actionLabel="Create New Link"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card tone="buttercream" className="hidden lg:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#563729]/12 bg-[#F0DFC2]/45 text-xs font-bold uppercase tracking-wider text-[#7D5B4B]">
                    <th className="py-3.5 px-5">Short URL</th>
                    <th className="py-3.5 px-4">Original URL</th>
                    <th className="py-3.5 px-4">Total Clicks</th>
                    <th className="py-3.5 px-4">Created</th>
                    <th className="py-3.5 px-4">Expiration</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#563729]/10 text-sm">
                  {links.map((link) => {
                    const badge = getLinkBadge(link);
                    return (
                      <tr key={link._id} className="hover:bg-[#F0DFC2]/25 transition-colors">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-1.5">
                            <p className="font-mono font-semibold text-[#D76B36]">
                              /{link.shortCode}
                            </p>
                            {link.hasPassword && (
                              <span title="Password protected">
                                <Lock className="w-3.5 h-3.5 text-[#7D5B4B]" />
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#7D5B4B] mt-0.5">{link.title}</p>
                        </td>
                        <td className="py-4 px-4 max-w-[230px]">
                          <p className="truncate text-[#563729]" title={link.originalUrl}>
                            {link.originalUrl}
                          </p>
                        </td>
                        <td className="py-4 px-4 font-bold text-[#563729]">
                          {formatNumber(link.totalClicks)}
                        </td>
                        <td className="py-4 px-4 text-[#7D5B4B] whitespace-nowrap">
                          {formatDate(link.createdAt)}
                        </td>
                        <td className="py-4 px-4 text-[#7D5B4B] whitespace-nowrap">
                          {link.expiresAt ? formatDate(link.expiresAt) : 'Never'}
                        </td>
                        <td className="py-4 px-4">
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleCopy(link)}
                              title="Copy short link"
                              aria-label="Copy short link"
                              className="p-2 rounded-lg text-[#563729] hover:bg-[#F0DFC2] hover:text-[#D76B36] transition-colors cursor-pointer"
                            >
                              {copiedId === link._id ? (
                                <Check className="w-4 h-4 text-[#2F5D34]" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openQrModal(link)}
                              title="View QR Code"
                              aria-label="View QR Code"
                              className="p-2 rounded-lg text-[#563729] hover:bg-[#F0DFC2] hover:text-[#D76B36] transition-colors cursor-pointer"
                            >
                              <QrCode className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(link)}
                              title="Edit link"
                              aria-label="Edit link"
                              className="p-2 rounded-lg text-[#563729] hover:bg-[#F0DFC2] hover:text-[#D76B36] transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggle(link)}
                              title={link.isActive ? 'Disable link' : 'Enable link'}
                              aria-label={link.isActive ? 'Disable link' : 'Enable link'}
                              className="p-2 rounded-lg text-[#563729] hover:bg-[#F0DFC2] hover:text-[#D76B36] transition-colors cursor-pointer"
                            >
                              <Power className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate(`/analytics?link=${link._id}`)}
                              title="View analytics"
                              aria-label="View analytics"
                              className="p-2 rounded-lg text-[#563729] hover:bg-[#F0DFC2] hover:text-[#D76B36] transition-colors cursor-pointer"
                            >
                              <BarChart2 className="w-4 h-4" />
                            </button>
                            <a
                              href={link.originalUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="Open original URL"
                              aria-label="Open original URL"
                              className="p-2 rounded-lg text-[#563729] hover:bg-[#F0DFC2] hover:text-[#D76B36] transition-colors"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                            <button
                              type="button"
                              onClick={() => setDeletingLink(link)}
                              title="Delete link"
                              aria-label="Delete link"
                              className="p-2 rounded-lg text-[#B8412C] hover:bg-[#F7E1D3] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile / Tablet Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
            {links.map((link) => {
              const badge = getLinkBadge(link);
              return (
                <Card key={link._id} tone="buttercream" className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-bold text-[#D76B36] truncate">
                        /{link.shortCode}
                      </p>
                      <p className="text-sm font-semibold text-[#563729] truncate">{link.title}</p>
                    </div>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>

                  <p className="text-xs text-[#7D5B4B] truncate">{link.originalUrl}</p>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#563729]/10 text-xs">
                    <div>
                      <span className="text-[#9E7D6D] block">Clicks</span>
                      <span className="font-bold text-[#563729]">
                        {formatNumber(link.totalClicks)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#9E7D6D] block">Created</span>
                      <span className="font-medium text-[#563729]">
                        {formatDate(link.createdAt)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#9E7D6D] block">Expires</span>
                      <span className="font-medium text-[#563729]">
                        {link.expiresAt ? formatDate(link.expiresAt) : 'Never'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleCopy(link)}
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
                    <Button size="sm" variant="outline" onClick={() => openEditModal(link)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/analytics?link=${link._id}`)}
                    >
                      Analytics
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openQrModal(link)}
                      aria-label="QR Code"
                    >
                      <QrCode className="w-4 h-4" />
                    </Button>
                    <button
                      type="button"
                      onClick={() => setDeletingLink(link)}
                      className="p-2 rounded-xl text-[#B8412C] hover:bg-[#F7E1D3] ml-auto cursor-pointer"
                      aria-label="Delete link"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-[#7D5B4B]">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} links)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Create Link Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create new short link"
        description="Paste a long URL and optionally customize its alias, expiration, or password."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Original URL"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="https://example.com/my-long-article"
            error={createError}
          />
          <Input
            label="Title (optional)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Spring Campaign Landing Page"
          />
          <Input
            label="Custom alias (optional)"
            value={newAlias}
            onChange={(e) => setNewAlias(e.target.value)}
            placeholder="spring-campaign"
            helperText={`Will redirect from ${API_BASE_URL}/your-alias`}
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#563729]">Expiration</label>
            <select
              value={newPreset}
              onChange={(e) => setNewPreset(e.target.value as ExpiryPreset)}
              className="w-full rounded-xl bg-[#FFFBF2] border border-[#563729]/20 px-3.5 py-2.5 text-sm text-[#563729] focus:outline-none focus:border-[#D76B36]"
            >
              <option value="none">No expiration</option>
              <option value="1d">1 day</option>
              <option value="7d">7 days</option>
              <option value="30d">30 days</option>
              <option value="custom">Custom date</option>
            </select>
          </div>

          {newPreset === 'custom' && (
            <Input
              label="Custom expiration date"
              type="date"
              value={newExpiry}
              onChange={(e) => setNewExpiry(e.target.value)}
            />
          )}

          <Input
            label="Password protection (optional)"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 4 characters"
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Create Link
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Link Modal */}
      <Modal
        isOpen={Boolean(editingLink)}
        onClose={() => setEditingLink(null)}
        title="Edit short link"
        description="Update destination URL, alias, expiration, or password."
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <Input label="Title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
          <Input
            label="Original URL"
            value={editUrl}
            onChange={(e) => setEditUrl(e.target.value)}
            error={editError}
          />
          <Input
            label="Custom alias"
            value={editCode}
            onChange={(e) => setEditCode(e.target.value)}
          />
          <Input
            label="Expiration date"
            type="date"
            value={editExpiry}
            onChange={(e) => setEditExpiry(e.target.value)}
            helperText="Leave empty for no expiration."
          />
          <Input
            label="New password (optional)"
            type="password"
            value={editPassword}
            onChange={(e) => setEditPassword(e.target.value)}
            placeholder="Leave blank to keep existing"
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="ghost" onClick={() => setEditingLink(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSavingEdit}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* QR Code Modal */}
      <Modal
        isOpen={Boolean(qrLink)}
        onClose={() => setQrLink(null)}
        title="QR Code"
        description={qrLink ? qrLink.shortUrl : ''}
        maxWidth="max-w-sm"
      >
        {qrLink && (
          <div className="flex flex-col items-center text-center space-y-4 py-2">
            <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#563729]/15 shadow-warm-sm min-h-[212px] flex items-center justify-center">
              {qrLoading ? (
                <p className="text-xs text-[#7D5B4B]">Generating QR code...</p>
              ) : qrDataUrl ? (
                <img src={qrDataUrl} alt={`QR code for ${qrLink.shortUrl}`} className="w-44 h-44" />
              ) : (
                <p className="text-xs text-[#B8412C]">Unable to load QR code.</p>
              )}
            </div>
            <p className="text-xs text-[#7D5B4B] break-all">{qrLink.originalUrl}</p>
            <div className="flex gap-2 w-full">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => handleCopy(qrLink)}
                leftIcon={<Copy className="w-4 h-4" />}
              >
                Copy URL
              </Button>
              <Button
                className="flex-1"
                disabled={!qrDataUrl}
                onClick={handleDownloadQr}
                leftIcon={<Download className="w-4 h-4" />}
              >
                Download PNG
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={Boolean(deletingLink)}
        onClose={() => setDeletingLink(null)}
        title="Delete short link?"
        description="This action permanently deletes the link and its click analytics."
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#7D5B4B]">
            Are you sure you want to delete{' '}
            <span className="font-mono font-semibold text-[#563729]">
              {deletingLink?.shortUrl}
            </span>
            ?
          </p>
          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="ghost" onClick={() => setDeletingLink(null)}>
              Cancel
            </Button>
            <Button type="button" variant="danger" onClick={confirmDelete}>
              Delete Link
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};
