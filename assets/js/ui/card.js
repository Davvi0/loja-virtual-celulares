import { productMedia } from "../lib/devices.js";
import { money, esc, icon } from "../lib/util.js";
import { comparePriceFor } from "../data/products.js";

export function tagsFor(p) {
  const t = [];
  if (p.flags?.includes("oferta")) t.push(`<span class="tag tag--offer">Oferta</span>`);
  if (p.flags?.includes("novo")) t.push(`<span class="tag tag--new">Novidade</span>`);
  if (p.condition === "Lacrado") t.push(`<span class="tag tag--sealed">Lacrado</span>`);
  if (p.condition === "Seminovo") t.push(`<span class="tag tag--used">Seminovo</span>`);
  return t.join("");
}

/** Card de produto (usado em vitrines, catálogo e relacionados). */
export function productCard(p, { eager = false, index = 0 } = {}) {
  const compare = comparePriceFor(p, 0);
  const meta = [p.storage?.length > 1 ? `${p.storage.length} opções` : p.storage?.[0]?.label, p.colors.length > 1 ? `${p.colors.length} cores` : null, p.battery ? `Bateria ${p.battery}%` : null]
    .filter(Boolean)
    .join(" · ");
  return `
  <article class="p-card" style="--tint:${p.colors[0].hex};--n:${Math.min(index, 12)}">
    <div class="p-card__media">
      <div class="p-card__tags">${tagsFor(p)}</div>
      ${productMedia(p, p.colors[0].id, { eager })}
      <button class="p-card__add" type="button" data-add="${p.id}" aria-label="Adicionar ${esc(p.name)} à sacola">${icon.plus}</button>
    </div>
    <div class="p-card__body">
      <h3 class="p-card__name"><a href="produto.html?id=${p.id}">${esc(p.name)}</a></h3>
      <p class="p-card__meta">${esc(meta || p.summary)}</p>
      <p class="p-card__price">${p.storage?.length > 1 ? "<small>a partir de</small>" : ""}${money(p.price)}${compare ? `<s>${money(compare)}</s>` : ""}</p>
    </div>
  </article>`;
}
