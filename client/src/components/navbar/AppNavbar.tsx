import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChainLogoIcon } from '../illustrations/Illustrations';
import { useAuth } from '../../context/AuthContext';
import { useLinks } from '../../context/LinksContext';
import { useToast } from '../../context/ToastContext';
import type { NotificationItem } from '../../types';
import PillNav from './PillNav';

const APP_NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'My Links', href: '/links' },
  { label: 'Analytics', href: '/analytics' },
  { label: 'Settings', href: '/settings' },
];

const RouterLinkAdapter: React.FC<{
  href: string;
  className?: string;
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}> = ({ href, ...rest }) => <Link to={href} {...rest} />;

export const AppNavbar: React.FC = () => {
  const { user, avatarInitials, logout } = useAuth();
  const { globalSearch, setGlobalSearch } = useLinks();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/links');
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    setMobileOpen(false);
    showToast('Signed out of Shrinkr', 'info');
    navigate('/');
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FFF8E8]/92 border-b border-[#563729]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[68px] flex items-center justify-between gap-3">
        {/* Left: Logo Icon first, then SHRINKR */}
        <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
          <ChainLogoIcon className="w-8 h-8 transition-transform duration-200 group-hover:rotate-[-6deg]" />
          <span className="font-display text-lg font-bold tracking-tight text-[#563729]">
            SHRINKR
          </span>
        </Link>

        {/* Center: PillNav on Desktop */}
        <div className="hidden lg:flex flex-1 items-center justify-center min-w-0">
          <PillNav
            linkComponent={RouterLinkAdapter}
            items={APP_NAV_ITEMS}
            activeHref={location.pathname}
            collapse="never"
            theme="light"
            layout="joined"
            size="md"
            surface="glass"
            itemStyle="pill"
            hoverEffect="fill"
            indicator="dot"
            highlightColor="#D76B36"
            highlightTextColor="#FFF8E8"
            barColor="rgba(240, 223, 194, 0.85)"
            textColor="#563729"
            ariaLabel="Workspace navigation"
          />
        </div>

        {/* Right: Search + Notifications + Profile + Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <form onSubmit={handleSearchSubmit} className="hidden xl:block relative w-52">
            <Search className="w-4 h-4 text-[#7D5B4B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search links..."
              aria-label="Search links"
              className="w-full pl-9 pr-3.5 py-1.5 rounded-full bg-[#FFFBF2] border border-[#563729]/15 text-sm text-[#563729] placeholder:text-[#9E7D6D] focus:outline-none focus:ring-2 focus:ring-[#D76B36]/35 focus:border-[#D76B36]"
            />
          </form>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((p) => !p);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              className="relative p-2 rounded-full bg-[#FFFBF2] border border-[#563729]/12 text-[#563729] hover:border-[#D76B36]/50 hover:text-[#D76B36] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D76B36] text-[#FFF8E8] text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-[#FFFDF7] border border-[#563729]/15 shadow-warm-lg p-3 z-50"
                >
                  <div className="flex items-center justify-between px-2 pb-2 border-b border-[#563729]/10">
                    <span className="text-sm font-semibold text-[#563729]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs font-semibold text-[#D76B36] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="mt-2 space-y-1 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#7D5B4B]">
                        You&apos;re all caught up.
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`p-2.5 rounded-xl text-xs transition-colors ${
                            item.unread ? 'bg-[#F0DFC2]/50' : 'hover:bg-[#F0DFC2]/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#563729]">{item.title}</span>
                            <span className="text-[#9E7D6D]">{item.time}</span>
                          </div>
                          <p className="text-[#7D5B4B] mt-0.5">{item.description}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((p) => !p);
                setNotifOpen(false);
              }}
              aria-label="User profile menu"
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full bg-[#FFFBF2] border border-[#563729]/15 hover:border-[#D76B36]/50 transition-colors cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-[#D76B36] text-[#FFF8E8] text-xs font-bold flex items-center justify-center">
                {avatarInitials}
              </span>
              <span className="hidden sm:block text-sm font-semibold text-[#563729] max-w-[100px] truncate">
                {user?.name || 'User'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#7D5B4B]" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#FFFDF7] border border-[#563729]/15 shadow-warm-lg p-2 z-50"
                >
                  <div className="px-3 py-2.5 border-b border-[#563729]/10">
                    <p className="text-sm font-semibold text-[#563729] truncate">{user?.name}</p>
                    <p className="text-xs text-[#7D5B4B] truncate">{user?.email}</p>
                  </div>
                  <div className="py-1.5 space-y-0.5">
                    <Link
                      to="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#563729] hover:bg-[#F0DFC2]/65 hover:text-[#D76B36] transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>Profile</span>
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#563729] hover:bg-[#F0DFC2]/65 hover:text-[#D76B36] transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </Link>
                  </div>
                  <div className="pt-1.5 border-t border-[#563729]/10">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[#B8412C] hover:bg-[#F7E1D3]/60 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile / Tablet Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-xl bg-[#F0DFC2]/70 border border-[#563729]/12 text-[#563729] hover:bg-[#F0DFC2] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Full-width Mobile / Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden border-t border-[#563729]/10 bg-[#FFF8E8]"
          >
            <div className="px-4 py-4 space-y-3">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="w-4 h-4 text-[#7D5B4B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search links..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#FFFBF2] border border-[#563729]/15 text-sm text-[#563729] placeholder:text-[#9E7D6D] focus:outline-none focus:border-[#D76B36]"
                />
              </form>
              <nav className="flex flex-col gap-1">
                {APP_NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#D76B36] text-[#FFF8E8]'
                          : 'text-[#563729] hover:bg-[#F0DFC2]/65'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
