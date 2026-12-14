import { initShell, searchProducts, hydrate } from "../ui/shell.js";
import { productCard } from "../ui/card.js";
import { PRODUCTS } from "../data/products.js";
import { CATEGORIES, categoryById } from "../config.js";
import { $, $$, esc, debounce, icon, STOCK_LABEL } from "../lib/util.js";

initShell("catalog");

/* ---------------- Estado (espelhado na URL) ---------------- */
const params = new URLSearchParams(location.search);
const list = (k) => (params.get(k) ? params.get(k).split(",") : []);
const state = {
  cat: params.get("cat") || "",
  q: params.get("q") || "",
  sort: params.get("sort") || "relevancia",
  cond: list("cond"),
  brand: list("brand"),
  stock: list("stock"),
  offer: params.get("offer") === "1",
};
if (state.cat && !categoryById(state.cat)) state.cat = "";

function syncURL() {
  const p = new URLSearchParams();
  if (state.cat) p.set("cat", state.cat);
  if (state.q) p.set("q", state.q);
  if (state.sort !== "relevancia") p.set("sort", state.sort);
  ["cond", "brand", "stock"].forEach((k) => state[k].length && p.set(k, state[k].join(",")));
  if (state.offer) p.set("offer", "1");
  const qs = p.toString();
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
}

/* ---------------- Filtro + ordenação ---------------- */
const RANK = (p) => (p.flags.includes("destaque") ? 0 : 1) + (p.stock === "em-estoque" ? 0 : 0.5);

function base({ ignore } = {}) {
  let r = state.q ? searchProducts(state.q) : [...PRODUCTS];
  if (state.cat && ignore !== "cat") r = r.filter((p) => p.category === state.cat);
  if (state.cond.length && ignore !== "cond") r = r.filter((p) => state.cond.includes(p.condition));
  if (state.brand.length && ignore !== "brand") r = r.filter((p) => state.brand.includes(p.brand));
  if (state.stock.length && ignore !== "stock") r = r.filter((p) => state.stock.includes(p.stock));
  if (state.offer && ignore !== "offer") r = r.filter((p) => p.compareAt);
  return r;
}

function sorted(r) {
  const s = state.sort;
  if (s === "menor") return r.sort((a, b) => a.price - b.price);
  if (s === "maior") return r.sort((a, b) => b.price - a.price);
  if (s === "az") return r.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  if (s === "novidades") return r.sort((a, b) => (b.flags.includes("novo") - a.flags.includes("novo")) || RANK(a) - RANK(b));
  return state.q ? r : r.sort((a, b) => RANK(a) - RANK(b));
}

/* ---------------- Render ---------------- */
const grid = $("[data-grid]");
const rail = $("[data-cat-rail]");
const form = $("[data-filters]");

function renderRail() {
  const counts = base({ ignore: "cat" });
  const chip = (id, label) => {
    const n = id ? counts.filter((p) => p.category === id).length : counts.length;
    return `<button class="chip ${state.cat === id ? "is-active" : ""}" type="button" data-cat="${id}" aria-pressed="${state.cat === id}">${esc(label)}<sup>${n}</sup></button>`;
  };
  rail.innerHTML = chip("", "Tudo") + CATEGORIES.map((c) => chip(c.id, c.label)).join("");
}

function renderFilters() {
  const group = (key, options) => {
    const counts = base({ ignore: key });
    const fs = $(`[data-f="${key}"]`, form);
    const legend = fs.querySelector("legend").outerHTML;
    fs.innerHTML = legend + options.map(([val, label, test]) => {
      const n = counts.filter(test).length;
      const checked = key === "offer" ? state.offer : state[key].includes(val);
      return `<label class="check"><input type="checkbox" name="${key}" value="${val}" ${checked ? "checked" : ""}><span>${esc(label)}</span><small>${n}</small></label>`;
    }).join("");
  };
  group("cond", ["Lacrado", "Seminovo", "Novo"].map((c) => [c, c === "Novo" ? "Novo (acessórios)" : c, (p) => p.condition === c]));
  const brands = [...new Set(PRODUCTS.map((p) => p.brand))].sort((a, b) => (a === "Diversas") - (b === "Diversas") || a.localeCompare(b));
  group("brand", brands.map((b) => [b, b === "Diversas" ? "Outras marcas" : b, (p) => p.brand === b]));
  group("stock", Object.entries(STOCK_LABEL).filter(([k]) => k !== "esgotado").map(([k, v]) => [k, v, (p) => p.stock === k]));
  group("offer", [["1", "Somente ofertas", (p) => !!p.compareAt]]);
}

