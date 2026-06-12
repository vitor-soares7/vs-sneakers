// Gera uma imagem de placeholder SVG 100% local (data-URI), sem nenhuma
// chamada externa em runtime. Cada marca tem sua paleta de cores.

const brandColors: Record<string, [string, string]> = {
  Nike: ['#ff5a1f', '#16181d'],
  Adidas: ['#0a84ff', '#16181d'],
  Converse: ['#e63946', '#16181d'],
  Vans: ['#e0a800', '#16181d'],
  Puma: ['#2ecc71', '#16181d'],
  'New Balance': ['#9b5de5', '#16181d'],
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function placeholderImage(name: string, brand: string): string {
  const [c1, c2] = brandColors[brand] ?? ['#ff5a1f', '#16181d'];
  const initial = escapeXml((brand || '?').trim().charAt(0).toUpperCase());
  const safeName = escapeXml(name);
  const safeBrand = escapeXml((brand || '').toUpperCase());

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'>
  <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
    <stop offset='0' stop-color='${c1}'/><stop offset='1' stop-color='${c2}'/>
  </linearGradient></defs>
  <rect width='300' height='300' fill='url(#g)'/>
  <circle cx='150' cy='122' r='58' fill='#ffffff' fill-opacity='0.15'/>
  <text x='150' y='146' font-family='Segoe UI, Arial, sans-serif' font-size='64' font-weight='800' fill='#ffffff' text-anchor='middle'>${initial}</text>
  <text x='150' y='214' font-family='Segoe UI, Arial, sans-serif' font-size='19' font-weight='700' fill='#ffffff' text-anchor='middle'>${safeName}</text>
  <text x='150' y='242' font-family='Segoe UI, Arial, sans-serif' font-size='12' letter-spacing='2' fill='#ffffff' fill-opacity='0.8' text-anchor='middle'>${safeBrand}</text>
</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
