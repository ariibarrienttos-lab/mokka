"use strict";
const $ = (selector, raiz = document) => raiz.querySelector(selector);
const $$ = (selector, raiz = document) =>
  Array.from(raiz.querySelectorAll(selector));
const recurso = (url) => window.recursosLocales?.[url] || url;
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (s) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        s
      ],
  );
const icono = (n) =>
  `<svg class="lucide" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-${n}"/></svg>`;
const uuid = () =>
  crypto.randomUUID?.() ||
  "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (
      Number(c) ^
      (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))
    ).toString(16),
  );
const hospedado = !!$('meta[name="api-mokka"]');
const inicio = $("main").cloneNode(true);
let liberarVista,
  rutaMostrada = "";
function avisar(el, t) {
  if (!el) return;
  el.textContent = t;
  el.hidden = !t;
}
function grilla(obras, contenedor = $(".grilla")) {
  if (!contenedor) return;
  contenedor.innerHTML = obras
    .map((o) => {
      const dcto =
        o.normal > o.precio
          ? Math.round(((o.normal - o.precio) / o.normal) * 100)
          : 0;
      const es3d = esDiorama3D(o);
      const subBadge = es3d
        ? `A5 · ${orientacion(o.horizontal)}`
        : etiquetaTipo(o.tipo);
      const ctaPill = es3d
        ? `<em class="ver3d">${icono("box")} Ver en 3D</em>`
        : `<em class="ver3d">${icono(o.personalizable ? "image-plus" : "package")} ${o.personalizable ? "Personalizar" : "Ver detalle"}</em>`;
      return `<a class="obra" href="#/catalogo/${esc(o.id)}"><div class="postal"><img loading="lazy" width="740" height="1050" alt="${esc(o.nombre)}" src="${esc(recurso(o.imagen))}"><span>${esc(o.categoria)}</span><small>${esc(subBadge)}</small>${ctaPill}</div><div class="tituloObra"><h3>${esc(o.nombre)}</h3>${icono("chevron-right")}</div><div class="monto">${dinero(o.precio)} <span>CLP</span>${o.normal > o.precio ? ` <del>${dinero(o.normal)}</del>` : ""}${dcto ? `<b class="ahorro">-${dcto}%</b>` : ""}</div></a>`;
    })
    .join("");
}
function portada() {
  const visor = crearVisor($(".escena")),
    dioramas = CATALOGO.filter(esDiorama3D),
    obras = dioramas.length ? dioramas : CATALOGO.slice(0, 6);
  const carrusel = $(".carrusel"),
    [anterior, siguiente] = $$("button", carrusel),
    enlaceHero = $(".obraHero");
  let indice = 0;
  function elegir(n) {
    indice = (n + obras.length) % obras.length;
    const actual = obras[indice];
    $$(".punto", carrusel).forEach((el, i) =>
      el.setAttribute("aria-pressed", String(i === indice)),
    );
    if (enlaceHero && actual) {
      enlaceHero.setAttribute("href", "#/catalogo/" + actual.id);
      $("strong", enlaceHero).textContent = actual.nombre;
      $("small", enlaceHero).textContent =
        actual.categoria + " · " + dinero(actual.precio) + " CLP";
    }
    if (esDiorama3D(actual)) visor.obra(actual);
  }
  obras.forEach((o, i) => {
    const punto = document.createElement("button");
    punto.className = "punto";
    punto.title = o.nombre;
    punto.setAttribute("aria-label", o.nombre);
    punto.innerHTML = "<i></i>";
    punto.onclick = () => elegir(i);
    carrusel.insertBefore(punto, siguiente);
  });
  anterior.onclick = () => elegir(indice - 1);
  siguiente.onclick = () => elegir(indice + 1);
  function tecladoPortada(e) {
    if (document.querySelector("dialog[open]")) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "ArrowLeft") elegir(indice - 1);
    else if (e.key === "ArrowRight") elegir(indice + 1);
  }
  window.addEventListener("keydown", tecladoPortada);
  elegir(0);
  const kitsDestacados = CATALOGO.filter((o) => o.tipo !== "diorama").slice(
    0,
    4,
  );
  if ($(".grillaKits")) grilla(kitsDestacados, $(".grillaKits"));
  grilla(dioramas.slice(0, 4), $(".grillaDioramas") || $(".grilla"));
  $(".tarifas").innerHTML = entregas
    .map(
      (d) =>
        `<div>${esc(d.nombre)} <strong>${d.precio ? dinero(d.precio) : "Gratis"}</strong></div>`,
    )
    .join("");
  return () => {
    window.removeEventListener("keydown", tecladoPortada);
    visor.cerrar();
  };
}
function normalizarBusqueda(v) {
  return String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}
