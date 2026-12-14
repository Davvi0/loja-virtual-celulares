import { initShell, observeReveals, hydrate } from "../ui/shell.js";
import { whatsappForm } from "../lib/forms.js";
import { STORE } from "../config.js";
import { $, $$, esc, icon, waLink, reducedMotion } from "../lib/util.js";

initShell("about");

/* Manifesto: as palavras "acendem" conforme o texto atravessa a tela */
(function manifesto() {
  const el = $("[data-manifesto]");
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w.trim()) return frag.append(w);
          const s = document.createElement("span");
          s.textContent = w;
          frag.append(s);
        });
        n.replaceWith(frag);
      } else walk(n);
    });
  };
  walk(el);
  const words = $$("span", el);
  if (reducedMotion()) return words.forEach((w) => w.classList.add("on"));
  const update = () => {
    const r = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
  };
  addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  update();
})();

$("[data-place]").innerHTML = `
  <div class="place__row"><span class="mono">Endereço</span><b>${STORE.address ? esc(STORE.address) : "Consulte pelo WhatsApp"}</b></div>
  <div class="place__row"><span class="mono">Horário</span><b>${STORE.hours ? esc(STORE.hours) : "Consulte pelo WhatsApp"}</b></div>
  <div class="place__row"><span class="mono">WhatsApp</span><b>${STORE.whatsappDisplay}</b></div>
  <div class="place__row"><span class="mono">Instagram</span><b>@${STORE.instagram}</b></div>
  <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.5rem">
    <a class="btn" href="${waLink("Olá! Quero visitar a loja. Qual o endereço e o horário?")}" target="_blank" rel="noopener">${icon.wa} Combinar visita</a>
    <a class="btn btn--ghost" href="${STORE.instagramUrl}" target="_blank" rel="noopener">${icon.ig} Instagram</a>
  </div>`;

whatsappForm($("[data-contact-form]"), (d) => [
  `Olá, Prime Cell! Meu nome é ${d.get("nome")}.`,
  `*Assunto:* ${d.get("assunto")}`,
  "",
  d.get("mensagem"),
].join("\n"));

/* Mosaico do hero: laterais deslizam em sentidos opostos ao rolar */
if (!reducedMotion()) {
  const [l, , r] = $$("[data-mosaic] .m");
  const upd = () => { const y = Math.min(scrollY, 900); l.style.setProperty("--my", `${y * -0.08}px`); r.style.setProperty("--my", `${y * 0.08}px`); };
  addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true });
}

hydrate();
observeReveals();
