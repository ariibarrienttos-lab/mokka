"use strict";
function personalizar() {
  const visor = crearVisor($(".escena")),
    capas = {},
    pendientes = new Set();
  let h = false,
    manual = false,
    propia = false,
    ocupado = false,
    terminado = false;
  let demoFotos,
    ajuste = { ...ajusteInicial },
    encuadre = { ...centro },
    marco = 0;
  $(".precio strong").textContent = dinero(precio);
  $(".precio del").textContent = dinero(normalPersonalizado);
  const superior = $(".superior"),
    selector = $(".switch"),
    tabs = $$(".tabs button");
  const orientaciones = $$(".orientaciones button"),
    vistasFoto = $$("button", selector);
  const [agregarBtn, pagarBtn] = $$(".comprarPersonal button");
  const mensaje = (t) => avisar($(".piepanel .error"), t);
  const calcularDpi = (w, alto, horizontal, esPng) =>
    Math.round(
      (esPng ? Math.max : Math.min)(
        w / (horizontal ? 210 : 148),
        alto / (horizontal ? 148 : 210),
      ) * 25.4,
    );
  const actualizarBotones = () => {
    const bloqueo = ocupado || pendientes.size > 0 || !demoFotos;
    const listo = manual ? !!(capas.fondo && capas.frente) : !!capas.foto;
    agregarBtn.disabled = pagarBtn.disabled = bloqueo;
    agregarBtn.dataset.pendiente = listo ? "false" : "true";
    agregarBtn.textContent = bloqueo
      ? "Preparando…"
      : listo
        ? "Agregar al carrito · " + dinero(precio)
        : manual
          ? "Sube fondo y PNG · " + dinero(precio)
          : "Sube tu foto · " + dinero(precio);
    $("#ejemplo").disabled = bloqueo;
  };
  function soltar(f) {
    if (f?.file) URL.revokeObjectURL(f.url);
  }
  function cambiar(k, archivo) {
    soltar(capas[k]);
    capas[k] = archivo;
    if (k === "foto") {
      propia = !!archivo;
      encuadre = { ...centro };
    }
    if (k === "frente") ajuste = { ...ajusteInicial };
    mensaje("");
    controlCarga(k);
    refrescar();
  }
  function controlCarga(k) {
    const div = $("#" + k),
      png = k === "frente",
      f = capas[k],
      simple = k === "foto";
    const titulo = png
      ? "Subir recorte PNG"
      : simple
        ? "<u>Sube tu foto</u> o arrástrala aquí"
        : "Subir fondo completo";
    const w = f?.img.naturalWidth,
      alto = f?.img.naturalHeight;
    const dpi = f ? calcularDpi(w, alto, h, png) : 0;
    const nivelDpi =
      dpi >= 260
        ? { clase: "optima", texto: `Calidad óptima de impresión · ${dpi} DPI` }
        : dpi >= 150
          ? { clase: "buena", texto: `Buena calidad para A5 · ${dpi} DPI` }
          : {
              clase: "baja",
              texto: `Resolución baja (${dpi} DPI) · Para más nitidez, sube una imagen más grande.`,
            };
    div.classList.add("carga");
    div.innerHTML = `<input type="file" hidden accept="${png ? "image/png" : "image/jpeg,image/png,image/webp"}">
    <div class="drop ${f ? "elegido" : ""}">
    <button type="button">${
      f
        ? `<img alt="" src="${esc(recurso(f.url))}"><span><b>${esc(f.file?.name || "Imagen de ejemplo")}</b><small>${w} × ${alto} px · Cambiar</small></span>`
        : `${icono("cloud-upload")}<span><b>${titulo}</b><small>${png ? "PNG transparente" : "JPG, PNG o WEBP"} · Máx. 12 MB</small></span>`
    }</button>
    ${f ? `<button type="button" aria-label="Quitar imagen" class="quitar">${icono("x")}</button>` : ""}</div>
    ${f ? `<p class="calidadDpi ${nivelDpi.clase}"><i></i>${nivelDpi.texto}</p>` : ""}
    <p role="alert" hidden class="error"></p>`;
    const input = $("input", div),
      zona = $(".drop", div),
      boton = $("button", zona);
    boton.onclick = () => input.click();
    if (f) $(".quitar", div).onclick = () => cambiar(k);
    async function subir(lista) {
      if (!lista?.length || pendientes.has(k)) return;
      if (lista.length !== 1)
        return avisar($(".error", div), "Elige solo una imagen a la vez.");
      pendientes.add(k);
      actualizarBotones();
      boton.disabled = true;
      $("b", boton).textContent = "Leyendo imagen…";
      try {
        const nueva = await abrir(lista[0], png);
        if (terminado) soltar(nueva);
        else cambiar(k, nueva);
      } catch (e) {
        controlCarga(k);
        avisar($(".error", div), e.message);
      } finally {
        pendientes.delete(k);
        if (!terminado) actualizarBotones();
      }
    }
    input.onchange = () => subir(input.files);
    zona.ondragover = (e) => {
      e.preventDefault();
      zona.classList.add("sobre");
    };
    zona.ondragleave = () => zona.classList.remove("sobre");
    zona.ondrop = (e) => {
      e.preventDefault();
      zona.classList.remove("sobre");
      subir(e.dataTransfer.files);
    };
  }
  function mostrar() {
    if (!demoFotos || terminado) return;
    const [fondo, frente] = demoFotos;
    if (manual)
      visor.mostrar({
        horizontal: h,
        ajuste,
        fondo: capas.fondo || fondo,
        frente: capas.frente || (!capas.fondo ? frente : undefined),
      });
    else if (propia && capas.foto)
      visor.mostrar({
        horizontal: h,
        fondo: capas.foto,
        ajuste: ajusteInicial,
        encuadre,
      });
    else visor.mostrar({ horizontal: h, fondo, frente, ajuste: ajusteInicial });
  }
  function panelAjuste(esCapa) {
    const div = $(esCapa ? "#ajustes" : "#encuadre");
    const claves = esCapa ? ["escala", "x", "y"] : ["zoom", "x", "y"];
    const etiquetas = esCapa
      ? ["Escala", "Posición X", "Posición Y"]
      : ["Zoom", "Horizontal", "Vertical"];
    const boton = `<button class="secundario">${icono("scan")}${esCapa ? "Calce exacto al fondo" : "Centrar imagen"}</button>`;
    div.innerHTML =
      (esCapa ? boton : "<h3>Encuadre</h3>") +
      etiquetas
        .map(
          (t) =>
            `<label>${t}<output></output><input type="range" aria-label="${t}"></label>`,
        )
        .join("") +
      (esCapa
        ? ""
        : boton +
          '<p class="nota">Deja un margen alrededor de rostros y textos. Amplía la imagen para moverla en ambos ejes.</p>');
    const barras = $$("input", div);
    function sync() {
      const valor = esCapa ? ajuste : encuadre;
      const maximo = limites(h, ajuste.escala),
        foto = capas.foto?.img;
      barras.forEach((el, i) => {
        const k = claves[i],
          cociente = foto ? foto.naturalWidth / foto.naturalHeight : 0;
        const sinMargen =
          !esCapa &&
          i > 0 &&
          encuadre.zoom === 100 &&
          (i === 1
            ? cociente <= (h ? 210 / 148 : 148 / 210)
            : cociente >= (h ? 210 / 148 : 148 / 210));
        const tope =
          i === 0
            ? esCapa
              ? 100
              : 250
            : esCapa
              ? Math.floor(maximo[k] * 10) / 10
              : 100;
        el.min = i ? -tope : esCapa ? 20 : 100;
        el.max = tope;
        el.step = i && esCapa ? 0.1 : 1;
        el.disabled = !tope || sinMargen;
        el.value = el.disabled ? 0 : valor[k];
        el.previousElementSibling.value =
          Number(el.value).toLocaleString("es-CL", {
            maximumFractionDigits: 1,
          }) + (esCapa && i ? " mm" : "%");
      });
    }
    barras.forEach(
      (el, i) =>
        (el.oninput = () => {
          if (esCapa)
            ajuste = limitar(h, { ...ajuste, [claves[i]]: Number(el.value) });
          else encuadre = { ...encuadre, [claves[i]]: Number(el.value) };
          sync();
          cancelAnimationFrame(marco);
          marco = requestAnimationFrame(mostrar);
        }),
    );
    $("button", div).onclick = () => {
      if (esCapa) ajuste = { ...ajusteInicial };
      else encuadre = { ...centro };
      sync();
      mostrar();
    };
    return sync;
  }
  const syncAjustes = panelAjuste(true),
    syncEncuadre = panelAjuste(false);
  function refrescar() {
    superior.replaceChildren();
    if (manual)
      superior.innerHTML = `<div class="etiqueta">${icono("layers")} ${capas.fondo?.file ? "Tu diseño en 3D" : "Vista en relieve"}</div>`;
    else superior.append(selector);
    for (const [grupo, valor] of [
      [orientaciones, h],
      [tabs, manual],
      [vistasFoto, propia],
    ])
      grupo.forEach((b, i) =>
        b.setAttribute("aria-pressed", String(!!i === valor)),
      );
    orientaciones.forEach(
      (b, i) => ($("i", b).innerHTML = !!i === h ? icono("check") : ""),
    );
    $(".orientaciones + .nota").innerHTML =
      icono("info") +
      " Tu imagen se adapta al tamaño real A5 de " +
      medidas(h) +
      ".";
    $("#foto").hidden = $(".proceso").hidden = manual;
    $(".manual").hidden = !manual;
    $("#ajustes").hidden = !capas.frente;
    $("#encuadre").hidden = manual || !propia || !capas.foto;
    syncAjustes();
    syncEncuadre();
    actualizarBotones();
    mostrar();
  }
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        manual = !!i;
        mensaje("");
        refrescar();
      }),
  );
  orientaciones.forEach(
    (b, i) =>
      (b.onclick = () => {
        h = !!i;
        ajuste = limitar(h, ajuste);
        Object.keys(capas).forEach(controlCarga);
        refrescar();
      }),
  );
  vistasFoto.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (i && !capas.foto) {
          mensaje("Sube una foto para ver cómo quedará encuadrada en A5.");
          $("#foto .drop button").focus();
          return;
        }
        propia = !!i;
        mensaje("");
        refrescar();
      }),
  );
  $("#ejemplo").onclick = () => {
    if (!demoFotos) return;
    soltar(capas.fondo);
    soltar(capas.frente);
    [capas.fondo, capas.frente] = demoFotos;
    ajuste = { ...ajusteInicial };
    controlCarga("fondo");
    controlCarga("frente");
    mensaje("");
    refrescar();
  };
  async function comprar(directo) {
    if (ocupado || pendientes.size || !demoFotos) return;
    if (manual ? !(capas.fondo && capas.frente) : !capas.foto) {
      mensaje(
        manual
          ? "Sube el fondo y el recorte PNG o carga el ejemplo."
          : "Sube tu foto para continuar.",
      );
      $(
        manual ? ".manual .drop:not(.elegido) button" : "#foto button",
      )?.focus();
      return;
    }
    ocupado = true;
    mensaje("");
    if (!manual) propia = true;
    refrescar();
    const it = {
      id: uuid(),
      producto: "personalizado",
      cantidad: 1,
      horizontal: h,
      manual,
      ejemplo: manual && (!capas.fondo.file || !capas.frente.file),
      ajuste: manual ? ajuste : ajusteInicial,
      encuadre: manual ? centro : encuadre,
    };
    const originales = manual
      ? { fondo: capas.fondo.file, frente: capas.frente.file }
      : { foto: capas.foto.file };
    try {
      const { mini, vista } = await visor.capturar();
      if (!terminado)
        await agregar({ ...it, mini }, { ...originales, vista }, directo);
    } catch (e) {
      mensaje(e.message);
    } finally {
      ocupado = false;
      if (!terminado) actualizarBotones();
    }
  }
  agregarBtn.onclick = () => comprar(false);
  pagarBtn.onclick = () => comprar(true);
  ["foto", "fondo", "frente"].forEach(controlCarga);
  refrescar();
  ejemplo()
    .then((f) => {
      if (!terminado) {
        demoFotos = f;
        refrescar();
      }
    })
    .catch(() => {
      if (!terminado) mensaje("No pudimos abrir las capas del ejemplo.");
    });
  return () => {
    terminado = true;
    cancelAnimationFrame(marco);
    visor.cerrar();
    Object.values(capas).forEach(soltar);
  };
}
