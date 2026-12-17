// Placeholder SVG generators for TV reference and screen examples inside Showcase.

export function renderTvSceneSvg(id: string, shift = 0): string {
  return (
    `<svg class="ae-tv-art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
    `<defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2550"/><stop offset=".6" stop-color="#4A2A5E"/><stop offset="1" stop-color="#8A4A5E"/></linearGradient></defs>` +
    `<rect width="1600" height="900" fill="url(#sky-${id})"/>` +
    `<circle cx="${1100 - shift}" cy="560" r="70" fill="#FBD38D" opacity=".9"/>` +
    `<path d="M0 640 L260 470 L420 580 L640 400 L860 600 L1040 500 L1260 620 L1440 520 L1600 600 V900 H0Z" fill="#1E2346"/>` +
    `<path d="M0 740 L200 640 L460 720 L700 610 L960 730 L1200 660 L1600 760 V900 H0Z" fill="#12152E"/>` +
    `<path d="M0 820 L300 780 L700 830 L1100 790 L1600 840 V900 H0Z" fill="#090B1A"/></svg>`
  );
}

export function renderPlaceholderQrContent(code: string): string {
  const size = 29;
  const cells: string[] = [];
  const finder = (x: number, y: number): void => {
    cells.push(
      `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z" fill-rule="evenodd"/>`,
    );
  };
  let seed = [...code].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7) >>> 0;
  const nextRand = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inFinder = (x < 8 && y < 8) || (x > size - 9 && y < 8) || (x < 8 && y > size - 9);
      if (!inFinder && nextRand() < 0.48) {
        cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
      }
    }
  }
  finder(0, 0);
  finder(size - 7, 0);
  finder(0, size - 7);
  return `<g fill="#0B0D17">${cells.join("")}</g>`;
}