function filtrarCatalogo(lista, categoria, consulta, tipo = "todos") {
  const q = normalizarBusqueda(consulta);
  return lista.filter((o) => {
    const okTipo =
      !tipo ||
      tipo === "todos" ||
      (tipo === "kits-all" ? o.tipo !== "diorama" : (o.tipo || "diorama") === tipo);
    if (!okTipo) return false;
    const okCat = categoria === "Todos" || o.categoria === categoria;
    if (!okCat) return false;
    if (!q) return true;
    const texto = normalizarBusqueda(
      o.nombre +
        " " +
        o.categoria +
        " " +
        o.descripcion +
        " " +
        etiquetaTipo(o.tipo) +
        " " +
        (o.contenidoKit || []).join(" "),
    );
    return texto.includes(q);
  });
}
function catalogo(soloKits = false) {
  const monto = $(".monto");
  if (monto) {
    if (soloKits) {
      monto.innerHTML =
        "<span>Packs y kits desde</span> " +
        dinero(4500) +
        " CLP · <span>Kits completos desde</span> " +
        dinero(14900) +
        " CLP";
    } else {
      monto.innerHTML =
        "<span>Dioramas desde</span> " +
        dinero(precioCatalogo) +
        " CLP · <span>Kits y Packs desde</span> " +
        dinero(4500) +
        " CLP";
    }
  }
  const botonesTipo = $$(".filtrosTipo button"),
    botones = $$(".filtros button"),
    input = $(".buscador input"),
    limpiar = $(".limpiarBusqueda"),
    vacio = $(".sinResultados");
  let tipo = soloKits ? "kits-all" : "todos",
    categoria = "Todos",
    consulta = "";

  function actualizarContadores() {
    botonesTipo.forEach((b) => {
      const t = b.dataset.tipo || "todos";
      const total = filtrarCatalogo(CATALOGO, "Todos", "", t).length;
      const baseLabel = b.dataset.label || b.textContent.replace(/\s+\d+$/, "").trim();
      b.dataset.label = baseLabel;
      b.innerHTML = `${esc(baseLabel)} <small>${total}</small>`;
    });
    botones.forEach((b) => {
      const cat = b.dataset.cat || b.textContent.trim();
      const total = filtrarCatalogo(CATALOGO, cat, "", tipo).length;
      b.dataset.cat = cat;
      b.innerHTML = `${esc(cat)} <small>${total}</small>`;
    });
  }

  function aplicar() {
    const filtrados = filtrarCatalogo(CATALOGO, categoria, consulta, tipo);
    grilla(filtrados);
    if (limpiar) limpiar.hidden = !consulta;
    if (vacio) {
      vacio.hidden = filtrados.length > 0;
      if (!filtrados.length) {
        $("p", vacio).textContent =
          (consulta.trim()
            ? `No encontramos productos para «${consulta.trim()}»`
            : "No hay productos disponibles en esta combinación") +
          (categoria !== "Todos" ? ` en ${categoria}` : "") +
          ".";
      }
    }
  }

  botonesTipo.forEach(
    (b) =>
      (b.onclick = () => {
        tipo = b.dataset.tipo || "todos";
        botonesTipo.forEach((v) =>
          v.setAttribute("aria-pressed", String(v === b)),
        );
        actualizarContadores();
        aplicar();
      }),
  );
  botones.forEach(
    (b) =>
      (b.onclick = () => {
        categoria = b.dataset.cat;
        botones.forEach((v) => v.setAttribute("aria-pressed", String(v === b)));
        aplicar();
      }),
  );
  if (input) {
    input.oninput = () => {
      consulta = input.value;
      aplicar();
    };
  }
  if (limpiar) {
    limpiar.onclick = () => {
      consulta = "";
      if (input) {
        input.value = "";
        input.focus();
      }
      aplicar();
    };
  }
  if (vacio) {
    $("button", vacio).onclick = () => {
      tipo = soloKits ? "kits-all" : "todos";
      categoria = "Todos";
      consulta = "";
      if (input) input.value = "";
      botonesTipo.forEach((v) =>
        v.setAttribute("aria-pressed", String(v.dataset.tipo === tipo)),
      );
      botones.forEach((v) =>
        v.setAttribute("aria-pressed", String(v.dataset.cat === "Todos")),
      );
      actualizarContadores();
      aplicar();
    };
  }
  actualizarContadores();
  aplicar();
}

