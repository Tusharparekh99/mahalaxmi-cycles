import React from 'react';

export function BrandLogoSvg({ lightOnDark }) {
  const stroke = lightOnDark === 'auto' ? 'currentColor' : (lightOnDark ? '#FFFFFF' : '#0F1E36');
  const accent = '#3B82F6';
  const spokeAngles = [0, 30, 60, 90, 120, 150];

  const renderWheel = (cx, cy) => (
    <g className="wheel-spin brand-wheel-spin">
      <circle cx={cx} cy={cy} r="42" stroke={stroke} strokeWidth="9" />
      <circle cx={cx} cy={cy} r="35" stroke={accent} strokeWidth="2.5" opacity="0.9" />
      {spokeAngles.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const dx = Math.cos(rad) * 33;
        const dy = Math.sin(rad) * 33;
        return (
          <line
            key={`${cx}-${deg}`}
            x1={(cx - dx).toFixed(1)}
            y1={(cy - dy).toFixed(1)}
            x2={(cx + dx).toFixed(1)}
            y2={(cy + dy).toFixed(1)}
            stroke={stroke}
            strokeWidth="2.2"
            opacity="0.7"
          />
        );
      })}
      <circle cx={cx} cy={cy} r="10" fill={stroke} opacity="0.18" />
      <circle cx={cx} cy={cy} r="5.5" fill={accent} />
    </g>
  );

  return (
    <svg viewBox="56 42 308 162" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {renderWheel(110, 150)}
      {renderWheel(310, 150)}
      {/* Chain */}
      <path d="M110 144 L192 142 M110 156 L192 162" stroke={stroke} strokeWidth="2.5" strokeDasharray="4 2" opacity="0.6" />
      {/* Frame & Fork */}
      <path d="M110 150 L192 152 L166 86 Z" stroke={stroke} strokeWidth="8.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M166 86 L262 78 L192 152" stroke={stroke} strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M170 84 L258 76" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M196 146 L256 84" stroke={accent} strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
      <path d="M258 72 L272 98" stroke={stroke} strokeWidth="10.5" strokeLinecap="round" />
      <path d="M270 94 L286 118 L310 150" stroke={stroke} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M288 120 L308 147" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
      {/* Saddle */}
      <line x1="166" y1="86" x2="156" y2="62" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
      <path d="M135 58 Q158 52 177 60 Q162 66 137 64 Z" fill={stroke} />
      <path d="M140 57 Q156 54 170 58" stroke={accent} strokeWidth="2" strokeLinecap="round" />
      {/* Handlebar */}
      <path d="M260 74 L252 54 L274 52" stroke={stroke} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M274 52 C292 52 296 66 282 72" stroke={accent} strokeWidth="6.5" strokeLinecap="round" />
      {/* Spinning Chainring, Crank Arm & Pedals */}
      <g className="wheel-spin brand-wheel-spin">
        <circle cx="192" cy="152" r="13" stroke={accent} strokeWidth="3.5" fill="none" />
        <line x1="192" y1="131" x2="192" y2="173" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
        <rect x="184" y="128" width="16" height="5.5" rx="2.4" fill={accent} />
        <rect x="184" y="170.5" width="16" height="5.5" rx="2.4" fill={accent} />
        <circle cx="192" cy="152" r="4.5" fill={stroke} />
      </g>
    </svg>
  );
}

export function BicycleLoaderSvg() {
  return (
    <svg viewBox="0 0 140 84" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g className="wheel-spin">
        <circle cx="34" cy="54" r="20" stroke="currentColor" strokeWidth="4" />
        <line x1="34" y1="34" x2="34" y2="74" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="14" y1="54" x2="54" y2="54" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="20" y1="40" x2="48" y2="68" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="48" y1="40" x2="20" y2="68" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      </g>
      <g className="wheel-spin">
        <circle cx="106" cy="54" r="20" stroke="currentColor" strokeWidth="4" />
        <line x1="106" y1="34" x2="106" y2="74" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="86" y1="54" x2="126" y2="54" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="92" y1="40" x2="120" y2="68" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="120" y1="40" x2="92" y2="68" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      </g>
      <path d="M34 54 L60 24 L94 24 L106 54" stroke="#1D4ED8" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M60 24 L68 54 L34 54" stroke="#1D4ED8" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M52 20 L68 20" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M90 15 L100 15 L94 24" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="68" cy="54" r="5" fill="#3B82F6" />
    </svg>
  );
}

