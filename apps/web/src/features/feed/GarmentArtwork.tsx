import type { CSSProperties } from 'react'
import type { DemoListing } from './demoListings'

export function GarmentArtwork({ listing }: { listing: DemoListing }) {
  const [deep, mid, light] = listing.palette
  const isSweater = listing.garment === 'sweater'
  const isShirt = listing.garment === 'shirt'

  return (
    <div className="garment-artwork" style={{ '--art-deep': deep, '--art-mid': mid, '--art-light': light } as CSSProperties} aria-label={`Синтетическая демонстрационная иллюстрация: ${listing.title}`}>
      <div className="garment-artwork__grain" />
      <svg viewBox="0 0 640 820" role="img" aria-hidden="true" className="garment-artwork__svg">
        <defs>
          <linearGradient id={`fabric-${listing.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mid} />
            <stop offset="0.52" stopColor={deep} />
            <stop offset="1" stopColor={light} />
          </linearGradient>
          <filter id={`shadow-${listing.id}`} x="-30%" y="-30%" width="160%" height="180%">
            <feDropShadow dx="0" dy="28" stdDeviation="22" floodColor="#070706" floodOpacity=".46" />
          </filter>
        </defs>
        <g filter={`url(#shadow-${listing.id})`}>
          <path
            d={isSweater ? 'M220 190L154 250 78 394l74 42 39-76-18 336h294l-18-336 39 76 74-42-76-144-66-60-62 31h-76z' : isShirt ? 'M215 170L145 230 62 374l74 47 54-84-20 369h300l-20-369 54 84 74-47-83-144-70-60-63 40h-84z' : 'M226 166L139 234 64 390l84 45 45-91-22 362h298l-22-362 45 91 84-45-75-156-87-68-51 49h-86z'}
            fill={`url(#fabric-${listing.id})`}
            stroke="rgba(241,239,234,.24)"
            strokeWidth="3"
          />
          <path d="M277 215h86l-20 70h-46z" fill={light} opacity=".28" />
          {!isSweater && <path d="M320 284v422M192 344h256M205 535h88v81h-91M347 535h88l3 81h-91" fill="none" stroke="rgba(20,19,17,.42)" strokeWidth="5" />}
          {isSweater && <path d="M176 646h288M182 628h276M152 405l55 33M488 405l-55 33" fill="none" stroke="rgba(241,239,234,.2)" strokeWidth="4" />}
          {isShirt && <>
            <path d="M320 271v435" stroke="rgba(241,239,234,.36)" strokeWidth="4" />
            {[340, 400, 460, 520, 580].map((y) => <circle key={y} cx="320" cy={y} r="5" fill="rgba(241,239,234,.52)" />)}
          </>}
          <path d="M235 178c18 43 48 69 85 81 37-12 67-38 85-81" fill="none" stroke="rgba(241,239,234,.28)" strokeWidth="5" />
        </g>
      </svg>
      <span className="demo-mark">DEMO · SYNTHETIC</span>
    </div>
  )
}

