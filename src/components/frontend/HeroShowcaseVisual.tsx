import React from 'react';
import { SmartImage } from '../ui/SmartImage.tsx';

interface HeroShowcaseVisualProps {
  cardKicker?: string;
  cardTitle?: string;
  cardFooter?: string;
  primaryColor?: string;
  image?: string;
  imageAlt?: string;
  useCustomImage?: boolean;
}

export function HeroShowcaseVisual({
  cardKicker = 'OUR COMMITMENT',
  cardTitle = 'Guyub & Rukun.',
  cardFooter = 'Strategi · Inovasi · Kolaborasi',
  primaryColor = '#c5f06b',
  image,
  imageAlt = 'Komitmen lingkungan RT',
  useCustomImage = false,
}: HeroShowcaseVisualProps) {
  const titleLines = cardTitle.includes('&')
    ? [cardTitle.split('&')[0].trim() + ' &', cardTitle.split('&').slice(1).join('&').trim()]
    : [cardTitle];

  return (
    <div className="relative w-full min-h-[320px] sm:min-h-[420px] flex items-center justify-center lg:justify-end lg:pr-8 py-6 select-none">
      {/* Overlapping Sage-Lime Translucent Circle (top-right) */}
      <div
        aria-hidden="true"
        className="animate-orb-1 absolute top-4 right-2 sm:right-6 w-52 h-52 sm:w-[270px] sm:h-[270px] rounded-full opacity-80"
        style={{ background: 'radial-gradient(circle at 35% 35%, #b8e37c 0%, #86b35e 75%, #6d964b 100%)' }}
      />

      {/* Overlapping Slate-Blue Translucent Circle (bottom-right) */}
      <div
        aria-hidden="true"
        className="animate-orb-2 absolute bottom-2 right-0 sm:right-2 w-40 h-40 sm:w-[215px] sm:h-[215px] rounded-full bg-slate-400/35 dark:bg-slate-400/28 backdrop-blur-[1px]"
      />

      {/* Tilted Offset Dark Navy Shadow Slab */}
      <div
        aria-hidden="true"
        className="animate-card-enter relative z-10 w-[265px] sm:w-[300px] min-h-[320px] sm:min-h-[355px]"
      >
        <div
          className="absolute inset-0 bg-[#081320] rounded-[2px] translate-x-4 translate-y-4 transition-transform duration-500"
          aria-hidden="true"
        />

        {/* Warm Ivory Editorial Card */}
        <div className="relative w-full h-full min-h-[320px] sm:min-h-[355px] bg-[#f5f3ec] text-[#0f2137] rounded-[2px] shadow-2xl overflow-hidden flex flex-col justify-between p-8 sm:p-9 transition-transform duration-500 hover:-translate-y-1.5 hover:-rotate-[1deg]">
          {useCustomImage && image ? (
            <div className="flex-1 flex flex-col justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0f2137]/60">
                {cardKicker}
              </p>
              <div className="overflow-hidden rounded-sm aspect-[4/3] border border-[#0f2137]/10">
                <SmartImage src={image} alt={imageAlt} className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="h-[3px] w-12 rounded-full mb-3" style={{ backgroundColor: primaryColor }} />
                <p className="text-[11px] font-medium text-[#0f2137]/65">{cardFooter}</p>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0f2137]/55">
                {cardKicker}
              </p>

              <div className="my-auto pt-8 pb-6">
                <h2 className="font-display text-[36px] sm:text-[42px] font-extrabold leading-[1.03] tracking-tight text-[#0f2137]">
                  {titleLines.map((line, i) => (
                    <span key={i} className="block">
                      {line}
                    </span>
                  ))}
                </h2>
                <div
                  className="mt-5 h-[4px] w-14"
                  style={{ backgroundColor: primaryColor }}
                  aria-hidden="true"
                />
              </div>

              <p className="text-[11px] font-medium text-[#0f2137]/60 tracking-wide">
                {cardFooter}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
