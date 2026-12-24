import React, { useState } from 'react';
import { Store } from 'lucide-react';

interface ShopImageProps {
  src?: string;
  alt: string;
  className?: string;
  label?: string;
}

export const ShopImage: React.FC<ShopImageProps> = ({ src, alt, className = '', label }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-orange-50/50 to-slate-200 text-slate-500 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Store className="w-8 h-8 text-[#E05A2B]/70 mb-1.5" />
        <span className="text-xs font-medium text-slate-600 px-3 text-center line-clamp-1">
          {label || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
