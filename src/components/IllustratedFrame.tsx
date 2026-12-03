import React, {useState} from 'react';
import {BookOpen} from 'lucide-react';

interface IllustratedFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  caption?: string;
}

export const IllustratedFrame: React.FC<IllustratedFrameProps> = ({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  caption,
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`relative overflow-hidden bg-[#F3EFE4] border border-[#152C52]/12 ${className}`}>
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={imgClassName}
        />
      ) : (
        <div className="w-full h-full min-h-[180px] flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FAF7F0] to-[#EAE2D3]">
          <BookOpen className="w-8 h-8 text-[#152C52]/50 mb-2" strokeWidth={1.5} />
          <p className="font-serif-display text-sm text-[#152C52]/80 max-w-xs">{alt}</p>
        </div>
      )}
      {caption && (
        <figcaption className="px-3 py-2 text-xs text-[#465B7A] bg-[#FAF7F0]/90 border-t border-[#152C52]/10">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
