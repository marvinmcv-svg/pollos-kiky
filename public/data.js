// Single source of truth for menu, promos and branches.
// Used by the website (browser) and by Tío Kiky's AI (worker).
// price: number in Bs, or null when the price is confirmed by WhatsApp / at the branch.

export const WHATSAPP = "59175393168";
export const WHATSAPP_RECLAMOS = "https://wa.link/9n8qly";

export const CATEGORIES = [
  { id: "pollo", name: "Pollo leña & broasted", color: "#7b2a8e" },
  { id: "combos", name: "Combos", color: "#e8590c" },
  { id: "promos", name: "Promos", color: "#c2185b" },
  { id: "avivao", name: "Menú avivao", color: "#9e9d24" },
  { id: "milanesas", name: "Milanesas", color: "#f59f00" },
  { id: "kikids", name: "Kikids & Mc Llopo", color: "#f2c200" },
  { id: "ensaladas", name: "Ensaladas", color: "#2b8a3e" },
  { id: "postres", name: "Postres", color: "#1098ad" },
  { id: "bebidas", name: "Bebidas", color: "#12b886" }
];

const PRESA = { id: "presa", label: "Presa", values: ["Pecho", "Pierna"] };
const COCCION = { id: "coccion", label: "Cocción", values: ["Leña", "Broaster"] };

export const MENU = [
  { id: "cuarto-lena", cat: "pollo", name: "Cuarto a la leña", desc: "Dorado al fuego de leña, piel tostadita y ahumada. Con arroz, papas fritas y plátano.", price: null, img: "/img/cat/pollo.webp", cut: "/img/cut/plate-lena.webp", options: [PRESA] },
  { id: "cuarto-broaster", cat: "pollo", name: "Cuarto broaster", desc: "Crocante por fuera, jugoso por dentro. Con arroz, papas fritas y plátano.", price: null, img: "/img/cat/broaster.webp", cut: "/img/cut/plate-broaster.webp", options: [PRESA] },
  { id: "eco", cat: "pollo", name: "Eco", desc: "El económico de todos los días: tu presa con guarnición completa.", price: null, img: "/img/cat/combo.webp", options: [COCCION] },
  { id: "combo-familiar", cat: "combos", name: "Combo Familiar", desc: "2 cuartos + 2 económicos + soda de 2 L. Leña o broaster.", price: 99, days: [1, 2, 3, 4], when: "Lunes a jueves", img: "/img/promo/combo-familiar-99.webp", options: [COCCION] },
  { id: "mega-achetau", cat: "combos", name: "Mega Achetau", desc: "2 tocuars (pecho y pierna) + 2 ecos + 2 postres (brownie o tres leches) + soda 2 L. Pa' toda la family.", price: 160, days: [6, 0], when: "Sábado y domingo", img: "/img/promo/mega-achetau.webp", options: [COCCION] },
  { id: "pariente", cat: "combos", name: "Pariente · 2 Ecos", desc: "Dos económicos, leña o broasted, para vos y tu pariente.", price: 32, days: [1, 2, 3, 4, 5], when: "Lunes a viernes", img: "/img/day-sab.webp", options: [COCCION] },
  { id: "miercoles-broaster", cat: "promos", name: "Cuarto broaster de miércoles", desc: "Que el dólar y el diésel se pongan de acuerdo: nosotros ya quedamos en 25.", price: 25, days: [3], when: "Miércoles", img: "/img/cat/broaster.webp", cut: "/img/cut/plate-broaster.webp", options: [PRESA] },
  { id: "jueves-crazy", cat: "promos", name: "Jueves Crazy", desc: "2 cuartos a la leña. Precio especial pidiendo online.", price: 39, days: [4], when: "Jueves", img: "/img/promo/jueves-crazy.webp" },
  { id: "jueves-milas", cat: "promos", name: "Jueves de Milas 2×65", desc: "Dos milanesas, clásica o napolitana.", price: 65, days: [4], when: "Jueves", img: "/img/promo/jueves-milas.webp", options: [{ id: "mila", label: "Milas", values: ["2 clásicas", "2 napolitanas", "1 y 1"] }] },
  { id: "viernes-triple", cat: "promos", name: "Viernes triple presa", desc: "Tu cuarto a la leña o broaster viene con una presa extra. No te conformés con dos.", price: null, days: [5], when: "Viernes", img: "/img/cat/combo.webp", options: [COCCION] },
  { id: "sangui-2x22", cat: "promos", name: "Sangüi Cruky 2×22", desc: "Dos sangüis Cruky. No es solo achetarse, es hacerlo con estilo.", price: 22, img: "/img/day-mier.webp", cut: "/img/cut/cruky.webp" },
  { id: "cruky", cat: "avivao", name: "Sangüi Cruky", desc: "Pechuga crispy, queso derretido y pepinillos en pan brioche.", price: null, img: "/img/cat/avivao.webp", cut: "/img/cut/cruky.webp" },
  { id: "mila-clasica", cat: "milanesas", name: "Milanesa clásica", desc: "Crocante, con arroz, papas fritas y plátano.", price: null, img: "/img/cat/milanesas.webp", cut: "/img/cut/mila.webp" },
  { id: "mila-napolitana", cat: "milanesas", name: "Milanesa napolitana", desc: "Con queso gratinado y salsa. Para el antojo serio.", price: null, img: "/img/cat/milanesas.webp", cut: "/img/cut/mila.webp" },
  { id: "mc-llopo", cat: "kikids", name: "Mc Llopo", desc: "Hamburguesa de pollo crispy con lechuga, tomate y salsa.", price: null, img: "/img/cat/kikids.webp", cut: "/img/cut/mcllopo.webp" },
  { id: "ensalada-mexicana", cat: "ensaladas", name: "Ensalada mexicana", desc: "Fresquita: choclo, tomate, cebolla y más.", price: null, img: "/img/cat/ensaladas.webp", cut: "/img/cut/ensalada.webp" },
  { id: "brownie", cat: "postres", name: "Brownie", desc: "Chocolatoso y denso, como debe ser.", price: null, img: "/img/cat/postres.webp", cut: "/img/cut/brownie.webp" },
  { id: "tres-leches", cat: "postres", name: "Tres leches", desc: "El postre que nadie comparte.", price: null, img: "/img/cat/postres.webp" },
  { id: "coca-personal", cat: "bebidas", name: "Coca-Cola personal", desc: "Bien heladita.", price: null, img: "/img/cat/bebidas.webp", cut: "/img/cut/coca.webp" },
  { id: "soda-2l", cat: "bebidas", name: "Soda 2 litros", desc: "Pa' la mesa entera.", price: null, img: "/img/cat/bebidas.webp", cut: "/img/cut/coca.webp" }
];

