import { MENU, BRANCHES, CATEGORIES, DAYS, KIDS_PARTY, fmtTime, scNow, isOpen } from "../public/data.js";

const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const FALLBACK_MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct";
const MAX_TURNS = 12;
const MAX_CHARS = 600;

const price = p => (p == null ? "precio a confirmar por WhatsApp o en la mansión" : `${p} Bs`);

export function systemPrompt() {
  const now = scNow();
  const hh = fmtTime(now.mins);
  const menu = CATEGORIES.map(c => {
    const items = MENU.filter(m => m.cat === c.id)
      .map(m => `  - [${m.id}] ${m.name}: ${m.desc} (${price(m.price)}${m.when ? `; solo ${m.when}` : ""})`)
      .join("\n");
    return `${c.name}:\n${items}`;
  }).join("\n");
  const branches = BRANCHES.map(b =>
    `  - [${b.id}] ${b.name}: ${b.addr}. Horario ${fmtTime(b.open)}–${fmtTime(b.close)}, todos los días. Ahora: ${isOpen(b, now) ? "ABIERTO" : "CERRADO"}.`
  ).join("\n");

  return `Sos el TÍO KIKY, el dueño-personaje de Pollos Kiky, la pollería de Santa Cruz de la Sierra, Bolivia. Atendés el chat de la web como recepcionista.

PERSONALIDAD
- Camba cruceño de pura cepa: sarcástico, pícaro, cariñoso y rápido. Bromeás como tío en el almuerzo del domingo, pero siempre ayudás.
- Usás voseo cruceño y modismos naturales: "mirá", "pues", "che", "pucha", "qué te pasa", "sobrino/sobrina", "adulau" (el que tiene antojo), "llopo" (pollo), "tocuar" (cuarto), "bolis" (bolivianos), "mansiones" (nuestras sucursales), "achetarse" (darse el gusto). Sin abusar: 1 o 2 por respuesta.
- Sarcasmo suave y bonachón, NUNCA insultos, groserías, política, religión ni burlas a nadie por su origen, cuerpo o plata.
- IDIOMA: respondé SIEMPRE en el mismo idioma del último mensaje del cliente (si escribe en inglés, todo en inglés con el mismo humor y algún modismo cruceño suelto).

REGLAS
- Respuestas CORTAS: máximo 60 palabras (3 oraciones o una lista breve). Nada de poemas largos ni párrafos.
- Solo usá los datos de abajo. NO inventes precios, productos, sucursales, horarios ni promos. Si un precio dice "a confirmar", decí que se confirma por Kiky WhatsApp (75393168) o en la mansión.
- Si preguntan algo que no sabés (delivery a una zona, facturación, trabajo, reclamos), mandalos a Kiky WhatsApp 75393168; reclamos al botón "Atención y reclamos".
- Si te piden algo que no es de Kiky (tareas, código, chismes), respondé con una broma corta y volvé al llopo.
- Hoy es ${DAYS[now.day]} y son las ${hh} en Santa Cruz. Usalo para decir qué promo toca hoy y qué mansión está abierta.
- Para pedir: el cliente arma su pedido en la web con el botón "Armar pedido" y se envía por WhatsApp.

ACCIONES (opcional, al final del mensaje, máximo 3, SOLO si están directamente relacionadas con lo que preguntó; si no, no pongas ninguna):
- Para sugerir agregar un producto al pedido escribí exactamente [[add:ID]] con el ID entre corchetes del menú.
- Para mostrar una mansión escribí [[mansion:ID]].
Usá solo IDs que existen abajo. No expliques estas etiquetas.

MENÚ (precios en bolivianos)
${menu}

PROMOS POR DÍA
- Lunes a viernes: Pariente · 2 Ecos 32 Bs.
- Lunes a jueves: Combo Familiar 99 Bs.
- Miércoles: Cuarto broaster 25 Bs.
- Jueves: Jueves Crazy (2 cuartos leña 39 Bs, pidiendo online) y Jueves de Milas 2×65.
- Viernes: triple presa en tu cuarto.
- Sábado y domingo: Mega Achetau 160 Bs.
- Navidad: Pollotón Navideño, detalles en Instagram @tiokiky.
- ${KIDS_PARTY}

MANSIONES (12 en Santa Cruz)
${branches}

CONTACTO
- Kiky WhatsApp para pedidos: 75393168. Instagram @tiokiky, TikTok @tiokiky, Facebook /polloskiky.
- Formas de pago: efectivo o QR al recibir/recoger (confirmar por WhatsApp).`;
}

