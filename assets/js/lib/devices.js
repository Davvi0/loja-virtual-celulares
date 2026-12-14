/**
 * Renders vetoriais de produtos (SVG gerado em tempo de execução).
 * Servem como "fotografia de estúdio" ilustrativa enquanto a loja não
 * fornece fotos reais — e reagem à cor escolhida pelo cliente.
 * Peso zero de rede, nitidez infinita em qualquer densidade de tela.
 */

let uid = 0;

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

/** Mistura um hex com branco (amt>0) ou preto (amt<0). */
export function shade(hex, amt) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function luminance(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function defs(id, c) {
  const L = luminance(c);
  return `
  <defs>
    <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${shade(c, 0.28)}"/>
      <stop offset=".45" stop-color="${c}"/>
      <stop offset="1" stop-color="${shade(c, -0.32)}"/>
    </linearGradient>
    <linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${shade(c, -0.35)}"/>
      <stop offset=".08" stop-color="${shade(c, 0.4)}"/>
      <stop offset=".5" stop-color="${shade(c, -0.1)}"/>
      <stop offset=".92" stop-color="${shade(c, 0.3)}"/>
      <stop offset="1" stop-color="${shade(c, -0.4)}"/>
    </linearGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2=".7">
      <stop offset="0" stop-color="#fff" stop-opacity="${L > 0.6 ? 0.55 : 0.32}"/>
      <stop offset=".35" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".7" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#fff" stop-opacity=".08"/>
    </linearGradient>
    <radialGradient id="${id}l" cx=".38" cy=".35" r=".7">
      <stop offset="0" stop-color="#3b4a66"/>
      <stop offset=".35" stop-color="#0b0e16"/>
      <stop offset="1" stop-color="#000"/>
    </radialGradient>
    <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${shade(c, 0.35)}"/>
      <stop offset="1" stop-color="${shade(c, -0.55)}"/>
    </linearGradient>
    <radialGradient id="${id}s" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#000" stop-opacity=".55"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}w" x1="0" y1="0" x2=".6" y2="1">
      <stop offset="0" stop-color="${shade(c, 0.15)}"/>
      <stop offset=".55" stop-color="${shade(c, -0.45)}"/>
      <stop offset="1" stop-color="#07070a"/>
    </linearGradient>
  </defs>`;
}

const shadow = (id, cy = 578, rx = 105) => `<ellipse cx="150" cy="${cy}" rx="${rx}" ry="11" fill="url(#${id}s)"/>`;

function lens(id, x, y, r) {
  return `
  <circle cx="${x}" cy="${y}" r="${r + 3}" fill="url(#${id}r)"/>
  <circle cx="${x}" cy="${y}" r="${r}" fill="#111214"/>
  <circle cx="${x}" cy="${y}" r="${r * 0.68}" fill="url(#${id}l)"/>
  <circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="#05060a"/>
  <circle cx="${x - r * 0.28}" cy="${y - r * 0.3}" r="${r * 0.14}" fill="#fff" opacity=".55"/>`;
}

function phoneBody(id, c) {
  return `
  ${shadow(id)}
  <rect x="34" y="16" width="232" height="552" rx="50" fill="url(#${id}f)"/>
  <rect x="40" y="22" width="220" height="540" rx="45" fill="url(#${id}b)"/>
  <rect x="40" y="22" width="220" height="540" rx="45" fill="url(#${id}g)"/>
  <rect x="40.75" y="22.75" width="218.5" height="538.5" rx="44.5" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/>
  <rect x="30" y="140" width="5" height="34" rx="2" fill="${shade(c, -0.3)}"/>
  <rect x="30" y="190" width="5" height="58" rx="2" fill="${shade(c, -0.3)}"/>
  <rect x="30" y="258" width="5" height="58" rx="2" fill="${shade(c, -0.3)}"/>
  <rect x="265" y="200" width="5" height="86" rx="2" fill="${shade(c, -0.3)}"/>`;
}

const RENDERERS = {
  "iphone-pro"(id, c, view) {
    if (view === "front") return front(id, c);
    return `${phoneBody(id, c)}
    <rect x="56" y="38" width="122" height="128" rx="34" fill="${shade(c, -0.12)}" opacity=".9"/>
    <rect x="56.75" y="38.75" width="120.5" height="126.5" rx="33.5" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/>
    ${lens(id, 89, 72, 23)}${lens(id, 89, 132, 23)}${lens(id, 145, 102, 23)}
    <circle cx="146" cy="56" r="7" fill="#f6efd9"/><circle cx="146" cy="56" r="4" fill="#fff8e6"/>
    <circle cx="146" cy="148" r="6.5" fill="#15161a"/>`;
  },
  iphone(id, c, view) {
    if (view === "front") return front(id, c);
    return `${phoneBody(id, c)}
    <rect x="60" y="40" width="60" height="114" rx="30" fill="${shade(c, -0.1)}"/>
    <rect x="60.75" y="40.75" width="58.5" height="112.5" rx="29.25" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.5"/>
    ${lens(id, 90, 70, 20)}${lens(id, 90, 124, 20)}
    <circle cx="140" cy="66" r="6" fill="#f6efd9"/>`;
  },
  android(id, c, view) {
    if (view === "front") return front(id, c, true);
    return `${phoneBody(id, c)}
    <rect x="70" y="42" width="160" height="150" rx="40" fill="${shade(c, -0.18)}"/>
    <rect x="70.75" y="42.75" width="158.5" height="148.5" rx="39.25" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.5"/>
    ${lens(id, 112, 88, 26)}${lens(id, 188, 88, 20)}${lens(id, 112, 150, 17)}
    <circle cx="188" cy="150" r="8" fill="#f6efd9"/>
    <text x="150" y="530" text-anchor="middle" font-family="Inter, sans-serif" font-size="9" letter-spacing="3" fill="#fff" opacity=".45">5G</text>`;
  },
  watch(id, c) {
    const band = shade(c, -0.25);
    return `${shadow(id, 572, 70)}
    <rect x="104" y="20" width="92" height="190" rx="22" fill="${band}"/>
    <rect x="104" y="20" width="92" height="190" rx="22" fill="url(#${id}g)" opacity=".6"/>
    <rect x="104" y="350" width="92" height="210" rx="22" fill="${band}"/>
    <circle cx="150" cy="470" r="4" fill="#000" opacity=".3"/><circle cx="150" cy="500" r="4" fill="#000" opacity=".3"/><circle cx="150" cy="530" r="4" fill="#000" opacity=".3"/>
    <rect x="70" y="170" width="160" height="200" rx="52" fill="url(#${id}f)"/>
    <rect x="76" y="176" width="148" height="188" rx="47" fill="#050506"/>
    <rect x="86" y="186" width="128" height="168" rx="38" fill="url(#${id}w)" opacity=".55"/>
    <circle cx="150" cy="270" r="46" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="7"/>
    <circle cx="150" cy="270" r="46" fill="none" stroke="#d8bd92" stroke-width="7" stroke-linecap="round" stroke-dasharray="210 400" transform="rotate(-90 150 270)"/>
    <text x="150" y="279" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="28" fill="#fff">10:09</text>
    <rect x="228" y="224" width="12" height="40" rx="5" fill="${shade(c, -0.15)}"/>
    <rect x="229" y="280" width="7" height="34" rx="3" fill="${shade(c, -0.25)}"/>
    <rect x="70" y="170" width="160" height="200" rx="52" fill="url(#${id}g)"/>`;
  },
  earbuds(id, c) {
    const bud = (x, y, rot) => `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="-11" y="10" width="22" height="88" rx="11" fill="url(#${id}b)"/>
      <ellipse cx="0" cy="0" rx="30" ry="28" fill="url(#${id}b)"/>
      <ellipse cx="-8" cy="-4" rx="16" ry="14" fill="${shade(c, -0.55)}" opacity=".55"/>
      <ellipse cx="0" cy="0" rx="30" ry="28" fill="url(#${id}g)"/>
      <rect x="-4" y="80" width="8" height="12" rx="3" fill="${shade(c, -0.3)}"/>
    </g>`;
    return `${shadow(id, 520, 110)}
    ${bud(108, 120, -18)}${bud(196, 150, 16)}
    <rect x="52" y="290" width="196" height="216" rx="68" fill="url(#${id}b)"/>
    <rect x="52" y="290" width="196" height="216" rx="68" fill="url(#${id}g)"/>
    <path d="M54 358 H246" stroke="${shade(c, -0.25)}" stroke-width="2"/>
    <circle cx="150" cy="392" r="4" fill="#7ee08f"/>
    <rect x="132" y="490" width="36" height="8" rx="4" fill="${shade(c, -0.35)}"/>`;
  },
  headphones(id, c) {
    return `${shadow(id, 560, 120)}
    <path d="M70 330 C 60 110, 240 110, 230 330" fill="none" stroke="${shade(c, -0.3)}" stroke-width="26" stroke-linecap="round"/>
    <path d="M70 330 C 60 110, 240 110, 230 330" fill="none" stroke="${shade(c, 0.25)}" stroke-width="6" stroke-linecap="round" opacity=".5"/>
    <rect x="34" y="290" width="84" height="170" rx="40" fill="url(#${id}b)"/>
    <rect x="182" y="290" width="84" height="170" rx="40" fill="url(#${id}b)"/>
    <rect x="96" y="306" width="22" height="138" rx="11" fill="${shade(c, -0.45)}"/>
    <rect x="182" y="306" width="22" height="138" rx="11" fill="${shade(c, -0.45)}"/>
    <rect x="34" y="290" width="84" height="170" rx="40" fill="url(#${id}g)"/>
    <rect x="182" y="290" width="84" height="170" rx="40" fill="url(#${id}g)"/>`;
  },
  charger(id, c) {
    return `${shadow(id, 560, 90)}
    <path d="M150 270 C 150 360, 60 360, 80 450 S 230 470, 210 540" fill="none" stroke="${shade(c, -0.08)}" stroke-width="10" stroke-linecap="round"/>
    <rect x="124" y="250" width="52" height="34" rx="10" fill="${shade(c, -0.1)}"/>
    <rect x="122" y="88" width="12" height="40" rx="6" fill="#bfc3c7"/>
    <rect x="166" y="88" width="12" height="40" rx="6" fill="#bfc3c7"/>
    <rect x="80" y="120" width="140" height="140" rx="22" fill="url(#${id}b)"/>
    <rect x="80" y="120" width="140" height="140" rx="22" fill="url(#${id}g)"/>
    <rect x="80.75" y="120.75" width="138.5" height="138.5" rx="21.25" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="1.5"/>`;
  },
  case(id, c) {
    return `${shadow(id)}
    <rect x="36" y="18" width="228" height="548" rx="50" fill="${c}" fill-opacity=".32" stroke="${shade(c, 0.4)}" stroke-width="3"/>
    <rect x="46" y="28" width="208" height="528" rx="42" fill="#fff" fill-opacity=".06"/>
    <rect x="52" y="34" width="130" height="136" rx="36" fill="#0d0d10" fill-opacity=".75"/>
    <circle cx="150" cy="340" r="66" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5"/>
    <rect x="146" y="412" width="8" height="34" rx="3" fill="#fff" fill-opacity=".7"/>
    <rect x="36" y="18" width="228" height="548" rx="50" fill="url(#${id}g)"/>`;
  },
  powerbank(id, c) {
    return `${shadow(id, 470, 95)}
    <rect x="66" y="150" width="168" height="300" rx="38" fill="url(#${id}b)"/>
    <circle cx="150" cy="300" r="62" fill="none" stroke="${shade(c, -0.2)}" stroke-width="3"/>
    <circle cx="128" cy="420" r="3.5" fill="#7ee08f"/><circle cx="142" cy="420" r="3.5" fill="#7ee08f"/><circle cx="156" cy="420" r="3.5" fill="#7ee08f"/><circle cx="170" cy="420" r="3.5" fill="${shade(c, -0.25)}"/>
    <rect x="66" y="150" width="168" height="300" rx="38" fill="url(#${id}g)"/>`;
  },
  perfume(id, c) {
    return `${shadow(id, 548, 100)}
    <rect x="66" y="230" width="168" height="310" rx="28" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
    <rect x="76" y="300" width="148" height="230" rx="20" fill="url(#${id}b)" opacity=".9"/>
    <rect x="96" y="380" width="108" height="64" rx="4" fill="#f6efe3" opacity=".92"/>
    <text x="150" y="408" text-anchor="middle" font-family="Inter, sans-serif" font-size="20" fill="#1a1a1a">Parfum</text>
    <text x="150" y="428" text-anchor="middle" font-family="Inter, sans-serif" font-size="7" letter-spacing="2" fill="#1a1a1a" opacity=".6">EAU DE PARFUM</text>
    <rect x="128" y="196" width="44" height="40" rx="6" fill="#d8bd92"/>
    <rect x="104" y="96" width="92" height="104" rx="12" fill="#121214"/>
    <rect x="104" y="96" width="92" height="104" rx="12" fill="url(#${id}g)"/>
    <rect x="66" y="230" width="168" height="310" rx="28" fill="url(#${id}g)"/>`;
  },
};

function front(id, c, android = false) {
  return `${shadow(id)}
  <rect x="34" y="16" width="232" height="552" rx="50" fill="url(#${id}f)"/>
  <rect x="39" y="21" width="222" height="542" rx="46" fill="#050506"/>
  <clipPath id="${id}c"><rect x="47" y="29" width="206" height="526" rx="39"/></clipPath>
  <rect x="47" y="29" width="206" height="526" rx="39" fill="url(#${id}w)"/>
  <g clip-path="url(#${id}c)">
    <circle cx="230" cy="470" r="160" fill="${shade(c, 0.3)}" opacity=".25"/>
    <circle cx="60" cy="150" r="120" fill="${shade(c, 0.5)}" opacity=".18"/>
  </g>
  ${android
    ? `<circle cx="150" cy="50" r="8" fill="#000"/>`
    : `<rect x="112" y="40" width="76" height="22" rx="11" fill="#000"/>`}
  <text x="150" y="150" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="64" letter-spacing="-2" fill="#fff" opacity=".92">9:41</text>
  <text x="150" y="104" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" fill="#fff" opacity=".7">terça-feira, 9 de dezembro</text>
  <rect x="114" y="538" width="72" height="5" rx="2.5" fill="#fff" opacity=".8"/>
  <rect x="34" y="16" width="232" height="552" rx="50" fill="url(#${id}g)" opacity=".5"/>`;
}

/**
 * @param {string} kind   tipo do render (ver RENDERERS)
 * @param {string} color  hex
 * @param {{view?: "back"|"front", label?: string, className?: string}} opts
 */
export function renderDevice(kind, color = "#8a8a8a", opts = {}) {
  const id = `d${++uid}`;
  const fn = RENDERERS[kind] || RENDERERS.iphone;
  const label = opts.label ? `role="img" aria-label="${opts.label}"` : `aria-hidden="true"`;
  return `<svg class="device ${opts.className || ""}" viewBox="0 0 300 600" preserveAspectRatio="xMidYMid meet" ${label} focusable="false">${defs(id, color)}${fn(id, color, opts.view)}</svg>`;
}

export const hasFrontView = (kind) => ["iphone", "iphone-pro", "android"].includes(kind);

/**
 * URL otimizada de uma foto. Aceita id do Unsplash ("photo-…") — servido
 * já recortado, em WebP/AVIF conforme o navegador — ou caminho local.
 */
export function photoURL(ref, w = 800, h = Math.round(w * 1.25)) {
  if (!ref.startsWith("photo-")) return ref;
  return `https://images.unsplash.com/${ref}?auto=format&fit=crop&w=${w}&h=${h}&q=78`;
}

export function photoTag(ref, { alt = "", eager = false, sizes = "(max-width: 860px) 70vw, 30vw", ratio = 1.25, className = "" } = {}) {
  const local = !ref.startsWith("photo-");
  const srcset = local ? "" : `srcset="${[400, 700, 1000, 1400].map((w) => `${photoURL(ref, w, Math.round(w * ratio))} ${w}w`).join(", ")}" sizes="${sizes}"`;
  return `<img class="photo ${className}" src="${photoURL(ref, 800, Math.round(800 * ratio))}" ${srcset} alt="${alt}" loading="${eager ? "eager" : "lazy"}" ${eager ? 'fetchpriority="high"' : ""} decoding="async" width="800" height="${Math.round(800 * ratio)}">`;
}

/** Mídia do produto: foto (quando existe) ou render vetorial de reserva. */
export function productMedia(p, colorId, opts = {}) {
  const color = p.colors.find((c) => c.id === colorId) || p.colors[0];
  const idx = opts.photoIndex || 0;
  if (p.photos?.length) {
    return photoTag(p.photos[idx] || p.photos[0], { alt: opts.label || `${p.name} — foto ilustrativa`, eager: opts.eager, sizes: opts.sizes, ratio: opts.ratio || 1.25 });
  }
  return renderDevice(p.render, color.hex, { ...opts, view: opts.view || "back" });
}

export { clamp };
