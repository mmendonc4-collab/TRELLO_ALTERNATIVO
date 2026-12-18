/**
 * Gera avatares vetoriais nítidos em Data URI (funcionam 100% offline sem quebrar)
 * para membros pré-carregados ou recém-criados quando não houver foto personalizada.
 */
interface AvatarSpec {
  bgFrom: string;
  bgTo: string;
  skin: string;
  hair: string;
  shirt: string;
  glasses?: boolean;
  longHair?: boolean;
  beard?: boolean;
}

export function createEngineerAvatarSvg(spec: AvatarSpec): string {
  const hairBack = spec.longHair
    ? `<path d="M26 42 C24 22, 76 22, 74 42 L76 66 C66 64, 34 64, 24 66 Z" fill="${spec.hair}"/>`
    : '';
  const hairTop = spec.longHair
    ? `<path d="M29 44 C30 22, 70 22, 71 44 C64 33, 56 30, 50 30 C42 30, 34 34, 29 44 Z" fill="${spec.hair}"/>`
    : `<path d="M31 41 C31 23, 69 23, 69 41 C65 34, 58 31, 50 31 C42 31, 35 34, 31 41 Z" fill="${spec.hair}"/>`;
  const beard = spec.beard
    ? `<path d="M36 53 C37 64, 63 64, 64 53 C61 57, 56 59, 50 59 C44 59, 39 57, 36 53 Z" fill="${spec.hair}" opacity="0.88"/>`
    : '';
  const glasses = spec.glasses
    ? `<g stroke="#E2E8F0" stroke-width="1.8" fill="rgba(15,23,42,0.18)">
         <rect x="36" y="42" width="11" height="7" rx="2.5"/>
         <rect x="53" y="42" width="11" height="7" rx="2.5"/>
         <line x1="47" y1="45.5" x2="53" y2="45.5"/>
       </g>`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${spec.bgFrom}"/>
        <stop offset="100%" stop-color="${spec.bgTo}"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#g)"/>
    <circle cx="82" cy="18" r="24" fill="rgba(255,255,255,0.06)"/>
    ${hairBack}
    <path d="M18 100 C20 77, 34 69, 50 69 C66 69, 80 77, 82 100 Z" fill="${spec.shirt}"/>
    <path d="M43 69 L50 81 L57 69 Z" fill="#F8FAFC" opacity="0.9"/>
    <rect x="44" y="59" width="12" height="13" rx="5" fill="${spec.skin}"/>
    <ellipse cx="50" cy="46" rx="17" ry="19" fill="${spec.skin}"/>
    <circle cx="42" cy="45.5" r="2" fill="#0F172A"/>
    <circle cx="58" cy="45.5" r="2" fill="#0F172A"/>
    <path d="M45 54 Q50 57.5 55 54" stroke="#7C2D12" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.65"/>
    ${beard}
    ${hairTop}
    ${glasses}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createInitialsAvatarSvg(name: string, bgColor = '#2563EB'): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : (parts[0]?.slice(0, 2) || 'EN').toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgColor}"/>
        <stop offset="100%" stop-color="#0F172A"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#bg)"/>
    <text x="50" y="57" text-anchor="middle" fill="#F8FAFC" font-family="Inter, Arial, sans-serif" font-size="34" font-weight="700" letter-spacing="1">${initials}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
