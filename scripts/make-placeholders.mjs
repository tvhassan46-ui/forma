import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outDir = join(process.cwd(), 'public', 'images', 'products');
await mkdir(outDir, { recursive: true });

const stroke = '#6E5C4B';
const fill = '#E4DBCF';

const art = {
  'sora-lounge-chair': `
    <path d="M330 850 L300 1080 M690 850 L720 1080 M365 975 L655 975" fill="none"/>
    <rect x="320" y="520" width="360" height="220" rx="70" fill="${fill}" transform="rotate(-8 500 630)"/>
    <rect x="345" y="740" width="340" height="130" rx="55" fill="${fill}" transform="rotate(-4 515 805)"/>
    <path d="M280 760 C250 760 250 700 290 690 L330 680 M740 710 C770 700 770 650 730 640 L690 630" fill="none"/>`,
  'milo-coffee-table': `
    <ellipse cx="500" cy="690" rx="330" ry="95" fill="${fill}"/>
    <ellipse cx="500" cy="660" rx="330" ry="95" fill="none"/>
    <path d="M330 745 L310 1035 M640 770 L670 1035 M490 790 L500 1040" fill="none" stroke-width="22"/>
    <ellipse cx="500" cy="1060" rx="310" ry="42" fill="none" opacity=".35"/>`,
  'lune-pendant-light': `
    <path d="M500 180 L500 590" fill="none"/>
    <circle cx="500" cy="720" r="150" fill="${fill}"/>
    <circle cx="500" cy="720" r="150" fill="none"/>
    <ellipse cx="500" cy="715" rx="235" ry="62" fill="none" stroke-width="14"/>
    <path d="M420 250 L580 250 M455 210 L545 210" fill="none" stroke-width="12"/>`,
  'ari-ceramic-vase': `
    <path d="M430 480 C405 530 365 610 365 720 C365 870 430 1010 500 1010 C570 1010 635 870 635 720 C635 610 595 530 570 480 L575 400 L425 400 Z" fill="${fill}"/>
    <path d="M418 400 L582 400" fill="none" stroke-width="14"/>`,
  'atlas-modular-sofa': `
    <rect x="170" y="620" width="660" height="260" rx="38" fill="${fill}"/>
    <rect x="195" y="440" width="210" height="230" rx="36" fill="${fill}"/>
    <rect x="395" y="425" width="210" height="245" rx="36" fill="${fill}"/>
    <rect x="595" y="440" width="210" height="230" rx="36" fill="${fill}"/>
    <rect x="130" y="600" width="100" height="300" rx="36" fill="${fill}"/>
    <rect x="770" y="600" width="100" height="300" rx="36" fill="${fill}"/>
    <path d="M170 900 L830 900 M225 900 L225 955 M775 900 L775 955" fill="none" stroke-width="14"/>`,
  'noma-dining-table': `
    <ellipse cx="500" cy="560" rx="365" ry="88" fill="${fill}"/>
    <path d="M320 630 L300 960 L380 1040 L420 630 M680 630 L700 960 L620 1040 L580 630" fill="none" stroke-width="12"/>
    <path d="M285 980 L715 980" fill="none" opacity=".35"/>`,
  'halo-floor-lamp': `
    <path d="M420 560 L585 560 L620 760 L385 760 Z" fill="${fill}"/>
    <path d="M500 760 L500 1025 M360 1055 C360 1010 640 1010 640 1055 Z" fill="none" stroke-width="12"/>
    <path d="M430 560 C430 505 570 505 570 560" fill="none"/>`,
  'riad-storage-cabinet': `
    <rect x="185" y="530" width="630" height="360" rx="12" fill="${fill}"/>
    <path d="M500 545 L500 875 M225 760 L775 760" fill="none" stroke-width="10"/>
    <g fill="none" stroke-width="6" opacity=".7">
      <path d="M250 555 L250 745 M280 555 L280 745 M310 555 L310 745 M340 555 L340 745 M370 555 L370 745 M400 555 L400 745 M430 555 L430 745 M460 555 L460 745"/>
      <path d="M540 555 L540 745 M570 555 L570 745 M600 555 L600 745 M630 555 L630 745 M660 555 L660 745 M690 555 L690 745 M720 555 L720 745 M750 555 L750 745"/>
      <path d="M250 785 L250 865 M280 785 L280 865 M310 785 L310 865 M340 785 L340 865 M370 785 L370 865 M400 785 L400 865 M430 785 L430 865 M460 785 L460 865"/>
      <path d="M540 785 L540 865 M570 785 L570 865 M600 785 L600 865 M630 785 L630 865 M660 785 L660 865 M690 785 L690 865 M720 785 L720 865 M750 785 L750 865"/>
    </g>
    <path d="M230 890 L230 1000 M770 890 L770 1000" fill="none" stroke-width="18"/>`,
  'onda-platform-bed': `
    <rect x="150" y="720" width="700" height="160" rx="14" fill="${fill}"/>
    <rect x="135" y="850" width="730" height="55" rx="10" fill="none"/>
    <rect x="190" y="600" width="290" height="160" rx="36" fill="${fill}"/>
    <rect x="210" y="500" width="250" height="150" rx="50" fill="none"/>
    <path d="M510 720 L510 600 C510 520 680 520 680 600 L680 720" fill="${fill}"/>
    <path d="M190 905 L190 985 M840 905 L840 985" fill="none" stroke-width="14"/>`,
  'terra-bowl-set': `
    <path d="M250 780 C250 900 360 970 470 970 C580 970 690 900 690 780 Z" fill="${fill}"/>
    <ellipse cx="470" cy="780" rx="220" ry="48" fill="none"/>
    <path d="M330 640 C330 735 420 795 505 795 C590 795 680 735 680 640 Z" fill="${fill}"/>
    <ellipse cx="505" cy="640" rx="175" ry="38" fill="none"/>
    <path d="M400 520 C400 590 465 630 530 630 C595 630 660 590 660 520 Z" fill="${fill}"/>
    <ellipse cx="530" cy="520" rx="130" ry="28" fill="none"/>`,
  'zellige-side-table': `
    <ellipse cx="500" cy="610" rx="235" ry="65" fill="${fill}"/>
    <path d="M420 690 L420 1000 L580 1000 L580 690" fill="none" stroke-width="12"/>
    <path d="M500 690 L500 1040 M420 880 L580 880 M390 1040 L610 1040" fill="none" stroke-width="12"/>
    <path d="M420 760 L580 900 M580 760 L420 900" fill="none" opacity=".45"/>`,
};

for (const [slug, shapes] of Object.entries(art)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1250" role="img">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F3F0EA"/>
      <stop offset=".55" stop-color="#EBE6DD"/>
      <stop offset="1" stop-color="#DDD5C8"/>
    </linearGradient>
    <radialGradient id="light" cx=".35" cy=".2" r=".8">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity=".75"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>
  <rect width="1000" height="1250" fill="url(#bg)"/>
  <rect width="1000" height="1250" fill="url(#light)"/>
  <rect width="1000" height="1250" filter="url(#grain)" opacity=".06"/>
  <rect x="58" y="58" width="884" height="1134" fill="none" stroke="#292A27" stroke-opacity=".09"/>
  <ellipse cx="500" cy="1050" rx="330" ry="46" fill="#292A27" opacity=".08"/>
  <g fill="none" stroke="${stroke}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".8">${shapes}</g>
</svg>`;
  await writeFile(join(outDir, `${slug}.svg`), svg, 'utf8');
}
console.log(`Created ${Object.keys(art).length} placeholder illustrations.`);
