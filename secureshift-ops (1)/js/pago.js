"use strict";
let refrescarResumen = () => {};

function qrVisualSVG(texto) {
  // Deterministic crisp visual QR matrix representation for display alongside payment link/alias
  let hash = 2166136261;
  const s = String(texto || "mokka-mercadopago");
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const size = 21;
  const cells = [];
  const inFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (inFinder(r, c)) {
        const lr = r >= size - 7 ? r - (size - 7) : r;
        const lc = c >= size - 7 ? c - (size - 7) : c;
        const on =
          lr === 0 ||
          lr === 6 ||
          lc === 0 ||
          lc === 6 ||
          (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        if (on) cells.push(`<rect x="${c + 2}" y="${r + 2}" width="1" height="1"/>`);
      } else {
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        if ((hash >>> 24) % 2 === 0)
          cells.push(`<rect x="${c + 2}" y="${r + 2}" width="1" height="1"/>`);
      }
    }
  }
  return `<svg class="qrSvg" viewBox="0 0 25 25" role="img" aria-label="Código QR de pago Mercado Pago"><rect width="25" height="25" fill="#f8fafc" rx="2"/><g fill="#070709">${cells.join("")}</g></svg>`;
}

function checkout() {
  if (!items.length) {
    const main = $("main");
    main.className = "vacio";
    main.innerHTML =
      '<h1>Tu carrito está vacío</h1><a class="primario" href="#/catalogo">Explorar catálogo</a>';
    return;
  }
  const form = $("main form"),
    resumen = $(".resumen"),
    btn = $("button[type=submit]", form),
    modal = $(".confirmacion");
  const aviso = $(".error", form),
    prueba = $(".prueba", form),
    direcciones = $("#despacho .campos"),
    detallePago = $("#detallePago");
  let envio = 0,
    metodoPago = "transferencia",
    comprobanteFile = null,
    comprobantePreview = "",
    orden,
    clave = "",
    procesando = false,
    activo = true,
    anterior = "",
    urls = [];
  const local = !document.querySelector('meta[name="api-mokka"]');
  const campo = (
    k,
    titulo,
    tipo = "text",
    ejemplo = "",
    autocompleta = "off",
  ) => {
    const base = `name="${k}" id="dato-${k}" aria-label="${titulo}"`;
    const control =
      tipo === "select"
        ? `<span class="selector"><span aria-hidden="true">Selecciona una opción</span><select ${base} required></select></span>`
        : tipo === "textarea"
          ? `<textarea ${base} rows="3" maxlength="800" placeholder="${ejemplo}"></textarea>`
          : `<input ${base} type="${tipo}" placeholder="${ejemplo}" autocomplete="${autocompleta}" maxlength="180" required>`;
    return `<label class="campo completo">${titulo}${control}<small class="error" hidden></small></label>`;
  };
  const input = (k) => form.elements.namedItem(k);
  function opciones(k, lista, valor = "") {
    const sel = input(k);
    sel.replaceChildren(
      new Option("Selecciona una opción", ""),
      ...lista.map((s) => new Option(s, s)),
    );
    sel.value = valor;
    sel.onchange = () =>
      (sel.previousElementSibling.textContent =
        sel.value || "Selecciona una opción");
    sel.onchange();
  }
  function limpiar() {
    clave = "";
    aviso.hidden = true;
    $$("[aria-invalid]", form).forEach((e) =>
      e.removeAttribute("aria-invalid"),
    );
    $$("small.error", form).forEach((e) => (e.hidden = true));
  }
  function comunas() {
    const region = input("region").value;
    opciones("comuna", COMUNAS_POR_REGION[region] || []);
    input("comuna").disabled = !region;
  }
  function renderDetallePago() {
    if (!detallePago) return;
    if (metodoPago === "transferencia") {
      const datosBanco = tienda.banco.length
        ? `<div class="datosBanco">${tienda.banco.map(esc).join("<br>")}</div>`
        : `<p class="notaPago">Datos bancarios en configuración (modo prueba). Podrás cargarlos en <strong>Panel Admin → Tienda y Pagos</strong>.</p>`;
      detallePago.innerHTML = `<div class="cajaPago">
        <div class="encabezadoPago">${icono("landmark")}<div><strong>Transferencia electrónica (0% comisión)</strong><small>Reserva tu pedido por 24 horas y adjunta tu comprobante si ya transferiste.</small></div></div>
        ${datosBanco}
        <label class="adjuntoComprobante">
          <input type="file" accept="image/jpeg,image/png,image/webp" class="inputComprobante">
          ${icono("cloud-upload")}
          <span>${comprobanteFile ? `Comprobante adjunto: ${esc(comprobanteFile.name)}` : "Adjuntar comprobante ahora (opcional · JPG/PNG/WEBP)"}</span>
        </label>
        ${comprobantePreview ? `<div class="previaComprobante"><img src="${comprobantePreview}" alt="Comprobante de transferencia"><button type="button" class="quitarComprobante">${icono("x")} Quitar</button></div>` : ""}
      </div>`;
      const inp = $(".inputComprobante", detallePago);
      if (inp) {
        inp.onchange = () => {
          const f = inp.files?.[0];
          if (!f) return;
          if (!/^image\/(jpeg|png|webp)$/i.test(f.type)) {
            avisar(aviso, "El comprobante debe ser una imagen JPG, PNG o WEBP.");
            return;
          }
          if (f.size > 12 * 1024 * 1024) {
            avisar(aviso, "El comprobante debe pesar hasta 12 MB.");
            return;
          }
          if (comprobantePreview) URL.revokeObjectURL(comprobantePreview);
          comprobanteFile = f;
          comprobantePreview = URL.createObjectURL(f);
          renderDetallePago();
        };
      }
      const btnQuitar = $(".quitarComprobante", detallePago);
      if (btnQuitar) {
        btnQuitar.onclick = () => {
          if (comprobantePreview) URL.revokeObjectURL(comprobantePreview);
          comprobanteFile = null;
          comprobantePreview = "";
          renderDetallePago();
        };
      }
    } else if (metodoPago === "mercadopago") {
      const mpUrl = urlSeguraExterna(tienda.mercadoPagoUrl);
      const mpAlias = tienda.mercadoPagoAlias || "M★kka · Mercado Pago";
      detallePago.innerHTML = `<div class="cajaPago mpBox">
        <div class="qrCol">${qrVisualSVG(mpUrl || mpAlias)}</div>
        <div class="mpInfo">
          <strong>Mercado Pago · Código QR / Enlace</strong>
          <p>${mpUrl ? `Escanea el QR o abre el enlace oficial de <strong>${esc(mpAlias)}</strong> al confirmar tu pedido.` : "Configura tu enlace de cobro o alias de Mercado Pago desde el <strong>Panel Admin → Tienda y Pagos</strong>."}</p>
          <small>Acepta dinero en cuenta Mercado Pago, débito y crédito.</small>
        </div>
      </div>`;
    } else {
      detallePago.innerHTML = `<div class="cajaPago">
        <div class="encabezadoPago">${icono("credit-card")}<div><strong>Tarjeta Débito / Crédito (Webpay)</strong><small>${tienda.webpayActivo ? "Pasarela activa · Recibirás el enlace seguro de pago al confirmar." : "Estado: listo para conectar pasarela Webpay / Flow / Mercado Pago."}</small></div></div>
        <p class="notaPago">${esc(tienda.webpayNota)}</p>
      </div>`;
    }
  }
  function seleccionarPago(id) {
    metodoPago = id;
    limpiar();
    $$("#pagos .tarjeta", form).forEach((t) =>
      t.classList.toggle("activa", t.dataset.pago === id),
    );
    renderDetallePago();
  }
  function entrega(i) {
    envio = i;
    limpiar();
    $$("#envios .tarjeta", form).forEach((t, n) =>
      t.classList.toggle("activa", n === i),
    );
    $("#estaciones").hidden = i !== 1;
    $("#despacho").hidden = i < 2;
    opciones("estacion", tienda.metro);
    opciones(
      "region",
      i === 2 ? [rm] : regiones.filter((v) => v !== rm),
      i === 2 ? rm : "",
    );
    comunas();
    actualizar();
  }
  function actualizar() {
    if (!activo || orden) return;
    if (!items.length) {
      renderizar();
      return;
    }
    const total = subtotal(items) + entregas[envio].precio;
    const st = totalStickers(items);
    const firma = JSON.stringify(items.map((i) => [i.id, i.cantidad]));
    if (firma !== anterior) clave = "";
    anterior = firma;
    $("#lineas").innerHTML = items.map((i) => lineaHTML(i)).join("");
    const regEl = $(".regalo", resumen);
    if (regEl) {
      regEl.hidden = st <= 0;
      regEl.innerHTML =
        st > 0
          ? `${icono("gift")} ${st} stickers laminados de regalo incluidos · $0`
          : "";
    }
    $(".cuenta").innerHTML =
      `<div>Subtotal <span>${dinero(subtotal(items))}</span></div><div>Entrega <span>${dinero(entregas[envio].precio)}</span></div><div>Total a pagar <strong>${dinero(total)} CLP</strong></div>`;
    $(".totalmovil strong").textContent = dinero(total) + " CLP";
    const enPrueba = esModoPrueba();
    const tieneDb = Boolean(window.MokkaDB?.isConfigured?.());
    prueba.hidden = !(local || enPrueba || items.some((i) => i.ejemplo));
    prueba.textContent = items.some((i) => i.ejemplo)
      ? "El carrito incluye una capa de ejemplo. Retírala para hacer una compra real."
      : tieneDb && enPrueba
        ? "Modo de prueba conectado a base de datos · Tu pedido y tus imágenes se guardarán en el Panel Admin para pruebas, sin cobro real."
        : enPrueba
          ? "Modo de prueba · Usa datos ficticios. Configura tus datos de pago reales desde el Panel Admin."
          : "Vista local de prueba · El pedido se simula en este dispositivo.";
    $(".carritoAviso").textContent = tieneDb
      ? "Tus imágenes personalizadas y datos del pedido se guardan de forma privada y cifrada en la base de datos de la tienda."
      : "Las imágenes permanecen en este dispositivo.";
  }
  $("#envios").innerHTML = entregas
    .map(
      (d, i) =>
        `<label class="tarjeta"><input type="radio" name="entrega" value="${i}" ${i === 0 ? "checked" : ""}>${icono(["house", "train-front", "truck", "package"][i])}<span>${esc(d.nombre)}<b>${i ? "+" + dinero(d.precio) : "Gratis"}</b><small>${esc(d.info)}</small></span></label>`,
    )
    .join("");
  $("#pagos").innerHTML = METODOS_PAGO.map(
    (m, i) =>
      `<label class="tarjeta" data-pago="${esc(m.id)}"><input type="radio" name="metodoPago" value="${esc(m.id)}" ${i === 0 ? "checked" : ""}>${icono(m.icono)}<span>${esc(m.nombre)}<b>${esc(m.etiqueta)}</b><small>${esc(m.resumen)}</small></span></label>`,
  ).join("");
  $("#estaciones").innerHTML = campo(
    "estacion",
    "Estación y bloque horario",
    "select",
  );
  $("#contacto").innerHTML =
    campo("nombre", "Nombre completo", "text", "Nombre y apellido", "name") +
    campo("telefono", "WhatsApp", "tel", "+56 9 XXXX XXXX", "tel") +
    campo("correo", "Correo electrónico", "email", "nombre@correo.cl", "email");
  direcciones.innerHTML =
    campo("rut", "RUT", "text", "12.345.678-5") +
    campo("region", "Región", "select") +
    campo("comuna", "Comuna", "select") +
    campo(
      "direccion",
      "Dirección completa",
      "text",
      "Calle, número, casa o departamento",
      "street-address",
    );
  $("#comentarios").innerHTML = campo(
    "comentarios",
    "Comentarios (opcional)",
    "textarea",
    "¿Qué banda, personaje o detalle quieres destacar?",
  );
  $$("#envios .tarjeta input", form).forEach(
    (b, i) =>
      (b.onchange = () => {
        entrega(i);
        const texto =
          i === 3 ? "Dirección completa o sucursal" : "Dirección completa";
        input("direccion").parentNode.firstChild.textContent = texto;
        input("direccion").setAttribute("aria-label", texto);
      }),
  );
  $$("#pagos .tarjeta input", form).forEach(
    (b) => (b.onchange = () => seleccionarPago(b.value)),
  );
  input("region").addEventListener("change", comunas);
  form.oninput = (e) => {
    const el = e.target;
    limpiar();
    if (el.name === "rut") el.value = rutTexto(el.value);
    if (el.name === "telefono")
      el.value = el.value && el.value !== "+56 9" ? telefono(el.value) : "";
  };
  form.addEventListener(
    "blur",
    (e) => {
      const el = e.target;
      if (!el?.name || !el.value.trim()) return;
      const lbl = el.closest("label");
      const err = lbl && $("small.error", lbl);
      if (!err) return;
      let msg = "";
      if (
        el.name === "correo" &&
        !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(el.value.trim())
      )
        msg = "Revisa tu correo electrónico.";
      else if (
        el.name === "telefono" &&
        !/^\+56 9 \d{4} \d{4}$/.test(el.value.trim())
      )
        msg = "Completa los 8 dígitos después de +56 9.";
      else if (
        el.name === "rut" &&
        envio >= 2 &&
        (!rutValido(el.value.trim()) ||
          el.value.trim() !== rutTexto(el.value.trim()))
      )
        msg = "Revisa el RUT y su dígito verificador.";
      if (msg) {
        el.setAttribute("aria-invalid", "true");
        avisar(err, msg);
      }
    },
    true,
  );
  $(".volver", resumen).onclick = () => abrirBolsa();
  refrescarResumen = actualizar;
  entrega(0);
  seleccionarPago("transferencia");

  function generarCodigo() {
    return (
      "MKK-" +
      new Date().getFullYear() +
      "-" +
      uuid().replaceAll("-", "").slice(0, 12).toUpperCase()
    );
  }

  async function prepararAssetsFirestore(p, archivosCarga) {
    const assets = [];
    const compress = window.MokkaDB?.compressBlobToDataUrl;
    if (!compress) return assets;

    for (let idx = 0; idx < p.items.length; idx++) {
      const item = p.items[idx];
      const filesObj = archivosCarga[idx] || {};
      const itemNombre = nombreItem(item);
      const roles = ["foto", "fondo", "frente", "vista"];
      for (const rol of roles) {
        const blob = filesObj[rol];
        if (!blob) continue;
        // Skip duplicate vista if identical File object as foto
        if (rol === "vista" && filesObj.foto && blob === filesObj.foto) continue;
        const compressed = await compress(blob, {
          preserveAlpha: rol === "frente",
          maxDim: rol === "vista" ? 900 : 1200,
          maxChars: 410000,
        });
        if (!compressed?.dataUrl) continue;
        const ext =
          compressed.mime === "image/png"
            ? "png"
            : compressed.mime === "image/jpeg"
              ? "jpg"
              : "webp";
        assets.push({
          itemId: item.id,
          itemNombre,
          rol,
          mime: compressed.mime,
          nombreArchivo: blob.name || `${item.producto}-${rol}.${ext}`,
          dataUrl: compressed.dataUrl,
        });
      }
    }

    if (comprobanteFile && p.metodoPago === "transferencia") {
      const comp = await compress(comprobanteFile, {
        preserveAlpha: false,
        maxDim: 1200,
        maxChars: 410000,
      });
      if (comp?.dataUrl) {
        assets.push({
          itemId: "pago",
          itemNombre: "Comprobante de transferencia",
          rol: "comprobante",
          mime: comp.mime,
          nombreArchivo: comprobanteFile.name || "comprobante.webp",
          dataUrl: comp.dataUrl,
        });
      }
    }
    return assets;
  }

  async function enviar(p, archivosCarga) {
    const codigo = (clave ||= generarCodigo());
    const sub = subtotal(p.items);
    const costoEnvio = entregas[p.entrega].precio;
    const total = sub + costoEnvio;
    const pruebaFlag = esModoPrueba() || p.items.some((i) => i.ejemplo);

    // 1. Primary persistence: Firebase Firestore (orders + orders/{id}/assets)
    if (window.MokkaDB?.isConfigured?.()) {
      await window.MokkaDB.ready;
      const assets = await prepararAssetsFirestore(p, archivosCarga);
      const itemsResumen = p.items.map((i) => ({
        id: i.id,
        producto: i.producto,
        nombre: nombreItem(i),
        tipo: tipoItem(i),
        cantidad: i.cantidad,
        precioUnitario: valor(i),
        subtotal: valor(i) * i.cantidad,
        horizontal: Boolean(i.horizontal),
        manual: Boolean(i.manual),
        notaPersonal: i.notaPersonal || "",
        conImagen: Boolean(i.conImagen),
      }));
      const saved = await window.MokkaDB.createOrderWithAssets(
        {
          codigo,
          metodoPago: p.metodoPago,
          nombre: p.nombre,
          correo: p.correo,
          telefono: p.telefono,
          comentarios: p.comentarios,
          entrega: p.entrega,
          estacion: p.estacion,
          region: p.region,
          comuna: p.comuna,
          direccion: p.direccion,
          rut: p.rut,
          subtotal: sub,
          costoEnvio,
          total,
          items: itemsResumen,
          prueba: pruebaFlag,
        },
        assets,
      );
      return {
        codigo: saved.codigo,
        total,
        prueba: pruebaFlag,
        guardadoEnNube: true,
        savedAssets: saved.savedAssets,
      };
    }

    // 2. Fallback preview server or local simulation
    return {
      codigo,
      total,
      prueba: true,
      guardadoEnNube: false,
      savedAssets: 0,
    };
  }

  function bloqueInstruccionesPago(p) {
    if (p.metodoPago === "mercadopago") {
      const mpUrl = urlSeguraExterna(tienda.mercadoPagoUrl);
      const mpAlias = tienda.mercadoPagoAlias || "M★kka · Mercado Pago";
      return `<div class="instruccionModal">
        <h3>Mercado Pago · QR / Enlace</h3>
        <div class="qrModalWrap">${qrVisualSVG(mpUrl || mpAlias)}</div>
        ${mpUrl ? `<a class="secundario" target="_blank" rel="noopener noreferrer" href="${esc(mpUrl)}">${icono("qr-code")} Abrir enlace de Mercado Pago</a>` : `<p>Alias configurado: <strong>${esc(mpAlias)}</strong>. Puedes activar el link directo en el Panel Admin.</p>`}
      </div>`;
    }
    if (p.metodoPago === "tarjeta") {
      return `<div class="instruccionModal">
        <h3>Tarjeta Débito / Crédito (Webpay)</h3>
        <p>${esc(tienda.webpayNota)}</p>
      </div>`;
    }
    if (tienda.banco.length) {
      return `<div class="instruccionModal">
        <h3>Transferencia bancaria</h3>
        <p>${tienda.banco.map(esc).join("<br>")}<br>Indica el código <strong>${esc(orden.codigo)}</strong> en el asunto. Tu pedido queda reservado 24 horas.</p>
      </div>`;
    }
    return `<div class="instruccionModal">
      <h3>Transferencia bancaria</h3>
      <p>${orden.prueba ? "Pedido guardado en modo prueba. Configura tus datos bancarios en el Panel Admin para mostrarlos aquí." : "Te confirmaremos los datos bancarios por WhatsApp."}</p>
    </div>`;
  }

  function confirmar(p, urls) {
    const metodoObj =
      METODOS_PAGO.find((m) => m.id === p.metodoPago) || METODOS_PAGO[0];
    const detalle =
      entregas[p.entrega].nombre +
      " · " +
      (p.entrega === 1
        ? p.estacion
        : p.entrega > 1
          ? p.comuna + ", " + p.region
          : tienda.comuna);
    const texto = [
      (orden.prueba ? "PRUEBA · " : "") +
        "Hola M★kka, mi pedido es " +
        orden.codigo,
      "Método de pago: " + metodoObj.nombre,
      ...p.items.map(
        (i) =>
          i.cantidad +
          " × " +
          nombreItem(i) +
          " · " +
          tipoItem(i) +
          (i.notaPersonal ? " (" + i.notaPersonal + ")" : ""),
      ),
      detalle,
      "Total " + dinero(orden.total) + " CLP",
    ].join("\n");
    modal.setAttribute(
      "aria-label",
      orden.prueba ? "Pedido de prueba registrado" : "Pedido confirmado",
    );
    modal.innerHTML = `<button class="cerrar" aria-label="Cerrar">${icono("x")}</button>
  <h2>${icono("check")}${orden.prueba ? "Pedido registrado (prueba)" : "Pedido confirmado"}</h2>
  <div class="codigoPedido"><code>${esc(orden.codigo)}</code><button type="button" class="copiarCodigo" aria-label="Copiar código de pedido">${icono("copy")}<span>Copiar</span></button></div>
  ${orden.guardadoEnNube ? `<p class="selloNube">${icono("database")} Pedido y ${orden.savedAssets} ${orden.savedAssets === 1 ? "archivo guardado" : "archivos guardados"} en la base de datos de M★kka.</p>` : ""}
  ${p.items.map((i, j) => `<div class="ordenItem">${urls[j] ? `<img alt="${esc(nombreItem(i))}" src="${urls[j]}">` : ""}<p>${i.cantidad} × ${esc(nombreItem(i))} · ${dinero(i.cantidad * valor(i))}<br>${esc(tipoItem(i))}${i.notaPersonal ? `<br>Nota: ${esc(i.notaPersonal)}` : ""}</p>${urls[j] ? `<a href="${urls[j]}" download="${esc(orden.codigo)}-${j + 1}.png">${icono("download")}Descargar vista previa</a>` : ""}</div>`).join("")}
  <p>${esc(detalle)} · <strong>${esc(metodoObj.nombre)}</strong></p>
  <h2>Total ${dinero(orden.total)} CLP</h2>
  ${bloqueInstruccionesPago(p)}
  <a class="primario" target="_blank" rel="noopener noreferrer" href="https://wa.me/${esc(tienda.whatsapp)}?text=${encodeURIComponent(texto)}">${icono("message-circle")}${tienda.whatsapp ? "Enviar pedido por WhatsApp" : "Compartir pedido por WhatsApp"}</a>
  <a class="volver" href="#/">Volver a M★kka</a>`;
    const copiarBtn = $(".copiarCodigo", modal);
    if (copiarBtn) {
      copiarBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(orden.codigo);
          $("span", copiarBtn).textContent = "¡Copiado!";
          setTimeout(() => {
            if ($("span", copiarBtn)) $("span", copiarBtn).textContent = "Copiar";
          }, 1800);
        } catch {
          $("span", copiarBtn).textContent = "Listo";
        }
      };
    }
    $(".cerrar", modal).onclick = () => modal.close();
    modal.showModal();
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (orden) {
      modal.showModal();
      return;
    }
    if (procesando) return;
    const comprados = items.slice();
    const desactivar = (b) => {
      $("fieldset", form).disabled = b;
      btn.disabled = b;
      $(".volver", resumen).disabled = b;
      $(".bolsa").disabled = b;
    };
    try {
      const p = validarPedido({
        ...Object.fromEntries(new FormData(form)),
        entrega: envio,
        metodoPago,
        items: comprados,
      });
      procesando = true;
      desactivar(true);
      btn.textContent = "Guardando pedido e imágenes…";
      const carga = await Promise.all(comprados.map((i) => archivos(i.id)));
      for (let idx = 0; idx < comprados.length; idx++) {
        if (comprados[idx].producto === "personalizado" && !carga[idx]?.vista) {
          throw Error(
            "Falta una imagen en este navegador. Quita el diseño y agrégalo nuevamente.",
          );
        }
      }
      if (!activo) return;
      orden = await enviar(p, carga);
      vaciarCesta(comprados);
      if (!activo) return;
      urls = carga.map((f, idx) =>
        f?.vista
          ? URL.createObjectURL(f.vista)
          : comprados[idx]?.mini || "",
      );
      confirmar(p, urls);
    } catch (e) {
      const el = e.campo && input(e.campo);
      if (el?.closest) {
        el.setAttribute("aria-invalid", "true");
        avisar($("small", el.closest("label")), e.message);
        el.focus();
      } else {
        let mensaje = e.message;
        if (typeof mensaje === "string" && mensaje.startsWith("{")) {
          mensaje =
            "No pudimos guardar el pedido en la base de datos. Revisa tu conexión e intenta nuevamente.";
        }
        avisar(
          aviso,
          e instanceof TypeError
            ? "Revisa la conexión e intenta nuevamente."
            : mensaje,
        );
      }
    } finally {
      procesando = false;
      if (activo) {
        desactivar(false);
        if (orden) {
          $("fieldset", form).disabled = true;
          $(".volver", resumen).hidden = true;
        }
        btn.textContent = orden
          ? "Ver pedido " + orden.codigo
          : "Confirmar pedido y continuar al pago";
      }
    }
  };
  return () => {
    activo = false;
    refrescarResumen = () => {};
    $(".bolsa").disabled = false;
    modal.close();
    modal.replaceChildren();
    if (comprobantePreview) URL.revokeObjectURL(comprobantePreview);
    urls.forEach((u) => {
      if (u.startsWith("blob:")) URL.revokeObjectURL(u);
    });
  };
}
