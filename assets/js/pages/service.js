import { initShell, hydrate, observeReveals } from "../ui/shell.js";
import { photoTag } from "../lib/devices.js";
import { whatsappForm } from "../lib/forms.js";
import { $, $$, esc, icon, waLink } from "../lib/util.js";

initShell("service");

/* Serviços — descrição dos tipos de reparo (sem preços/prazos inventados). */
const SERVICES = [
  { id: "tela", photo: "photo-1726587912121-ea21fcc57ff8", name: "Troca de tela", hy: "45%", view: "front", text: "Tela trincada, manchas, listras, toque falhando ou sem imagem.", items: ["Avaliação do display e do touch", "Substituição da tela", "Teste de brilho, cores, True Tone e sensores"] },
  { id: "bateria", photo: "photo-1760708551271-05d0bc471590", name: "Troca de bateria", hy: "60%", view: "front", text: "Bateria descarregando rápido, desligando sozinho ou estufada.", items: ["Leitura da saúde e dos ciclos", "Substituição da bateria", "Teste de carga e autonomia"] },
  { id: "conector", photo: "photo-1583863788434-e58a36330cf0", name: "Conector de carga", hy: "94%", view: "front", text: "Não carrega, carrega só em uma posição ou não reconhece o cabo.", items: ["Limpeza técnica do conector", "Troca do conector quando necessário", "Teste com carregadores e acessórios"] },
  { id: "camera", photo: "photo-1759588071781-2c3ba9128497", name: "Câmeras", hy: "14%", view: "back", text: "Fotos borradas, câmera tremendo, lente trincada ou tela preta no app.", items: ["Diagnóstico das câmeras e da estabilização", "Troca de lente ou módulo", "Teste de foco, zoom e gravação"] },
  { id: "traseira", photo: "photo-1592750475338-74b7b21085ab", name: "Vidro traseiro", hy: "55%", view: "back", text: "Traseira quebrada ou trincada.", items: ["Remoção segura do vidro danificado", "Instalação de novo vidro", "Verificação do carregamento sem fio"] },
  { id: "placa", photo: "photo-1702184117235-56002cb13663", name: "Placa e microssolda", hy: "35%", view: "back", text: "Aparelho que não liga, sem sinal, sem áudio ou após contato com líquido.", items: ["Diagnóstico em placa", "Reparos de microssolda", "Teste completo de funções"] },
  { id: "software", photo: "photo-1758186473516-c78525d63ceb", name: "Software e dados", hy: "40%", view: "front", text: "Travamentos, atualização, configuração de aparelho novo e transferência de dados.", items: ["Atualização e restauração do sistema", "Ajuda com backup e transferência", "Configuração inicial"] },
];

const list = $("[data-svc-list]");
const panel = $("[data-svc-panel]");
list.innerHTML = SERVICES.map((s, i) => `
  <button class="svc__btn" type="button" role="tab" id="tab-${s.id}" aria-selected="${i === 0}" aria-controls="svc-panel" tabindex="${i === 0 ? 0 : -1}" data-svc="${i}">
    <span class="mono">${String(i + 1).padStart(2, "0")}</span><b>${esc(s.name)}</b>${icon.arrow}
  </button>`).join("");
panel.id = "svc-panel";

function show(i) {
  const s = SERVICES[i];
  $$("[data-svc]", list).forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
  panel.setAttribute("aria-labelledby", `tab-${s.id}`);
  panel.innerHTML = `
    <div class="svc__body">
      <span class="mono" style="color:var(--champagne)">${String(i + 1).padStart(2, "0")} / ${String(SERVICES.length).padStart(2, "0")}</span>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.text)}</p>
      <ul>${s.items.map((t) => `<li>${icon.check}<span>${esc(t)}</span></li>`).join("")}</ul>
      <div class="svc__meta">
        <span><span class="mono">Valor</span>Após diagnóstico</span>
        <span><span class="mono">Prazo</span>Informado no orçamento</span>
      </div>
      <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.75rem">
        <a class="btn btn--sm" href="${waLink(`Olá, Prime Cell! Gostaria de um orçamento de ${s.name.toLowerCase()}.`)}" target="_blank" rel="noopener">${icon.wa} Orçar ${esc(s.name.toLowerCase())}</a>
      </div>
    </div>
    <div class="svc__art" aria-hidden="true">${photoTag(s.photo, { alt: "", ratio: 1.3, sizes: "(max-width: 960px) 90vw, 25vw" })}</div>`;
}
show(0);

list.addEventListener("click", (e) => { const b = e.target.closest("[data-svc]"); if (b) show(+b.dataset.svc); });
list.addEventListener("keydown", (e) => {
  const cur = $$("[data-svc]", list).findIndex((b) => b.getAttribute("aria-selected") === "true");
  let n = cur;
  if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (cur + 1) % SERVICES.length;
  else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (cur - 1 + SERVICES.length) % SERVICES.length;
  else return;
  e.preventDefault();
  show(n);
  $$("[data-svc]", list)[n].focus();
});

/* Formulário de orçamento */
const MODELS = ["iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16 / 16 Plus", "iPhone 15 Pro / Pro Max", "iPhone 15 / 15 Plus", "iPhone 14 (linha)", "iPhone 13 (linha)", "iPhone 12 (linha)", "iPhone 11 (linha)", "iPhone XR / XS / X", "iPhone SE / 8 ou anterior", "Xiaomi / Redmi / Poco", "Realme", "Apple Watch", "Outro aparelho"];
$("[data-models]").insertAdjacentHTML("beforeend", MODELS.map((m) => `<option>${esc(m)}</option>`).join(""));
$("[data-problems]").innerHTML = SERVICES.map((s) => `<label class="choice"><input type="checkbox" name="problema" value="${esc(s.name)}"><span>${esc(s.name)}</span></label>`).join("") +
  `<label class="choice"><input type="checkbox" name="problema" value="Não sei / outro"><span>Não sei / outro</span></label>`;

// pré-seleciona o serviço quando o usuário vem de um link (#orcamento?servico=tela)
whatsappForm($("[data-quote-form]"), (d) => [
  "Olá, Prime Cell! Gostaria de um orçamento de assistência técnica.",
  "",
  `*Nome:* ${d.get("nome")}`,
  `*Aparelho:* ${d.get("aparelho")}`,
  d.getAll("problema").length ? `*Problema:* ${d.getAll("problema").join(", ")}` : null,
  `*Descrição:* ${d.get("descricao")}`,
  `*Preferência:* ${d.get("preferencia")}`,
].filter((l) => l !== null).join("\n"));

hydrate();
observeReveals();
