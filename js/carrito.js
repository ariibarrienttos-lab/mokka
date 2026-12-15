"use strict";
const claveCarrito = "mokka-carrito-v2";
let items = [],
  conexion,
  almacenamientoLocal = true,
  memoria = new Map();
function restaurarCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(claveCarrito) || "[]");
    if (!datos.length) {
      items = [];
      return;
    }
    const seguros = revisarArticulos(datos);
    items = seguros.map((it, n) => ({
      ...it,
      mini: /^data:image\/(webp|png|jpeg);base64,/.test(datos[n]?.mini)
        ? datos[n].mini
        : buscar(it.producto)?.imagen || "",
    }));
  } catch {
    items = [];
  }
}
// Los archivos grandes van a IndexedDB. Los metadatos y las miniaturas van a localStorage.
function abrirBase() {
  if (!conexion)
    conexion = new Promise((ok, fallo) => {
      const r = indexedDB.open("mokka-disenos", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("imagenes");
      r.onsuccess = () => ok(r.result);
      r.onerror = () => fallo(r.error);
    });
  return conexion;
}
async function archivos(id, dato) {
  if (dato === undefined && memoria.has(id)) return memoria.get(id);
  try {
    const db = await abrirBase();
    return await new Promise((ok, fallo) => {
      const tx = db.transaction(
          "imagenes",
          dato === undefined ? "readonly" : "readwrite",
        ),
        tabla = tx.objectStore("imagenes");
      const r =
        dato === undefined
          ? tabla.get(id)
          : dato === null
            ? tabla.delete(id)
            : tabla.put(dato, id);
      tx.oncomplete = () => ok(r.result);
      tx.onabort = () => fallo(tx.error);
    });
  } catch {
    if (dato !== undefined && dato !== null) {
      memoria.set(id, dato);
      almacenamientoLocal = false;
    }
    return memoria.get(id);
  } finally {
    if (dato === null) memoria.delete(id);
  }
}
function guardarCesta(nuevos) {
  items = nuevos;
  try {
    localStorage.setItem(
      claveCarrito,
      JSON.stringify(items.filter((i) => !memoria.has(i.id))),
    );
  } catch {
    almacenamientoLocal = false;
  }
  actualizarCesta();
}
function vaciarCesta(comprados) {
  const ids = new Set(comprados.map((it) => it.id));
  guardarCesta(items.filter((i) => !ids.has(i.id)));
  ids.forEach((id) => archivos(id, null));
}
async function agregar(it, datos, directo) {
  const esUnico =
    it.producto === "personalizado" ||
    Boolean(it.conImagen) ||
    Boolean(it.notaPersonal);
  const previo = esUnico
    ? null
    : items.find(
        (p) =>
          p.producto === it.producto &&
          p.producto !== "personalizado" &&
          !p.conImagen &&
          !p.notaPersonal,
      );
  if ((previo?.cantidad || 0) + it.cantidad > 99)
    throw Error("Elige hasta 99 unidades de este diseño.");
  if (!previo && items.length >= 50)
    throw Error("El carrito admite hasta 50 diseños distintos.");
  if (!previo && datos) await archivos(it.id, datos);
  guardarCesta(
    previo
      ? items.map((i) =>
          i === previo ? { ...i, cantidad: i.cantidad + it.cantidad } : i,
        )
      : [...items, it],
  );
  if (directo) navegar("/checkout");
  else abrirBolsa("Agregaste " + nombreItem(it) + " al carrito.");
}
function cantidadHTML(n) {
  return `<div class="cantidad"><button type="button" aria-label="Disminuir cantidad" ${n <= 1 ? "disabled" : ""}>${icono("minus")}</button><output>${n}</output><button type="button" aria-label="Aumentar cantidad" ${n >= 99 ? "disabled" : ""}>${icono("plus")}</button></div>`;
}
function lineaHTML(i, editar = false) {
  const prod = buscar(i.producto);
  const es3d = i.producto === "personalizado" || esDiorama3D(prod);
  const miniSrc = i.mini || (prod ? recurso(prod.imagen) : "");
  const etiqueta =
    i.producto === "personalizado"
      ? "Personalizado A5"
      : prod
        ? etiquetaTipo(prod.tipo) + (prod.tipo === "diorama" ? " A5" : "")
        : "Catálogo";
  const st = stickersDeItem(i);
  return `<article class="linea">
 <img src="${esc(miniSrc)}" alt="${esc(nombreItem(i))}">
 <div><small>${esc(etiqueta)}</small>
 <h3>${esc(nombreItem(i))}</h3>
 ${es3d ? `<p>${orientacion(i.horizontal)} · ${medidas(i.horizontal)}</p>` : ""}
 <p>${esc(tipoItem(i))}${i.ejemplo ? " · Ejemplo" : ""}</p>
 ${i.notaPersonal ? `<p class="notaLinea">Nota: ${esc(i.notaPersonal)}</p>` : ""}
 ${st > 0 ? `<p>${st} ${st === 1 ? "sticker" : "stickers"} incluidos</p>` : ""}
 <div class="filaPrecio">${editar ? cantidadHTML(i.cantidad) : `<span>${i.cantidad} × ${dinero(valor(i))}</span>`}
 <strong>${dinero(i.cantidad * valor(i))}</strong></div></div></article>`;
}
function actualizarCesta() {
  const bolsa = $(".drawer"),
    n = unidades(items),
    st = totalStickers(items),
    contador = $(".bolsa b"),
    previo = Number(contador.textContent || 0);
  contador.textContent = n;
  if (n > previo) {
    contador.classList.remove("pulso");
    void contador.offsetWidth;
    contador.classList.add("pulso");
  }
  $(".bolsa").setAttribute("aria-label", "Carrito " + n);
  $(".drawerTop small").textContent = "(" + n + ")";
  $(".items", bolsa).innerHTML = n
    ? items
        .map(
          (i) =>
            `<div class="elemento" data-id="${i.id}">${lineaHTML(i, true)}<button class="borrar" aria-label="Quitar ${esc(nombreItem(i))}">${icono("trash-2")}</button></div>`,
        )
        .join("")
    : `<div class="vacio">${icono("shopping-bag")}<h2>Tu carrito está vacío</h2><p>Elige un diorama, un kit o crea uno con tu foto.</p><a class="primario" href="#/catalogo">Explorar catálogo ${icono("chevron-right")}</a></div>`;
  $$(".drawerPie > :not(button)").forEach((e) => (e.hidden = !n));
  const stickers = $(".stickersResumen", bolsa);
  if (stickers) {
    stickers.hidden = !(n && st > 0);
    stickers.innerHTML =
      n && st > 0
        ? `${icono("gift")} Incluye ${st} stickers laminados de regalo`
        : "";
  }
  $(".drawerPie strong").textContent = dinero(subtotal(items)) + " CLP";
  $(".drawer [role=status]").hidden = true;
  if ($("main.checkout")) refrescarResumen();
}
function abrirBolsa(mensaje = "") {
  cerrarMenu();
  actualizarCesta();
  const aviso = $(".drawer [role=status]");
  aviso.textContent =
    mensaje +
    (almacenamientoLocal
      ? ""
      : " El navegador sólo guardará los cambios durante esta sesión.");
  aviso.hidden = !aviso.textContent;
  $(".drawer").showModal();
}
function instalarCarrito() {
  restaurarCarrito();
  $(".bolsa").onclick = () => abrirBolsa();
  const modal = $(".drawer");
  $(".drawerTop button").onclick = () => modal.close();
  $(".drawerPie button").onclick = () => {
    modal.close();
    if (rutaActual() === "/checkout") navegar("/catalogo");
  };
  modal.onclick = (e) => {
    if (e.target === modal) modal.close();
  };
  $(".items", modal).onclick = (e) => {
    const b = e.target.closest("button"),
      id = b?.closest(".elemento")?.dataset.id;
    if (!id) return;
    if (b.matches(".borrar")) {
      guardarCesta(items.filter((i) => i.id !== id));
      archivos(id, null);
    } else {
      const cambio = b === b.parentNode.firstElementChild ? -1 : 1;
      guardarCesta(
        items.map((i) =>
          i.id === id
            ? { ...i, cantidad: Math.min(99, Math.max(1, i.cantidad + cambio)) }
            : i,
        ),
      );
      const selector = cambio === 1 ? "last-child" : "first-child";
      $(`[data-id="${id}"] .cantidad button:${selector}`)?.focus({
        preventScroll: true,
      });
    }
  };
  window.addEventListener("storage", (e) => {
    if (e.key === claveCarrito && almacenamientoLocal) {
      restaurarCarrito();
      actualizarCesta();
    }
  });
  actualizarCesta();
}
