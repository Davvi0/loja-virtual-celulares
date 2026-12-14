/**
 * Sacola de compras persistida em localStorage.
 * Emite o evento "cart:change" no window a cada alteração.
 */
import { productById, priceFor } from "../data/products.js";
import { money, waLink } from "./util.js";

const KEY = "primecell.bag.v1";

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    // descarta itens que não existem mais no catálogo
    return Array.isArray(raw) ? raw.filter((i) => productById(i.id)) : [];
  } catch {
    return [];
  }
}

let items = read();

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* modo privado */ }
  window.dispatchEvent(new CustomEvent("cart:change", { detail: { items } }));
}

const keyOf = (i) => `${i.id}|${i.color}|${i.storage}`;

export const cart = {
  get items() { return items; },
  get count() { return items.reduce((s, i) => s + i.qty, 0); },

  add(id, { color, storage = 0, qty = 1 } = {}) {
    const p = productById(id);
    if (!p) return;
    const entry = { id, color: color || p.colors[0].id, storage, qty };
    const found = items.find((i) => keyOf(i) === keyOf(entry));
    if (found) found.qty = Math.min(found.qty + qty, 10);
    else items.push(entry);
    save();
  },
  setQty(index, qty) {
    if (!items[index]) return;
    if (qty <= 0) items.splice(index, 1);
    else items[index].qty = Math.min(qty, 10);
    save();
  },
  remove(index) { items.splice(index, 1); save(); },
  clear() { items = []; save(); },

  detail(i) {
    const p = productById(i.id);
    const color = p.colors.find((c) => c.id === i.color) || p.colors[0];
    const storage = p.storage?.[i.storage];
    const unit = priceFor(p, i.storage);
    return { p, color, storage, unit, total: unit * i.qty };
  },
  get total() { return items.reduce((s, i) => s + this.detail(i).total, 0); },

  /** Mensagem de pedido para o WhatsApp. */
  checkoutLink() {
    const lines = items.map((i, n) => {
      const d = this.detail(i);
      const variant = [d.color.name, d.storage?.label].filter(Boolean).join(" · ");
      return `${n + 1}. ${d.p.name} (${d.p.condition}) — ${variant} — ${i.qty}x ${money(d.unit)}`;
    });
    const msg = [
      "Olá, Prime Cell! Quero finalizar este pedido:",
      "",
      ...lines,
      "",
      `Total estimado: ${money(this.total)}`,
      "",
      "Pode confirmar disponibilidade e formas de pagamento?",
    ].join("\n");
    return waLink(msg);
  },
};
