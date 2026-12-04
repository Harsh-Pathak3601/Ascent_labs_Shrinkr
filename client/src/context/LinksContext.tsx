import React, { createContext, useCallback, useContext, useState } from 'react';
import type { PaginationMeta, ShortLink } from '../types';
import { linksApi, type CreateLinkPayload } from '../services/apiClient';

interface ListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'all' | 'active' | 'expired' | 'inactive';
  sort?: 'newest' | 'oldest' | 'most_clicks' | 'least_clicks';
}

interface LinksContextValue {
  links: ShortLink[];
  pagination: PaginationMeta;
  isLoading: boolean;
  error: string | null;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  fetchLinks: (query?: ListQuery) => Promise<void>;
  createLink: (payload: CreateLinkPayload) => Promise<ShortLink>;
  updateLink: (
    id: string,
    updates: Partial<CreateLinkPayload> & { isActive?: boolean; password?: string | null }
  ) => Promise<ShortLink>;
  deleteLink: (id: string) => Promise<void>;
  toggleLink: (id: string) => Promise<ShortLink>;
}

const LinksContext = createContext<LinksContextValue | undefined>(undefined);

export const LinksProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');

  const fetchLinks = useCallback(async (query: ListQuery = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await linksApi.list({
        page: query.page ?? 1,
        limit: query.limit ?? 10,
        search: query.search ?? '',
        status: query.status ?? 'all',
        sort: query.sort ?? 'newest',
      });
      setLinks(data.items);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load links.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createLink = async (payload: CreateLinkPayload) => {
    const data = await linksApi.create(payload);
    setLinks((prev) => [data.link, ...prev]);
    setPagination((prev) => ({ ...prev, total: prev.total + 1 }));
    return data.link;
  };

  const updateLink = async (
    id: string,
    updates: Partial<CreateLinkPayload> & { isActive?: boolean; password?: string | null }
  ) => {
    const data = await linksApi.update(id, updates);
    setLinks((prev) => prev.map((l) => (l._id === id ? data.link : l)));
    return data.link;
  };

  const deleteLink = async (id: string) => {
    const previous = links;
    setLinks((prev) => prev.filter((l) => l._id !== id));
    try {
      await linksApi.delete(id);
      setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
    } catch (err) {
      setLinks(previous);
      throw err;
    }
  };

  const toggleLink = async (id: string) => {
    const previous = links;
    setLinks((prev) =>
      prev.map((l) => (l._id === id ? { ...l, isActive: !l.isActive } : l))
    );
    try {
      const data = await linksApi.toggle(id);
      setLinks((prev) => prev.map((l) => (l._id === id ? data.link : l)));
      return data.link;
    } catch (err) {
      setLinks(previous);
      throw err;
    }
  };

  return (
    <LinksContext.Provider
      value={{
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
      }}
    >
      {children}
    </LinksContext.Provider>
  );
};

export function useLinks(): LinksContextValue {
  const ctx = useContext(LinksContext);
  if (!ctx) throw new Error('useLinks must be used within LinksProvider');
  return ctx;
}
