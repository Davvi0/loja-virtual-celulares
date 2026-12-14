/**
 * Formulários que viram conversa no WhatsApp.
 * - validação acessível (aria-invalid + mensagem por campo)
 * - monta a mensagem e abre o WhatsApp
 * - exibe estado de sucesso com link de fallback
 */
import { $, $$, waLink } from "./util.js";

const MSG = {
  valueMissing: "Campo obrigatório.",
  tooShort: (el) => `Escreva pelo menos ${el.minLength} caracteres.`,
  patternMismatch: "Formato inválido.",
};

function errorFor(el) {
  if (el.validity.valid) return "";
  if (el.validity.valueMissing) return el.dataset.msg || MSG.valueMissing;
  if (el.validity.tooShort) return MSG.tooShort(el);
  if (el.validity.patternMismatch) return MSG.patternMismatch;
  return el.validationMessage;
}

function showError(el) {
  const field = el.closest(".field");
  if (!field) return true;
  const msg = errorFor(el);
  let out = $(".field__err", field);
  if (!out) {
    out = document.createElement("span");
    out.className = "field__err";
    out.id = `${el.id || el.name}-err`;
    field.append(out);
  }
  out.textContent = msg;
  field.classList.toggle("has-error", !!msg);
  el.setAttribute("aria-invalid", msg ? "true" : "false");
  if (msg) el.setAttribute("aria-describedby", out.id);
  return !msg;
}

/**
 * @param {HTMLFormElement} form
 * @param {(data: FormData) => string} buildMessage
 */
export function whatsappForm(form, buildMessage) {
  form.noValidate = true;
  const fields = $$("input, select, textarea", form).filter((el) => el.name && el.type !== "checkbox");

  fields.forEach((el) => {
    el.addEventListener("blur", () => el.value && showError(el));
    el.addEventListener("input", () => el.closest(".has-error") && showError(el));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const invalid = fields.filter((el) => !showError(el));
    if (invalid.length) { invalid[0].focus(); return; }
    const url = waLink(buildMessage(new FormData(form)));
    window.open(url, "_blank", "noopener");
    const fallback = $("[data-fallback]", form);
    if (fallback) fallback.href = url;
    form.classList.add("is-done");
    $(".form__done", form)?.focus?.();
  });

  form.addEventListener("click", (e) => {
    if (e.target.closest("[data-again]")) { form.reset(); form.classList.remove("is-done"); fields[0]?.focus(); }
  });
}