function vistaProductoPlano(o) {
  const escena = $(".escena");
  escena.classList.add("galeriaProducto");
  escena.innerHTML = `<div class="marcoEstudio">
    <img src="${esc(recurso(o.imagen))}" alt="${esc(o.nombre)}">
    <span class="selloTipo">${icono(o.tipo === "kit" ? "package-open" : "image")} ${esc(etiquetaTipo(o.tipo))}${o.personalizable ? " · Personalizable" : ""}</span>
  </div>`;
}

async function crearMiniaturaDesdeUrl(url) {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    const w = 360;
    const h = Math.round((bitmap.height / Math.max(bitmap.width, 1)) * w);
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    const mini = canvas.toDataURL("image/webp", 0.8);
    return { mini, vista: blob };
  } catch {
    return { mini: url, vista: null };
  }
}

function ficha(o) {
  const es3d = esDiorama3D(o),
    panel = $(".ficha > section:nth-child(2)");
  $(".migas span").textContent = $("h1", panel).textContent = o.nombre;
  $(".badge", panel).textContent = `${o.categoria} · ${etiquetaTipo(o.tipo)}`;
  $(".descripcion").textContent = o.descripcion;
  $(".formato").textContent = es3d
    ? "Formato A5 · " + medidas(o.horizontal) + " · " + orientacion(o.horizontal)
    : o.personalizable
      ? "Hecho a pedido · Sube tus fotos o indícanos tu banda, anime o idea"
      : "Producción artesanal en taller · Empaque protector incluido";
  $(".monto", panel).innerHTML =
    dinero(o.precio) +
    " <span>CLP</span>" +
    (o.normal > o.precio ? "<del>" + dinero(o.normal) + "</del>" : "") +
    '<span class="badge">Lanzamiento</span>';

  const regaloEl = $(".regalo", panel);
  if (regaloEl) {
    const st = Number.isFinite(Number(o.stickersRegalo)) ? o.stickersRegalo : 2;
    if (st > 0) {
      regaloEl.hidden = false;
      regaloEl.innerHTML = `${icono("gift")} Incluye ${st} ${st === 1 ? "sticker laminado" : "stickers laminados"} de esta temática`;
    } else {
      regaloEl.hidden = true;
    }
  }

  const listaSpec = $("ul", panel);
  if (listaSpec && Array.isArray(o.contenidoKit) && o.contenidoKit.length) {
    listaSpec.innerHTML = o.contenidoKit
      .map((item) => `<li>${icono("check")}${esc(item)}</li>`)
      .join("");
  }

  // Personalization panel for Kits / Cards / Stickers
  const customBox = $(".personalizacionProducto", panel);
  const fotosSubidas = [];
  let notaEl = null;
  if (customBox) {
    if (o.personalizable && !es3d) {
      customBox.hidden = false;
      const inputFotos = $(".inputFotosKit", customBox);
      const listaPrevia = $(".previasKit", customBox);
      const avisoFoto = $(".avisoFotoKit", customBox);
      notaEl = $(".notaKit", customBox);

      const renderPrevias = () => {
        listaPrevia.innerHTML = fotosSubidas
          .map(
            (f, idx) => `<div class="chipFoto">
              <img src="${esc(f.preview)}" alt="${esc(f.file.name)}">
              <span>${esc(f.file.name)}</span>
              <button type="button" data-idx="${idx}" aria-label="Quitar imagen">${icono("x")}</button>
            </div>`,
          )
          .join("");
      };

      listaPrevia.onclick = (e) => {
        const btnX = e.target.closest("button[data-idx]");
        if (!btnX) return;
        const idx = Number(btnX.dataset.idx);
        const [removed] = fotosSubidas.splice(idx, 1);
        if (removed?.preview) URL.revokeObjectURL(removed.preview);
        renderPrevias();
      };

      inputFotos.onchange = () => {
        avisar(avisoFoto, "");
        const files = Array.from(inputFotos.files || []);
        for (const file of files) {
          if (fotosSubidas.length >= 3) {
            avisar(avisoFoto, "Puedes subir hasta 3 imágenes por producto.");
            break;
          }
          if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
            avisar(avisoFoto, "Usa imágenes JPG, PNG o WEBP.");
            continue;
          }
          if (file.size > 12 * 1024 * 1024) {
            avisar(avisoFoto, "Cada imagen debe pesar hasta 12 MB.");
            continue;
          }
          fotosSubidas.push({ file, preview: URL.createObjectURL(file) });
        }
        inputFotos.value = "";
        renderPrevias();
      };
    } else {
      customBox.hidden = true;
    }
  }

  grilla(CATALOGO.filter((i) => i.id !== o.id).slice(0, 3));
  const botones = $$(".cantidad button", panel),
    agregarBtn = $(".primario", panel),
    pagarBtn = $(".secundario", panel);
  let n = 1,
    cerrado = false,
    visor = null;
  botones.forEach(
    (b, i) =>
      (b.onclick = () => {
        n = Math.max(1, Math.min(99, n + (i ? 1 : -1)));
        $("output", panel).value = n;
        botones[0].disabled = n === 1;
        botones[1].disabled = n === 99;
      }),
  );
  function bloquear(v) {
    agregarBtn.disabled = pagarBtn.disabled = v;
    botones.forEach((b, i) => (b.disabled = v || (i ? n === 99 : n === 1)));
  }
  async function comprar(directo) {
    bloquear(true);
    avisar($(".error", panel), "");
    try {
      const notaPersonal = (notaEl?.value || "").trim().slice(0, 300);
      let mini = "";
      let archivosItem = {};

      if (es3d && visor) {
        const cap = await visor.capturar();
        mini = cap.mini;
        archivosItem = { vista: cap.vista };
      } else {
        const primeraFoto = fotosSubidas[0]?.file || null;
        if (primeraFoto) {
          const comp = await window.MokkaDB?.compressBlobToDataUrl?.(
            primeraFoto,
            { maxDim: 420, maxChars: 120000 },
          );
          mini = comp?.dataUrl || recurso(o.imagen);
          archivosItem = {
            vista: primeraFoto,
            foto: primeraFoto,
          };
          if (fotosSubidas[1]?.file) archivosItem.fondo = fotosSubidas[1].file;
          if (fotosSubidas[2]?.file) archivosItem.frente = fotosSubidas[2].file;
        } else {
          const cap = await crearMiniaturaDesdeUrl(recurso(o.imagen));
          mini = cap.mini;
          if (cap.vista) archivosItem = { vista: cap.vista };
        }
      }

      if (!cerrado)
        await agregar(
          {
            id: uuid(),
            mini,
            producto: o.id,
            cantidad: n,
            manual: false,
            ejemplo: false,
            horizontal: Boolean(o.horizontal),
            ajuste: ajusteInicial,
            encuadre: centro,
            notaPersonal,
            conImagen: fotosSubidas.length > 0,
          },
          archivosItem,
          directo,
        );
    } catch (e) {
      avisar($(".error", panel), e.message);
    } finally {
      bloquear(false);
    }
  }
  agregarBtn.onclick = () => comprar(false);
  pagarBtn.onclick = () => comprar(true);

  if (es3d) {
    visor = crearVisor($(".escena"));
    bloquear(true);
    visor.obra(o).then((ok) => {
      if (ok && !cerrado) bloquear(false);
    });
  } else {
    vistaProductoPlano(o);
    bloquear(false);
  }

  return () => {
    cerrado = true;
    fotosSubidas.forEach((f) => URL.revokeObjectURL(f.preview));
    visor?.cerrar();
  };
}
function cerrarMenu() {
  $(".cabecera nav").classList.remove("abierto");
  $(".fondoMenu").hidden = true;
  const b = $(".hamburguesa");
  b.setAttribute("aria-expanded", "false");
  b.setAttribute("aria-label", "Abrir menú");
  b.innerHTML = icono("menu");
}
function actualizarRedes() {
  const contacto = $("dialog[aria-label=Contacto]");
  const redes = [
    tienda.instagram
      ? "https://www.instagram.com/" +
        encodeURIComponent(tienda.instagram.replace(/^@/, "")) +
        "/"
      : "",
    tienda.whatsapp
      ? "https://wa.me/" +
        tienda.whatsapp +
        "?text=" +
        encodeURIComponent(
          "Hola M★kka, quiero saber más sobre los dioramas y kits personalizados.",
        )
      : "",
  ];
  const contenedor = $(".redes");
  if (!contenedor) return;
  const etiquetas = [
    { icon: "camera", label: "Instagram" },
    { icon: "message-circle", label: "WhatsApp" },
  ];
  contenedor.innerHTML = etiquetas
    .map((item, i) =>
      redes[i]
        ? `<a href="${esc(redes[i])}" target="_blank" rel="noopener noreferrer">${icono(item.icon)}${item.label}</a>`
        : `<button type="button" data-red="${item.label}">${icono(item.icon)}${item.label}</button>`,
    )
    .join("");
  $$("button[data-red]", contenedor).forEach((b) => {
    b.onclick = () => {
      $("h2 span", contacto).textContent = b.dataset.red;
      contacto.showModal();
    };
  });
}
function instalarCabecera() {
  $(".hamburguesa").onclick = () => {
    const b = $(".hamburguesa");
    if (b.getAttribute("aria-expanded") === "true") return cerrarMenu();
    $(".cabecera nav").classList.add("abierto");
    $(".fondoMenu").hidden = false;
    b.setAttribute("aria-expanded", "true");
    b.setAttribute("aria-label", "Cerrar menú");
    b.innerHTML = icono("x");
  };
  $(".fondoMenu").onclick = cerrarMenu;
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarMenu();
  });
  const contacto = $("dialog[aria-label=Contacto]");
  $(".cerrar", contacto).onclick = () => contacto.close();
  actualizarRedes();
}
// Con el servidor se conservan las rutas originales. Desde el archivo local se usa el fragmento #.
function rutaActual() {
  const ruta = location.hash.startsWith("#/")
    ? location.hash.slice(1)
    : hospedado
      ? location.pathname
      : "/";
  if (ruta === "/index.html") return "/";
  return ruta.replace(/\/+$/, "") || "/";
}
function navegar(destino) {
  $$("dialog[open]").forEach((d) => d.close());
  cerrarMenu();
  const url =
    destino === "#envios-faq"
      ? (hospedado ? "/" : "") + "#envios-faq"
      : hospedado
        ? destino
        : "#" + destino;
  if (!hospedado && location.protocol === "file:") {
    if (location.hash !== url) {
      location.hash = url;
      return;
    }
  } else history.pushState(null, "", url);
  renderizar();
}
function renderizar() {
  const ruta = rutaActual(),
    faq = location.hash === "#envios-faq";
  $$("dialog[open]").forEach((d) => d.close());
  cerrarMenu();
  liberarVista?.();
  liberarVista = null;
  rutaMostrada = ruta + location.hash;
  const o = ruta.startsWith("/catalogo/") ? buscar(ruta.slice(10)) : undefined;
  const pagina = o
    ? "ficha"
    : {
        "/": "inicio",
        "/catalogo": "catalogo",
        "/kits": "kits",
        "/personalizar": "personalizar",
        "/checkout": "checkout",
        "/admin": "admin",
      }[ruta];
  const titulo =
    o?.nombre ||
    {
      inicio: "Dioramas 3D, Kits y Personalizados",
      catalogo: "Catálogo completo",
      kits: "Kits, Cartas y Stickers",
      personalizar: "Personaliza tu diorama A5",
      checkout: "Entrega y pago",
      admin: "Panel de administración",
    }[pagina];
  document.title = (titulo || "Página no disponible") + " · " + tienda.nombre;
  const activo = faq ? "#envios-faq" : o ? "#/catalogo" : "#" + ruta;
  $$(".cabecera nav a,.atajos a").forEach((a) => {
    if (a.getAttribute("href") === activo)
      a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const templateId = pagina === "kits" ? "vista-catalogo" : "vista-" + pagina;
  const principal =
    pagina === "inicio"
      ? inicio.cloneNode(true)
      : pagina
        ? $("#" + templateId).content.firstElementChild.cloneNode(true)
        : document.createElement("main");
  if (!pagina) {
    principal.className = "vacio";
    principal.innerHTML =
      '<h1>Página no disponible</h1><a class="primario" href="#/catalogo">Ver catálogo</a>';
  }
  if (pagina === "kits") {
    const h1 = $("h1", principal);
    const p = $(".intro p", principal);
    if (h1) h1.textContent = "Kits, Packs, Cartas y Stickers";
    if (p)
      p.textContent =
        "Packs temáticos de bandas, anime, música y kits 100 % personalizados con tus propias imágenes.";
    const btnKits = $('.filtrosTipo button[data-tipo="kits-all"]', principal);
    $$(".filtrosTipo button", principal).forEach((b) =>
      b.setAttribute("aria-pressed", String(b === btnKits)),
    );
  }
  $$("img", principal).forEach(
    (el) => (el.src = recurso(el.getAttribute("src"))),
  );
  $("main").replaceWith(principal);
  if (pagina) {
    const handlers = {
      inicio: portada,
      catalogo: () => catalogo(false),
      kits: () => catalogo(true),
      personalizar,
      checkout,
      ficha,
      admin: () => (typeof vistaAdmin === "function" ? vistaAdmin() : null),
    };
    liberarVista = handlers[pagina](o);
  }
  if (faq) $("#envios-faq")?.scrollIntoView({ behavior: "smooth" });
  else window.scrollTo(0, 0);
}
function iniciarTienda() {
  instalarCabecera();
  instalarCarrito();
  window.addEventListener("mokka:catalogo-actualizado", () => {
    const r = rutaActual();
    if (r === "/" || r === "/catalogo" || r === "/kits") renderizar();
  });
  window.addEventListener("mokka:config-actualizada", () => {
    actualizarRedes();
    const r = rutaActual();
    if (r === "/" || r === "/checkout") renderizar();
  });
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const url = a.getAttribute("href");
    if (url !== "#envios-faq" && !url.startsWith("#/")) return;
    e.preventDefault();
    navegar(url === "#envios-faq" ? url : url.slice(1));
  });
  const cambio = () => {
    if (rutaMostrada !== rutaActual() + location.hash) renderizar();
  };
  window.addEventListener("popstate", cambio);
  window.addEventListener("hashchange", cambio);
  history.scrollRestoration = "manual";
  renderizar();
}
if (location.protocol === "file:" && !window.recursosLocales) {
  const script = document.createElement("script");
  script.onload = script.onerror = iniciarTienda;
  script.src = "js/local.js";
  document.head.append(script);
} else iniciarTienda();
