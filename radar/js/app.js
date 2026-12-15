// Mi Agente — versión DEMO para el portfolio.
// Mismo front end que el panel real, pero con datos ficticios (data/demo.js) y sin conexión
// con el radar ni con ninguna base de datos: guardar, ocultar y pedir CV se simulan en el navegador.
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const urlSegura = (u) => (/^https:\/\//i.test(u || "") ? u : "");

  const PERFILES_BASE = [
    ["P1", "Mutuas / absentismo", "RRHH"], ["P2", "Nóminas / administración de personal", "RRHH"],
    ["P3", "Implantación software RRHH", "HR Tech"], ["P4", "Onboarding / Customer Success", "HR Tech"],
    ["P5", "Soporte funcional / ERP", "HR Tech"], ["P6", "HRIS / HR operations", "HR Tech"],
    ["P7", "Analista funcional / PO junior", "Proyectos"], ["P8", "Selección en ETT / consultora", "RRHH"],
    ["P9", "Administración de obra / CAE", "RRHH"], ["P10", "QA manual junior", "IT"],
    ["P11", "Desarrollo junior Android/Kotlin/Java", "IT"], ["P12", "IA y automatización junior", "IT"],
    ["P13", "Selección y desarrollo in-house", "RRHH"], ["P14", "Puestos con CFGS DAM", "IT"],
  ].map(([id, nombre, linea]) => ({ id, nombre, linea }));
  const PERFILES = Object.fromEntries(PERFILES_BASE.map((p) => [p.id, p]));
  const nombrePerfil = (id) => (PERFILES[id] ? PERFILES[id].nombre : id);

  // ---------- Estado ----------
  const demo = window.RADAR || { resumen: {}, ofertas: [] };
  const tracker = window.TRACKER_DEMO || [];
  let ofertas = [];
  let marcas = { d2: "guardada" };
  let pedidos = {};
  try { const m = JSON.parse(localStorage.getItem("demo-radar-marcas") || "null"); if (m) marcas = m; } catch (_) { /* sin almacenamiento */ }
  const filtros = { texto: "", zona: "Todas", linea: "", perfil: "", soloNuevas: false, verOcultas: false, min: 30 };

  function normalizar(o) {
    const perfiles = (Array.isArray(o.perfiles) ? o.perfiles : []).filter((p) => PERFILES[p]);
    return {
      id: String(o.id), titulo: o.titulo || "", empresa: o.empresa || "", ubicacion: o.ubicacion || "",
      modalidad: o.modalidad || "", zona: String(o.zona || "Por confirmar"), km: o.km ?? null, encaje: Number(o.encaje) || 0,
      a_favor: o.a_favor || "", en_contra: o.en_contra || "", url: o.url || "", fuente: o.fuente || "",
      publicada: o.publicada || "", encontrada: o.encontrada || "", estado: o.estado || "Vista",
      aviso: o.aviso || "", inscritos: o.inscritos || "", dam: !!o.dam, republicada: !!o.republicada,
      perfiles, linea: o.linea || (perfiles[0] && PERFILES[perfiles[0]].linea) || "", origen: "Demo",
    };
  }
  const unir = () => { ofertas = (demo.ofertas || []).map(normalizar); };
  const activas = () => ofertas.filter((o) => o.zona !== "Descartada");

  // ---------- Portada ----------
  function portada() {
    $("actualizado").textContent = "Demo con datos ficticios";
    const act = activas();
    const cifras = {
      nuevas: act.filter((o) => o.estado === "Nueva").length, en_panel: act.length,
      guardadas: ofertas.filter((o) => marcas[o.id] === "guardada").length,
      enviadas: tracker.length,
      proceso: tracker.filter((t) => ["aplicado", "proceso", "entrevista", "oferta"].includes(t.estado)).length,
    };
    document.querySelectorAll("[data-cifra]").forEach((el) => { el.textContent = cifras[el.dataset.cifra] ?? 0; });
    $("mini-activas").textContent = `${act.length} activa${act.length === 1 ? "" : "s"}`;
    $("mini-remoto").textContent = `${act.filter((o) => o.zona === "Remoto").length} en remoto`;
    const mejor = [...act].sort((a, b) => b.encaje - a.encaje)[0];
    $("mini-mejor").textContent = mejor ? mejor.titulo : "Sin ofertas aún";
    $("mini-mejor-lugar").textContent = mejor ? `${mejor.empresa} · ${mejor.encaje}%` : "—";
    $("mini-perfiles").textContent = `${PERFILES_BASE.length} perfiles`;
    $("mini-origen").textContent = "Flix";
    $("perfil-resumen").textContent = `${PERFILES_BASE.length} perfiles · Flix y alrededores · remoto en España.`;
    const entrevistas = tracker.filter((t) => t.estado === "entrevista").length;
    $("tracker-resumen").textContent = `${tracker.length} candidaturas en el tracker · ${entrevistas} en entrevista. Pulsá para ver el tablero.`;
    $("origen-datos").textContent = `Datos ficticios de demostración · ${ofertas.length} ofertas inventadas`;
    $("guardadas-nota").textContent = "Marcá ★ en una oferta para tenerla aquí. En la demo se guardan solo en este navegador.";
  }

  // ---------- Filtros ----------
  function opciones() {
    const zonas = ["Todas", ...["Remoto", "Cerca", "Lejos", "Por confirmar"].filter((z) => ofertas.some((o) => o.zona === z))];
    $("zonas").innerHTML = zonas.map((z) =>
      `<button type="button" class="chip font-label text-label-lg px-3 py-1.5 rounded-full border border-steel-blue/60 bg-midnight-depth text-on-surface hover:border-gold transition-colors" data-zona="${esc(z)}" aria-pressed="${z === filtros.zona}">${esc(z)}</button>`
    ).join("");
    const lineas = [...new Set(ofertas.map((o) => o.linea).filter(Boolean))].sort();
    $("linea").innerHTML = `<option value="">Todas las líneas</option>` + lineas.map((l) => `<option${l === filtros.linea ? " selected" : ""}>${esc(l)}</option>`).join("");
    const ids = [...new Set(ofertas.flatMap((o) => o.perfiles))].sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)));
    $("perfil").innerHTML = `<option value="">Todos los perfiles</option>` + ids.map((id) => `<option value="${esc(id)}"${id === filtros.perfil ? " selected" : ""}>${esc(id)} · ${esc(nombrePerfil(id))}</option>`).join("");
  }

  function filtradas() {
    const t = filtros.texto.toLowerCase();
    return ofertas.filter((o) => {
      if (marcas[o.id] === "oculta" && !filtros.verOcultas) return false;
      if (filtros.zona !== "Todas" && o.zona !== filtros.zona) return false;
      if (filtros.linea && o.linea !== filtros.linea) return false;
      if (filtros.perfil && !o.perfiles.includes(filtros.perfil)) return false;
      if (filtros.soloNuevas && o.estado !== "Nueva") return false;
      if (o.encaje < filtros.min) return false;
      if (t && !`${o.titulo} ${o.empresa} ${o.ubicacion}`.toLowerCase().includes(t)) return false;
      return true;
    }).sort((a, b) => (marcas[b.id] === "guardada") - (marcas[a.id] === "guardada") || (a.estado !== "Nueva") - (b.estado !== "Nueva") || b.encaje - a.encaje);
  }

  // ---------- Tarjeta de oferta ----------
  const chip = (txt, clases) => `<span class="px-2 py-0.5 rounded-full font-label text-label-sm ${clases}">${esc(txt)}</span>`;
  function tarjeta(o) {
    const marca = marcas[o.id] || "";
    const borde = marca === "guardada" ? "border-gold" : o.encaje >= 70 ? "border-gold/50" : "border-steel-blue/45";
    const lugar = [o.ubicacion, o.km != null ? `~${o.km} km` : "", o.modalidad].filter(Boolean).join(" · ");
    const url = urlSegura(o.url);
    const post = postuladaEn(o.id);
    const chips = [
      o.estado === "Nueva" ? chip("Nueva", "bg-gold text-on-gold") : "",
      chip(o.zona, "bg-midnight-depth border border-steel-blue/60 text-on-surface-muted"),
      ...o.perfiles.map((p) => chip(`${p} · ${nombrePerfil(p)}`, "bg-midnight-depth border border-gold/40 text-gold-pale")),
      post ? chip(`Postulada · ${(COLUMNAS.find(([c]) => c === columnaDe(post)) || ["", "Aplicado"])[1]}`, "bg-status-offer text-on-gold") : "",
      o.dam ? chip("DAM", "bg-midnight-depth border border-steel-blue-light text-steel-blue-light") : "",
      o.republicada ? chip("⟳ Republicada", "bg-midnight-depth border border-steel-blue/60 text-on-surface-muted") : "",
      o.inscritos ? chip(`${o.inscritos} inscritos`, "bg-midnight-depth border border-steel-blue/60 text-on-surface-muted") : "",
    ].join("");
    const titulo = url ? `<a href="${esc(url)}" target="_blank" rel="noopener" class="hover:text-gold underline-offset-4 hover:underline">${esc(o.titulo)}</a>` : esc(o.titulo);
    return `<li class="bg-surface/90 border ${borde} rounded-lg p-gutter-lg flex flex-col gap-gutter-md ${marca === "oculta" ? "opacity-50" : ""}" data-id="${esc(o.id)}">
      ${o.aviso ? `<p class="rounded-md bg-error/15 border border-error/60 text-error font-label text-label-lg px-3 py-2">⚠ ${esc(o.aviso)}</p>` : ""}
      <div class="flex items-start justify-between gap-gutter-md">
        <div class="min-w-0">
          <h3 class="font-title text-title-md text-on-surface">${titulo}</h3>
          <p class="font-body text-body-sm text-on-surface-muted">${esc(o.empresa)}${lugar ? " · " + esc(lugar) : ""}</p>
          <p class="font-mono text-mono-sm text-steel-blue-light">${esc(o.fuente)}${o.encontrada ? " · vista " + esc(o.encontrada) : ""} · ${esc(o.origen)}</p>
        </div>
        <div class="text-right shrink-0">
          <span class="font-mono text-metric-lg text-gold tabular-nums">${o.encaje}%</span>
          <div class="encaje-barra w-20 mt-1"><span style="width:${Math.max(0, Math.min(100, o.encaje))}%"></span></div>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">${chips}</div>
      ${o.a_favor ? `<p class="font-body text-body-sm text-on-surface"><span class="font-label text-status-offer">A favor · </span>${esc(o.a_favor)}</p>` : ""}
      ${o.en_contra ? `<p class="font-body text-body-sm text-on-surface"><span class="font-label text-error">Ojo · </span>${esc(o.en_contra)}</p>` : ""}
      <div class="flex flex-wrap gap-gutter-sm justify-end">
        <button type="button" data-marca="guardada" aria-pressed="${marca === "guardada"}" class="inline-flex items-center gap-1 px-3 py-2 rounded-md border ${marca === "guardada" ? "bg-gold text-on-gold border-gold" : "border-steel-blue/60 text-on-surface hover:border-gold"} font-label text-label-lg">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">bookmark</span>${marca === "guardada" ? "Guardada" : "Guardar"}</button>
        <button type="button" data-marca="oculta" aria-pressed="${marca === "oculta"}" class="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-steel-blue/60 text-on-surface-muted hover:border-gold font-label text-label-lg">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">${marca === "oculta" ? "visibility" : "visibility_off"}</span>${marca === "oculta" ? "Mostrar" : "Ocultar"}</button>
        ${botonCv(o)}
      </div>
    </li>`;
  }

  const ESTADOS_CV = {
    pedido: ["Pedido · en cola", "schedule"], enviado: ["En preparación", "hourglass_top"],
    listo: ["Listo (simulado)", "task_alt"],
  };
  function botonCv(o) {
    const p = pedidos[o.id];
    if (p && ESTADOS_CV[p.estado]) {
      const [txt, ico] = ESTADOS_CV[p.estado];
      const clase = p.estado === "listo" ? "border-status-offer text-status-offer" : "border-gold/60 text-gold-pale";
      return `<span class="inline-flex items-center gap-1 px-3 py-2 rounded-md border ${clase} font-label text-label-lg">
        <span class="material-symbols-outlined text-[18px]" aria-hidden="true">${ico}</span>CV: ${esc(txt)}</span>`;
    }
    return `<button type="button" data-cv class="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-gold text-on-gold hover:bg-gold-soft font-label text-label-lg">
      <span class="material-symbols-outlined text-[18px]" aria-hidden="true">edit_document</span>CV y carta</button>`;
  }

  // Simulación: el pedido pasa por la cola y queda «listo». En el panel real lo prepara el radar.
  function pedirCv(datos) {
    const id = String(datos.id);
    pedidos[id] = { id, estado: "pedido" }; pintar();
    setTimeout(() => { pedidos[id].estado = "enviado"; pintar(); }, 1200);
    setTimeout(() => { pedidos[id].estado = "listo"; pintar(); }, 2800);
  }

  function estadoGeneralCv() {
    const lista = Object.values(pedidos);
    const pend = lista.filter((p) => p.estado !== "listo").length;
    const listos = lista.length - pend;
    $("cv-estado-general").textContent = lista.length
      ? `${pend} pedido(s) en preparación · ${listos} listo(s). En la demo no se genera ni se envía nada.`
      : "Sin pedidos pendientes. En la demo el pedido se simula: no se genera ni se envía nada.";
  }

  // ---------- Mis postulaciones (tablero) ----------
  const COLUMNAS = [
    ["aplicado", "Aplicado", "border-t-steel-blue-light"], ["proceso", "En proceso", "border-t-gold-pale"],
    ["entrevista", "Entrevista", "border-t-gold"], ["oferta", "Oferta", "border-t-status-offer"],
    ["vencido", "Sin respuesta", "border-t-bronze-light"], ["rechazado", "Rechazado", "border-t-error"],
  ];
  const hoyTxt = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const fechaCorta = (f) => (/^\d{4}-\d{2}-\d{2}$/.test(f || "") ? f.slice(8, 10) + "/" + f.slice(5, 7) : "");
  const columnaDe = (t) => {
    const e = COLUMNAS.some(([id]) => id === t.estado) ? t.estado : "aplicado";
    return e === "vencido" || (["aplicado", "proceso", "entrevista"].includes(e) && t.fechaAccion && t.fechaAccion < hoyTxt()) ? "vencido" : e;
  };
  function tablero() {
    const hoy = hoyTxt();
    $("post-vacio").classList.toggle("hidden", tracker.length > 0);
    $("tablero").innerHTML = COLUMNAS.map(([id, nombre, borde]) => {
      const items = tracker.filter((t) => columnaDe(t) === id).sort((a, b) => (a.fechaAccion || "9999").localeCompare(b.fechaAccion || "9999"));
      return `<section class="min-w-0 bg-midnight-depth/80 border border-steel-blue/40 border-t-4 ${borde} rounded-lg p-3 flex flex-col gap-2">
        <header class="flex items-center justify-between px-1">
          <h3 class="font-title text-title-md text-on-surface">${esc(nombre)}</h3>
          <span class="font-mono text-mono-sm text-on-surface-muted bg-surface rounded-full px-2 py-0.5 tabular-nums">${items.length}</span>
        </header>
        ${items.map((t) => {
          const vencida = t.fechaAccion && t.fechaAccion < hoy && id !== "rechazado";
          return `<div class="bg-surface border border-steel-blue/45 rounded-md p-3">
            <p class="font-label text-label-lg text-on-surface">${esc(t.empresa)}</p>
            <p class="font-body text-body-sm text-on-surface-muted">${esc(t.puesto)}</p>
            ${t.fuente ? `<p class="font-mono text-mono-sm text-steel-blue-light mt-1">${esc(t.fuente)}${t.fechaAplicacion ? " · " + esc(fechaCorta(t.fechaAplicacion)) : ""}</p>` : ""}
            ${t.proximaAccion ? `<p class="mt-2 rounded px-2 py-1 font-body text-body-sm ${vencida ? "bg-gold/15 text-gold-pale" : "bg-midnight-depth text-on-surface-muted"}">${vencida ? "<b>Vencida · </b>" : ""}${esc(t.proximaAccion)}${t.fechaAccion ? " · " + esc(fechaCorta(t.fechaAccion)) : ""}</p>` : ""}
          </div>`;
        }).join("") || `<p class="font-body text-body-sm text-steel-blue-light text-center py-4">Nada aquí</p>`}
      </section>`;
    }).join("");
    const enProceso = tracker.filter((t) => ["aplicado", "proceso", "entrevista", "oferta"].includes(columnaDe(t))).length;
    $("post-sub").textContent = `${tracker.length} candidaturas ficticias · ${enProceso} activas · ${tracker.filter((t) => columnaDe(t) === "vencido").length} con seguimiento pendiente.`;
  }
  const postuladaEn = (id) => tracker.find((t) => t.radarId && t.radarId === id);

  function pintar() {
    const lista = filtradas();
    $("lista").innerHTML = lista.map(tarjeta).join("");
    const vacio = $("vacio");
    vacio.classList.toggle("hidden", lista.length > 0);
    vacio.textContent = "Ninguna oferta con estos filtros.";
    $("ofertas-sub").textContent = `${lista.length} ofertas con estos filtros · ordenadas por encaje, las nuevas primero.`;
    const guardadas = ofertas.filter((o) => marcas[o.id] === "guardada");
    $("lista-guardadas").innerHTML = guardadas.map(tarjeta).join("");
    $("guardadas-vacio").classList.toggle("hidden", guardadas.length > 0);
    estadoGeneralCv();
    tablero();
    portada();
  }

  function fuentes() {
    const f = (demo.resumen || {}).fuentes || {};
    $("fuentes").innerHTML = Object.entries(f).map(([nombre, i]) =>
      `<tr><td class="py-2 pr-4 text-on-surface">${esc(nombre)}</td><td class="py-2 pr-4 text-on-surface-muted">${esc(i.ok || "—")}</td>
       <td class="py-2 pr-4 text-right font-mono tabular-nums">${esc(i.ofertas ?? "—")}</td><td class="py-2 pr-4 text-right font-mono tabular-nums">${esc(i.fallos || 0)}</td>
       <td class="py-2 text-error break-all">${esc(i.error || "")}</td></tr>`).join("");
  }

  function marcar(id, valor) {
    if (marcas[id] === valor) delete marcas[id]; else marcas[id] = valor;
    try { localStorage.setItem("demo-radar-marcas", JSON.stringify(marcas)); } catch (_) { /* nada */ }
    pintar();
  }

  // ---------- Ventana de perfil ----------
  const modal = $("modal-perfil");
  function abrirPerfil() {
    $("modal-perfil-sub").textContent = "Desde Flix · cerca = hasta unos 50–60 km · remoto en España";
    $("modal-perfiles").innerHTML = PERFILES_BASE.map((x) =>
      `<li class="bg-midnight-depth border border-steel-blue/45 rounded-md px-3 py-2 flex items-center gap-2">
        <span class="font-mono text-mono-sm text-gold">${esc(x.id)}</span>
        <span class="font-body text-body-sm text-on-surface">${esc(x.nombre)}</span>
        <span class="ml-auto font-label text-label-sm text-steel-blue-light">${esc(x.linea)}</span></li>`).join("");
    modal.classList.remove("hidden"); modal.classList.add("flex");
    modal.querySelector("[data-cerrar-perfil]").focus();
  }
  const cerrarPerfil = () => { modal.classList.add("hidden"); modal.classList.remove("flex"); };

  // ---------- Eventos ----------
  document.querySelectorAll("[data-abrir-perfil]").forEach((el) => {
    el.addEventListener("click", (e) => { e.preventDefault(); abrirPerfil(); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrirPerfil(); } });
  });
  modal.querySelector("[data-cerrar-perfil]").addEventListener("click", cerrarPerfil);
  modal.addEventListener("click", (e) => { if (e.target === modal) cerrarPerfil(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarPerfil(); });

  $("buscar").addEventListener("input", (e) => { filtros.texto = e.target.value; pintar(); });
  $("zonas").addEventListener("click", (e) => {
    const b = e.target.closest("[data-zona]"); if (!b) return;
    filtros.zona = b.dataset.zona;
    document.querySelectorAll("#zonas [data-zona]").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
    pintar();
  });
  $("linea").addEventListener("change", (e) => { filtros.linea = e.target.value; pintar(); });
  $("perfil").addEventListener("change", (e) => { filtros.perfil = e.target.value; pintar(); });
  $("soloNuevas").addEventListener("change", (e) => { filtros.soloNuevas = e.target.checked; pintar(); });
  $("verOcultas").addEventListener("change", (e) => { filtros.verOcultas = e.target.checked; pintar(); });
  $("min").addEventListener("input", (e) => { filtros.min = +e.target.value; $("minTxt").textContent = e.target.value; pintar(); });
  const alClicar = (e) => {
    const cv = e.target.closest("[data-cv]");
    if (cv) { const o = ofertas.find((x) => x.id === cv.closest("[data-id]").dataset.id); if (o) pedirCv(o); return; }
    const b = e.target.closest("[data-marca]"); if (!b) return;
    marcar(b.closest("[data-id]").dataset.id, b.dataset.marca);
  };
  $("lista").addEventListener("click", alClicar);
  $("lista-guardadas").addEventListener("click", alClicar);
  $("form-cv").addEventListener("submit", (e) => {
    e.preventDefault();
    const url = $("cv-url").value.trim(), empresa = $("cv-empresa").value.trim(), titulo = $("cv-puesto").value.trim();
    if (!/^https:\/\//i.test(url)) { $("cv-msg").textContent = "Pegá un enlace que empiece por https://"; return; }
    pedirCv({ id: "manual-" + Date.now().toString(36) });
    e.target.reset();
    $("cv-msg").textContent = `Pedido simulado: ${titulo} · ${empresa}. En el panel real, el CV llega al chat del radar.`;
  });

  unir(); opciones(); pintar(); fuentes();
})();