function renderActive() {
  const chips = [];
  if (state.q) chips.push(["q", "", `“${state.q}”`]);
  state.cond.forEach((v) => chips.push(["cond", v, v]));
  state.brand.forEach((v) => chips.push(["brand", v, v === "Diversas" ? "Outras marcas" : v]));
  state.stock.forEach((v) => chips.push(["stock", v, STOCK_LABEL[v]]));
  if (state.offer) chips.push(["offer", "1", "Ofertas"]);
  $("[data-active]").innerHTML = chips.map(([k, v, l]) => `<button class="chip" type="button" data-unset="${k}" data-v="${esc(v)}">${esc(l)} ${icon.close}</button>`).join("");
  const n = state.cond.length + state.brand.length + state.stock.length + (state.offer ? 1 : 0);
  $("[data-filter-n]").textContent = n ? `(${n})` : "";
}

let firstRender = true;
function render() {
  const r = sorted(base());
  $("[data-count]").textContent = r.length;
  grid.innerHTML = r.length
    ? r.map((p, i) => productCard(p, { eager: i < 3, index: i })).join("")
    : `<div class="empty"><h2>Nenhum produto encontrado.</h2><p class="muted">Tente outros termos ou limpe os filtros. Se não achar o que procura, pergunte para a gente — muitos itens chegam sob encomenda.</p>
       <div style="display:flex;gap:.6rem;flex-wrap:wrap;justify-content:center"><button class="btn btn--ghost" type="button" data-reset>Limpar filtros</button><a class="btn btn--wa" data-wa="Olá! Estou procurando ${esc(state.q || "um produto")}. Vocês têm?" href="#">${icon.wa} Perguntar no WhatsApp</a></div></div>`;
  hydrate(grid);

  const cat = categoryById(state.cat);
  const title = $("[data-cat-title]");
  const [a, ...b] = cat ? cat.label.split(" ") : ["Catálogo", "completo."];
  title.innerHTML = `<span><span>${esc(cat ? cat.label : "Catálogo")}</span></span>`;
  if (!firstRender) title.classList.add("is-in");
  document.title = `${cat ? cat.label : "Catálogo"} | Prime Cell`;

  renderRail();
  renderFilters();
  renderActive();
  syncURL();
  firstRender = false;
}

/* ---------------- Eventos ---------------- */
const qInputs = [$("[data-q]"), $("[data-q-mobile]")];
qInputs.forEach((inp) => {
  inp.value = state.q;
  inp.addEventListener("input", debounce(() => {
    state.q = inp.value.trim();
    qInputs.forEach((o) => o !== inp && (o.value = inp.value));
    render();
  }, 160));
});
const sortSel = $("[data-sort]");
sortSel.value = state.sort;
sortSel.addEventListener("change", () => { state.sort = sortSel.value; render(); });

form.addEventListener("change", (e) => {
  const t = e.target;
  if (t.name === "offer") state.offer = t.checked;
  else if (state[t.name]) state[t.name] = $$(`input[name="${t.name}"]:checked`, form).map((x) => x.value);
  render();
});

const filtersScrim = $("[data-filters-scrim]");
const openFilters = () => { form.classList.add("is-open"); filtersScrim.classList.add("is-open"); document.documentElement.style.overflow = "hidden"; form.querySelector("input")?.focus({ preventScroll: true }); };
const closeFilters = () => { form.classList.remove("is-open"); filtersScrim.classList.remove("is-open"); document.documentElement.style.overflow = ""; };

document.addEventListener("click", (e) => {
  const t = e.target.closest("button, [data-filters-scrim]");
  if (!t) return;
  if (t.dataset.cat !== undefined) {
    state.cat = t.dataset.cat; render();
    t.scrollIntoView?.({ inline: "center", block: "nearest", behavior: "smooth" });
  } else if (t.matches("[data-reset]")) {
    Object.assign(state, { q: "", cond: [], brand: [], stock: [], offer: false });
    qInputs.forEach((i) => (i.value = "")); render();
  } else if (t.matches("[data-unset]")) {
    const k = t.dataset.unset;
    if (k === "q") { state.q = ""; qInputs.forEach((i) => (i.value = "")); }
    else if (k === "offer") state.offer = false;
    else state[k] = state[k].filter((v) => v !== t.dataset.v);
    render();
  } else if (t.matches("[data-open-filters]")) openFilters();
  else if (t.matches("[data-close-filters], [data-filters-scrim]")) closeFilters();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && form.classList.contains("is-open")) closeFilters(); });

render();
