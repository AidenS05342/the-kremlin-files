// Generates the character portraits in assets/portraits/ as SVG files.
//
//   node scripts/make-portraits.mjs
//
// The portraits are original, stylized vector illustrations drawn by this script for
// The Kremlin Files (2026). They are not photographs, not traced from photographs, and
// depict fictional people. Style: a sepia personnel-file photograph, head and shoulders,
// neutral background and expression. Details follow only what the story establishes
// (Volkov 38; Zaitsev 61; Rudin a senior official of twenty-six years' service; Markova
// "perhaps thirty-five", in a raincoat); everything else is deliberately plain.
// Sergei is only ever a voice on the telephone, so he has a "no photograph" card instead.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'portraits');
fs.mkdirSync(OUT, { recursive: true });

const INK = '#2f281f';
const DARK = '#4a4033';

function frame(body, { id, title }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300" width="240" height="300" overflow="hidden" role="img" aria-label="${title}">
<title>${title}</title>
<defs>
<linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8d0bd"/><stop offset="1" stop-color="#b9ae95"/></linearGradient>
<radialGradient id="skin-${id}" cx="0.45" cy="0.4" r="0.7"><stop offset="0" stop-color="#d4c3a3"/><stop offset="0.7" stop-color="#b9a47f"/><stop offset="1" stop-color="#9c8763"/></radialGradient>
<radialGradient id="vig-${id}" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a2014" stop-opacity="0.35"/></radialGradient>
<filter id="grain-${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${id.length * 7}"/><feColorMatrix values="0 0 0 0 0.18  0 0 0 0 0.14  0 0 0 0 0.09  0 0 0 0.16 0"/></filter>
</defs>
<rect width="240" height="300" fill="url(#bg-${id})"/>
<clipPath id="clip-${id}"><rect width="240" height="300"/></clipPath>
<g clip-path="url(#clip-${id})"><g transform="translate(-14 -22) scale(1.12)">
${body}
</g></g>
<rect width="240" height="300" fill="url(#vig-${id})"/>
<rect width="240" height="300" filter="url(#grain-${id})"/>
<rect x="3" y="3" width="234" height="294" fill="none" stroke="#f3eddd" stroke-width="6"/>
</svg>
`;
}

/* A head-and-shoulders figure. Options vary build, age, hair, clothing and glasses. */
function person(id, o) {
  const s = `url(#skin-${id})`;
  const hw = o.headW || 46, hh = o.headH || 58, cy = 138;
  const parts = [];
  // Shoulders and clothing
  parts.push(`<path d="M6 300 C14 252 62 226 96 220 L144 220 C178 226 226 252 234 300 Z" fill="${o.coat || DARK}"/>`);
  if (o.clothes === 'suit' || o.clothes === 'cardigan') {
    parts.push(`<path d="M98 220 L120 268 L142 220 Z" fill="#e6dfcf"/>`);
    parts.push(`<path d="M113 228 L127 228 L124 242 L131 292 L120 300 L109 292 L116 242 Z" fill="${o.tie || INK}"/>`);
    if (o.clothes === 'suit') {
      parts.push(`<path d="M96 220 L120 276 L100 300 L66 300 L80 240 Z" fill="${o.lapel || '#3b3227'}"/><path d="M144 220 L120 276 L140 300 L174 300 L160 240 Z" fill="${o.lapel || '#3b3227'}"/>`);
    } else {
      parts.push(`<path d="M92 222 L120 300 L60 300 L74 246 Z" fill="#5e5443"/><path d="M148 222 L120 300 L180 300 L166 246 Z" fill="#5e5443"/>`);
      for (let y = 262; y < 300; y += 12) parts.push(`<circle cx="${120 + (y - 250) * 0.02}" cy="${y}" r="2.2" fill="#2a241b"/>`);
    }
  } else if (o.clothes === 'blouse') {
    parts.push(`<path d="M96 220 Q120 246 144 220 L150 236 Q120 262 90 236 Z" fill="#e6dfcf"/>`);
    parts.push(`<path d="M92 228 L112 262 L96 300 L58 300 L74 244 Z" fill="${o.lapel || '#4d4335'}"/><path d="M148 228 L128 262 L144 300 L182 300 L166 244 Z" fill="${o.lapel || '#4d4335'}"/>`);
    parts.push(`<circle cx="120" cy="252" r="3.5" fill="#cfc4ad" stroke="#6b5f4b"/>`);
  } else if (o.clothes === 'raincoat') {
    parts.push(`<path d="M100 218 L120 244 L140 218 L146 232 L120 262 L94 232 Z" fill="#d8cfbb"/>`);
    parts.push(`<path d="M90 222 L118 262 L104 300 L50 300 L60 250 Z" fill="#8d8068"/><path d="M150 222 L122 262 L136 300 L190 300 L180 250 Z" fill="#8d8068"/>`);
    parts.push(`<path d="M90 222 L70 236 L84 252 Z M150 222 L170 236 L156 252 Z" fill="#7a6e58"/>`);
  }
  // Neck and ears
  parts.push(`<path d="M${120 - 16 - (o.neck || 0)} ${cy + hh - 16} L${120 - 16 - (o.neck || 0)} 226 Q120 236 ${120 + 16 + (o.neck || 0)} 226 L${120 + 16 + (o.neck || 0)} ${cy + hh - 16} Z" fill="#a8936e"/>`);
  if (!o.hideEars) parts.push(`<ellipse cx="${120 - hw - 2}" cy="${cy + 6}" rx="8" ry="14" fill="#ae9a75"/><ellipse cx="${120 + hw + 2}" cy="${cy + 6}" rx="8" ry="14" fill="#ae9a75"/>`);
  // Hair behind the head (long hair)
  if (o.hairBack) parts.push(o.hairBack);
  // Head
  const jaw = o.jaw || 0;
  parts.push(`<path d="M${120 - hw} ${cy - 6} C${120 - hw} ${cy - hh - 6} ${120 + hw} ${cy - hh - 6} ${120 + hw} ${cy - 6} C${120 + hw} ${cy + 26 + jaw} ${120 + 24 + jaw} ${cy + hh} 120 ${cy + hh} C${120 - 24 - jaw} ${cy + hh} ${120 - hw} ${cy + 26 + jaw} ${120 - hw} ${cy - 6} Z" fill="${s}"/>`);
  // Face
  const ey = cy + (o.eyeY || 0);
  parts.push(`<path d="M${97} ${ey - 13} Q107 ${ey - 17 - (o.brow || 0)} 115 ${ey - 13}" stroke="${o.browColor || INK}" stroke-width="${o.browW || 3}" fill="none" stroke-linecap="round"/>`);
  parts.push(`<path d="M${125} ${ey - 13} Q133 ${ey - 17 - (o.brow || 0)} 143 ${ey - 13}" stroke="${o.browColor || INK}" stroke-width="${o.browW || 3}" fill="none" stroke-linecap="round"/>`);
  parts.push(`<ellipse cx="106" cy="${ey}" rx="6" ry="3.2" fill="${INK}"/><ellipse cx="134" cy="${ey}" rx="6" ry="3.2" fill="${INK}"/>`);
  parts.push(`<path d="M120 ${ey + 4} Q116 ${ey + 22} 112 ${ey + 27} Q120 ${ey + 31} 128 ${ey + 27}" stroke="#7a6548" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  parts.push(`<path d="M${108 - (o.mouthW || 0)} ${ey + 42} Q120 ${ey + 45 - (o.smile || 0)} ${132 + (o.mouthW || 0)} ${ey + 42}" stroke="${o.lips || '#6b5238'}" stroke-width="${o.lipW || 2.5}" fill="none" stroke-linecap="round"/>`);
  if (o.lines) parts.push(o.lines);
  if (o.glasses) parts.push(`<g fill="none" stroke="${INK}" stroke-width="2.4"><circle cx="106" cy="${ey}" r="${o.glasses}"/><circle cx="134" cy="${ey}" r="${o.glasses}"/><path d="M${106 + o.glasses} ${ey} L${134 - o.glasses} ${ey}"/><path d="M${106 - o.glasses} ${ey - 2} L${120 - hw} ${ey - 6}"/><path d="M${134 + o.glasses} ${ey - 2} L${120 + hw} ${ey - 6}"/></g>`);
  // Hair on top
  if (o.hair) parts.push(o.hair);
  if (o.extra) parts.push(o.extra);
  return parts.join('\n');
}

const PORTRAITS = {
  volkov: {
    title: 'Andrei Nikolaevich Volkov, staff photograph (illustration)',
    draw: (id) => person(id, {
      clothes: 'suit', headW: 45, headH: 58,
      hair: `<path d="M74 130 C70 92 92 74 122 74 C152 74 170 92 166 130 C160 112 150 100 132 98 C118 104 96 100 86 106 C80 112 77 120 74 130 Z" fill="#2b241b"/><path d="M86 106 C98 96 112 94 132 98" stroke="#4a3f30" stroke-width="2" fill="none"/>`,
    }),
  },
  rudin: {
    title: 'Gennady Ivanovich Rudin, staff photograph (illustration)',
    draw: (id) => person(id, {
      clothes: 'suit', headW: 52, headH: 62, jaw: 10, neck: 6, brow: 1, browW: 4, mouthW: 2, smile: -1,
      lapel: '#332b21',
      hair: `<path d="M68 138 C64 112 70 96 80 90 C78 104 80 116 82 126 Z M172 138 C176 112 170 96 160 90 C162 104 160 116 158 126 Z" fill="#6f6553"/><path d="M80 96 C92 80 148 80 160 96 C150 88 132 86 120 87 C108 86 90 88 80 96 Z" fill="#6f6553"/>`,
      lines: `<path d="M96 ${138 + 22} Q92 ${138 + 36} 98 ${138 + 46}" stroke="#8c7756" stroke-width="2" fill="none"/><path d="M144 ${138 + 22} Q148 ${138 + 36} 142 ${138 + 46}" stroke="#8c7756" stroke-width="2" fill="none"/><path d="M100 106 Q120 102 140 106" stroke="#9b8662" stroke-width="1.6" fill="none"/>`,
    }),
  },
  belova: {
    title: 'Irina Sergeyevna Belova, staff photograph (illustration)',
    draw: (id) => person(id, {
      clothes: 'blouse', headW: 40, headH: 54, hideEars: true, browW: 2.2, brow: 2, lips: '#5f4532', lipW: 3,
      hairBack: `<path d="M68 150 C60 100 82 70 120 70 C158 70 180 100 172 150 C172 176 166 196 158 204 L148 170 L92 170 L82 204 C74 196 68 176 68 150 Z" fill="#3a3024"/>`,
      hair: `<path d="M78 132 C76 96 96 78 122 78 C148 78 166 96 162 132 C156 110 142 98 120 100 C102 100 88 110 78 132 Z" fill="#3a3024"/>`,
      extra: `<circle cx="80" cy="156" r="3" fill="#d9cfb8"/><circle cx="160" cy="156" r="3" fill="#d9cfb8"/>`,
    }),
  },
  zaitsev: {
    title: 'Pyotr Fomich Zaitsev, staff photograph (illustration)',
    draw: (id) => person(id, {
      clothes: 'cardigan', headW: 44, headH: 58, glasses: 13, browColor: '#7d7360', browW: 3.4, smile: -2,
      tie: '#3d3428',
      hair: `<path d="M74 142 C70 120 74 106 82 100 C82 112 82 124 84 136 Z M166 142 C170 120 166 106 158 100 C158 112 158 124 156 136 Z" fill="#cfc6b2"/>`,
      lines: `<path d="M100 98 Q120 94 140 98 M102 106 Q120 102 138 106" stroke="#9b8662" stroke-width="1.5" fill="none"/><path d="M96 162 Q92 172 98 182 M144 162 Q148 172 142 182" stroke="#8c7756" stroke-width="1.8" fill="none"/>`,
    }),
  },
  markova: {
    title: 'Lena Markova, press-card photograph (illustration)',
    draw: (id) => person(id, {
      clothes: 'raincoat', headW: 40, headH: 55, hideEars: true, browW: 2.2, brow: 1, lips: '#5f4532', lipW: 2.8,
      hairBack: `<path d="M70 140 C64 96 86 72 120 72 C154 72 176 96 170 140 C172 180 178 214 182 232 L150 226 L148 160 L92 160 L90 226 L58 232 C62 214 68 180 70 140 Z" fill="#2e271e"/>`,
      hair: `<path d="M78 138 C74 98 94 80 120 80 C146 80 166 98 162 138 C158 112 146 98 126 96 C118 108 100 112 84 120 C80 126 78 132 78 138 Z" fill="#2e271e"/>`,
    }),
  },
};

const sizes = {};
for (const [id, p] of Object.entries(PORTRAITS)) {
  const svg = frame(p.draw(id), { id, title: p.title });
  fs.writeFileSync(path.join(OUT, `${id}.svg`), svg);
  sizes[id] = svg.length;
}

/* Sergei: no photograph exists in the story, so the file says so. */
const none = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300" width="240" height="300" role="img" aria-label="No photograph on file">
<title>No photograph on file</title>
<rect width="240" height="300" fill="#d8d0bd"/>
<rect x="3" y="3" width="234" height="294" fill="none" stroke="#f3eddd" stroke-width="6"/>
<rect x="34" y="40" width="172" height="220" fill="none" stroke="#8c7f66" stroke-width="2" stroke-dasharray="8 6"/>
<path d="M78 128c0-6 12-10 42-10s42 4 42 10l-3 8c-1 2-3 3-6 2l-11-3c-2-1-3-2-3-5v-4c-12-2-26-2-38 0v4c0 3-1 4-3 5l-11 3c-3 1-5 0-6-2z M90 146c3-5 12-7 30-7s27 2 30 7l12 30c1 3-1 6-4 6H82c-3 0-5-3-4-6z" fill="#8c7f66"/>
<text x="120" y="216" text-anchor="middle" font-family="PT Sans Narrow, Arial Narrow, sans-serif" font-size="20" font-weight="700" fill="#5e5443" letter-spacing="2">ФОТО НЕТ</text>
<text x="120" y="238" text-anchor="middle" font-family="PT Sans Narrow, Arial Narrow, sans-serif" font-size="13" fill="#5e5443" letter-spacing="1">no photograph on file</text>
</svg>
`;
fs.writeFileSync(path.join(OUT, 'no-photo.svg'), none);
sizes['no-photo'] = none.length;
console.log(sizes, 'total', Object.values(sizes).reduce((a, b) => a + b, 0));
