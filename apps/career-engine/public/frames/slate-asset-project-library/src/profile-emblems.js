import { esc } from './utils.js';

function emblemBaseFrame(innerSvg, accentLabel = '') {
  return `
    <svg class="profile-emblem-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(accentLabel)} classification emblem">
      <defs>
        <linearGradient id="avMetalGrad" x1="10" y1="8" x2="110" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="currentColor" stop-opacity="0.16" />
          <stop offset="100%" stop-color="currentColor" stop-opacity="0.03" />
        </linearGradient>
        <linearGradient id="avAmberGrad" x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FF913D" />
          <stop offset="100%" stop-color="#C65316" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="108" height="108" rx="14" fill="url(#avMetalGrad)" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.2"/>
      <path d="M18 22H26M94 22H102M18 98H26M94 98H102" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" stroke-linecap="round"/>
      ${innerSvg}
    </svg>
  `;
}

export function renderCategoryEmblemSVG(type = 'Custom', fallbackIcon = '◇') {
  const key = String(type || 'Custom').toLowerCase();

  if (key.includes('software') || key.includes('automation')) {
    return emblemBaseFrame(`
      <rect x="24" y="28" width="72" height="56" rx="6" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
      <line x1="24" y1="40" x2="96" y2="40" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.2"/>
      <circle cx="32" cy="34" r="2" fill="#FF7A18"/>
      <circle cx="39" cy="34" r="2" fill="currentColor" fill-opacity="0.35"/>
      <circle cx="46" cy="34" r="2" fill="currentColor" fill-opacity="0.35"/>
      <path d="M40 54L33 61L40 68" stroke="#FF7A18" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M55 54L62 61L55 68" stroke="currentColor" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="50" y1="52" x2="45" y2="70" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="68" y="53" width="19" height="4" rx="2" fill="currentColor" fill-opacity="0.32"/>
      <rect x="68" y="61" width="13" height="4" rx="2" fill="#FF7A18" fill-opacity="0.8"/>
      <rect x="34" y="90" width="52" height="4" rx="2" fill="currentColor" fill-opacity="0.2"/>
    `, type);
  }

  if (key.includes('architectural') || key.includes('property') || key.includes('engineering')) {
    return emblemBaseFrame(`
      <path d="M22 86L60 66L98 86L60 102Z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.2"/>
      <polygon points="60,22 92,40 92,76 60,94 28,76 28,40" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
      <polyline points="28,40 60,58 92,40" stroke="#FF7A18" stroke-width="1.8" stroke-linejoin="round"/>
      <line x1="60" y1="58" x2="60" y2="94" stroke="#FF7A18" stroke-width="1.8"/>
      <line x1="42" y1="48" x2="42" y2="83" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.1"/>
      <line x1="78" y1="48" x2="78" y2="83" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.1"/>
      <circle cx="60" cy="22" r="2.6" fill="#FF7A18"/>
    `, type);
  }

  if (key.includes('design') || key.includes('creative') || key.includes('media')) {
    return emblemBaseFrame(`
      <rect x="26" y="28" width="52" height="52" rx="4" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.3" stroke-dasharray="3 3"/>
      <circle cx="67" cy="63" r="24" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
      <path d="M31 76C36 44 64 36 88 32" stroke="#FF7A18" stroke-width="2" stroke-linecap="round"/>
      <rect x="27" y="72" width="8" height="8" rx="1.5" fill="#FF7A18"/>
      <rect x="84" y="28" width="8" height="8" rx="1.5" fill="currentColor" fill-opacity="0.85"/>
      <circle cx="57" cy="43" r="3" fill="#FF7A18"/>
      <line x1="31" y1="76" x2="57" y2="43" stroke="currentColor" stroke-opacity="0.38" stroke-width="1.1"/>
    `, type);
  }

  if (key.includes('physical') || key.includes('commercial')) {
    return emblemBaseFrame(`
      <polygon points="60,24 92,39 60,54 28,39" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
      <polygon points="28,39 60,54 60,92 28,77" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
      <polygon points="60,54 92,39 92,77 60,92" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
      <rect x="68" y="56" width="15" height="9" rx="2" transform="skewY(-24)" fill="#FF7A18" fill-opacity="0.85"/>
      <circle cx="60" cy="39" r="3" fill="#FF7A18"/>
    `, type);
  }

  if (key.includes('financial') || key.includes('business')) {
    return emblemBaseFrame(`
      <rect x="28" y="66" width="12" height="24" rx="2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-opacity="0.45"/>
      <rect x="46" y="52" width="12" height="38" rx="2" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-opacity="0.5"/>
      <rect x="64" y="38" width="12" height="52" rx="2" fill="currentColor" fill-opacity="0.38" stroke="currentColor" stroke-opacity="0.55"/>
      <rect x="82" y="26" width="12" height="64" rx="2" fill="url(#avAmberGrad)"/>
      <polyline points="26,56 48,44 68,48 92,22" stroke="#FF7A18" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="92" cy="22" r="3" fill="#FF7A18"/>
    `, type);
  }

  if (key.includes('data') || key.includes('infrastructure')) {
    return emblemBaseFrame(`
      <ellipse cx="60" cy="34" rx="28" ry="10" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
      <path d="M32 34V54C32 59.5 44.5 64 60 64C75.5 64 88 59.5 88 54V34" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
      <path d="M32 54V72C32 77.5 44.5 82 60 82C75.5 82 88 77.5 88 72V54" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
      <path d="M32 72V86C32 91.5 44.5 96 60 96C75.5 96 88 91.5 88 86V72" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4"/>
      <circle cx="76" cy="48" r="2.6" fill="#FF7A18"/>
      <circle cx="76" cy="66" r="2.6" fill="#FF7A18"/>
      <circle cx="76" cy="84" r="2.6" fill="currentColor" fill-opacity="0.45"/>
    `, type);
  }

  if (key.includes('knowledge') || key.includes('legal') || key.includes('professional')) {
    return emblemBaseFrame(`
      <rect x="30" y="24" width="54" height="72" rx="5" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
      <rect x="38" y="24" width="52" height="72" rx="5" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.3"/>
      <line x1="48" y1="42" x2="78" y2="42" stroke="#FF7A18" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="48" y1="54" x2="78" y2="54" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="48" y1="64" x2="74" y2="64" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="48" y1="74" x2="66" y2="74" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.8" stroke-linecap="round"/>
    `, type);
  }

  if (key.includes('intellectual') || key.includes('experimental') || key.includes('digital')) {
    return emblemBaseFrame(`
      <polygon points="60,22 86,42 78,84 60,96 42,84 34,42" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
      <polygon points="60,34 75,48 69,76 60,84 51,76 45,48" fill="#FF7A18" fill-opacity="0.18" stroke="#FF7A18" stroke-width="1.6"/>
      <circle cx="60" cy="56" r="5" fill="#FF7A18"/>
      <line x1="60" y1="22" x2="60" y2="34" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.3"/>
      <line x1="34" y1="42" x2="45" y2="48" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.3"/>
      <line x1="86" y1="42" x2="75" y2="48" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.3"/>
    `, type);
  }

  return emblemBaseFrame(`
    <polygon points="60,22 92,40 92,80 60,98 28,80 28,40" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <polygon points="60,34 80,46 80,74 60,86 40,74 40,46" fill="#FF7A18" fill-opacity="0.14" stroke="#FF7A18" stroke-width="1.5"/>
    <text x="60" y="66" text-anchor="middle" fill="currentColor" font-size="22" font-weight="600" font-family="var(--font-sans)">${esc(fallbackIcon || '◇')}</text>
  `, type);
}

