import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from '../ui/BrandLogo';

export const Footer: React.FC = () => {
  const { brand } = useStore();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#332B26] bg-[#161311] text-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo tone="light" />
            <p className="max-w-xs text-sm leading-relaxed text-[#B5ABA2]">
              {brand.tagline}. Slow-steamed saffron biryani, traditional yakhni pulao, live-coal BBQ, and iron-wok chicken karahi prepared fresh in {brand.city}.
            </p>
            {brand.isTemporaryBrand && (
              <p className="text-xs text-[#E0A43B]/80">
                Working placeholder brand identity · Editable in Admin Settings.
              </p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#E0A43B] uppercase">
              Dining &amp; Ordering
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B5ABA2]">
              <li>
                <Link to="/menu" className="hover:text-[#FAF7F2] transition-colors">
                  Full Food Menu
                </Link>
              </li>
              <li>
                <Link to="/order" className="hover:text-[#FAF7F2] transition-colors">
                  Order Online
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-[#FAF7F2] transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/catering" className="hover:text-[#FAF7F2] transition-colors">
                  Catering &amp; Bulk Events
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#FAF7F2] transition-colors">
                  Customer Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#E0A43B] uppercase">
              Restaurant &amp; Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B5ABA2]">
              <li>
                <Link to="/about" className="hover:text-[#FAF7F2] transition-colors">
                  Our Story &amp; Standards
                </Link>
              </li>
              <li>
                <Link to="/experience" className="hover:text-[#FAF7F2] transition-colors">
                  Kitchen Experience &amp; Gallery
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#FAF7F2] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/legal/privacy-policy" className="hover:text-[#FAF7F2] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/legal/terms" className="hover:text-[#FAF7F2] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/legal/refund-policy" className="hover:text-[#FAF7F2] transition-colors">
                  Refund &amp; Cancellation Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#E0A43B] uppercase">
              Lahore Kitchen &amp; Hours
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#B5ABA2]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E0A43B]" aria-hidden="true" />
                <span>{brand.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#E0A43B]" aria-hidden="true" />
                <span>
                  {brand.openingHours.days}: {brand.openingHours.hours}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E0A43B]" aria-hidden="true" />
                <a href={`tel:${brand.phoneRaw}`} className="hover:text-[#FAF7F2]">
                  {brand.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#E0A43B]" aria-hidden="true" />
                <a href={`mailto:${brand.email}`} className="hover:text-[#FAF7F2]">
                  {brand.email}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${brand.whatsappRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-2 border border-[#332B26] bg-[#241E1A] px-3.5 py-2 text-xs font-medium text-[#FAF7F2] transition-colors hover:border-[#E0A43B]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#E0A43B]" aria-hidden="true" />
                  <span>WhatsApp Order Desk</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#332B26] pt-6 text-xs text-[#B5ABA2] sm:flex-row sm:items-center">
          <p>
            © {year} {brand.name}. All rights reserved. Prices in {brand.currency}.
          </p>
          <div className="flex items-center gap-5">
            <a
              href={brand.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAF7F2]"
            >
              Instagram
            </a>
            <a
              href={brand.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAF7F2]"
            >
              Facebook
            </a>
            <Link to="/admin" className="text-[#E0A43B] hover:underline">
              Admin Dashboard
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
