/* ==========================================================================
   Lógica de la página. No necesitas editar este archivo:
   todos los datos están en data.js.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Textos y utilidades ---------- */
  const FORMAS = {
    donar:     { etiqueta: "Donar",         verbo: "donar",          icono: "🎁" },
    prestar:   { etiqueta: "Prestar",       verbo: "prestar",        icono: "🤝" },
    preparar:  { etiqueta: "Lo preparo yo", verbo: "preparar",       icono: "👩‍🍳" },
    hacer:     { etiqueta: "Lo hago yo",    verbo: "encargarme de",  icono: "🙋" },
    apadrinar: { etiqueta: "Apadrinar",     verbo: "apadrinar",      icono: "⭐" }
  };
  const ESTADOS = {
    disponible:   { etiqueta: "Disponible",   valor: 0 },
    parcial:      { etiqueta: "Parcial",      valor: 0.5 },
    comprometido: { etiqueta: "Comprometido", valor: 1 }
  };
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
                 "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

  const $ = (sel) => document.querySelector(sel);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const definido = (v) => v != null && String(v).trim() !== "" &&
    String(v).trim().toUpperCase() !== "POR DEFINIR";
  const capitalizar = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const pesos = (n) => "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  /** "2026-12-11" → {a, m, d, diaSemana} o null si no es una fecha válida */
  function leerFecha(texto) {
    if (!definido(texto)) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(texto).trim());
    if (!m) return null;
    const a = +m[1], mes = +m[2] - 1, d = +m[3];
    const f = new Date(Date.UTC(a, mes, d));
    if (f.getUTCMonth() !== mes) return null;
    return { a, m: mes, d, diaSemana: f.getUTCDay(), utc: f.getTime() };
  }

  /** Fecha de hoy en Bucaramanga (o la de ?simularFecha=AAAA-MM-DD para pruebas) */
  function hoy() {
    const simulada = new URLSearchParams(location.search).get("simularFecha");
    if (simulada && leerFecha(simulada)) return leerFecha(simulada);
    const texto = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(new Date());
    return leerFecha(texto);
  }

  const nombreEvento = definido(CONFIG.nombreEvento) ? CONFIG.nombreEvento : "La Navidad Se Ve en Bucaramanga";
  const limite = leerFecha(CONFIG.fechaLimiteDonaciones);
  const limiteTexto = limite ? `${limite.d} de ${MESES[limite.m]}` : "la fecha límite";
  const diasRestantes = limite ? Math.round((limite.utc - hoy().utc) / 86400000) : 1;
  const cerrado = diasRestantes < 0;
  const numeroWA = definido(CONFIG.numeroWhatsApp) ? String(CONFIG.numeroWhatsApp).replace(/\D/g, "") : "";

  /* ---------- Cenas ---------- */
  // Solo las cenas abiertas reciben donaciones; las demás salen en "Próximas cenas"
  const todasLasCenas = CENAS.slice().sort((x, y) => x.numero - y.numero);
  // Vista privada: con ?vista=privada al final de la dirección también se abren
  // las cenas marcadas con abierta: "privada" (el público no las ve).
  const vistaPrivada = new URLSearchParams(location.search).get("vista") === "privada";
  const estaAbierta = (c) => c.abierta !== false && (c.abierta !== "privada" || vistaPrivada);
  const cenas = todasLasCenas.filter(estaAbierta);
  const proximas = todasLasCenas.filter((c) => !estaAbierta(c));
  // Regalos y ropa de una familia solo se muestran si su cena está abierta (Familia N = Cena N)
  const ITEMS_VISIBLES = ITEMS.filter((i) => !i.familia || cenas.some((c) => c.numero === Number(i.familia)));
  // Con varias cenas abiertas (vista privada) se ve una cena a la vez:
  // su familia, sus ítems por cena y lo que se comparte entre cenas.
  let cenaSel = cenas.length > 1 ? cenas[0].numero : null;
  try {
    const guardada = +sessionStorage.getItem("cenaSel");
    if (cenaSel && cenas.some((c) => c.numero === guardada)) cenaSel = guardada;
  } catch (e) { /* sin almacenamiento */ }
  const cenasActivas = () => (cenaSel ? cenas.filter((c) => c.numero === cenaSel) : cenas);
  const itemsActivos = () => ITEMS_VISIBLES.filter((i) => !i.familia || !cenaSel || Number(i.familia) === cenaSel);
  const unaSola = () => cenasActivas().length === 1;

  function fechaCorta(cena) {
    const f = leerFecha(cena.fecha);
    return f ? `${f.d} ${MESES_CORTOS[f.m]}` : "";
  }
  /** "Cena 1 – viernes 11 dic, 6:00 p. m." */
  function textoCena(cena) {
    const f = leerFecha(cena.fecha);
    const partes = [];
    if (f) partes.push(`${DIAS[f.diaSemana]} ${f.d} ${MESES_CORTOS[f.m]}`);
    if (definido(cena.hora)) partes.push(cena.hora);
    return `Cena ${cena.numero}` + (partes.length ? " – " + partes.join(", ") : "");
  }

  /* ---------- Estados y progreso ---------- */
  const normEstado = (e) => {
    const k = String(e || "disponible").trim().toLowerCase();
    return ESTADOS[k] ? k : "disponible";
  };
  const estadoCena = (item, num) =>
    normEstado(item.estado && typeof item.estado === "object" ? item.estado[num] : "disponible");

  /** Cada combinación ítem + cena cuenta como un espacio por cubrir */
  function espacios(item) {
    if (item.tipo === "porCena") return cenasActivas().map((c) => estadoCena(item, c.numero));
    return [normEstado(item.estado)];
  }
  function estadoGeneral(item) {
    const e = espacios(item);
    if (e.every((x) => x === "comprometido")) return "comprometido";
    if (e.some((x) => x !== "disponible")) return "parcial";
    return "disponible";
  }
  function progreso(items) {
    let total = 0, cubierto = 0, completos = 0;
    items.forEach((it) => espacios(it).forEach((e) => {
      total += 1; cubierto += ESTADOS[e].valor; if (e === "comprometido") completos += 1;
    }));
    return { total, completos, pct: total ? Math.round((cubierto / total) * 100) : 0 };
  }
  function pintarBarra(el, pct) {
    el.setAttribute("aria-valuenow", pct);
    el.querySelector(".barra__relleno").style.width = pct + "%";
  }

  /* ---------- Reloj en cuenta regresiva ----------
     Cuenta hasta las 11:59:59 p. m. (hora de Colombia) del día límite. */
  function iniciarReloj(c) {
    const fin = Date.parse(`${CONFIG.fechaLimiteDonaciones}T23:59:59-05:00`);
    // Con ?simularFecha=AAAA-MM-DD el reloj arranca a las 12:00 a. m. de ese día
    const simulada = new URLSearchParams(location.search).get("simularFecha");
    const desfase = simulada && leerFecha(simulada)
      ? Date.parse(`${simulada}T00:00:00-05:00`) - Date.now() : 0;
    const ahora = () => Date.now() + desfase;

    c.classList.add("contador--reloj");
    c.innerHTML = `<span class="contador__titulo">⏳ Las donaciones cierran en</span>
      <div class="reloj" role="timer" aria-live="off">
        ${["dias", "horas", "minutos", "segundos"].map((k) =>
          `<div class="reloj__caja"><span class="reloj__n" data-k="${k}">00</span><span class="reloj__k" data-et="${k}"></span></div>`).join("")}
      </div>
      <small class="contador__fecha">${esc(capitalizar(limiteTexto))}, 11:59 p. m.</small>`;

    const n = (k) => c.querySelector(`[data-k="${k}"]`);
    const et = (k) => c.querySelector(`[data-et="${k}"]`);
    const dos = (x) => String(x).padStart(2, "0");
    function tic() {
      const resta = Math.max(0, fin - ahora());
      if (resta === 0) { location.reload(); return; }   // al llegar a cero, la página se cierra sola
      const s = Math.floor(resta / 1000);
      const v = { dias: Math.floor(s / 86400), horas: Math.floor(s / 3600) % 24,
                  minutos: Math.floor(s / 60) % 60, segundos: s % 60 };
      Object.keys(v).forEach((k) => { n(k).textContent = dos(v[k]); });
      et("dias").textContent = v.dias === 1 ? "día" : "días";
      et("horas").textContent = v.horas === 1 ? "hora" : "horas";
      et("minutos").textContent = "min";
      et("segundos").textContent = "seg";
    }
    tic();
    setInterval(tic, 1000);
  }

  /* ---------- Encabezado, contador y progreso ---------- */
  function pintarEncabezado() {
    $("#nombre-evento").textContent = nombreEvento;
    document.title = nombreEvento;
    $("#frase").textContent = CONFIG.frase || "";
    $("#fechas-cenas").textContent = CONFIG.fechasCenas || "";
    $("#lugar").textContent = CONFIG.lugar || "";

    if (vistaPrivada) {
      const v = document.createElement("p");
      v.className = "aviso-privada";
      v.textContent = `🔒 Vista privada: estás viendo ${unirLista(cenas.map((x) => "Cena " + x.numero))}. El público solo ve las cenas abiertas.`;
      document.body.prepend(v);
    }

    const c = $("#contador");
    if (cerrado) {
      c.classList.add("contador--cerrado");
      c.innerHTML = `<span class="contador__icono" aria-hidden="true">🎄</span>
        <span class="contador__texto">Donaciones cerradas, ¡gracias!</span>`;
    } else {
      iniciarReloj(c);
    }

    pintarProgresoGeneral();

    if (!numeroWA) {
      const aviso = document.createElement("p");
      aviso.className = "aviso-config";
      aviso.textContent = "⚠️ Falta configurar el número de WhatsApp en data.js (numeroWhatsApp).";
      $(".resumen").appendChild(aviso);
    }
  }

  function pintarProgresoGeneral() {
    const p = progreso(itemsActivos());
    $("#pct-general").textContent = p.pct + " %";
    pintarBarra($("#barra-general"), p.pct);
    $("#nota-general").textContent =
      `${p.completos} de ${p.total} espacios ya tienen quien los cubra. Los ítems "por cena" cuentan una vez por cada cena.`;
  }

  /* ---------- Selector de cena (solo con varias cenas abiertas) ---------- */
  function pintarSelectorCena() {
    if (!cenaSel) return;
    let nav = $("#selector-cena");
    if (!nav) {
      nav = document.createElement("nav");
      nav.id = "selector-cena";
      nav.className = "panel selector-cena";
      nav.setAttribute("aria-label", "Elegir cena");
      $("main").prepend(nav);
      nav.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-cena]");
        if (!b) return;
        cenaSel = +b.dataset.cena;
        try { sessionStorage.setItem("cenaSel", cenaSel); } catch (e) { /* nada */ }
        pintarSelectorCena();
        pintarProgresoGeneral();
        pintarFiltros();
        pintarCatalogo();
      });
    }
    nav.innerHTML = `<p class="selector-cena__titulo">Ver lo que necesita cada cena</p>
      <div class="selector-cena__lista" role="tablist">` + cenas.map((c) => {
      const antes = cenaSel; cenaSel = c.numero;
      const p = progreso(itemsActivos());
      cenaSel = antes;
      const activo = c.numero === cenaSel;
      const sub = [fechaCorta(c), definido(c.hora) ? c.hora : ""].filter(Boolean).join(" · ") || "Fecha por definir";
      return `<button class="cena-btn${activo ? " cena-btn--activo" : ""}" role="tab" aria-selected="${activo}" data-cena="${c.numero}">
          <strong>Cena ${c.numero}</strong>
          <small>🏠 Familia ${c.numero} · ${esc(sub)}</small>
          <span class="cena-btn__pct">${p.pct} %</span>
        </button>`;
    }).join("") + `</div>`;
  }

  /* ---------- Filtros por categoría ---------- */
  let filtro = "todo";
  try { filtro = sessionStorage.getItem("filtro") || "todo"; } catch (e) { /* sin almacenamiento */ }
  if (filtro !== "todo" && !CATEGORIAS.some((c) => c.id === filtro)) filtro = "todo";

  function pintarFiltros() {
    const opciones = [{ id: "todo", nombre: "Todo", icono: "✨" }].concat(CATEGORIAS);
    $("#filtros").innerHTML = opciones.map((c) => {
      const items = c.id === "todo" ? itemsActivos() : itemsActivos().filter((i) => i.categoria === c.id);
      const p = progreso(items);
      const activo = c.id === filtro;
      return `<button class="filtro${activo ? " filtro--activo" : ""}" role="tab"
          aria-selected="${activo}" data-filtro="${esc(c.id)}">
          <span class="filtro__nombre"><span aria-hidden="true">${esc(c.icono)}</span> ${esc(c.nombre)}</span>
          <span class="filtro__pct">${p.pct} %</span>
          <span class="filtro__barra"><span style="width:${p.pct}%"></span></span>
        </button>`;
    }).join("");
  }
  $("#filtros").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-filtro]");
    if (!b) return;
    filtro = b.dataset.filtro;
    try { sessionStorage.setItem("filtro", filtro); } catch (e) { /* nada */ }
    pintarFiltros();
    pintarCatalogo();
    // Centra la pestaña elegida (solo en horizontal) y sube al inicio de la lista
    const lista = $("#filtros");
    const activo = lista.querySelector(".filtro--activo");
    lista.scrollTo({ left: activo.offsetLeft - (lista.clientWidth - activo.offsetWidth) / 2, behavior: "smooth" });
    const nav = $(".filtros");
    const destino = $("#catalogo").getBoundingClientRect().top + window.scrollY - nav.offsetHeight - 8;
    if (window.scrollY > destino) window.scrollTo({ top: destino, behavior: "smooth" });
  });

  /* ---------- Regalos y ropa: para quién es ---------- */
  const ARTICULO = { "niño": "un niño", "niña": "una niña", "joven": "un joven", "mamá": "la mamá", "papá": "el papá" };
  const TALLAS = [
    { k: "camisa", nombre: "Camisa", icono: "👕" },
    { k: "pantalon", nombre: "Pantalón", icono: "👖" },
    { k: "zapatos", nombre: "Zapatos", icono: "👟" }
  ];
  const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  /** Emoji de niño o niña que va al lado de la camisa o del regalo */
  const EMOJI_PERSONA = { "niño": "👦🏽", "niña": "👧🏼", "joven": "🧑🏽" };   // niño: color piel y pelo negro · niña: piel clara y pelo mono
  const emojiPersona = (item) => EMOJI_PERSONA[String(item.persona || "").trim().toLowerCase()] || "";

  /** "un niño de 12 años", "la mamá" */
  function paraQuien(item) {
    const p = String(item.persona || "").trim();
    const base = ARTICULO[p.toLowerCase()] || p;
    return item.edad ? `${base} de ${item.edad} años` : base;
  }
  // Prendas que ya alguien regaló (campo opcional "cubierto": ["pantalon"])
  const prendaCubierta = (item, k) => Array.isArray(item.cubierto) && item.cubierto.includes(k);
  function tallasTexto(item) {
    return TALLAS.filter((t) => item.tallas && definido(item.tallas[t.k]) && !prendaCubierta(item, t.k))
      .map((t) => `${minuscula(t.nombre)} talla ${item.tallas[t.k]}`).join(", ");
  }
  function bloquePersona(item) {
    const etiquetas = `<div class="persona__etiquetas">
        <span class="persona__cod">${esc(item.nombre)}</span>
        ${item.familia ? `<span class="persona__fam">🏠 Familia ${esc(item.familia)}</span>` : ""}
      </div>`;
    let cuerpo = "";
    if (item.regalo) {
      cuerpo = `<div class="deseo">
          <span class="deseo__k">🎁 Le gustaría recibir</span>
          <p class="deseo__v">${esc(item.regalo)}</p>
        </div>`;
    } else if (item.tallas) {
      const prendas = TALLAS.filter((t) => definido(item.tallas[t.k]));
      const faltan = prendas.filter((t) => !prendaCubierta(item, t.k));
      cuerpo = `<ul class="tallas" aria-label="Tallas">` + prendas.map((t) => {
        const lista = prendaCubierta(item, t.k);
        return `<li class="talla${lista ? " talla--cubierta" : ""}"><span class="talla__i" aria-hidden="true">${lista ? "✅" : t.icono}</span>
          <span class="talla__k">${t.nombre}</span><strong class="talla__v">${esc(item.tallas[t.k])}</strong>
          ${lista ? `<span class="talla__ok">Ya la regalaron</span>` : ""}</li>`;
      }).join("") + `</ul>`;
      if (faltan.length && faltan.length < prendas.length) {
        cuerpo += `<p class="falta">Solo falta: <strong>${unirLista(faltan.map((t) => minuscula(t.nombre) + " talla " + item.tallas[t.k]))}</strong></p>`;
      }
    }
    return etiquetas + cuerpo;
  }

  /* ---------- Tarjetas ---------- */
  function tarjeta(item) {
    const esPersona = !!item.persona;
    const estado = estadoGeneral(item);
    const comprometido = estado === "comprometido";
    const formas = (item.formasDeAyuda || []).filter((f) => FORMAS[f]);
    const esLogistica = item.categoria === "logistica";

    let cantidad = "";
    if (!esPersona && (definido(item.cantidad) || item.cantidad === "por definir")) {
      const esNumero = typeof item.cantidad === "number";
      const val = esNumero ? item.cantidad : capitalizar(esc(item.cantidad));
      cantidad = `<div class="dato"><span class="dato__k">Cantidad${item.tipo === "porCena" ? " por cena" : ""}</span>
        <span class="dato__v">${val}</span></div>`;
    }
    let precio = "";
    if (typeof item.precioAprox === "number") {
      precio = `<div class="dato"><span class="dato__k">Precio aproximado</span>
        <span class="dato__v">${pesos(item.precioAprox)}${item.tipo === "porCena" ? " <small>c/cena</small>" : ""}</span></div>`;
    }

    let usoEtiqueta = "";
    if (item.tipo === "porCena") {
      usoEtiqueta = unaSola()
        ? `<p class="uso uso--cena">🍽️ Para la Cena ${cenasActivas()[0].numero}</p>`
        : `<p class="uso uso--cena">🍽️ Se necesita uno para cada cena</p>`;
    } else if (esLogistica) {
      usoEtiqueta = `<p class="uso">♻️ Se usa en todas las cenas</p>`;
    }

    let listaCenas = "";
    if (item.tipo === "porCena") {
      listaCenas = `<ul class="cenas-item" aria-label="Estado por cena">` + cenasActivas().map((c) => {
        const e = estadoCena(item, c.numero);
        const fc = fechaCorta(c);
        const txt = e === "comprometido" ? "✓ cubierta" : e === "parcial" ? "parcial" : "disponible";
        return `<li class="cenas-item__c cenas-item__c--${e}">
            <span class="cenas-item__check" aria-hidden="true">${e === "comprometido" ? "✓" : ""}</span>
            <span class="cenas-item__n">Cena ${c.numero}${fc ? " · " + fc : ""}</span>
            <span class="cenas-item__e">${txt}</span></li>`;
      }).join("") + `</ul>`;
    }

    const chips = formas.map((f) =>
      `<li class="chip chip--${f}"><span aria-hidden="true">${FORMAS[f].icono}</span> ${FORMAS[f].etiqueta}</li>`).join("");

    let boton;
    if (comprometido) {
      boton = `<button class="btn btn--bloque" disabled>¡Ya tiene padrino! 💛</button>`;
    } else if (cerrado) {
      boton = `<button class="btn btn--bloque" disabled>Donaciones cerradas</button>`;
    } else {
      boton = `<button class="btn btn--ayudar btn--bloque" data-ayudar="${esc(item.id)}">Quiero ayudar</button>`;
    }

    return `<article class="tarjeta tarjeta--${estado} tarjeta--cat-${esc(item.categoria)}" id="item-${esc(item.id)}">
      <div class="tarjeta__media">
        <span class="tarjeta__icono" aria-hidden="true">${emojiPersona(item) ? `<span class="tarjeta__quien">${emojiPersona(item)}</span>` : ""}${esc(item.icono || "🎄")}</span>
        ${item.imagen ? `<img src="${esc(item.imagen)}" alt=""${item.imagenCompleta ? ' class="img--completa"' : ""} loading="lazy" onerror="this.remove()">` : ""}
        <span class="estado estado--${estado}">${ESTADOS[estado].etiqueta}</span>
        ${comprometido ? `<span class="padrino">¡Ya tiene padrino!</span>` : ""}
      </div>
      <div class="tarjeta__cuerpo">
        <h3 class="tarjeta__nombre">${esPersona ? esc(capitalizar("para " + paraQuien(item))) : esc(item.nombre)}</h3>
        ${esPersona ? bloquePersona(item) : ""}
        ${!esPersona && item.detalle ? `<p class="tarjeta__detalle">${esc(item.detalle)}</p>` : ""}
        ${usoEtiqueta}
        ${cantidad || precio ? `<div class="datos">${cantidad}${precio}</div>` : ""}
        ${listaCenas}
        <ul class="chips" aria-label="Formas de ayudar">${chips}</ul>
        ${boton}
      </div>
    </article>`;
  }

  function pintarCatalogo() {
    const cats = filtro === "todo" ? CATEGORIAS : CATEGORIAS.filter((c) => c.id === filtro);
    $("#catalogo").innerHTML = cats.map((c) => {
      const items = itemsActivos().filter((i) => i.categoria === c.id);
      if (!items.length) return "";
      const p = progreso(items);
      return `<section class="categoria" aria-labelledby="cat-${c.id}">
        <header class="categoria__cab">
          <h2 id="cat-${c.id}"><span aria-hidden="true">${esc(c.icono)}</span> ${esc(c.nombre)}</h2>
          <div class="categoria__prog">
            <div class="barra barra--fina" role="progressbar" aria-valuemin="0" aria-valuemax="100"
              aria-valuenow="${p.pct}" aria-label="Progreso de ${esc(c.nombre)}">
              <div class="barra__relleno" style="width:${p.pct}%"></div></div>
            <span>${p.pct} % · ${p.completos}/${p.total}</span>
          </div>
        </header>
        <div class="rejilla">${items.map(tarjeta).join("")}</div>
      </section>`;
    }).join("");
  }

  /* ---------- Las cenas ---------- */
  function pintarCenas() {
    const grupos = new Map();
    cenas.forEach((c) => {
      const f = leerFecha(c.fecha);
      const clave = f ? c.fecha : "zzz";
      if (!grupos.has(clave)) grupos.set(clave, { f, cenas: [] });
      grupos.get(clave).cenas.push(c);
    });
    const claves = Array.from(grupos.keys()).sort();
    const bloqueProximas = proximas.length ? `<div class="dia dia--proximas">
        <div class="dia__fecha"><span class="dia__mes" aria-hidden="true">🔒</span></div>
        <div class="dia__info">
          <h3>Próximas cenas</h3>
          <p class="dia__nota">${proximas.length === 1 ? "La Cena" : "Las Cenas"} ${unirLista(proximas.map((c) => String(c.numero)))}
            se abren cuando completemos las donaciones de ${cenas.length === 1 ? "la Cena " + cenas[0].numero : "las cenas actuales"}.
            ¡Pronto les contamos fechas y parques!</p>
        </div>
      </div>` : "";
    $("#lista-cenas").innerHTML = claves.map((k) => {
      const g = grupos.get(k);
      const titulo = g.f ? `${capitalizar(DIAS[g.f.diaSemana])} ${g.f.d} ${MESES_CORTOS[g.f.m]}` : "Fecha por definir";
      return `<div class="dia">
        <div class="dia__fecha">${g.f ? `<span class="dia__num">${g.f.d}</span><span class="dia__mes">${MESES_CORTOS[g.f.m]}</span>` : `<span class="dia__mes">📅</span>`}</div>
        <div class="dia__info">
          <h3>${esc(titulo)}</h3>
          <ul>${g.cenas.map((c) => `<li><strong>Cena ${c.numero}</strong> – ${definido(c.hora) ? esc(c.hora) : "hora por definir"}
            <span class="dia__parque">📍 ${definido(c.parque) ? esc(c.parque) : "Parque por definir"}</span></li>`).join("")}</ul>
        </div>
      </div>`;
    }).join("") + bloqueProximas;
  }

  /* ---------- Pie de página ---------- */
  function pintarContacto() {
    const partes = [];
    if (numeroWA) {
      const msg = encodeURIComponent(`Hola, tengo una pregunta sobre ${nombreEvento}.`);
      partes.push(`<a class="btn btn--whatsapp" href="https://wa.me/${numeroWA}?text=${msg}" target="_blank" rel="noopener">💬 WhatsApp</a>`);
    }
    if (definido(CONFIG.instagram)) {
      const u = String(CONFIG.instagram).replace(/^@/, "");
      partes.push(`<a class="btn btn--claro" href="https://instagram.com/${encodeURIComponent(u)}" target="_blank" rel="noopener">📸 @${esc(u)}</a>`);
    }
    if (definido(CONFIG.correo)) {
      partes.push(`<a class="btn btn--claro" href="mailto:${esc(CONFIG.correo)}">✉️ ${esc(CONFIG.correo)}</a>`);
    }
    $("#contacto").innerHTML = partes.length ? partes.join("") :
      `<p>Pronto publicaremos nuestros datos de contacto.</p>`;
  }

  /* ---------- Mensaje de WhatsApp ---------- */
  function unirLista(lista) {
    if (lista.length <= 1) return lista.join("");
    return lista.slice(0, -1).join(", ") + " y " + lista[lista.length - 1];
  }
  function construirMensaje(item, forma, numerosCena) {
    const verbo = FORMAS[forma].verbo;
    // "Lo hago yo" (p. ej. transporte) no es algo que se entregue: se confirma
    const cierre = forma === "hacer" ? "Lo confirmo" : "Lo entrego";
    const final = `${cierre} a más tardar el ${limiteTexto}. Mi nombre es: `;

    // Regalos y ropa: primero el evento y luego el detalle, para que se lea natural
    if (item.persona && (item.regalo || item.tallas)) {
      const fam = item.familia ? ` (Familia ${item.familia})` : "";
      const cuerpo = item.regalo
        // "el regalo R-02 de … (Familia 1): computadora de juguete para una niña de 10 años"
        ? `el regalo ${item.nombre} de ${nombreEvento}${fam}: ${minuscula(item.regalo)} para ${paraQuien(item)}`
        // "el paquete de ropa P-04 de … (Familia 1) para la mamá: camisa talla M, pantalón talla 30"
        : `el paquete de ropa ${item.nombre} de ${nombreEvento}${fam} para ${paraQuien(item)}: ${tallasTexto(item)}`;
      return `Hola, quiero ${verbo} ${cuerpo}. ${final}`;
    }

    let que = item.nombre;
    if (item.detalle && (item.categoria === "regalos" || item.categoria === "ropa")) {
      que += ` (${item.detalle})`;
    }
    let paraCena = "";
    if (item.tipo === "porCena" && numerosCena.length) {
      const textos = numerosCena.map((n) => "la " + textoCena(cenas.find((c) => c.numero === n)));
      paraCena = " para " + unirLista(textos);
    }
    return `Hola, quiero ${verbo} ${que}${paraCena} de ${nombreEvento}. ${final}`;
  }
  function abrirWhatsApp(mensaje) {
    if (!numeroWA) console.warn("Falta numeroWhatsApp en data.js: WhatsApp pedirá elegir el contacto.");
    const url = `https://wa.me/${numeroWA}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, "_blank", "noopener");
    aviso("Abrimos WhatsApp. Escribe tu nombre al final y envía el mensaje. ¡Gracias! 🎄");
  }

  let avisoTimer;
  function aviso(texto) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = texto;
    t.classList.add("toast--visible");
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => t.classList.remove("toast--visible"), 5000);
  }

  /* ---------- Ventana "Quiero ayudar" ---------- */
  const dialogo = $("#dialogo");
  const estadoDialogo = { item: null, forma: null };

  /** Con una sola cena abierta no se pregunta: se usa esa cena */
  const cenaUnica = () => (unaSola() ? [cenasActivas()[0].numero] : []);

  function cenasElegidas() {
    if (estadoDialogo.item && estadoDialogo.item.tipo === "porCena" && unaSola()) return cenaUnica();
    return Array.from(dialogo.querySelectorAll('input[name="cena"]:checked')).map((i) => +i.value);
  }
  function actualizarVistaPrevia() {
    const { item } = estadoDialogo;
    const forma = (dialogo.querySelector('input[name="forma"]:checked') || {}).value || estadoDialogo.forma;
    const elegidas = cenasElegidas();
    let falta = "";
    if (!forma) falta = "Elige cómo quieres ayudar.";
    else if (item.tipo === "porCena" && !elegidas.length) falta = "Elige al menos una cena.";
    $("#vista-previa").textContent = forma ? construirMensaje(item, forma, elegidas) : "…";
    $("#btn-enviar").disabled = !!falta;
    $("#dialogo-aviso").textContent = falta;
  }

  function abrirDialogo(item) {
    const formas = (item.formasDeAyuda || []).filter((f) => FORMAS[f]);
    const porCena = item.tipo === "porCena";
    const preguntarCena = porCena && !unaSola();

    // Ítem sencillo: una sola forma y no hay que elegir cena → directo a WhatsApp
    if (formas.length <= 1 && !preguntarCena) {
      abrirWhatsApp(construirMensaje(item, formas[0] || "donar", porCena ? cenaUnica() : []));
      return;
    }

    estadoDialogo.item = item;
    estadoDialogo.forma = formas.length === 1 ? formas[0] : null;
    $("#dialogo-titulo").textContent = item.nombre + (item.detalle && !porCena ? ` · ${item.detalle}` : "");

    $("#grupo-formas").hidden = formas.length <= 1;
    $("#opciones-formas").innerHTML = formas.map((f) => `
      <label class="opcion"><input type="radio" name="forma" value="${f}">
        <span class="opcion__caja"><span aria-hidden="true">${FORMAS[f].icono}</span> ${FORMAS[f].etiqueta}</span></label>`).join("");

    $("#grupo-cenas").hidden = !preguntarCena;
    $("#opciones-cenas").innerHTML = preguntarCena ? cenas.map((c) => {
      const e = estadoCena(item, c.numero);
      const tomada = e === "comprometido";
      const sub = [fechaCorta(c), definido(c.hora) ? c.hora : ""].filter(Boolean).join(" · ") || "fecha por definir";
      return `<label class="opcion opcion--cena${tomada ? " opcion--tomada" : ""}">
        <input type="checkbox" name="cena" value="${c.numero}" ${tomada ? "disabled" : ""}>
        <span class="opcion__caja">
          <strong>Cena ${c.numero}</strong>
          <small>${esc(sub)}</small>
          <em>${tomada ? "✓ cubierta" : e === "parcial" ? "parcial" : "disponible"}</em>
        </span></label>`;
    }).join("") : "";

    actualizarVistaPrevia();
    if (typeof dialogo.showModal === "function") dialogo.showModal();
    else dialogo.setAttribute("open", "");
  }

  dialogo.addEventListener("change", actualizarVistaPrevia);
  dialogo.addEventListener("click", (ev) => { if (ev.target === dialogo) dialogo.close(); });
  $("#btn-enviar").addEventListener("click", () => {
    const { item } = estadoDialogo;
    const forma = (dialogo.querySelector('input[name="forma"]:checked') || {}).value || estadoDialogo.forma;
    const elegidas = cenasElegidas();
    if (!forma || (item.tipo === "porCena" && !elegidas.length)) { actualizarVistaPrevia(); return; }
    dialogo.close();
    abrirWhatsApp(construirMensaje(item, forma, elegidas));
  });

  $("#catalogo").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-ayudar]");
    if (!b || cerrado) return;
    const item = ITEMS_VISIBLES.find((i) => i.id === b.dataset.ayudar);
    if (item) abrirDialogo(item);
  });

  /* ---------- Arranque ---------- */
  pintarEncabezado();
  pintarSelectorCena();
  pintarFiltros();
  pintarCatalogo();
  pintarCenas();
  pintarContacto();

  // Para revisar: window.__navidad.construirMensaje(...)
  window.__navidad = { construirMensaje, ITEMS, cenas, diasRestantes, cerrado };
})();