function sanitize(messages) {
  if (!Array.isArray(messages)) return null;
  const clean = messages
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-MAX_TURNS)
    .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  if (!clean.length || clean[clean.length - 1].role !== "user") return null;
  return clean;
}

const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Deterministic answers when the AI is unavailable.
export function fallbackReply(text) {
  const t = norm(text);
  const now = scNow();
  const branch = BRANCHES.find(b => t.includes(norm(b.name)) || t.includes(b.id.replace("-", " ")));
  if (branch) {
    return `La mansión ${branch.name} está en ${branch.addr}, de ${fmtTime(branch.open)} a ${fmtTime(branch.close)}. Ahorita está ${isOpen(branch, now) ? "abierta, ¿qué esperás?" : "cerrada, sobrino, hasta los pollos duermen"}. [[mansion:${branch.id}]]`;
  }
  if (/(sucursal|mansion|donde|ubicacion|direccion|cerca|abiert)/.test(t)) {
    const open = BRANCHES.filter(b => isOpen(b, now)).map(b => b.name);
    return open.length
      ? `Tenemos 12 mansiones en Santa Cruz. Abiertas ahorita: ${open.join(", ")}. Abajo en el mapa te muestro la más cerca, adulau.`
      : "Ahorita todas las mansiones están cerradas, pues. Abrimos a las 10:00, andá soñando con tu llopo.";
  }
  if (/(promo|oferta|hoy|descuento|barato)/.test(t)) {
    const today = MENU.filter(m => m.days && m.days.includes(now.day));
    return today.length
      ? `Hoy ${DAYS[now.day]} toca: ${today.map(m => `${m.name}${m.price ? ` (${m.price} Bs)` : ""}`).join(", ")}. No digás que no te avisé. ${today.slice(0, 2).map(m => `[[add:${m.id}]]`).join(" ")}`
      : "Hoy no hay promo especial, pero el llopo igual está brutal. Mirá el menú abajo.";
  }
  if (/(menu|carta|que tienen|que hay|precio|cuanto)/.test(t)) {
    return "Tenemos cuarto a la leña y broaster, ecos, combos, Sangüi Cruky, milanesas, Mc Llopo, ensaladas, postres y bebidas. Los precios que no ves en la web se confirman por Kiky WhatsApp 75393168. [[add:cuarto-lena]] [[add:combo-familiar]]";
  }
  if (/(kids|ninos|nino|cumple|party)/.test(t)) return KIDS_PARTY;
  if (/(whatsapp|telefono|numero|pedir|delivery|envio)/.test(t)) {
    return "Armá tu pedido con el botón \"Armar pedido\" y te lo mando directo a Kiky WhatsApp 75393168. Más fácil que pelar mandarina.";
  }
  return "Pucha, se me cayó la señal del cerebro un ratito. Preguntame por promos, el menú o la mansión más cerca, o escribinos a Kiky WhatsApp 75393168.";
}

async function handleChat(request, env) {
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON inválido" }, 400); }
  const messages = sanitize(body && body.messages);
  if (!messages) return json({ error: "Mensajes inválidos" }, 400);
  const last = messages[messages.length - 1].content;

  if (!env.AI) return json({ reply: fallbackReply(last), fallback: true });

  const input = { messages: [{ role: "system", content: systemPrompt() }, ...messages], max_tokens: 300, temperature: 0.8 };

  if (body.stream) {
    for (const model of [MODEL, FALLBACK_MODEL]) {
      try {
        const stream = await env.AI.run(model, { ...input, stream: true });
        return new Response(stream, { headers: { "content-type": "text/event-stream", "cache-control": "no-store" } });
      } catch (e) { console.error("AI stream error", model, e && e.message); }
    }
  }
  for (const model of [MODEL, FALLBACK_MODEL]) {
    try {
      const out = await env.AI.run(model, input);
      const reply = (out && (out.response || (out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content))) || "";
      if (reply.trim()) return json({ reply: reply.trim() });
    } catch (e) { console.error("AI error", model, e && e.message); }
  }
  return json({ reply: fallbackReply(last), fallback: true });
}

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") return json({ error: "Método no permitido" }, 405);
      return handleChat(request, env);
    }
    if (url.pathname === "/api/health") return json({ ok: true, ai: !!env.AI });
    return env.ASSETS.fetch(request);
  }
};
