import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from '../ui/BrandLogo';
import { ScrollProgressBar } from '../ui/ScrollProgressBar';

const NAV_LINKS = [
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/experience', label: 'Experience' },
  { to: '/catering', label: 'Catering' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const { cartCount, setIsCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4DDD2] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark only */}
        <Link
          to="/"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C88A2E] whitespace-nowrap shrink-0"
        >
          <BrandLogo tone="dark" />
        </Link>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#B84A24] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:bg-[#B84A24]'
                    : 'text-[#1C1714]/80 hover:text-[#1C1714]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Primary Action (Bag / Order Now) + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            key={cartCount}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm bg-[#161311] px-4 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors duration-150 hover:bg-[#B84A24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A2E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#E0A43B]" aria-hidden="true" />
            <span>{cartCount > 0 ? `Bag (${cartCount})` : 'Order Bag'}</span>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center border border-[#E4DDD2] text-[#1C1714] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <ScrollProgressBar />

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="border-t border-[#E4DDD2] bg-[#FAF7F2] px-4 py-4 md:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
              {[
                ...NAV_LINKS,
                { to: '/order', label: 'Order Online' },
                { to: '/track-order', label: 'Track Order' },
                { to: '/faq', label: 'FAQ' },
                { to: '/account', label: 'Account' },
                { to: '/admin', label: 'Admin Portal' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-[#F1ECE3] text-[#B84A24]' : 'text-[#1C1714]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
