(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Santa Cruz time (UTC-4, no DST)
  const scNow = () => {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/La_Paz", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t).value;
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[get("weekday")], mins: +get("hour") * 60 + +get("minute"), label: `${get("hour")}:${get("minute")}` };
  };

  // nav
  const nav = $(".nav"), fab = $(".fab"), hero = $(".hero");
  const onScroll = () => {
    nav.classList.toggle("scrolled", scrollY > 30);
    fab.classList.toggle("show", scrollY > hero.offsetHeight * 0.7);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const toggle = $(".nav-toggle"), drawer = $("#drawer");
  const setDrawer = open => {
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    drawer.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setDrawer(toggle.getAttribute("aria-expanded") !== "true"));
  drawer.addEventListener("click", e => { if (e.target.closest("a")) setDrawer(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !drawer.hidden) { setDrawer(false); toggle.focus(); } });

  // week tabs
  const tabs = $$('[role="tab"]');
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  const { day } = scNow();
  // prefer the specific-day promo over Lu–Vie
  const todayTab = tabs.filter(t => t.dataset.days.split(",").map(Number).includes(day)).pop() || tabs[0];
  todayTab.classList.add("today");
  tabs.forEach(t => { t.tabIndex = -1; t.setAttribute("aria-selected", "false"); });
  todayTab.setAttribute("aria-selected", "true"); todayTab.tabIndex = 0;
  tabs.forEach(t => { $("#" + t.getAttribute("aria-controls")).hidden = t !== todayTab; });

  // menu stage
  const stageImgs = $$(".menu-stage img"), items = $$(".menu-list li");
  const show = k => {
    stageImgs.forEach(img => img.classList.toggle("on", img.dataset.k === k));
    items.forEach(li => li.classList.toggle("on", li.dataset.k === k));
  };
  items.forEach(li => {
    const b = $("button", li);
    ["mouseenter", "focus", "click"].forEach(ev => b.addEventListener(ev, () => show(li.dataset.k)));
  });
  show("lena");

  // combos rail
  const rail = $(".rail");
  $$(".combo-ctrl .round").forEach(b => b.addEventListener("click", () => {
    const w = rail.querySelector(".slide").getBoundingClientRect().width + 22;
    rail.scrollBy({ left: w * +b.dataset.dir, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }));

  // places
  const P = [
    ["Los Cusis", "Av. Los Cusis, entre Banzer y Beni", 600, 1440, "https://goo.gl/maps/aB9JRJ7buRSSbryi9"],
    ["Hipermaxi Sur", "Av. Santos Dumont y Av. Roque Aguilera", 600, 1350, "https://maps.app.goo.gl/WFrKdxgVCEqx824M8"],
    ["La Pampa", "Av. Virgen de Cotoca, entre 7mo y 8vo anillo", 600, 1440, "https://maps.app.goo.gl/R7hWJUdQqF5FGsUR7"],
    ["Grigotá", "Av. Grigotá, 5to anillo, doble vía La Guardia", 600, 1440, "https://goo.gl/maps/JE9DaNQStEe999fj6"],
    ["Av. Banzer", "Av. Banzer, entre 7mo y 8vo anillo", 600, 1440, "https://goo.gl/maps/aHdrq6ZK7Eyi1n2N8"],
    ["Comercial Brasil", "Av. Brasil, Centro Comercial", 600, 1440, "https://goo.gl/maps/ktxEitVx5NNFjc9z7"],
    ["Trompillo", "Diagonal plazuela El Trompillo", 600, 1440, "https://goo.gl/maps/YMUnTJMd4cJnW6wb6"],
    ["Indana", "Av. Piraí 3er anillo, Centro Comercial Indana", 600, 1320, "https://maps.app.goo.gl/ue3Tn9YBejd7QogL9"],
    ["Santos Dumont", "Av. Santos Dumont, casi 4to anillo", 600, 1440, "https://goo.gl/maps/VCk263TybkskqvE1A"],
    ["Busch", "Av. Busch, 3er anillo interno, frente al Patio Design", 600, 1440, "https://goo.gl/maps/wkzUiW71VXFCS2Pj8"],
    ["La Chonta", "Autovía al Norte, ingreso La Pradera", 600, 1440, "https://maps.app.goo.gl/CbPw6U2J6eh5Wban7"],
    ["Mega Center", "Av. Trompillo, Cine Center René Moreno", 600, 1440, "https://maps.app.goo.gl/TDoYXwbQ6Hx8qkKW9"]
  ];
  const fmt = m => m >= 1440 ? "00:00" : `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const list = $("#places"), q = $("#q"), openNow = $("#openNow"), empty = $("#empty"), clock = $("#clock");
  const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const render = () => {
    const now = scNow();
    clock.textContent = `Hora en Santa Cruz: ${now.label}. Horarios de atención de cada mansión abajo.`;
    const term = norm(q.value.trim());
    const rows = P.map(([n, a, o, c, url]) => ({ n, a, o, c, url, open: now.mins >= o && now.mins < c }))
      .filter(p => (!term || norm(p.n + " " + p.a).includes(term)) && (!openNow.checked || p.open));
    list.innerHTML = rows.map(p => `
      <li><a class="place" href="${p.url}" target="_blank" rel="noopener">
        <h3>${p.n}</h3>
        <span class="status ${p.open ? "open" : "closed"}">${p.open ? "Abierto" : "Cerrado"}</span>
        <p>${p.a}</p>
        <p class="hrs">${fmt(p.o)} – ${fmt(p.c)}</p>
        <span class="go">Cómo llegar <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></span>
      </a></li>`).join("");
    empty.hidden = rows.length > 0;
    empty.textContent = openNow.checked && !term
      ? "Ahora mismo todas nuestras mansiones están cerradas. Abrimos a las 10:00."
      : "No encontramos una mansión con ese nombre. Probá con la avenida o el anillo.";
  };
  q.addEventListener("input", render); openNow.addEventListener("change", render);
  render(); setInterval(render, 60000);

  $("#yr").textContent = new Date().getFullYear();
})();
