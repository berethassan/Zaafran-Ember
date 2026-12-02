import React from 'react';
import { useStore } from '../../context/StoreContext';

interface BrandLogoProps {
  tone?: 'dark' | 'light';
  iconOnly?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  tone = 'dark',
  iconOnly = false,
  className = '',
}) => {
  const { brand } = useStore();
  const textColor = tone === 'light' ? 'text-[#FAF7F2]' : 'text-[#1C1714]';
  const crestColor = tone === 'light' ? '#E0A43B' : '#B87A1E';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Octagonal Mughal-inspired geometric frame */}
        <polygon
          points="18,2 29.3,6.7 34,18 29.3,29.3 18,34 6.7,29.3 2,18 6.7,6.7"
          stroke={crestColor}
          strokeWidth="1.5"
        />
        {/* Saffron stamen & charcoal ember dual crest */}
        <path
          d="M18 9C18 13.5 14.5 16.5 14.5 20.5C14.5 22.8 16.1 24.5 18 24.5C19.9 24.5 21.5 22.8 21.5 20.5C21.5 16.5 18 13.5 18 9Z"
          stroke={crestColor}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M12.5 26.5C14.2 27.6 16.0 28.2 18 28.2C20.0 28.2 21.8 27.6 23.5 26.5"
          stroke={crestColor}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      {!iconOnly && (
        <span
          className={`font-display text-lg md:text-xl font-semibold tracking-tight ${textColor}`}
        >
          {brand.name}
        </span>
      )}
    </span>
  );
};
