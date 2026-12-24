(function (global) {
  'use strict';

  function brandLogoSvg(lightOnDark) {
    var stroke = lightOnDark === 'auto' ? 'currentColor' : (lightOnDark ? '#FFFFFF' : '#0F1E36');
    var accent = '#3B82F6';
    return (
      '<svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="32" cy="54" r="18" stroke="' + stroke + '" stroke-width="5"/>' +
      '<circle cx="88" cy="54" r="18" stroke="' + stroke + '" stroke-width="5"/>' +
      '<path d="M32 54 L52 24 L78 24 L88 54" stroke="' + stroke + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M52 24 L59 54 L32 54" stroke="' + stroke + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M46 20 L60 20" stroke="' + accent + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M74 16 L84 16 L78 24" stroke="' + accent + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="59" cy="54" r="5" fill="' + accent + '"/>' +
      '</svg>'
    );
  }

  function bicycleLoaderSvg() {
    return (
      '<svg viewBox="0 0 140 84" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<g class="wheel-spin">' +
      '<circle cx="34" cy="54" r="20" stroke="currentColor" stroke-width="4"/>' +
      '<line x1="34" y1="34" x2="34" y2="74" stroke="currentColor" stroke-width="2" opacity="0.5"/>' +
      '<line x1="14" y1="54" x2="54" y2="54" stroke="currentColor" stroke-width="2" opacity="0.5"/>' +
      '<line x1="20" y1="40" x2="48" y2="68" stroke="currentColor" stroke-width="2" opacity="0.5"/>' +
      '<line x1="48" y1="40" x2="20" y2="68" stroke="currentColor" stroke-width="2" opacity="0.5"/>' +
      '</g>' +
      '<g class="wheel-spin">' +
      '<circle cx="106" cy="54" r="20" stroke="currentColor" stroke-width="4"/>' +
      '<line x1="106" y1="34" x2="106" y2="74" stroke="currentColor" stroke-width="2" opacity="0.5"/>' +
      '<line x1="86" y1="54" x2="126" y2="54" stroke="currentColor" stroke-width="2" opacity="0.5"/>' +
      '<line x1="92" y1="40" x2="120" y2="68" stroke="currentColor" stroke-width="2" opacity="0.5"/>' +
      '<line x1="120" y1="40" x2="92" y2="68" stroke="currentColor" stroke-width="2" opacity="0.5"/>' +
      '</g>' +
      '<path d="M34 54 L60 24 L94 24 L106 54" stroke="#1D4ED8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M60 24 L68 54 L34 54" stroke="#1D4ED8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M52 20 L68 20" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M90 15 L100 15 L94 24" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="68" cy="54" r="5" fill="#3B82F6"/>' +
      '</svg>'
    );
  }

  function productArt(type, accent) {
    var c = accent || '#1D4ED8';
    switch (type) {
      case 'mtb':
      case 'bicycle':
        return (
          '<svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<circle cx="44" cy="76" r="24" stroke="#1F2937" stroke-width="6"/>' +
          '<circle cx="44" cy="76" r="17" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="4 4"/>' +
          '<circle cx="136" cy="76" r="24" stroke="#1F2937" stroke-width="6"/>' +
          '<circle cx="136" cy="76" r="17" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="4 4"/>' +
          '<path d="M44 76 L76 34 L120 34 L136 76" stroke="' + c + '" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M76 34 L86 76 L44 76" stroke="' + c + '" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M68 28 L86 28" stroke="#0F1E36" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M114 22 L127 22 L120 34" stroke="#0F1E36" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="86" cy="76" r="7" fill="#0F1E36"/>' +
          '</svg>'
        );
      case 'kids-bike':
        return (
          '<svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<circle cx="48" cy="76" r="20" stroke="#1F2937" stroke-width="5.5"/>' +
          '<circle cx="130" cy="76" r="20" stroke="#1F2937" stroke-width="5.5"/>' +
          '<circle cx="28" cy="86" r="7" stroke="#64748B" stroke-width="3"/>' +
          '<path d="M48 76 L76 42 L114 42 L130 76" stroke="' + c + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M76 42 L84 76 L48 76" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>' +
          '<rect x="122" y="32" width="18" height="14" rx="2" fill="#F59E0B"/>' +
          '<path d="M68 36 L84 36" stroke="#0F1E36" stroke-width="5" stroke-linecap="round"/>' +
          '</svg>'
        );
      case 'tricycle':
        return (
          '<svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<circle cx="44" cy="78" r="18" stroke="#1F2937" stroke-width="5.5"/>' +
          '<circle cx="62" cy="82" r="14" stroke="#64748B" stroke-width="4.5"/>' +
          '<circle cx="132" cy="74" r="22" stroke="#1F2937" stroke-width="5.5"/>' +
          '<path d="M44 78 L80 44 L116 40 L132 74" stroke="' + c + '" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M70 44 L92 44" stroke="#0F1E36" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M108 26 L124 26 L116 40" stroke="#0F1E36" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M52 54 L44 26 L34 26" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>' +
          '</svg>'
        );
      case 'gas-stove':
      case 'gas-glass':
        return (
          '<svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect x="24" y="42" width="132" height="44" rx="6" fill="' + (type === 'gas-glass' ? '#0F1E36' : '#CBD5E1') + '" stroke="#475569" stroke-width="2.5"/>' +
          '<rect x="34" y="86" width="12" height="8" rx="2" fill="#334155"/>' +
          '<rect x="134" y="86" width="12" height="8" rx="2" fill="#334155"/>' +
          '<ellipse cx="62" cy="40" rx="22" ry="6" fill="#475569" stroke="#1E293B" stroke-width="2"/>' +
          '<ellipse cx="118" cy="40" rx="22" ry="6" fill="#475569" stroke="#1E293B" stroke-width="2"/>' +
          '<path d="M54 34 Q62 22 70 34" stroke="#3B82F6" stroke-width="2.5" fill="none"/>' +
          '<path d="M110 34 Q118 22 126 34" stroke="#3B82F6" stroke-width="2.5" fill="none"/>' +
          '<circle cx="66" cy="64" r="8" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>' +
          '<circle cx="114" cy="64" r="8" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>' +
          '</svg>'
        );
      case 'accessory':
        return (
          '<svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M62 54 C62 32 118 32 118 54 L124 64 L56 64 Z" fill="' + c + '" stroke="#0F1E36" stroke-width="3"/>' +
          '<rect x="52" y="64" width="76" height="10" rx="4" fill="#1E293B"/>' +
          '<circle cx="90" cy="30" r="5" fill="#F59E0B"/>' +
          '<path d="M126 52 L138 46" stroke="#0F1E36" stroke-width="4" stroke-linecap="round"/>' +
          '</svg>'
        );
      case 'spare':
      default:
        return (
          '<svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<circle cx="90" cy="55" r="28" stroke="#1E293B" stroke-width="8"/>' +
          '<circle cx="90" cy="55" r="14" stroke="' + c + '" stroke-width="5"/>' +
          '<circle cx="90" cy="55" r="5" fill="#0F1E36"/>' +
          '<path d="M90 19 L90 27 M90 83 L90 91 M54 55 L62 55 M118 55 L126 55" stroke="#475569" stroke-width="5" stroke-linecap="round"/>' +
          '</svg>'
        );
    }
  }

  function introRevealSvg() {
    var spokeAngles = [0, 30, 60, 90, 120, 150];
    function wheelSpokes(cx, cy) {
      return spokeAngles.map(function (deg) {
        var rad = (deg * Math.PI) / 180;
        var dx = Math.cos(rad) * 35;
        var dy = Math.sin(rad) * 35;
        return '<line x1="' + (cx - dx).toFixed(1) + '" y1="' + (cy - dy).toFixed(1) + '" x2="' + (cx + dx).toFixed(1) + '" y2="' + (cy + dy).toFixed(1) + '" stroke="url(#chromeRim)" stroke-width="1.35" opacity="0.88"/>';
      }).join('');
    }
    function buildWheel(cx, cy, cls) {
      return (
        '<g class="bike-part ' + cls + '">' +
        '  <g class="assembled-wheel-spin">' +
        '    <!-- Outer Rubber Tread & Sidewall -->' +
        '    <circle cx="' + cx + '" cy="' + cy + '" r="42" stroke="#0B0F17" stroke-width="9"/>' +
        '    <circle cx="' + cx + '" cy="' + cy + '" r="42" stroke="#334155" stroke-width="9" stroke-dasharray="3 5" opacity="0.45"/>' +
        '    <!-- Shiny Alloy Rim -->' +
        '    <circle cx="' + cx + '" cy="' + cy + '" r="36" stroke="url(#chromeRim)" stroke-width="4"/>' +
        '    <circle cx="' + cx + '" cy="' + cy + '" r="33.5" stroke="#3B82F6" stroke-width="1.2" opacity="0.85"/>' +
        '    <!-- Spokes -->' +
        wheelSpokes(cx, cy) +
        '    <!-- Brake Disc Rotor & Hub -->' +
        '    <circle cx="' + cx + '" cy="' + cy + '" r="13" fill="rgba(226,232,240,0.18)" stroke="url(#chromeRim)" stroke-width="1.8" stroke-dasharray="4 2"/>' +
        '    <circle cx="' + cx + '" cy="' + cy + '" r="7" fill="url(#chromeRim)"/>' +
        '    <circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#1D4ED8"/>' +
        '  </g>' +
        '</g>'
      );
    }

    return (
      '<div class="intro-camera-rig">' +
      '<svg class="intro-assembly-svg" viewBox="0 0 420 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '  <defs>' +
      '    <linearGradient id="framePaint" x1="80" y1="50" x2="310" y2="170" gradientUnits="userSpaceOnUse">' +
      '      <stop offset="0%" stop-color="#60A5FA"/>' +
      '      <stop offset="35%" stop-color="#2563EB"/>' +
      '      <stop offset="65%" stop-color="#1E40AF"/>' +
      '      <stop offset="100%" stop-color="#93C5FD"/>' +
      '    </linearGradient>' +
      '    <linearGradient id="chromeRim" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '      <stop offset="0%" stop-color="#FFFFFF"/>' +
      '      <stop offset="45%" stop-color="#CBD5E1"/>' +
      '      <stop offset="70%" stop-color="#F8FAFC"/>' +
      '      <stop offset="100%" stop-color="#64748B"/>' +
      '    </linearGradient>' +
      '    <linearGradient id="glossShine" x1="-60" y1="0" x2="80" y2="0" gradientUnits="userSpaceOnUse">' +
      '      <stop offset="0%" stop-color="rgba(255,255,255,0)"/>' +
      '      <stop offset="50%" stop-color="rgba(255,255,255,0.75)"/>' +
      '      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>' +
      '    </linearGradient>' +
      '    <filter id="bikeGlow" x="-20%" y="-20%" width="140%" height="140%">' +
      '      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#3B82F6" flood-opacity="0.35"/>' +
      '    </filter>' +
      '  </defs>' +
      '  <g class="intro-bike-ride" filter="url(#bikeGlow)">' +
      '    <ellipse class="bike-ground-shadow" cx="210" cy="198" rx="140" ry="7" fill="rgba(0,0,0,0.45)"/>' +
      buildWheel(110, 150, 'part-rear-wheel') +
      buildWheel(310, 150, 'part-front-wheel') +
      '    <!-- Part 3: Glossy Metallic Hydroformed Frame & Suspension Fork -->' +
      '    <g class="bike-part part-frame">' +
      '      <!-- Chainstay & Seatstay -->' +
      '      <path d="M110 150 L192 152 L166 86 Z" stroke="url(#framePaint)" stroke-width="7.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      '      <!-- Top Tube & Down Tube -->' +
      '      <path d="M166 86 L262 78 L192 152" stroke="url(#framePaint)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '      <!-- Specular Gloss Highlights on Frame -->' +
      '      <path d="M170 84 L258 76" stroke="rgba(255,255,255,0.65)" stroke-width="2" stroke-linecap="round"/>' +
      '      <path d="M196 146 L256 84" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>' +
      '      <!-- Head Tube & Chrome Suspension Fork -->' +
      '      <path d="M258 72 L272 98" stroke="#0F172A" stroke-width="10" stroke-linecap="round"/>' +
      '      <path d="M270 94 L286 118" stroke="url(#chromeRim)" stroke-width="6.5" stroke-linecap="round"/>' +
      '      <path d="M286 118 L310 150" stroke="#1E293B" stroke-width="8.5" stroke-linecap="round"/>' +
      '      <path d="M288 120 L308 147" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" stroke-linecap="round"/>' +
      '    </g>' +
      '    <!-- Part 4: Ergonomic Saddle & Alloy Seatpost -->' +
      '    <g class="bike-part part-saddle">' +
      '      <line x1="166" y1="86" x2="156" y2="62" stroke="url(#chromeRim)" stroke-width="5.5" stroke-linecap="round"/>' +
      '      <path d="M136 58 Q158 53 176 60 Q162 65 138 63 Z" fill="#1E293B" stroke="url(#chromeRim)" stroke-width="1.5"/>' +
      '      <path d="M140 57 Q156 54 170 58" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" stroke-linecap="round"/>' +
      '    </g>' +
      '    <!-- Part 5: Stem, Handlebar & Grips -->' +
      '    <g class="bike-part part-handlebar">' +
      '      <path d="M260 74 L252 54 L274 52" stroke="url(#chromeRim)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '      <path d="M274 52 C292 52 296 66 282 72" stroke="#1E293B" stroke-width="6.5" stroke-linecap="round"/>' +
      '      <path d="M275 51 C286 51 290 58 286 64" stroke="#60A5FA" stroke-width="2" stroke-linecap="round"/>' +
      '    </g>' +
      '    <!-- Part 6: Chain, Alloy Chainring & Crank Pedal -->' +
      '    <g class="bike-part part-crank">' +
      '      <path d="M110 144 L192 142 M110 156 L192 162" stroke="#94A3B8" stroke-width="2.2" stroke-dasharray="3 2"/>' +
      '      <circle cx="192" cy="152" r="13" fill="#0F172A" stroke="url(#chromeRim)" stroke-width="3.2"/>' +
      '      <circle cx="192" cy="152" r="5" fill="#3B82F6"/>' +
      '      <line x1="192" y1="152" x2="205" y2="170" stroke="url(#chromeRim)" stroke-width="4.5" stroke-linecap="round"/>' +
      '      <rect x="197" y="168" width="16" height="5.5" rx="2.5" fill="#1E293B" stroke="#93C5FD" stroke-width="1.2"/>' +
      '    </g>' +
      '    <!-- Shiny Gloss Sweep Across Assembled Cycle -->' +
      '    <rect class="bike-shine-sweep" x="-80" y="30" width="90" height="170" fill="url(#glossShine)" transform="skewX(-20)"/>' +
      '  </g>' +
      '</svg>' +
      '</div>'
    );
  }

  function themeButtonIconSvg() {
    return (
      '<svg class="theme-sun-moon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle class="sun-core" cx="12" cy="12" r="4.5"/>' +
      '<g class="sun-rays">' +
      '<line x1="12" y1="2" x2="12" y2="4.2"/><line x1="12" y1="19.8" x2="12" y2="22"/>' +
      '<line x1="4.93" y1="4.93" x2="6.49" y2="6.49"/><line x1="17.51" y1="17.51" x2="19.07" y2="19.07"/>' +
      '<line x1="2" y1="12" x2="4.2" y2="12"/><line x1="19.8" y1="12" x2="22" y2="12"/>' +
      '<line x1="4.93" y1="19.07" x2="6.49" y2="17.51"/><line x1="17.51" y1="6.49" x2="19.07" y2="4.93"/>' +
      '</g>' +
      '<path class="moon-crescent" d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>' +
      '</svg>'
    );
  }

  global.MLCArt = {
    brandLogoSvg: brandLogoSvg,
    bicycleLoaderSvg: bicycleLoaderSvg,
    introRevealSvg: introRevealSvg,
    themeButtonIconSvg: themeButtonIconSvg,
    productArt: productArt
  };
})(window);
