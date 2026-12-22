import React from 'react';

const ARTWORK_MAP = {
  banarasi: ({ className = '' }) => (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Banarasi Silk Brocade motif">
      <defs>
        <pattern id="banarasi-zari" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="#6E1D27" />
          <path d="M40 12 C48 24, 56 32, 40 48 C24 32, 32 24, 40 12 Z" fill="none" stroke="#E0B354" strokeWidth="1.8" />
          <circle cx="40" cy="32" r="5" fill="#E0B354" />
          <path d="M0 40 L12 28 L24 40 L12 52 Z" fill="none" stroke="#C9963B" strokeWidth="1" opacity="0.6" />
          <path d="M56 40 L68 28 L80 40 L68 52 Z" fill="none" stroke="#C9963B" strokeWidth="1" opacity="0.6" />
          <circle cx="40" cy="70" r="2.2" fill="#E0B354" opacity="0.85" />
          <circle cx="10" cy="10" r="1.8" fill="#E0B354" opacity="0.7" />
          <circle cx="70" cy="10" r="1.8" fill="#E0B354" opacity="0.7" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill="url(#banarasi-zari)" />
      <rect x="0" y="232" width="400" height="68" fill="#4D1219" />
      <rect x="0" y="232" width="400" height="5" fill="#E0B354" />
      <rect x="0" y="286" width="400" height="4" fill="#E0B354" />
      {[20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map((x) => (
        <g key={x} transform={`translate(${x}, 262)`}>
          <path d="M0 -16 C10 -6, 10 6, 0 16 C-10 6, -10 -6, 0 -16 Z" fill="#E0B354" opacity="0.9" />
          <circle cx="0" cy="0" r="3.5" fill="#6E1D27" />
        </g>
      ))}
      <rect x="14" y="14" width="372" height="204" fill="none" stroke="#E0B354" strokeWidth="1.2" opacity="0.5" />
    </svg>
  ),

  'blue-pottery': ({ className = '' }) => (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Jaipur Blue Pottery motif">
      <rect width="400" height="300" fill="#F4F1EA" />
      <circle cx="200" cy="150" r="122" fill="#FFFFFF" stroke="#1B4B82" strokeWidth="8" />
      <circle cx="200" cy="150" r="108" fill="none" stroke="#2D8C9E" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="200" cy="150" r="88" fill="#EBF4F6" stroke="#1B4B82" strokeWidth="1.5" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <g key={deg} transform={`translate(200,150) rotate(${deg})`}>
          <path d="M0 -84 C14 -64, 14 -36, 0 -22 C-14 -36, -14 -64, 0 -84 Z" fill="#1B4B82" opacity="0.92" />
          <path d="M0 -72 C7 -58, 7 -44, 0 -34 C-7 -44, -7 -58, 0 -72 Z" fill="#2D8C9E" />
          <circle cx="0" cy="-94" r="4" fill="#1B4B82" />
        </g>
      ))}
      <circle cx="200" cy="150" r="24" fill="#1B4B82" />
      <circle cx="200" cy="150" r="14" fill="#F4F1EA" />
      <circle cx="200" cy="150" r="7" fill="#2D8C9E" />
      <circle cx="42" cy="42" r="16" fill="none" stroke="#1B4B82" strokeWidth="2" opacity="0.35" />
      <circle cx="358" cy="42" r="16" fill="none" stroke="#1B4B82" strokeWidth="2" opacity="0.35" />
      <circle cx="42" cy="258" r="16" fill="none" stroke="#1B4B82" strokeWidth="2" opacity="0.35" />
      <circle cx="358" cy="258" r="16" fill="none" stroke="#1B4B82" strokeWidth="2" opacity="0.35" />
    </svg>
  ),

  madhubani: ({ className = '' }) => (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Madhubani folk painting motif">
      <rect width="400" height="300" fill="#F4EBD7" />
      <rect x="14" y="14" width="372" height="272" fill="none" stroke="#231F20" strokeWidth="3.5" />
      <rect x="24" y="24" width="352" height="252" fill="none" stroke="#B73A2C" strokeWidth="2.5" />
      <rect x="32" y="32" width="336" height="236" fill="none" stroke="#231F20" strokeWidth="1.2" />
      {/* Sun */}
      <circle cx="200" cy="150" r="74" fill="#E3AA38" stroke="#231F20" strokeWidth="2.5" />
      {[...Array(16)].map((_, i) => (
        <g key={i} transform={`translate(200,150) rotate(${i * 22.5})`}>
          <path d="M-8 -74 L0 -96 L8 -74 Z" fill={i % 2 === 0 ? '#B73A2C' : '#26466D'} stroke="#231F20" strokeWidth="1.5" />
        </g>
      ))}
      {/* Lotus */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <g key={deg} transform={`translate(200,150) rotate(${deg})`}>
          <path d="M0 -54 C12 -38, 12 -20, 0 -10 C-12 -20, -12 -38, 0 -54 Z" fill={deg % 60 === 0 ? '#B73A2C' : '#F4EBD7'} stroke="#231F20" strokeWidth="1.8" />
        </g>
      ))}
      <circle cx="200" cy="150" r="18" fill="#26466D" stroke="#231F20" strokeWidth="2" />
      <circle cx="200" cy="150" r="7" fill="#F4EBD7" />
      {/* Side stylized fish motifs */}
      <g transform="translate(76, 150)">
        <path d="M-26 0 C-10 -24, 18 -20, 30 0 C18 20, -10 24, -26 0 Z" fill="#26466D" stroke="#231F20" strokeWidth="2" />
        <path d="M-26 0 L-42 -16 L-36 0 L-42 16 Z" fill="#B73A2C" stroke="#231F20" strokeWidth="1.5" />
        <circle cx="14" cy="-4" r="3" fill="#F4EBD7" />
      </g>
      <g transform="translate(324, 150) scale(-1,1)">
        <path d="M-26 0 C-10 -24, 18 -20, 30 0 C18 20, -10 24, -26 0 Z" fill="#26466D" stroke="#231F20" strokeWidth="2" />
        <path d="M-26 0 L-42 -16 L-36 0 L-42 16 Z" fill="#B73A2C" stroke="#231F20" strokeWidth="1.5" />
        <circle cx="14" cy="-4" r="3" fill="#F4EBD7" />
      </g>
    </svg>
  ),

  pochampally: ({ className = '' }) => (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Pochampally Ikat geometric weave">
      <defs>
        <pattern id="ikat-diamond" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="#1C2E4A" />
          <polygon points="40,4 76,40 40,76 4,40" fill="#9E2B25" stroke="#FAF3E6" strokeWidth="2" strokeDasharray="3 1" />
          <polygon points="40,18 62,40 40,62 18,40" fill="#D9A441" stroke="#1C2E4A" strokeWidth="1.5" />
          <polygon points="40,30 50,40 40,50 30,40" fill="#FAF3E6" />
          <line x1="0" y1="0" x2="80" y2="0" stroke="#FAF3E6" strokeWidth="0.6" opacity="0.25" />
          <line x1="0" y1="40" x2="80" y2="40" stroke="#FAF3E6" strokeWidth="0.6" opacity="0.25" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill="url(#ikat-diamond)" />
      <rect x="0" y="0" width="400" height="24" fill="#0F1C30" />
      <rect x="0" y="276" width="400" height="24" fill="#0F1C30" />
      <rect x="0" y="24" width="400" height="4" fill="#D9A441" />
      <rect x="0" y="272" width="400" height="4" fill="#D9A441" />
    </svg>
  ),

  bidriware: ({ className = '' }) => (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Bidriware silver inlay motif">
      <rect width="400" height="300" fill="#1B1B1D" />
      <circle cx="200" cy="150" r="118" fill="#121214" stroke="#E5E7EB" strokeWidth="2" />
      <circle cx="200" cy="150" r="106" fill="none" stroke="#D1D5DB" strokeWidth="1" strokeDasharray="3 5" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <g key={deg} transform={`translate(200,150) rotate(${deg})`}>
          <path d="M0 -100 Q16 -70 0 -46 Q-16 -70 0 -100 Z" fill="none" stroke="#F3F4F6" strokeWidth="1.8" />
          <path d="M0 -84 L0 -54" stroke="#E5E7EB" strokeWidth="1.1" />
          <circle cx="0" cy="-108" r="2.5" fill="#F9FAFB" />
          <circle cx="14" cy="-64" r="1.8" fill="#D1D5DB" />
        </g>
      ))}
      <circle cx="200" cy="150" r="34" fill="none" stroke="#F3F4F6" strokeWidth="2" />
      <polygon points="200,124 222,150 200,176 178,150" fill="none" stroke="#F3F4F6" strokeWidth="1.8" />
      <circle cx="200" cy="150" r="9" fill="#E5E7EB" />
    </svg>
  ),

  channapatna: ({ className = '' }) => (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Channapatna lacquerware motif">
      <rect width="400" height="300" fill="#F6EDE0" />
      <rect x="0" y="226" width="400" height="74" fill="#E8D8C1" />
      {/* Three turned lacquerware dolls / vessels */}
      <g transform="translate(110, 226)">
        <rect x="-28" y="-92" width="56" height="92" rx="28" fill="#C4452B" />
        <rect x="-28" y="-62" width="56" height="12" fill="#E0A526" />
        <rect x="-28" y="-42" width="56" height="8" fill="#2F6B4B" />
        <circle cx="0" cy="-112" r="22" fill="#E0A526" />
        <rect x="-18" y="-138" width="36" height="14" rx="7" fill="#C4452B" />
      </g>
      <g transform="translate(200, 226)">
        <rect x="-36" y="-120" width="72" height="120" rx="36" fill="#2F6B4B" />
        <rect x="-36" y="-82" width="72" height="14" fill="#C4452B" />
        <rect x="-36" y="-58" width="72" height="10" fill="#E0A526" />
        <circle cx="0" cy="-148" r="28" fill="#E0A526" />
        <rect x="-20" y="-182" width="40" height="16" rx="8" fill="#1F426E" />
      </g>
      <g transform="translate(290, 226)">
        <rect x="-24" y="-76" width="48" height="76" rx="24" fill="#1F426E" />
        <rect x="-24" y="-48" width="48" height="10" fill="#E0A526" />
        <circle cx="0" cy="-94" r="19" fill="#C4452B" />
        <rect x="-12" y="-118" width="24" height="12" rx="6" fill="#E0A526" />
      </g>
    </svg>
  ),

  dhokra: ({ className = '' }) => (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Dhokra lost-wax brass art motif">
      <rect width="400" height="300" fill="#3B2418" />
      <circle cx="200" cy="150" r="110" fill="none" stroke="#C89B49" strokeWidth="4" strokeDasharray="8 4" />
      <circle cx="200" cy="150" r="96" fill="none" stroke="#B07D32" strokeWidth="2" />
      {[0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340].map((deg) => (
        <g key={deg} transform={`translate(200,150) rotate(${deg})`}>
          <circle cx="0" cy="-103" r="3" fill="#DEB663" />
          <line x1="0" y1="-90" x2="0" y2="-76" stroke="#C89B49" strokeWidth="2" />
        </g>
      ))}
      <circle cx="200" cy="150" r="64" fill="#4D3020" stroke="#DEB663" strokeWidth="3" />
      <circle cx="200" cy="150" r="46" fill="none" stroke="#C89B49" strokeWidth="2.5" strokeDasharray="4 3" />
      <circle cx="200" cy="150" r="24" fill="#C89B49" />
      <circle cx="200" cy="150" r="12" fill="#3B2418" />
      <circle cx="200" cy="150" r="5" fill="#DEB663" />
    </svg>
  ),

  pashmina: ({ className = '' }) => (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Kashmir Pashmina Sozni paisley motif">
      <rect width="400" height="300" fill="#F3ECE1" />
      <rect x="18" y="18" width="364" height="264" fill="none" stroke="#6E2832" strokeWidth="2.5" />
      <rect x="28" y="28" width="344" height="244" fill="none" stroke="#B68B40" strokeWidth="1.2" strokeDasharray="5 3" />
      {[100, 200, 300].map((x) => (
        <g key={x} transform={`translate(${x}, 155)`}>
          <path d="M0 58 C-34 52, -38 -6, -8 -44 C8 -64, 24 -76, 12 -90 C32 -78, 36 -40, 28 0 C22 34, 16 54, 0 58 Z" fill="#6E2832" opacity="0.92" />
          <path d="M0 40 C-18 36, -20 -4, -4 -28 C4 -40, 12 -46, 8 -54 C18 -46, 20 -20, 14 4 C10 24, 8 38, 0 40 Z" fill="#F3ECE1" stroke="#B68B40" strokeWidth="1.5" />
          <circle cx="0" cy="12" r="8" fill="#3D6B4B" />
          <circle cx="0" cy="12" r="3.5" fill="#D9A441" />
        </g>
      ))}
    </svg>
  ),
};

