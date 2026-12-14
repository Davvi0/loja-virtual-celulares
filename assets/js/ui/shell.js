/**
 * "Casca" do site: aviso de demo, header, menu mobile, dock inferior,
 * sacola, busca global, footer, toast e animações de entrada.
 * Cada página chama initShell() uma vez.
 */
import { STORE, CATEGORIES } from "../config.js";
import { PRODUCTS, productById } from "../data/products.js";
import { cart } from "../lib/cart.js";
import { renderDevice, productMedia, photoTag } from "../lib/devices.js";
import { $, $$, esc, icon, money, norm, waLink, debounce } from "../lib/util.js";

const NAV = [
  { href: "index.html", label: "Início", key: "home" },
  { href: "catalogo.html", label: "Catálogo", key: "catalog" },
  { href: "assistencia.html", label: "Assistência", key: "service" },
  { href: "sobre.html", label: "Sobre a Prime Cell", key: "about" },
];

export const brandMark = `<svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19.25" fill="#141416" stroke="#d8bd92" stroke-opacity=".55" stroke-width="1"/><path d="M15.5 28V12h5.2a4.6 4.6 0 0 1 0 9.2h-5.2" fill="none" stroke="#f1dcb6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M24.6 10.4c.6-1.3 1.7-2.1 3-2.3-.2 1.4-1.2 2.4-3 2.3Z" fill="#d8bd92"/></svg>`;

function headerHTML(page) {
  return `
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="site-header" id="site-header">
    <div class="wrap site-header__in">
      <a class="brand" href="index.html" aria-label="Prime Cell — página inicial">
        ${brandMark}
        <span class="brand__word"><b>PRIME</b><small>CELL</small></span>
      </a>
      <nav class="nav" aria-label="Principal">
        ${NAV.map((n) => `<a href="${n.href}" ${n.key === page ? 'aria-current="page"' : ""}>${n.label}</a>`).join("")}
      </nav>
      <div class="header-actions">
        <button class="icon-btn" type="button" data-open-search aria-label="Buscar produtos">${icon.search}</button>
        <a class="icon-btn hide-m" href="${STORE.instagramUrl}" target="_blank" rel="noopener" aria-label="Instagram da Prime Cell">${icon.ig}</a>
        <button class="icon-btn" type="button" data-open-bag aria-label="Abrir sacola">${icon.bag}<span class="bag-count" data-bag-count>0</span></button>
        <button class="icon-btn menu-btn" type="button" data-open-menu aria-label="Abrir menu" aria-expanded="false" aria-controls="mobile-menu">${icon.menu}</button>
      </div>
    </div>
  </header>`;
}

function mobileMenuHTML(page) {
  return `
  <div class="mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
    <button class="icon-btn mobile-menu__close" type="button" data-close-menu aria-label="Fechar menu">${icon.close}</button>
    <nav aria-label="Menu mobile">
      ${NAV.map((n, i) => `<a href="${n.href}" style="--i:${i}" ${n.key === page ? 'aria-current="page"' : ""}>${n.label}<small>0${i + 1}</small></a>`).join("")}
    </nav>
    <div class="mobile-menu__foot">
      <a class="btn btn--wa btn--block" href="${waLink("Olá, Prime Cell! Vim pelo site.")}" target="_blank" rel="noopener">${icon.wa} Falar no WhatsApp</a>
      <a class="btn btn--ghost btn--block" href="${STORE.instagramUrl}" target="_blank" rel="noopener">${icon.ig} @${STORE.instagram}</a>
    </div>
  </div>`;
}

function dockHTML(page) {
  const cur = (k) => (k === page ? 'aria-current="page"' : "");
  return `
  <nav class="dock" aria-label="Navegação rápida">
    <a href="index.html" ${cur("home")}>${icon.home}<span>Início</span></a>
    <a href="catalogo.html" ${cur("catalog")}>${icon.grid}<span>Catálogo</span></a>
    <a class="dock__wa" href="${waLink("Olá, Prime Cell! Vim pelo site.")}" target="_blank" rel="noopener" aria-label="WhatsApp"><span class="ic">${icon.wa}</span></a>
    <a href="assistencia.html" ${cur("service")}>${icon.wrench}<span>Assistência</span></a>
    <button type="button" data-open-bag>${icon.bag}<span>Sacola</span><span class="bag-count" data-bag-count>0</span></button>
  </nav>`;
}

