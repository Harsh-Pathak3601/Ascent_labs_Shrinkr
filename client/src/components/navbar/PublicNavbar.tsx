import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChainLogoIcon } from '../illustrations/Illustrations';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import PillNav from './PillNav';

const PUBLIC_ITEMS = [
  { label: 'Home', href: '#top' },
  { label: 'Shorten', href: '#shorten' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'FAQ', href: '#faq' },
  { label: 'About', href: '#about' },
];

export const PublicNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleNavClick = (
    item: { label: string; href?: string },
    _index: number,
    event?: React.MouseEvent
  ) => {
    event?.preventDefault();
    setMobileOpen(false);
    const target = item.href || '#top';
    if (location.pathname !== '/') {
      navigate(`/${target === '#top' ? '' : target}`);
      return;
    }
    if (target === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FFF8E8]/92 border-b border-[#563729]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[68px] flex items-center justify-between gap-4">
        {/* Left: Logo Icon first, then SHRINKR */}
        <Link
          to="/"
          onClick={(e) => handleNavClick({ label: 'Home', href: '#top' }, 0, e)}
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
        >
          <ChainLogoIcon className="w-8 h-8 sm:w-9 sm:h-9 transition-transform duration-200 group-hover:rotate-[-6deg]" />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#563729]">
            SHRINKR
          </span>
        </Link>

        {/* Center: PillNav on Desktop */}
        <div className="hidden lg:flex flex-1 items-center justify-center min-w-0">
          <PillNav
            items={PUBLIC_ITEMS}
            onItemClick={handleNavClick}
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
            ariaLabel="Public navigation"
          />
        </div>

        {/* Right: Desktop Auth Actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button size="sm">Open Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile / Tablet Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden p-2 rounded-xl bg-[#F0DFC2]/70 border border-[#563729]/12 text-[#563729] hover:bg-[#F0DFC2] transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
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
            <div className="px-4 py-4 space-y-1.5">
              {PUBLIC_ITEMS.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={(e) => handleNavClick(item, idx, e)}
                  className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-[#563729] hover:bg-[#F0DFC2]/70 hover:text-[#D76B36] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-3 mt-2 border-t border-[#563729]/10 flex flex-col sm:flex-row gap-2">
                {isAuthenticated ? (
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="w-full">
                    <Button className="w-full">Open Dashboard</Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="w-full">
                      <Button variant="outline" className="w-full">
                        Sign In
                      </Button>
                    </Link>
                    <Link to="/signup" onClick={() => setMobileOpen(false)} className="w-full">
                      <Button className="w-full">Get Started</Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