export function CraftArtwork({ artworkKey, imageUrl, title = 'Traditional Craft', className = 'w-full h-full object-cover' }) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={title}
        className={className}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    );
  }
  const Renderer = ARTWORK_MAP[artworkKey] || ARTWORK_MAP.banarasi;
  return <Renderer className={className} />;
}

export function HeroCraftCollage() {
  return (
    <div className="grid grid-cols-12 gap-3 sm:gap-4 h-full">
      <div className="col-span-7 flex flex-col gap-3 sm:gap-4">
        <div className="relative rounded-2xl overflow-hidden shadow-warm border border-parchment/80 aspect-[4/3]">
          <CraftArtwork artworkKey="banarasi" title="Banarasi Silk Brocade" className="w-full h-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent p-3 sm:p-4">
            <span className="text-[11px] uppercase tracking-[0.14em] text-ochre-100 font-medium">Varanasi • Uttar Pradesh</span>
            <p className="font-display text-lg text-ivory leading-tight">Banarasi Silk &amp; Zari</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="relative rounded-2xl overflow-hidden shadow-card border border-parchment/80 aspect-[4/3]">
            <CraftArtwork artworkKey="madhubani" title="Madhubani Painting" className="w-full h-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-2.5">
              <p className="font-display text-sm text-ivory leading-tight">Madhubani Art</p>
            </div>
          </div>
          <div className="relative rounded-2xl overflow-hidden shadow-card border border-parchment/80 aspect-[4/3]">
            <CraftArtwork artworkKey="bidriware" title="Bidriware" className="w-full h-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-2.5">
              <p className="font-display text-sm text-ivory leading-tight">Bidriware Inlay</p>
            </div>
          </div>
        </div>
      </div>
      <div className="col-span-5 flex flex-col gap-3 sm:gap-4 pt-6">
        <div className="relative rounded-2xl overflow-hidden shadow-warm border border-parchment/80 aspect-[4/3]">
          <CraftArtwork artworkKey="blue-pottery" title="Jaipur Blue Pottery" className="w-full h-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-3">
            <span className="text-[10px] uppercase tracking-[0.14em] text-ochre-100">Jaipur • Rajasthan</span>
            <p className="font-display text-base text-ivory leading-tight">Blue Pottery</p>
          </div>
        </div>
        <div className="relative rounded-2xl overflow-hidden shadow-card border border-parchment/80 aspect-[4/3]">
          <CraftArtwork artworkKey="pochampally" title="Pochampally Ikat" className="w-full h-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-3">
            <span className="text-[10px] uppercase tracking-[0.14em] text-ochre-100">Telangana</span>
            <p className="font-display text-base text-ivory leading-tight">Pochampally Ikat</p>
          </div>
        </div>
        <div className="relative rounded-2xl overflow-hidden shadow-card border border-parchment/80 aspect-[16/9]">
          <CraftArtwork artworkKey="channapatna" title="Channapatna Toys" className="w-full h-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-2.5">
            <p className="font-display text-sm text-ivory leading-tight">Channapatna Toys</p>
          </div>
        </div>
      </div>
    </div>
  );
}
