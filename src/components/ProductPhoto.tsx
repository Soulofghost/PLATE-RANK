import { useEffect, useState } from 'react';
import { getProductStudioFallback } from '../lib/productImages.ts';

interface ProductPhotoProps {
  src?: string | null;
  alt: string;
  category?: string | null;
  brand?: string | null;
  className?: string;
}

export function ProductPhoto({
  src,
  alt,
  category,
  brand,
  className = '',
}: ProductPhotoProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const fallback = getProductStudioFallback({ productName: alt, category, brand });
  const resolvedSrc = src && !failed ? src : fallback;
  const usingStudio = !src || failed;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={`h-full w-full object-cover transition-transform duration-300 ${
        usingStudio ? 'brightness-[0.98] contrast-[1.03]' : ''
      } ${className}`}
    />
  );
}
