import { initShell, addToBag, observeReveals } from "../ui/shell.js";
import { productCard, tagsFor } from "../ui/card.js";
import { PRODUCTS, productById, priceFor, comparePriceFor } from "../data/products.js";
import { categoryById, STORE } from "../config.js";
import { productMedia, hasFrontView } from "../lib/devices.js";
import { $, $$, esc, icon, money, waLink, STOCK_LABEL, reducedMotion } from "../lib/util.js";

initShell("product");

const root = $("[data-pdp]");
const params = new URLSearchParams(location.search);
const p = productById(params.get("id"));

if (!p) {
  document.title = "Produto não encontrado | Prime Cell";
  root.innerHTML = `
    <div class="notfound">
      <b aria-hidden="true">404</b>
      <h1 style="font-size:var(--fs-2xl)">Produto não encontrado.</h1>
      <p class="muted">Ele pode ter saído do catálogo. Veja os produtos disponíveis ou fale com a gente.</p>
      <div style="display:flex;gap:.6rem;flex-wrap:wrap;justify-content:center">
        <a class="btn" href="catalogo.html">Ver catálogo</a>
        <a class="btn btn--wa" href="${waLink("Olá! Estou procurando um produto.")}" target="_blank" rel="noopener">${icon.wa} WhatsApp</a>
      </div>
    </div>`;
} else {
  renderProduct(p);
}

