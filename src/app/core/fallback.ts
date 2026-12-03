/**
 * Returns an inline SVG data URI used when a remote product photo fails.
 * Keeps the layout intact without shipping binary assets.
 */
export function fallbackImage(label: string): string {
  const safe = (label || 'Instrument')
    .replace(/[<>&"']/g, '')
    .slice(0, 42)
    .toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <rect width="800" height="1000" fill="#e6dfd0"/>
  <rect x="28" y="28" width="744" height="944" fill="none" stroke="#17160f" stroke-width="2"/>
  <line x1="28" y1="820" x2="772" y2="820" stroke="#17160f" stroke-width="2"/>
  <text x="56" y="870" font-family="monospace" font-size="22" fill="#514e42" letter-spacing="4">OCTAVE ROOM</text>
  <text x="56" y="790" font-family="Georgia, serif" font-size="46" fill="#17160f">${safe}</text>
  <rect x="56" y="56" width="72" height="72" fill="#c2451c"/>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
