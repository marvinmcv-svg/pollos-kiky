import { MENU, CATEGORIES, BRANCHES, DAYS, WHATSAPP, fmtTime, scNow, isOpen } from "/data.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const byId = Object.fromEntries(MENU.map(m => [m.id, m]));
const catColor = Object.fromEntries(CATEGORIES.map(c => [c.id, c.color]));
const isWide = src => /\/promo\/|\/day-/.test(src);
const money = n => `${n} Bs`;

/* ---------- toast ---------- */
const toastEl = $("#toast");
let toastT;
function toast(html) {
  toastEl.innerHTML = html;
  toastEl.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

/* ---------- nav ---------- */
const nav = $(".nav");
const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
$("#yr").textContent = new Date().getFullYear();

/* ---------- tickers ---------- */
const t1 = ["Dame llopooo", "Pollotón navideño", "Miércoles de Kiky", "Viernes triple presa", "Mega Achetau pa' toda la family"];
const t2 = ["Leña o broaster", "12 mansiones", "Kiky WhatsApp 75393168", "Sabor brutal", "Hablá con el Tío Kiky"];
for (const [sel, words] of [[".t1 .track", t1], [".t2 .track", t2]]) {
  const one = words.map(w => `<span>${esc(w)}</span><i></i>`).join("");
  $(sel).innerHTML = one + one + one + one;
}

/* ---------- hero: fly-in, bob, mouse + scroll parallax ---------- */
const floaters = $$(".fl").map((el, i) => ({ el, depth: +el.dataset.depth, ready: false, phase: i * 1.3, rot: parseFloat(getComputedStyle(el).getPropertyValue("--r")) || 0 }));
floaters.forEach(f => f.el.addEventListener("animationend", () => { f.el.style.animation = "none"; f.el.style.opacity = 1; f.ready = true; }, { once: true }));
let mx = 0, my = 0, tx = 0, ty = 0;
const hero = $(".hero");
if (!reduced) {
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - .5;
    my = (e.clientY - r.top) / r.height - .5;
  });
  hero.addEventListener("pointerleave", () => { mx = 0; my = 0; });
  const loop = t => {
    tx += (mx - tx) * .06; ty += (my - ty) * .06;
    const sy = Math.min(scrollY, innerHeight * 1.2);
    if (sy < innerHeight * 1.3) {
      for (const f of floaters) {
        if (!f.ready) continue;
        const bob = Math.sin(t / 1100 + f.phase) * 10;
        const rot = f.rot + Math.sin(t / 1700 + f.phase) * 3 + tx * 8 * f.depth;
        f.el.style.transform = `translate3d(${tx * -60 * f.depth}px, ${ty * -40 * f.depth + bob - sy * f.depth * .5}px, 0) rotate(${rot}deg)`;
      }
      $(".mega").style.transform = `translate3d(0, ${sy * .25}px, 0)`;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ---------- story scroll ---------- */
const story = $("#sabor"), steps = $$(".story-steps li"), plates = { lena: $(".sp-lena"), broaster: $(".sp-broaster") };
function onStory() {
  const r = story.getBoundingClientRect();
  const total = r.height - innerHeight;
  const p = Math.min(1, Math.max(0, -r.top / total));
  story.style.setProperty("--p", p.toFixed(4));
  const idx = p < .34 ? 0 : p < .67 ? 1 : 2;
  steps.forEach((s, i) => s.classList.toggle("on", i === idx));
  plates.lena.classList.toggle("on", idx !== 1);
  plates.broaster.classList.toggle("on", idx === 1);
}
addEventListener("scroll", onStory, { passive: true }); onStory();

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
$$(".kids-inner > *, .places-head, .tio-inner > *, .promos-head, .menu-head").forEach(el => { el.classList.add("reveal"); io.observe(el); });

/* ---------- promos by day ---------- */
const now = scNow();
const dayTabs = [1, 2, 3, 4, 5, 6, 0];
const dayShort = { 0: "Dom", 1: "Lun", 2: "Mar", 3: "Mié", 4: "Jue", 5: "Vie", 6: "Sáb" };
const daysEl = $("#days"), stage = $("#promoStage");
daysEl.innerHTML = dayTabs.map(d => `<button role="tab" type="button" data-day="${d}" aria-selected="false" aria-controls="promoStage" ${d === now.day ? 'class="today"' : ""}>${dayShort[d]}</button>`).join("");
function showDay(d, focus) {
  $$("button", daysEl).forEach(b => { const on = +b.dataset.day === d; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  const items = MENU.filter(m => m.days && m.days.includes(d));
  stage.innerHTML = items.map(m => `
    <article class="promo-card">
      <div class="pm"><img src="${m.img}" alt="" loading="lazy" class="${isWide(m.img) ? "contain" : ""}"></div>
      <div class="pb">
        <span class="when">${esc(m.when || DAYS[d])}</span>
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.desc)}</p>
        <div class="row">
          <span class="price-big">${m.price != null ? `<b>${m.price}</b> Bs` : "Precio por WhatsApp"}</span>
          <button type="button" class="add" data-add="${m.id}"><svg aria-hidden="true"><use href="#i-plus"/></svg> Agregar</button>
        </div>
      </div>
    </article>`).join("") || `<p class="muted">Hoy no hay promo especial, pero el llopo igual está brutal.</p>`;
  $("#todayLine").textContent = d === now.day ? `Hoy es ${DAYS[d]}: esto es lo que toca.` : `Promos del ${DAYS[d]}.`;
}
daysEl.addEventListener("click", e => { const b = e.target.closest("button"); if (b) showDay(+b.dataset.day); });
daysEl.addEventListener("keydown", e => {
  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!d) return; e.preventDefault();
  const cur = dayTabs.indexOf(+$('[aria-selected="true"]', daysEl).dataset.day);
  showDay(dayTabs[(cur + d + 7) % 7], true);
});
showDay(now.day);

/* ---------- menu ---------- */
const catBar = $("#catBar"), grid = $("#grid");
let currentCat = "all";
catBar.innerHTML = `<button type="button" data-cat="all" class="on" aria-pressed="true">Todo</button>` +
  CATEGORIES.map(c => `<button type="button" data-cat="${c.id}" style="--c:${c.color}" aria-pressed="false"><i></i>${esc(c.name)}</button>`).join("");
function renderGrid() {
  const items = MENU.filter(m => currentCat === "all" || m.cat === currentCat);
  grid.innerHTML = items.map(m => {
    const today = m.days && m.days.includes(now.day);
    return `<article class="card" style="--c:${catColor[m.cat]}">
      <div class="media"><img src="${m.img}" alt="${esc(m.name)}" loading="lazy" class="${isWide(m.img) ? "contain" : ""}">
        ${m.when ? `<span class="tag ${today ? "today" : ""}">${today ? "Hoy" : esc(m.when)}</span>` : ""}</div>
      <div class="body">
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.desc)}</p>
        <div class="card-foot">
          ${m.price != null ? `<span class="price">${money(m.price)}</span>` : `<span class="price tbd">Precio por WhatsApp</span>`}
          <button type="button" class="add" data-add="${m.id}" aria-label="Agregar ${esc(m.name)}"><svg aria-hidden="true"><use href="#i-plus"/></svg> Agregar</button>
        </div>
      </div>
    </article>`;
  }).join("");
  $$(".card", grid).forEach((c, i) => { c.style.transitionDelay = `${Math.min(i, 8) * 40}ms`; io.observe(c); });
}
catBar.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  currentCat = b.dataset.cat;
  $$("button", catBar).forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
  b.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" });
  renderGrid();
});
renderGrid();

/* ---------- cart state ---------- */
const STORE = "kiky-cart-v1";
let cart = { lines: [] };
try { cart = JSON.parse(localStorage.getItem(STORE)) || cart; cart.lines = (cart.lines || []).filter(l => byId[l.id]); } catch {}
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(cart)); } catch {} };
const lineKey = (id, opts) => id + "|" + Object.values(opts || {}).join("|");