function renderProduct(p) {
  const cat = categoryById(p.category);
  const sel = {
    color: p.colors.find((c) => c.id === params.get("cor"))?.id || p.colors[0].id,
    storage: Math.max(0, Math.min((p.storage?.length || 1) - 1, +params.get("cap") || 0)),
    view: "back",
  };
  const hasPhotos = !!p.photos?.length;
  const views = hasPhotos
    ? p.photos.map((_, i) => [String(i), `Foto ${i + 1}`])
    : hasFrontView(p.render)
      ? [["back", "Traseira"], ["front", "Frente"], ["persp", "Perspectiva"]]
      : [["back", "Produto"], ["persp", "Perspectiva"]];
  sel.view = views[0][0];

  /* ---------- SEO ---------- */
  document.title = `${p.name}${p.condition === "Seminovo" ? " seminovo" : ""} | Prime Cell`;
  $('meta[name="description"]').setAttribute("content", `${p.name} (${p.condition}) — ${p.summary} Consulte e compre pelo WhatsApp na Prime Cell.`);
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    brand: { "@type": "Brand", name: p.brand },
    description: p.description,
    itemCondition: p.condition === "Seminovo" ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
    offers: {
      "@type": "Offer",
      priceCurrency: "BRL",
      price: p.price,
      availability: p.stock === "em-estoque" ? "https://schema.org/InStock" : p.stock === "sob-encomenda" ? "https://schema.org/PreOrder" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: STORE.name },
    },
  });
  document.head.append(ld);

  /* ---------- Markup ---------- */
  root.innerHTML = `
  <nav class="crumbs mono" aria-label="Você está em" style="padding-top:1.5rem">
    <a href="index.html">Início</a><span>/</span><a href="catalogo.html?cat=${p.category}">${esc(cat?.short || "Catálogo")}</a><span>/</span><span aria-current="page">${esc(p.name)}</span>
  </nav>
  <div class="pdp">
    <div class="gallery">
      <div class="gallery__stage ${hasPhotos ? "is-photo" : ""}" data-stage>
                <div class="gallery__view" data-view-box></div>
      </div>
      <div class="gallery__thumbs" role="group" aria-label="Vistas do produto" data-thumbs></div>
      <p class="gallery__note">${hasPhotos ? "Foto ilustrativa (Unsplash) — a cor e o modelo exatos podem variar. Substituir por fotos reais do produto." : "Imagem ilustrativa."}</p>
    </div>

    <div class="buy">
      <div style="display:flex;gap:.4rem;flex-wrap:wrap">${tagsFor(p)}</div>
      <div>
        <p class="mono muted" style="margin-bottom:.8rem">${esc(p.brand)} · ${esc(cat?.label || "")}</p>
        <h1>${esc(p.name)}</h1>
      </div>
      <p class="buy__lead">${esc(p.description)}</p>

      <div class="buy__price" aria-live="polite">
        <div class="now"><span data-price></span><s data-compare></s></div>
        <small>Preço demonstrativo · condições de pagamento e parcelamento pelo WhatsApp</small>
      </div>

      <div class="cond">
        <div><span>Condição</span><b>${esc(p.condition)}</b></div>
        ${p.battery
          ? `<div><span>Saúde da bateria</span><b class="battery"><i style="--b:${p.battery / 100}"></i>${p.battery}%</b></div>`
          : `<div><span>Disponibilidade</span><b class="stock" data-s="${p.stock}">${STOCK_LABEL[p.stock]}</b></div>`}
        ${p.battery ? `<div style="grid-column:1/-1"><span>Disponibilidade</span><b class="stock" data-s="${p.stock}">${STOCK_LABEL[p.stock]}</b></div>` : ""}
      </div>

      ${p.colors.length ? `
      <fieldset class="opt">
        <legend>Cor <b data-color-name></b></legend>
        <div class="swatches">
          ${p.colors.map((c) => `<label class="swatch" title="${esc(c.name)}"><input type="radio" name="color" value="${c.id}" ${c.id === sel.color ? "checked" : ""} aria-label="${esc(c.name)}"><span style="--s:${c.hex}"></span></label>`).join("")}
        </div>
      </fieldset>` : ""}

      ${p.storage?.length ? `
      <fieldset class="opt">
        <legend>${/GB|TB/.test(p.storage[0].label) ? "Armazenamento" : /mm/.test(p.storage[0].label) ? "Tamanho da caixa" : /ml/.test(p.storage[0].label) ? "Volume" : "Modelo"} <b data-storage-name></b></legend>
        <div class="choice-row">
          ${p.storage.map((s, i) => `<label class="choice"><input type="radio" name="storage" value="${i}" ${i === sel.storage ? "checked" : ""}><span>${esc(s.label)}${s.delta ? ` <small style="opacity:.6;margin-left:.35rem">+${money(s.delta)}</small>` : ""}</span></label>`).join("")}
        </div>
      </fieldset>` : ""}

      <div class="buy__ctas">
        <button class="btn" type="button" data-buy-add ${p.stock === "esgotado" ? "disabled" : ""}>${icon.bag} Adicionar à sacola</button>
        <a class="btn btn--wa" href="#" target="_blank" rel="noopener" data-buy-wa>${icon.wa} Comprar pelo WhatsApp</a>
      </div>
      <p class="buy__note">Ao tocar em “Comprar pelo WhatsApp”, abrimos uma conversa com o modelo, a cor e a capacidade que você escolheu.</p>

      <div class="acc">
        <details open>
          <summary>Especificações</summary>
          <div class="acc__body"><dl class="specs">${Object.entries(p.specs || {}).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div>
        </details>
        <details>
          <summary>Sobre a condição “${esc(p.condition)}”</summary>
          <div class="acc__body">${conditionText(p)}</div>
        </details>
        <details>
          <summary>Entrega, retirada e pagamento</summary>
          <div class="acc__body">Combine diretamente com a nossa equipe pelo WhatsApp: retirada na loja física, envio e formas de pagamento disponíveis.</div>
        </details>
      </div>
    </div>
  </div>

  <div class="buybar" data-buybar>
    <div><b data-price-bar></b><small data-var-bar></small></div>
    <button class="btn btn--sm" type="button" data-buy-add>${icon.bag} Adicionar</button>
  </div>`;

  /* ---------- Interações ---------- */
  const stage = $("[data-stage]");
  const box = $("[data-view-box]");
  const thumbs = $("[data-thumbs]");

  const media = (view) => hasPhotos
    ? productMedia(p, sel.color, { photoIndex: +view, eager: true, ratio: 1.05, sizes: "(max-width: 960px) 100vw, 55vw", label: `${p.name} — foto ilustrativa` })
    : productMedia(p, sel.color, { view: view === "persp" ? "back" : view, eager: true, label: `${p.name} — ${currentColor().name}` });
  const currentColor = () => p.colors.find((c) => c.id === sel.color);

  function paintStage(animate = true) {
    if (hasPhotos && box.dataset.v === sel.view && box.firstElementChild) return;
    stage.style.setProperty("--tint", currentColor().hex);
    const swap = () => { box.dataset.v = sel.view; box.innerHTML = media(sel.view); box.classList.remove("is-out"); };
    if (!animate || reducedMotion()) return swap();
    box.classList.add("is-out");
    setTimeout(swap, 220);
  }
  function paintThumbs() {
    thumbs.hidden = views.length < 2;
    thumbs.innerHTML = views.map(([v, label]) => `<button type="button" data-v="${v}" aria-pressed="${v === sel.view}" aria-label="${label}">${hasPhotos ? productMedia(p, sel.color, { photoIndex: +v, ratio: 1.15, sizes: "90px" }) : productMedia(p, sel.color, { view: v === "persp" ? "back" : v })}</button>`).join("");
  }
  function paintPrice() {
    const now = priceFor(p, sel.storage);
    const was = comparePriceFor(p, sel.storage);
    $("[data-price]").textContent = money(now);
    $("[data-compare]").textContent = was ? money(was) : "";
    $("[data-price-bar]").textContent = money(now);
    const variant = [currentColor().name, p.storage?.[sel.storage]?.label].filter(Boolean).join(" · ");
    $("[data-var-bar]").textContent = variant;
    const cn = $("[data-color-name]"); if (cn) cn.textContent = currentColor().name;
    const sn = $("[data-storage-name]"); if (sn) sn.textContent = p.storage[sel.storage].label;
    $("[data-buy-wa]").href = waLink(
      `Olá, Prime Cell! Tenho interesse no ${p.name} (${p.condition}) — ${variant}, anunciado por ${money(now)}. Está disponível?`
    );
    // mantém a URL compartilhável com a variação escolhida
    const u = new URL(location.href);
    u.searchParams.set("cor", sel.color);
    if (p.storage?.length) u.searchParams.set("cap", sel.storage);
    history.replaceState(null, "", u);
  }

  paintStage(false);
  paintThumbs();
  paintPrice();

  root.addEventListener("change", (e) => {
    if (e.target.name === "color") { sel.color = e.target.value; paintStage(); paintThumbs(); paintPrice(); }
    if (e.target.name === "storage") { sel.storage = +e.target.value; paintPrice(); }
  });
  thumbs.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.dataset.v === sel.view) return;
    sel.view = b.dataset.v;
    $$("button", thumbs).forEach((x) => x.setAttribute("aria-pressed", x === b));
    paintStage();
  });
  $$("[data-buy-add]").forEach((b) => b.addEventListener("click", () => addToBag(p.id, { color: sel.color, storage: sel.storage })));

  // inclinação sutil do aparelho seguindo o ponteiro
  if (!hasPhotos && matchMedia("(hover: hover) and (pointer: fine)").matches && !reducedMotion()) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      box.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
    });
    stage.addEventListener("pointerleave", () => (box.style.transform = ""));
  }

  // barra de compra mobile aparece quando os botões principais saem da tela
  const bar = $("[data-buybar]");
  const ctas = $(".buy__ctas");
  new IntersectionObserver(([en]) => bar.classList.toggle("is-on", !en.isIntersecting && en.boundingClientRect.top < 0)).observe(ctas);

  /* ---------- Relacionados ---------- */
  const related = PRODUCTS.filter((x) => x.id !== p.id && x.category === p.category)
    .concat(PRODUCTS.filter((x) => x.id !== p.id && x.category !== p.category && x.flags.includes("destaque")))
    .slice(0, 4);
  $("[data-related-grid]").innerHTML = related.map((x, i) => productCard(x, { index: i })).join("");
  $("[data-related]").hidden = false;
  observeReveals();
}

function conditionText(p) {
  if (p.condition === "Lacrado") return "Aparelho novo, em caixa lacrada de fábrica, nunca ativado.";
  if (p.condition === "Seminovo")
    return `Aparelho usado, revisado pela nossa assistência técnica antes da venda. A saúde da bateria informada (${p.battery}%) e o estado estético são <em>demonstrativos</em> neste protótipo — cada unidade real terá suas informações próprias.`;
  return "Produto novo. Consulte marca, modelo e compatibilidade com a nossa equipe.";
}