export function ThemeIconSvg() {
  return (
    <svg className="theme-sun-moon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle className="sun-core" cx="12" cy="12" r="4.5" />
      <g className="sun-rays">
        <line x1="12" y1="2" x2="12" y2="4.2" /><line x1="12" y1="19.8" x2="12" y2="22" />
        <line x1="4.93" y1="4.93" x2="6.49" y2="6.49" /><line x1="17.51" y1="17.51" x2="19.07" y2="19.07" />
        <line x1="2" y1="12" x2="4.2" y2="12" /><line x1="19.8" y1="12" x2="22" y2="12" />
        <line x1="4.93" y1="19.07" x2="6.49" y2="17.51" /><line x1="17.51" y1="6.49" x2="19.07" y2="4.93" />
      </g>
      <path className="moon-crescent" d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
    </svg>
  );
}

export function ProductArtSvg({ type, accent = '#1D4ED8', imageUrl }) {
  if (imageUrl) {
    return <img src={imageUrl} alt="Product" style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', borderRadius: 6 }} />;
  }
  switch (type) {
    case 'mtb':
    case 'bicycle':
      return (
        <svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="44" cy="76" r="24" stroke="#1F2937" strokeWidth="6" />
          <circle cx="44" cy="76" r="17" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="136" cy="76" r="24" stroke="#1F2937" strokeWidth="6" />
          <circle cx="136" cy="76" r="17" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d="M44 76 L76 34 L120 34 L136 76" stroke={accent} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M76 34 L86 76 L44 76" stroke={accent} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M68 28 L86 28" stroke="#0F1E36" strokeWidth="5" strokeLinecap="round" />
          <path d="M114 22 L127 22 L120 34" stroke="#0F1E36" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="86" cy="76" r="7" fill="#0F1E36" />
        </svg>
      );
    case 'kids-bike':
      return (
        <svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="48" cy="76" r="20" stroke="#1F2937" strokeWidth="5.5" />
          <circle cx="130" cy="76" r="20" stroke="#1F2937" strokeWidth="5.5" />
          <circle cx="28" cy="86" r="7" stroke="#64748B" strokeWidth="3" />
          <path d="M48 76 L76 42 L114 42 L130 76" stroke={accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M76 42 L84 76 L48 76" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <rect x="122" y="32" width="18" height="14" rx="2" fill="#F59E0B" />
          <path d="M68 36 L84 36" stroke="#0F1E36" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'tricycle':
      return (
        <svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="44" cy="78" r="18" stroke="#1F2937" strokeWidth="5.5" />
          <circle cx="62" cy="82" r="14" stroke="#64748B" strokeWidth="4.5" />
          <circle cx="132" cy="74" r="22" stroke="#1F2937" strokeWidth="5.5" />
          <path d="M44 78 L80 44 L116 40 L132 74" stroke={accent} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M70 44 L92 44" stroke="#0F1E36" strokeWidth="6" strokeLinecap="round" />
          <path d="M108 26 L124 26 L116 40" stroke="#0F1E36" strokeWidth="5" strokeLinecap="round" />
          <path d="M52 54 L44 26 L34 26" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'gas-stove':
    case 'gas-glass':
      return (
        <svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="24" y="42" width="132" height="44" rx="6" fill={type === 'gas-glass' ? '#0F1E36' : '#CBD5E1'} stroke="#475569" strokeWidth="2.5" />
          <rect x="34" y="86" width="12" height="8" rx="2" fill="#334155" />
          <rect x="134" y="86" width="12" height="8" rx="2" fill="#334155" />
          <ellipse cx="62" cy="40" rx="22" ry="6" fill="#475569" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="118" cy="40" rx="22" ry="6" fill="#475569" stroke="#1E293B" strokeWidth="2" />
          <path d="M54 34 Q62 22 70 34" stroke="#3B82F6" strokeWidth="2.5" fill="none" />
          <path d="M110 34 Q118 22 126 34" stroke="#3B82F6" strokeWidth="2.5" fill="none" />
          <circle cx="66" cy="64" r="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="114" cy="64" r="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
        </svg>
      );
    case 'accessory':
      return (
        <svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M62 54 C62 32 118 32 118 54 L124 64 L56 64 Z" fill={accent} stroke="#0F1E36" strokeWidth="3" />
          <rect x="52" y="64" width="76" height="10" rx="4" fill="#1E293B" />
          <circle cx="90" cy="30" r="5" fill="#F59E0B" />
          <path d="M126 52 L138 46" stroke="#0F1E36" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'spare':
    default:
      return (
        <svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="90" cy="55" r="28" stroke="#1E293B" strokeWidth="8" />
          <circle cx="90" cy="55" r="14" stroke={accent} strokeWidth="5" />
          <circle cx="90" cy="55" r="5" fill="#0F1E36" />
          <path d="M90 19 L90 27 M90 83 L90 91 M54 55 L62 55 M118 55 L126 55" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
  }
}

export function IntroRevealSvg() {
  const spokeAngles = [0, 30, 60, 90, 120, 150];
  const spokes = (cx, cy) => spokeAngles.map((deg) => {
    const rad = (deg * Math.PI) / 180;
    const dx = Math.cos(rad) * 35;
    const dy = Math.sin(rad) * 35;
    return <line key={`${cx}-${deg}`} x1={(cx - dx).toFixed(1)} y1={(cy - dy).toFixed(1)} x2={(cx + dx).toFixed(1)} y2={(cy + dy).toFixed(1)} stroke="url(#chromeRim)" strokeWidth="1.35" opacity="0.88" />;
  });

  const buildWheel = (cx, cy, cls) => (
    <g className={`bike-part ${cls}`}>
      <g className="assembled-wheel-spin">
        <circle cx={cx} cy={cy} r="42" stroke="#0B0F17" strokeWidth="9" />
        <circle cx={cx} cy={cy} r="42" stroke="#334155" strokeWidth="9" strokeDasharray="3 5" opacity="0.45" />
        <circle cx={cx} cy={cy} r="36" stroke="url(#chromeRim)" strokeWidth="4" />
        <circle cx={cx} cy={cy} r="33.5" stroke="#3B82F6" strokeWidth="1.2" opacity="0.85" />
        {spokes(cx, cy)}
        <circle cx={cx} cy={cy} r="13" fill="rgba(226,232,240,0.18)" stroke="url(#chromeRim)" strokeWidth="1.8" strokeDasharray="4 2" />
        <circle cx={cx} cy={cy} r="7" fill="url(#chromeRim)" />
        <circle cx={cx} cy={cy} r="3" fill="#1D4ED8" />
      </g>
    </g>
  );

  return (
    <div className="intro-camera-rig">
      <svg className="intro-assembly-svg" viewBox="0 0 420 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="framePaint" x1="80" y1="50" x2="310" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="35%" stopColor="#2563EB" />
            <stop offset="65%" stopColor="#1E40AF" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
          <linearGradient id="chromeRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#CBD5E1" />
            <stop offset="70%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <linearGradient id="glossShine" x1="-60" y1="0" x2="80" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.75)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <filter id="bikeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#3B82F6" floodOpacity="0.35" />
          </filter>
        </defs>
        <g className="intro-bike-ride" filter="url(#bikeGlow)">
          <ellipse className="bike-ground-shadow" cx="210" cy="198" rx="140" ry="7" fill="rgba(0,0,0,0.45)" />
          {buildWheel(110, 150, 'part-rear-wheel')}
          {buildWheel(310, 150, 'part-front-wheel')}
          <g className="bike-part part-frame">
            <path d="M110 150 L192 152 L166 86 Z" stroke="url(#framePaint)" strokeWidth="7.5" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M166 86 L262 78 L192 152" stroke="url(#framePaint)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M170 84 L258 76" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" />
            <path d="M196 146 L256 84" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
            <path d="M258 72 L272 98" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
            <path d="M270 94 L286 118" stroke="url(#chromeRim)" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M286 118 L310 150" stroke="#1E293B" strokeWidth="8.5" strokeLinecap="round" />
            <path d="M288 120 L308 147" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g className="bike-part part-saddle">
            <line x1="166" y1="86" x2="156" y2="62" stroke="url(#chromeRim)" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M136 58 Q158 53 176 60 Q162 65 138 63 Z" fill="#1E293B" stroke="url(#chromeRim)" strokeWidth="1.5" />
            <path d="M140 57 Q156 54 170 58" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" strokeLinecap="round" />
          </g>
          <g className="bike-part part-handlebar">
            <path d="M260 74 L252 54 L274 52" stroke="url(#chromeRim)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M274 52 C292 52 296 66 282 72" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M275 51 C286 51 290 58 286 64" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="bike-part part-crank">
            <path d="M110 144 L192 142 M110 156 L192 162" stroke="#94A3B8" strokeWidth="2.2" strokeDasharray="3 2" />
            <circle cx="192" cy="152" r="13" fill="#0F172A" stroke="url(#chromeRim)" strokeWidth="3.2" />
            <circle cx="192" cy="152" r="5" fill="#3B82F6" />
            <line x1="192" y1="152" x2="205" y2="170" stroke="url(#chromeRim)" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="197" y="168" width="16" height="5.5" rx="2.5" fill="#1E293B" stroke="#93C5FD" strokeWidth="1.2" />
          </g>
          <rect className="bike-shine-sweep" x="-80" y="30" width="90" height="170" fill="url(#glossShine)" transform="skewX(-20)" />
        </g>
      </svg>
    </div>
  );
}