// open/close in minutes from 00:00 (1440 = midnight)
export const BRANCHES = [
  { id: "cusis", name: "Los Cusis", addr: "Av. Los Cusis, entre Banzer y Beni", lat: -17.7639145, lng: -63.1766372, open: 600, close: 1440, map: "https://goo.gl/maps/aB9JRJ7buRSSbryi9", kids: true },
  { id: "hipermaxi-sur", name: "Hipermaxi Sur", addr: "Av. Santos Dumont y Av. Roque Aguilera", lat: -17.813973, lng: -63.18424, open: 600, close: 1350, map: "https://maps.app.goo.gl/WFrKdxgVCEqx824M8" },
  { id: "la-pampa", name: "La Pampa", addr: "Av. Virgen de Cotoca, entre 7mo y 8vo anillo", lat: -17.769236, lng: -63.118904, open: 600, close: 1440, map: "https://maps.app.goo.gl/R7hWJUdQqF5FGsUR7" },
  { id: "grigota", name: "Grigotá", addr: "Av. Grigotá, 5to anillo, doble vía La Guardia", lat: -17.815788, lng: -63.2131416, open: 600, close: 1440, map: "https://goo.gl/maps/JE9DaNQStEe999fj6", kids: true },
  { id: "banzer", name: "Av. Banzer", addr: "Av. Banzer, entre 7mo y 8vo anillo", lat: -17.7207517, lng: -63.1634934, open: 600, close: 1440, map: "https://goo.gl/maps/aHdrq6ZK7Eyi1n2N8", kids: true },
  { id: "comercial-brasil", name: "Comercial Brasil", addr: "Av. Brasil, Centro Comercial", lat: -17.7845528, lng: -63.1559211, open: 600, close: 1440, map: "https://goo.gl/maps/ktxEitVx5NNFjc9z7" },
  { id: "trompillo", name: "Trompillo", addr: "Diagonal plazuela El Trompillo", lat: -17.7991479, lng: -63.1759888, open: 600, close: 1440, map: "https://goo.gl/maps/YMUnTJMd4cJnW6wb6", kids: true },
  { id: "indana", name: "Indana", addr: "Av. Piraí 3er anillo, Centro Comercial Indana", lat: -17.7928577, lng: -63.20539, open: 600, close: 1320, map: "https://maps.app.goo.gl/ue3Tn9YBejd7QogL9" },
  { id: "santos-dumont", name: "Santos Dumont", addr: "Av. Santos Dumont, casi 4to anillo", lat: -17.8213161, lng: -63.1843241, open: 600, close: 1440, map: "https://goo.gl/maps/VCk263TybkskqvE1A", kids: true },
  { id: "busch", name: "Busch", addr: "Av. Busch, 3er anillo interno, frente al Patio Design", lat: -17.7707817, lng: -63.2023941, open: 600, close: 1440, map: "https://goo.gl/maps/wkzUiW71VXFCS2Pj8" },
  { id: "la-chonta", name: "La Chonta", addr: "Autovía al Norte, ingreso La Pradera", lat: -17.6995674, lng: -63.164122, open: 600, close: 1440, map: "https://maps.app.goo.gl/CbPw6U2J6eh5Wban7" },
  { id: "mega-center", name: "Mega Center", addr: "Av. Trompillo, Cine Center René Moreno", lat: -17.7980314, lng: -63.1796352, open: 600, close: 1440, map: "https://maps.app.goo.gl/TDoYXwbQ6Hx8qkKW9" }
];

export const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

export const KIDS_PARTY = "Kids Party los sábados y domingos (12:30–14:30 y 19:00–21:00) con pinta caritas y coloreables, en Av. Banzer, Santos Dumont, Grigotá, Trompillo y Los Cusis.";

export const fmtTime = m => m >= 1440 ? "00:00" : `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

// Santa Cruz is UTC-4 all year.
export const scNow = (d = new Date()) => {
  const t = new Date(d.getTime() - 4 * 3600e3);
  return { day: t.getUTCDay(), mins: t.getUTCHours() * 60 + t.getUTCMinutes() };
};
export const isOpen = (b, now = scNow()) => now.mins >= b.open && now.mins < b.close;
