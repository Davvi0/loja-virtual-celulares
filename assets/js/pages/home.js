import { initShell, hydrate, observeReveals } from "../ui/shell.js";
import { productCard } from "../ui/card.js";
import { PRODUCTS, productById, comparePriceFor } from "../data/products.js";
import { CATEGORIES, STORE } from "../config.js";
import { productMedia, photoTag } from "../lib/devices.js";
import { $, $$, esc, icon, money, reducedMotion } from "../lib/util.js";

initShell("home");

const RM = reducedMotion();

/* Um único loop de scroll (rAF) para os efeitos da página */
const fx = [];
let ticking = false;
addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { fx.forEach((f) => f()); ticking = false; });
}, { passive: true });

/* HERO — parallax dos aparelhos pelo ponteiro e pela rolagem */
$$("[data-from]").forEach((el) => { el.textContent = money(productById(el.dataset.from).price); });
(function hero() {
  const hero = $("[data-hero]");
  if (RM) return;
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf;
    const loop = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      hero.style.setProperty("--mx", cx.toFixed(3));
      hero.style.setProperty("--my", cy.toFixed(3));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(loop) : null;
    };
    hero.addEventListener("pointermove", (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 2;
      ty = (e.clientY / innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  }
  fx.push(() => hero.style.setProperty("--sp", Math.min(1, scrollY / innerHeight).toFixed(3)));
})();

/* ASSISTÊNCIA — leve parallax na foto */
const svcImg = $("[data-svc-tile] .svc-tile__img");
if (!RM) fx.push(() => {
  const r = svcImg.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
  svcImg.style.setProperty("--ps", (1.14 - p * 0.12).toFixed(4));
});

/* CATEGORIAS */
const catPhoto = {
  "iphone-lacrado": "iphone-16-pro", "iphone-seminovo": "iphone-13-seminovo", android: "redmi-note-14-pro",
  smartwatch: "apple-watch-series-10", audio: "airpods-pro-2", acessorios: "capa-magsafe", perfumes: "perfume-importado-edp",
};
$("[data-cats]").innerHTML = CATEGORIES.map((c) => {
  const p = productById(catPhoto[c.id]);
  const n = PRODUCTS.filter((x) => x.category === c.id).length;
  return `<a href="catalogo.html?cat=${c.id}"><span class="ph">${photoTag(p.photos[0], { alt: "", ratio: 1, sizes: "120px" })}</span>${esc(c.short)}<small>${n} ${n === 1 ? "item" : "itens"}</small></a>`;
}).join("");

/* VITRINE com abas + setas */
(function shelf() {
  const track = $("[data-feat-grid]");
  const tabs = $$("[data-feat-tabs] [data-tab]");
  const pick = (tab) => {
    if (tab === "destaque") return PRODUCTS.filter((p) => p.flags.includes("destaque"));
    if (tab === "mais") return PRODUCTS.filter((p) => ["acessorios", "audio", "smartwatch", "perfumes"].includes(p.category));
    return PRODUCTS.filter((p) => p.category === tab);
  };
  const render = (tab) => { track.innerHTML = pick(tab).map((p, i) => productCard(p, { index: i })).join(""); track.scrollLeft = 0; };
  render("destaque");
  tabs.forEach((t) => t.addEventListener("click", () => {
    if (t.classList.contains("is-active")) return;
    tabs.forEach((x) => { x.classList.toggle("is-active", x === t); x.setAttribute("aria-selected", x === t); });
    if (RM) return render(t.dataset.tab);
    track.classList.add("is-swapping");
    setTimeout(() => { render(t.dataset.tab); track.classList.remove("is-swapping"); }, 250);
  }));
  $$("[data-shelf]").forEach((b) => {
    b.innerHTML = icon.arrow;
    b.addEventListener("click", () => track.scrollBy({ left: +b.dataset.shelf * track.clientWidth * 0.8, behavior: RM ? "auto" : "smooth" }));
  });
})();

/* LOJA FÍSICA */
$("[data-visit-card]").innerHTML = `
  <div>${icon.pin}<div><b>Endereço</b><span>${STORE.address ? esc(STORE.address) : "Consulte pelo WhatsApp"}</span></div></div>
  <div>${icon.wa}<div><b>WhatsApp</b><span>${STORE.whatsappDisplay}</span></div></div>`;

hydrate();
observeReveals();
