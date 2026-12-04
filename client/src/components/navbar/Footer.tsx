import React from 'react';
import { Link } from 'react-router-dom';
import { ChainLogoIcon } from '../illustrations/Illustrations';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#563729]/12 bg-[#F0DFC2]/55">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <ChainLogoIcon className="w-8 h-8" />
              <span className="font-display text-xl font-bold text-[#563729]">SHRINKR</span>
            </div>
            <p className="text-sm text-[#7D5B4B] max-w-sm leading-relaxed">
              Shorten Links. Grow Further. A crafted URL shortening and link analytics workspace
              built for clarity, speed, and control.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#563729] mb-3">Platform</h3>
            <ul className="space-y-2 text-sm text-[#7D5B4B]">
              <li>
                <a href="/#features" className="hover:text-[#D76B36] transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-[#D76B36] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-[#D76B36] transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <a href="/#about" className="hover:text-[#D76B36] transition-colors">
                  About Shrinkr
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#563729] mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-[#7D5B4B]">
              <li>
                <Link to="/login" className="hover:text-[#D76B36] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-[#D76B36] transition-colors">
                  Get Started
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-[#D76B36] transition-colors">
                  Reset Password
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#D76B36] transition-colors">
                  Dashboard Preview
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#563729]/12 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7D5B4B]">
          <p>© {new Date().getFullYear()} SHRINKR. All rights reserved.</p>
          <p>Shorten Links. Grow Further.</p>
        </div>
      </div>
    </footer>
  );
};
