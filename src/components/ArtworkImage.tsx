import { Shield } from 'lucide-react';
import { useState } from 'react';

interface ArtworkImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ArtworkImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: ArtworkImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#151F16] via-[#0E1410] to-[#050706] text-[#A4AEA5] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shield className="w-8 h-8 text-[#B7FF00]/60 mb-2" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="text-xs font-medium px-2 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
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
    />
  );
}