function addToCart(id, opts = {}, qty = 1, fromEl) {
  const m = byId[id]; if (!m) return;
  const key = lineKey(id, opts);
  const ex = cart.lines.find(l => l.key === key);
  if (ex) ex.qty += qty; else cart.lines.push({ key, id, opts, qty });
  save(); renderCart();
  flyTo(fromEl, m.img);
  $$("[data-count]").forEach(c => { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); });
  toast(`<b>${qty}× ${esc(m.name)}</b> al pedido. ¡Eso, adulau!`);
}
function flyTo(fromEl, src) {
  if (reduced || !fromEl) return;
  const target = $(".dock-cart.show") || $(".pill-cart");
  const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
  const img = document.createElement("img");
  img.src = src; img.className = "flyer"; img.alt = "";
  img.style.left = a.left + a.width / 2 - 45 + "px"; img.style.top = a.top + a.height / 2 - 45 + "px";
  document.body.appendChild(img);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    img.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.25)`;
    img.style.opacity = ".3";
  }));
  setTimeout(() => img.remove(), 850);
}

/* ---------- option sheet ---------- */
const sheet = $("#optSheet"), optForm = $("#optForm");
let sheetItem = null, sheetQty = 1, sheetFrom = null;
function openOptions(id, fromEl) {
  const m = byId[id];
  if (!m.options || !m.options.length) { addToCart(id, {}, 1, fromEl); return; }
  sheetItem = m; sheetQty = 1; sheetFrom = fromEl;
  $("#optHero").style.setProperty("--c", catColor[m.cat]);
  $("#optHero").innerHTML = `<img src="${m.img}" alt="" class="${isWide(m.img) ? "contain" : ""}">`;
  $("#optTitle").textContent = m.name;
  $("#optDesc").textContent = m.desc + (m.price != null ? ` · ${money(m.price)}` : "");
  $("#optFields").innerHTML = m.options.map(o => `<fieldset class="optgroup"><legend>${esc(o.label)}</legend><div class="choices">
    ${o.values.map((v, i) => `<label><input type="radio" name="${o.id}" value="${esc(v)}" ${i === 0 ? "checked" : ""}><span>${esc(v)}</span></label>`).join("")}</div></fieldset>`).join("");
  $("#optQty").textContent = 1;
  if (typeof sheet.showModal === "function") sheet.showModal(); else sheet.setAttribute("open", "");
}
sheet.addEventListener("click", e => {
  const q = e.target.closest("[data-q]");
  if (q) { sheetQty = Math.max(1, Math.min(20, sheetQty + +q.dataset.q)); $("#optQty").textContent = sheetQty; }
  if (e.target === sheet) sheet.close("cancel");
});
sheet.addEventListener("close", () => {
  if (sheet.returnValue !== "add" || !sheetItem) return;
  const opts = {};
  sheetItem.options.forEach(o => { const c = $(`input[name="${o.id}"]:checked`, optForm); opts[o.label] = c ? c.value : o.values[0]; });
  addToCart(sheetItem.id, opts, sheetQty, sheetFrom);
  sheetItem = null;
});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-add]");
  if (b) openOptions(b.dataset.add, b);
});

/* ---------- cart drawer / funnel ---------- */
const drawer = $("#cart"), linesEl = $("#lines"), nextBtn = $("#next"), backBtn = $("#stepBack");
let step = 0, lastFocus = null;
const stepTitles = ["Tu pedido", "Entrega", "Tus datos", "Confirmá"];
const fBranch = $("#fBranch");
fBranch.innerHTML = BRANCHES.map(b => `<option value="${b.id}">${esc(b.name)} — ${esc(b.addr)}</option>`).join("");
const form = cart.form || {};
const fields = ["fAddr", "fRef", "fName", "fPhone", "fNote", "fWhen", "fBranch"];
fields.forEach(id => { if (form[id]) $("#" + id).value = form[id]; $("#" + id).addEventListener("input", () => { cart.form = cart.form || {}; cart.form[id] = $("#" + id).value; save(); }); });
const radio = n => ($(`input[name="${n}"]:checked`) || {}).value;
if (form.mode) $(`input[name="mode"][value="${form.mode}"]`).checked = true;
if (form.pay) $(`input[name="pay"][value="${form.pay}"]`).checked = true;
$$('input[name="mode"],input[name="pay"]').forEach(r => r.addEventListener("change", () => { cart.form = cart.form || {}; cart.form[r.name] = r.value; save(); syncMode(); }));
function syncMode() { $("#deliveryFields").hidden = radio("mode") !== "delivery"; }
syncMode();
let gps = form.gps || null;

function totals() {
  let sum = 0, unknown = 0, count = 0;
  for (const l of cart.lines) { const m = byId[l.id]; count += l.qty; if (m.price == null) unknown += l.qty; else sum += m.price * l.qty; }
  return { sum, unknown, count };
}
function renderCart() {
  const { sum, unknown, count } = totals();
  $$("[data-count]").forEach(c => c.textContent = count);
  $(".dock-cart").classList.toggle("show", count > 0);
  $("[data-total]").textContent = count ? (sum ? `${money(sum)}${unknown ? "+" : ""}` : "Ver pedido") : "Tu pedido";
  $("#emptyCart").hidden = count > 0;
  linesEl.innerHTML = cart.lines.map(l => {
    const m = byId[l.id];
    const opts = Object.entries(l.opts || {}).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join(" · ");
    return `<li class="line" style="--c:${catColor[m.cat]}"><img src="${m.img}" alt="">
      <div><h4>${esc(m.name)}</h4>${opts ? `<div class="opts">${opts}</div>` : ""}<div class="lp">${m.price != null ? money(m.price * l.qty) : "A confirmar"}</div></div>
      <div class="ctrl"><div class="qty" role="group" aria-label="Cantidad de ${esc(m.name)}">
        <button type="button" data-lq="-1" data-key="${esc(l.key)}" aria-label="Menos"><svg aria-hidden="true"><use href="#i-minus"/></svg></button>
        <output>${l.qty}</output>
        <button type="button" data-lq="1" data-key="${esc(l.key)}" aria-label="Más"><svg aria-hidden="true"><use href="#i-plus"/></svg></button></div>
        <button type="button" class="rm" data-rm="${esc(l.key)}"><svg aria-hidden="true"><use href="#i-trash"/></svg> Quitar</button></div></li>`;
  }).join("");
  const inCart = new Set(cart.lines.map(l => l.id));
  const ups = ["coca-personal", "brownie", "soda-2l", "tres-leches", "ensalada-mexicana"].filter(id => !inCart.has(id)).slice(0, 4);
  $("#upsell").innerHTML = count && ups.length ? `<h3>¿Y para acompañar?</h3><div class="ups">${ups.map(id => { const m = byId[id]; return `<button type="button" data-add="${id}"><img src="${m.img}" alt=""><b>${esc(m.name)}</b><span>+ Agregar</span></button>`; }).join("")}</div>` : "";
  $("#total").textContent = !sum && unknown ? "A confirmar" : money(sum) + (unknown ? " +" : "");
  $("#totalNote").textContent = unknown ? `${unknown} producto${unknown > 1 ? "s" : ""} con precio a confirmar por WhatsApp.` : count ? "Delivery con costo según zona, se confirma por WhatsApp." : "";
  if (step === 0) nextBtn.disabled = count === 0;
}
linesEl.addEventListener("click", e => {
  const q = e.target.closest("[data-lq]"), rm = e.target.closest("[data-rm]");
  if (q) { const l = cart.lines.find(x => x.key === q.dataset.key); l.qty += +q.dataset.lq; if (l.qty < 1) cart.lines = cart.lines.filter(x => x !== l); }
  if (rm) cart.lines = cart.lines.filter(x => x.key !== rm.dataset.rm);
  if (q || rm) { save(); renderCart(); }
});

function setStep(s) {
  step = s;
  $$(".step", drawer).forEach(p => p.hidden = +p.dataset.panel !== s);
  $$(".steps li", drawer).forEach((li, i) => li.classList.toggle("on", i <= s));
  $("#cartTitle").textContent = stepTitles[s];
  backBtn.hidden = s === 0;
  nextBtn.disabled = s === 0 && !totals().count;
  nextBtn.innerHTML = s === 3 ? `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z"/></svg> Enviar por WhatsApp` : "Continuar";
  nextBtn.classList.toggle("btn-wa", s === 3); nextBtn.classList.toggle("btn-gold", s !== 3);
  if (s === 3) $("#preview").textContent = buildMessage();
  $(".drawer-body").scrollTop = 0;
}
function validate() {
  $("#err1").textContent = ""; $("#err2").textContent = "";
  $$("[aria-invalid]", drawer).forEach(x => x.removeAttribute("aria-invalid"));
  if (step === 1 && radio("mode") === "delivery" && !$("#fAddr").value.trim() && !gps) {
    $("#fAddr").setAttribute("aria-invalid", "true"); $("#err1").textContent = "Poné tu dirección o adjuntá tu ubicación GPS, que el Tío no es adivino."; $("#fAddr").focus(); return false;
  }
  if (step === 2 && !$("#fName").value.trim()) {
    $("#fName").setAttribute("aria-invalid", "true"); $("#err2").textContent = "¿A nombre de quién va el pedido?"; $("#fName").focus(); return false;
  }
  return true;
}
function buildMessage() {
  const { sum, unknown } = totals();
  const b = BRANCHES.find(x => x.id === fBranch.value);
  const mode = radio("mode");
  const L = ["*Pedido web — Pollos Kiky* 🍗", ""];
  L.push(`👤 *Nombre:* ${$("#fName").value.trim()}`);
  if ($("#fPhone").value.trim()) L.push(`📱 *Celular:* ${$("#fPhone").value.trim()}`);
  if (mode === "delivery") {
    L.push(`🛵 *Delivery* (mansión ${b.name})`);
    if ($("#fAddr").value.trim()) L.push(`📍 *Dirección:* ${$("#fAddr").value.trim()}`);
    if ($("#fRef").value.trim()) L.push(`🏠 *Referencia:* ${$("#fRef").value.trim()}`);
    if (gps) L.push(`🗺️ *Ubicación:* https://maps.google.com/?q=${gps.lat},${gps.lng}`);
  } else {
    L.push(`🏪 *Recojo en:* ${b.name} — ${b.addr}`);
  }
  L.push(`🕒 *Para:* ${$("#fWhen").value}`);
  L.push(`💳 *Pago:* ${radio("pay")}`, "", "*Pedido:*");
  for (const l of cart.lines) {
    const m = byId[l.id];
    const opts = Object.entries(l.opts || {}).map(([k, v]) => `${k}: ${v}`).join(", ");
    L.push(`• ${l.qty}× ${m.name}${opts ? ` (${opts})` : ""} — ${m.price != null ? money(m.price * l.qty) : "precio a confirmar"}`);
  }
  L.push("", `*Total referencial:* ${sum ? money(sum) : "—"}${unknown ? " + productos a confirmar" : ""}${mode === "delivery" ? " + delivery" : ""}`);
  if ($("#fNote").value.trim()) L.push(`📝 *Nota:* ${$("#fNote").value.trim()}`);
  return L.join("\n");
}
nextBtn.addEventListener("click", () => {
  if (!validate()) return;
  if (step < 3) return setStep(step + 1);
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(buildMessage())}`;
  window.open(url, "_blank", "noopener");
  toast("<b>¡Listo!</b> Te abrimos WhatsApp con tu pedido.");
});
backBtn.addEventListener("click", () => setStep(Math.max(0, step - 1)));
function openCart() {
  lastFocus = document.activeElement;
  closeChat();
  drawer.removeAttribute("inert"); drawer.setAttribute("aria-hidden", "false");
  drawer.classList.add("open"); document.body.classList.add("cart-open");
  document.documentElement.style.overflow = "hidden";
  setStep(0);
  setTimeout(() => $(".drawer-head [data-close-cart]").focus(), 50);
}
function closeCart() {
  if (!drawer.classList.contains("open")) return;
  drawer.classList.remove("open"); document.body.classList.remove("cart-open");
  drawer.setAttribute("aria-hidden", "true"); drawer.setAttribute("inert", "");
  document.documentElement.style.overflow = "";
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-open-cart]")) openCart();
  if (e.target.closest("[data-close-cart]")) closeCart();
});
addEventListener("keydown", e => { if (e.key === "Escape") { closeCart(); closeChat(); } });

/* geolocation helpers */
const dist = (a, b) => {
  const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
let myPos = null;
function getPos() {
  return new Promise((res, rej) => {
    if (myPos) return res(myPos);
    if (!navigator.geolocation) return rej(new Error("Tu navegador no comparte ubicación."));
    navigator.geolocation.getCurrentPosition(p => { myPos = { lat: p.coords.latitude, lng: p.coords.longitude }; res(myPos); },
      () => rej(new Error("No pudimos obtener tu ubicación. Revisá los permisos del navegador.")), { enableHighAccuracy: true, timeout: 12000 });
  });
}
const nearestBranch = pos => BRANCHES.map(b => ({ b, d: dist(pos, b) })).sort((x, y) => x.d - y.d)[0];
$("#nearest").addEventListener("click", async () => {
  $("#gpsMsg").textContent = "Buscando tu mansión más cerca…";
  try { const n = nearestBranch(await getPos()); fBranch.value = n.b.id; fBranch.dispatchEvent(new Event("input")); $("#gpsMsg").textContent = `La más cerca: ${n.b.name}, a ${n.d.toFixed(1)} km.`; }
  catch (e) { $("#gpsMsg").textContent = e.message; }
});
$("#shareLoc").addEventListener("click", async () => {
  $("#gpsMsg").textContent = "Obteniendo tu ubicación…";
  try { gps = await getPos(); cart.form = cart.form || {}; cart.form.gps = gps; save(); $("#gpsMsg").textContent = "Ubicación GPS adjuntada al pedido."; const n = nearestBranch(gps); fBranch.value = n.b.id; }
  catch (e) { $("#gpsMsg").textContent = e.message; }
});
renderCart();

/* ---------- branches: map + list ---------- */
const placesEl = $("#places"), openNow = $("#openNow");
let map, markers = {}, meMarker;
function renderPlaces() {
  const n = scNow();
  let list = BRANCHES.map(b => ({ b, d: myPos ? dist(myPos, b) : null, open: isOpen(b, n) }));
  if (openNow.checked) list = list.filter(x => x.open);
  if (myPos) list.sort((a, c) => a.d - c.d);
  placesEl.innerHTML = list.map(({ b, d, open }) => `<li><div class="place" data-branch="${b.id}" tabindex="0" role="button" aria-label="Ver ${esc(b.name)} en el mapa">
    <h3>${esc(b.name)}</h3><span class="status ${open ? "open" : "closed"}">${open ? "Abierto" : "Cerrado"}</span>
    <p>${esc(b.addr)}</p>
    <div class="meta"><span>${fmtTime(b.open)}–${fmtTime(b.close)}</span>${d != null ? `<span class="dist">${d.toFixed(1)} km</span>` : ""}<a href="${b.map}" target="_blank" rel="noopener">Cómo llegar</a></div></div></li>`).join("")
    || `<li class="muted">Ahora mismo todas las mansiones están cerradas. Abrimos a las 10:00.</li>`;
  if (map) BRANCHES.forEach(b => { const el = markers[b.id].getElement(); if (el) el.querySelector(".kpin").classList.toggle("closed", !isOpen(b, n)); });
}
function focusBranch(id) {
  $$(".place", placesEl).forEach(p => p.classList.toggle("on", p.dataset.branch === id));
  if (map) { const b = BRANCHES.find(x => x.id === id); map.flyTo([b.lat, b.lng], 15, { duration: reduced ? 0 : 1 }); markers[id].openPopup(); }
}
placesEl.addEventListener("click", e => { if (e.target.closest("a")) return; const p = e.target.closest(".place"); if (p) focusBranch(p.dataset.branch); });
placesEl.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("place")) { e.preventDefault(); focusBranch(e.target.dataset.branch); } });
openNow.addEventListener("change", renderPlaces);
$("#locate").addEventListener("click", async () => {
  $("#locMsg").textContent = "Buscando dónde andás…";
  try {
    const pos = await getPos(); const n = nearestBranch(pos);
    $("#locMsg").textContent = `Tu mansión más cerca es ${n.b.name}, a ${n.d.toFixed(1)} km. ${isOpen(n.b) ? "Está abierta, ¿qué esperás?" : "Ahorita está cerrada."}`;
    renderPlaces();
    if (map) { if (meMarker) meMarker.remove(); meMarker = L.marker([pos.lat, pos.lng], { icon: L.divIcon({ className: "", html: '<div class="me-pin"></div>', iconSize: [18, 18] }) }).addTo(map); }
    focusBranch(n.b.id);
  } catch (e) { $("#locMsg").textContent = e.message; }
});
function initMap() {
  if (map || !window.L) return;
  map = L.map("map", { scrollWheelZoom: false, zoomControl: true }).setView([-17.78, -63.175], 12);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
  BRANCHES.forEach(b => {
    const icon = L.divIcon({ className: "", html: `<div class="kpin"><span></span></div>`, iconSize: [38, 38], iconAnchor: [19, 38], popupAnchor: [0, -36] });
    markers[b.id] = L.marker([b.lat, b.lng], { icon, title: b.name, riseOnHover: true }).addTo(map)
      .bindPopup(`<b>${esc(b.name)}</b><br>${esc(b.addr)}<br>${fmtTime(b.open)}–${fmtTime(b.close)} · <a href="${b.map}" target="_blank" rel="noopener">Cómo llegar</a>`);
    markers[b.id].on("click", () => $$(".place", placesEl).forEach(p => p.classList.toggle("on", p.dataset.branch === b.id)));
  });
  renderPlaces();
}
renderPlaces();
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { const t = setInterval(() => { if (window.L) { clearInterval(t); initMap(); } }, 100); o.disconnect(); } }, { rootMargin: "400px" }).observe($("#map"));
setInterval(renderPlaces, 60000);

/* ---------- Tío Kiky chat ---------- */
const chat = $("#chat"), log = $("#chatLog"), input = $("#chatInput"), chatForm = $("#chatForm");
const CHAT_STORE = "kiky-chat-v1";
let history = [];
try { history = JSON.parse(sessionStorage.getItem(CHAT_STORE)) || []; } catch {}
let busy = false;
const greeting = () => {
  const h = Math.floor(scNow().mins / 60);
  const saludo = h < 12 ? "Buen día" : h < 19 ? "Buenas tardes" : "Buenas noches";
  return `${saludo}, sobrino. Soy el Tío Kiky. Preguntame por el menú, la promo de hoy o qué mansión te queda cerca. Rápido, que se me enfría el llopo.`;
};
function md(text) {
  const lines = esc(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").split(/\n+/);
  let html = "", inList = false;
  for (const ln of lines) {
    const li = ln.match(/^\s*(?:[-•*]|\d+\.)\s+(.*)/);
    if (li) { if (!inList) { html += "<ul>"; inList = true; } html += `<li>${li[1]}</li>`; }
    else { if (inList) { html += "</ul>"; inList = false; } if (ln.trim()) html += `<p>${ln}</p>`; }
  }
  return html + (inList ? "</ul>" : "");
}
function parseTags(text) {
  const acts = [];
  const clean = text.replace(/\[\[(add|mansion):([a-z0-9-]+)\]\]/gi, (_, t, id) => { acts.push({ t: t.toLowerCase(), id: id.toLowerCase() }); return ""; })
    .replace(/\[\[[^\]]*\]\]/g, "").replace(/\[\[[^\]]*\]?\]?$/, "").replace(/([a-záéíóúñ]),(?=[^\s\d,])|([a-záéíóúñ]),(?=\d)/gi, "$1$2, ").trim();
  return { clean, acts };
}
const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function mentioned(name, text) {
  const t = fold(text);
  return fold(name).split(/[^a-z0-9]+/).filter(w => w.length > 3 && !["cuarto", "combo"].includes(w)).some(w => t.includes(w)) || t.includes(fold(name));
}
function actsHtml(acts, text = "") {
  const seen = new Set();
  const btns = acts.filter(a => {
    const k = a.t + a.id; if (seen.has(k)) return false; seen.add(k);
    const target = a.t === "add" ? byId[a.id] : BRANCHES.find(b => b.id === a.id);
    return target && mentioned(target.name, text);
  })
    .slice(0, 4).map(a => a.t === "add"
      ? `<button type="button" data-add="${a.id}"><svg aria-hidden="true"><use href="#i-plus"/></svg> ${esc(byId[a.id].name)}</button>`
      : `<button type="button" class="alt" data-goto-branch="${a.id}"><svg aria-hidden="true"><use href="#i-pin"/></svg> ${esc(BRANCHES.find(b => b.id === a.id).name)}</button>`).join("");
  return btns ? `<div class="acts">${btns}</div>` : "";
}
function bubble(role, text) {
  const d = document.createElement("div");
  d.className = `msg ${role === "user" ? "me" : "bot"}`;
  if (role === "user") d.textContent = text;
  else { const { clean, acts } = parseTags(text); d.innerHTML = md(clean) + actsHtml(acts, clean); }
  log.appendChild(d); log.scrollTop = log.scrollHeight;
  return d;
}
function renderChat() {
  log.innerHTML = "";
  bubble("assistant", greeting());
  history.forEach(m => bubble(m.role, m.content));
  $("#chatChips").hidden = history.length > 0;
}
async function ask(text) {
  text = text.trim(); if (!text || busy) return;
  busy = true; chatForm.querySelector("button").disabled = true;
  history.push({ role: "user", content: text });
  bubble("user", text); $("#chatChips").hidden = true;
  const d = document.createElement("div"); d.className = "msg bot"; d.innerHTML = `<span class="typing" aria-label="El Tío Kiky está escribiendo"><i></i><i></i><i></i></span>`;
  log.appendChild(d); log.scrollTop = log.scrollHeight;
  let reply = "";
  try {
    const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history.slice(-12), stream: true }) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("text/event-stream") && res.body) {
      const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = "";
      while (true) {
        const { value, done } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n"); buf = parts.pop();
        for (const p of parts) {
          const line = p.trim(); if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim(); if (!data || data === "[DONE]") continue;
          try {
            const j = JSON.parse(data);
            const piece = j.response ?? (j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content) ?? "";
            if (piece) { reply += piece; d.innerHTML = md(parseTags(reply).clean); log.scrollTop = log.scrollHeight; }
          } catch {}
        }
      }
    } else {
      const j = await res.json(); reply = j.reply || "";
    }
  } catch (e) { console.warn(e); }
  if (!reply.trim()) reply = "Pucha, se me cortó la señal. Probá de nuevo o escribinos a Kiky WhatsApp 75393168.";
  const { clean, acts } = parseTags(reply);
  d.innerHTML = md(clean) + actsHtml(acts, clean);
  log.scrollTop = log.scrollHeight;
  history.push({ role: "assistant", content: reply });
  try { sessionStorage.setItem(CHAT_STORE, JSON.stringify(history.slice(-20))); } catch {}
  busy = false; chatForm.querySelector("button").disabled = false;
  if (matchMedia("(pointer:fine)").matches) input.focus();
}
function openChat(q) {
  closeCart();
  chat.removeAttribute("inert"); chat.setAttribute("aria-hidden", "false"); chat.classList.add("open"); document.body.classList.add("chat-open");
  if (!log.children.length) renderChat();
  if (q) ask(q); else setTimeout(() => input.focus(), 120);
}
function closeChat() {
  if (!chat.classList.contains("open")) return;
  chat.classList.remove("open"); document.body.classList.remove("chat-open");
  chat.setAttribute("aria-hidden", "true"); chat.setAttribute("inert", "");
}
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open-chat]"); if (o) openChat();
  const a = e.target.closest("[data-ask]"); if (a) openChat(a.dataset.ask);
  const g = e.target.closest("[data-goto-branch]");
  if (g) { if (innerWidth < 761) closeChat(); $("#mansiones").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); setTimeout(() => focusBranch(g.dataset.gotoBranch), 700); }
});
$("#chatClose").addEventListener("click", closeChat);
chatForm.addEventListener("submit", e => { e.preventDefault(); const v = input.value; input.value = ""; ask(v); });

/* dock hint */
const dockTio = $(".dock-tio");
setTimeout(() => { if (!chat.classList.contains("open")) { dockTio.classList.add("hint"); setTimeout(() => dockTio.classList.remove("hint"), 6000); } }, 4000);
