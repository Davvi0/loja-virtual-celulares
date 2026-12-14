/**
 * Dados institucionais da Prime Cell.
 * Fonte: perfil público do Instagram @primecell.demo.
 * Campos marcados com `null` ou TODO precisam ser confirmados pela loja.
 */
export const STORE = {
  name: "Prime Cell",
  tagline: "Loja especializada em iPhones",
  instagram: "primecell.demo",
  instagramUrl: "#",
  // Número do link da bio (wa.me/5511900000000)
  whatsapp: "5511900000000",
  whatsappDisplay: "(11) 90000-0000",
  // TODO: o avatar do Instagram exibe (11) 90000-0001 — confirmar qual é o número oficial de vendas.
  whatsappAlt: "(11) 90000-0001",
  // A bio mostra apenas "São Paulo" — endereço completo a confirmar.
  address: null,
  cityHint: "São Paulo",
  hours: null, // TODO: horário de funcionamento
  clients: "+2.000", // "+de 2.000 clientes satisfeitos" (bio do Instagram)
};

/** Categorias do catálogo — a ordem aqui define a ordem na interface. */
export const CATEGORIES = [
  { id: "iphone-lacrado", label: "iPhones lacrados", short: "Lacrados", kind: "iphone-pro" },
  { id: "iphone-seminovo", label: "iPhones seminovos", short: "Seminovos", kind: "iphone" },
  { id: "android", label: "Xiaomi e Realme", short: "Xiaomi & Realme", kind: "android" },
  { id: "smartwatch", label: "Smartwatches", short: "Smartwatches", kind: "watch" },
  { id: "audio", label: "Fones de ouvido", short: "Fones", kind: "earbuds" },
  { id: "acessorios", label: "Acessórios", short: "Acessórios", kind: "charger" },
  { id: "perfumes", label: "Perfumes e outros", short: "Perfumes", kind: "perfume" },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
