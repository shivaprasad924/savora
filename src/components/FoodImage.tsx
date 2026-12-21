import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function FoodImage({ src, alt, className = 'w-full h-full object-cover' }: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full bg-[#EFECE5] flex flex-col items-center justify-center p-4 text-center text-[#57534E]"
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-6 h-6 mb-2 text-[#1B4332]" strokeWidth={1.6} />
        <span className="text-xs font-medium text-[#1C1917] line-clamp-2">{alt}</span>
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