/**
 * Returns presentation ordering for the Adaptive Overview Bento Grid
 * tailored to each asset classification without inventing schema fields.
 */
export function getAdaptiveOverviewOrder(type = '') {
  const k = String(type || '').toLowerCase();
  if (k.includes('software') || k.includes('automation')) {
    return ['identity', 'development', 'docs', 'properties', 'health', 'financials', 'sources', 'projects', 'relationships', 'opportunities', 'maintenance', 'activity'];
  }
  if (k.includes('architectural') || k.includes('engineering') || k.includes('property')) {
    return ['media', 'identity', 'properties', 'projects', 'docs', 'health', 'financials', 'relationships', 'maintenance', 'sources', 'opportunities', 'activity'];
  }
  if (k.includes('design') || k.includes('creative') || k.includes('media')) {
    return ['media', 'identity', 'docs', 'projects', 'relationships', 'opportunities', 'financials', 'properties', 'health', 'sources', 'maintenance', 'activity'];
  }
  if (k.includes('physical') || k.includes('commercial') || k.includes('infrastructure')) {
    return ['identity', 'maintenance', 'financials', 'properties', 'health', 'sources', 'projects', 'relationships', 'media', 'docs', 'opportunities', 'activity'];
  }
  if (k.includes('financial') || k.includes('business')) {
    return ['financials', 'identity', 'opportunities', 'properties', 'health', 'projects', 'relationships', 'docs', 'maintenance', 'sources', 'media', 'activity'];
  }
  if (k.includes('knowledge') || k.includes('data') || k.includes('legal') || k.includes('professional')) {
    return ['docs', 'identity', 'properties', 'sources', 'health', 'media', 'projects', 'relationships', 'maintenance', 'financials', 'opportunities', 'activity'];
  }
  return ['identity', 'docs', 'financials', 'health', 'properties', 'development', 'projects', 'relationships', 'media', 'maintenance', 'opportunities', 'sources', 'activity'];
}