function overlaysHTML() {
  return `
  <div class="scrim" data-scrim></div>
  <aside class="drawer" id="bag" role="dialog" aria-modal="true" aria-labelledby="bag-title">
    <div class="drawer__head">
      <h2 id="bag-title">Sacola <span class="serif muted" data-bag-n></span></h2>
      <button class="icon-btn" type="button" data-close-bag aria-label="Fechar sacola">${icon.close}</button>
    </div>
    <div class="drawer__body" data-bag-body></div>
    <div class="drawer__foot" data-bag-foot></div>
  </aside>

  <div class="search" id="search" role="dialog" aria-modal="true" aria-label="Buscar produtos">
    <div class="search__bar">
      ${icon.search}
      <label for="search-input" class="sr-only">Buscar produtos</label>
      <input id="search-input" type="search" placeholder="O que você procura?" autocomplete="off" spellcheck="false">
      <button class="icon-btn" type="button" data-close-search aria-label="Fechar busca">${icon.close}</button>
    </div>
    <div class="search__results" data-search-results aria-live="polite"></div>
  </div>

  <div class="toast" role="status" aria-live="polite" data-toast><span data-toast-text></span><button type="button" data-open-bag>Ver sacola</button></div>`;
}

function footerHTML() {
  return `
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-top">
        <div>
          <p class="footer-lead">Prime Cell</p><p class="muted" style="margin-top:.5rem">Loja especializada em iPhones.</p>
          <div class="socials">
            <a href="${STORE.instagramUrl}" target="_blank" rel="noopener" aria-label="Instagram">${icon.ig}</a>
            <a href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon.wa}</a>
          </div>
        </div>
        <div>
          <h3>Loja</h3>
          <ul>
            ${CATEGORIES.slice(0, 5).map((c) => `<li><a href="catalogo.html?cat=${c.id}">${c.label}</a></li>`).join("")}
          </ul>
        </div>
        <div>
          <h3>PRIME</h3>
          <ul>
            <li><a href="assistencia.html">Assistência técnica</a></li>
            <li><a href="assistencia.html#orcamento">Pedir orçamento</a></li>
            <li><a href="sobre.html">Sobre nós</a></li>
            <li><a href="sobre.html#visite">Loja física</a></li>
          </ul>
        </div>
        <div>
          <h3>Contato</h3>
          <ul>
            <li><a href="${waLink()}" target="_blank" rel="noopener">WhatsApp ${STORE.whatsappDisplay}</a></li>
            <li><a href="${STORE.instagramUrl}" target="_blank" rel="noopener">@${STORE.instagram}</a></li>
            <li><span class="muted">${STORE.address ? esc(STORE.address) : "Endereço pelo WhatsApp"}</span></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Prime Cell. Todos os direitos reservados.</span>
        <span>Versão de demonstração: preços e estoque são ilustrativos. Fotos: Unsplash.</span>
      </div>
    </div>
  </footer>`;
}

/* ------------------------------------------------------------------ */
/* Camadas modais (menu, sacola, busca) com gestão de foco             */
/* ------------------------------------------------------------------ */
let lastFocus = null;
const openLayers = new Set();

function lockScroll(on) {
  document.documentElement.style.overflow = on ? "hidden" : "";
}

