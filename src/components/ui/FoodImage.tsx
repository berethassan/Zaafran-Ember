import React, { useState } from 'react';
import { Utensils } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
}

export const FoodImage: React.FC<FoodImageProps> = ({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  imgClassName = '',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#E9E2D6] ${aspectClass} ${className}`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#241E1A] to-[#161311] p-4 text-center text-[#FAF7F2]/80">
          <Utensils className="h-6 w-6 text-[#C88A2E]" aria-hidden="true" />
          <span className="max-w-[20ch] text-xs font-medium tracking-wide">{alt}</span>
        </div>
      )}
    </div>
  );
};