function openLayer(el, focusEl) {
  lastFocus = document.activeElement;
  el.classList.add("is-open");
  openLayers.add(el);
  lockScroll(true);
  requestAnimationFrame(() => (focusEl || el.querySelector("button, a, input"))?.focus({ preventScroll: true }));
}
function closeLayer(el) {
  if (!openLayers.has(el)) return;
  el.classList.remove("is-open");
  openLayers.delete(el);
  if (!openLayers.size) lockScroll(false);
  lastFocus?.focus?.({ preventScroll: true });
}
function trapFocus(e) {
  const layer = [...openLayers].pop();
  if (!layer || e.key !== "Tab") return;
  const f = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', layer).filter((x) => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ------------------------------------------------------------------ */
/* Sacola                                                              */
/* ------------------------------------------------------------------ */
function renderBag() {
  const body = $("[data-bag-body]");
  const foot = $("[data-bag-foot]");
  const n = cart.count;
  $$("[data-bag-count]").forEach((b) => { b.textContent = n; b.classList.toggle("has-items", n > 0); });
  $("[data-bag-n]").textContent = n ? `(${n})` : "";

  if (!cart.items.length) {
    body.innerHTML = `<div class="bag-empty">${icon.bag}<p>Sua sacola está vazia.</p><a class="btn btn--ghost btn--sm" href="catalogo.html">Explorar catálogo</a></div>`;
    foot.innerHTML = "";
    return;
  }
  body.innerHTML = cart.items
    .map((i, idx) => {
      const d = cart.detail(i);
      return `
      <div class="bag-item">
        <a class="bag-item__thumb" href="produto.html?id=${d.p.id}" aria-label="${esc(d.p.name)}">${productMedia(d.p, d.color.id)}</a>
        <div>
          <div class="bag-item__name">${esc(d.p.name)}</div>
          <div class="bag-item__var">${[d.p.condition, d.color.name, d.storage?.label].filter(Boolean).map(esc).join(" · ")}</div>
          <div class="qty" role="group" aria-label="Quantidade">
            <button type="button" data-qty="${idx}" data-delta="-1" aria-label="Diminuir">−</button>
            <span>${i.qty}</span>
            <button type="button" data-qty="${idx}" data-delta="1" aria-label="Aumentar">+</button>
          </div>
        </div>
        <div>
          <div class="bag-item__price">${money(d.total)}</div>
          <button class="bag-remove" type="button" data-remove="${idx}">Remover</button>
        </div>
      </div>`;
    })
    .join("");
  foot.innerHTML = `
    <div class="drawer__total"><span>Total estimado</span><span>${money(cart.total)}</span></div>
    <a class="btn btn--wa btn--block" href="${cart.checkoutLink()}" target="_blank" rel="noopener">${icon.wa} Finalizar pelo WhatsApp</a>
    <p class="drawer__note">O pedido é enviado para nossa equipe no WhatsApp, que confirma disponibilidade, frete e formas de pagamento.</p>`;
}

let toastTimer;
export function toast(text) {
  const t = $("[data-toast]");
  $("[data-toast-text]").textContent = text;
  t.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-on"), 3200);
}

export function addToBag(id, opts) {
  cart.add(id, opts);
  const p = productById(id);
  toast(`${p.name} adicionado à sacola`);
  $$("[data-bag-count]").forEach((b) => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
}

/* ------------------------------------------------------------------ */
/* Busca global                                                        */
/* ------------------------------------------------------------------ */
export function searchProducts(q) {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return PRODUCTS.map((p) => {
    const hay = norm([p.name, p.brand, p.condition, p.summary, p.category, ...p.colors.map((c) => c.name), ...(p.storage || []).map((s) => s.label)].join(" "));
    const name = norm(p.name);
    let score = 0;
    for (const t of terms) {
      if (!hay.includes(t)) return null;
      score += name.includes(t) ? 3 : 1;
      if (name.startsWith(t)) score += 2;
    }
    return { p, score };
  })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
}

function highlight(text, q) {
  const terms = norm(q).split(/\s+/).filter((t) => t.length > 1);
  let out = esc(text);
  if (!terms.length) return out;
  const n = norm(text);
  // marca a primeira ocorrência de cada termo preservando acentos do original
  const marks = [];
  for (const t of terms) { const i = n.indexOf(t); if (i >= 0) marks.push([i, i + t.length]); }
  if (!marks.length) return out;
  marks.sort((a, b) => a[0] - b[0]);
  let res = "", pos = 0;
  for (const [s, e] of marks) { if (s < pos) continue; res += esc(text.slice(pos, s)) + `<mark>${esc(text.slice(s, e))}</mark>`; pos = e; }
  return res + esc(text.slice(pos));
}

function renderSearch(q) {
  const box = $("[data-search-results]");
  if (!q.trim()) {
    box.innerHTML = `
      <p class="mono muted" style="margin-bottom:1rem">Sugestões</p>
      <div class="search__hint">
        ${["iPhone 16", "Pro Max", "Seminovo", "AirPods", "Xiaomi", "Apple Watch", "Carregador"].map((s) => `<button class="chip" type="button" data-suggest="${s}">${s}</button>`).join("")}
      </div>`;
    return;
  }
  const res = searchProducts(q);
  if (!res.length) {
    box.innerHTML = `<p class="muted" style="font-size:1.1rem">Nada encontrado para “${esc(q)}”. <a class="link-arrow" style="color:var(--champagne)" href="${waLink(`Olá! Vocês têm ${q}?`)}" target="_blank" rel="noopener">Pergunte no WhatsApp ${icon.arrow}</a></p>`;
    return;
  }
  box.innerHTML =
    `<p class="mono muted" style="margin-bottom:.5rem">${res.length} resultado${res.length > 1 ? "s" : ""}</p>` +
    res.slice(0, 8).map((p) => `
      <a class="search-row" href="produto.html?id=${p.id}">
        <span class="search-row__thumb">${productMedia(p, p.colors[0].id)}</span>
        <span><b>${highlight(p.name, q)}</b><small>${esc(p.condition)} · ${esc(p.summary)}</small></span>
        <span>${money(p.price)}</span>
      </a>`).join("") +
    (res.length > 8 ? `<p style="margin-top:1.25rem"><a class="link-arrow" href="catalogo.html?q=${encodeURIComponent(q)}">Ver todos os ${res.length} resultados ${icon.arrow}</a></p>` : "");
}

/* ------------------------------------------------------------------ */
/* Animações de entrada                                                */
/* ------------------------------------------------------------------ */
export function observeReveals(root = document) {
  const els = $$("[data-reveal], .lines", root).filter((e) => !e.classList.contains("is-in"));
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  els.forEach((e) => io.observe(e));
}

/* ------------------------------------------------------------------ */
export function initShell(page) {
  document.body.insertAdjacentHTML("afterbegin", headerHTML(page));
  const main = $("main");
  main.insertAdjacentHTML("afterend", footerHTML() + mobileMenuHTML(page) + overlaysHTML());

  const header = $("#site-header");
  const menu = $("#mobile-menu");
  const bag = $("#bag");
  const search = $("#search");
  const scrim = $("[data-scrim]");
  const input = $("#search-input");

  // header: fundo ao rolar, esconde ao descer, reaparece ao subir
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    header.classList.toggle("is-hidden", y > 480 && y > lastY && !openLayers.size);
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const openBag = () => { closeLayer(menu); closeLayer(search); renderBag(); scrim.classList.add("is-open"); openLayer(bag); };
  const closeBag = () => { scrim.classList.remove("is-open"); closeLayer(bag); };
  const openSearch = () => { closeLayer(menu); renderSearch(input.value); openLayer(search, input); };
  const openMenu = () => { $("[data-open-menu]").setAttribute("aria-expanded", "true"); openLayer(menu); };
  const closeMenu = () => { $("[data-open-menu]").setAttribute("aria-expanded", "false"); closeLayer(menu); };

  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a, [data-scrim]");
    if (!t) return;
    if (t.matches("[data-open-bag]")) { e.preventDefault(); $("[data-toast]").classList.remove("is-on"); openBag(); }
    else if (t.matches("[data-close-bag], [data-scrim]")) closeBag();
    else if (t.matches("[data-open-search]")) openSearch();
    else if (t.matches("[data-close-search]")) closeLayer(search);
    else if (t.matches("[data-open-menu]")) openMenu();
    else if (t.matches("[data-close-menu]")) closeMenu();
    else if (t.matches("[data-suggest]")) { input.value = t.dataset.suggest; renderSearch(input.value); input.focus(); }
    else if (t.matches("[data-add]")) {
      e.preventDefault();
      addToBag(t.dataset.add);
      t.classList.add("is-done"); t.innerHTML = icon.check;
      setTimeout(() => { t.classList.remove("is-done"); t.innerHTML = icon.plus; }, 1600);
    }
    else if (t.matches("[data-qty]")) { const i = +t.dataset.qty; cart.setQty(i, cart.items[i].qty + +t.dataset.delta); }
    else if (t.matches("[data-remove]")) cart.remove(+t.dataset.remove);
  });

  input.addEventListener("input", debounce(() => renderSearch(input.value), 90));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && input.value.trim()) location.href = `catalogo.html?q=${encodeURIComponent(input.value.trim())}`;
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (bag.classList.contains("is-open")) closeBag();
      else if (search.classList.contains("is-open")) closeLayer(search);
      else if (menu.classList.contains("is-open")) closeMenu();
    }
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    trapFocus(e);
  });

  addEventListener("cart:change", renderBag);
  renderBag();
  hydrate();
  observeReveals();
}

/** Preenche [data-device] com renders e [data-wa] com links do WhatsApp. */
export function hydrate(root = document) {
  $$("[data-photo]", root).forEach((el) => {
    if (el.firstElementChild) return;
    el.innerHTML = photoTag(el.dataset.photo, {
      alt: el.dataset.alt || "",
      ratio: +el.dataset.ratio || 1.25,
      eager: el.hasAttribute("data-eager"),
      sizes: el.dataset.sizes || "(max-width: 860px) 100vw, 50vw",
    });
  });
  $$("[data-device]", root).forEach((el) => {
    if (el.firstElementChild) return;
    el.innerHTML = renderDevice(el.dataset.device, el.dataset.color, { view: el.dataset.view });
  });
  $$("[data-wa]", root).forEach((a) => {
    a.href = waLink(a.dataset.wa);
    a.target = "_blank";
    a.rel = "noopener";
  });
}

export { renderDevice };
