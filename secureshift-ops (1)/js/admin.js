"use strict";
// Panel de administración privado de M★kka (#/admin) protegido por Google Sign-In y Firestore Rules.
function vistaAdmin() {
  const root = $("main.adminPanel");
  if (!root) return;

  let activo = true;
  let tabActual = "pedidos";
  let filtroEstado = "todos";
  let pedidosCache = [];
  let productosCache = [];
  let editandoId = null;
  let assetsAbiertos = new Map();
  let confirmarBorradoId = "";

  const fmtFecha = (ts) => {
    try {
      const d = ts?.toDate ? ts.toDate() : ts ? new Date(ts) : null;
      if (!d || Number.isNaN(d.getTime())) return "Recién creado";
      return d.toLocaleString("es-CL", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Recién creado";
    }
  };

  function renderAuthGate(estado) {
    if (!window.MokkaDB?.isConfigured?.()) {
      root.innerHTML = `<section class="adminGate">
        <div class="adminCard">
          <span class="badge">Base de datos</span>
          <h1>Panel de Administración</h1>
          <p>Firebase no está conectado en este entorno. Recarga la página o verifica <code>firebase-applet-config.json</code>.</p>
          <a class="secundario" href="#/">Volver a la tienda</a>
        </div>
      </section>`;
      return;
    }

    if (!estado.user) {
      root.innerHTML = `<section class="adminGate">
        <div class="adminCard">
          <span class="badge">${icono("shield")} Acceso restringido</span>
          <h1>Panel de Administración · M★kka</h1>
          <p>Inicia sesión con tu cuenta de Google autorizada para gestionar pedidos, descargar las imágenes subidas por tus clientes, crear kits y configurar métodos de pago.</p>
          <button type="button" class="primario btnLoginGoogle">${icono("user")} Iniciar sesión con Google</button>
          <p role="alert" class="error adminError" hidden></p>
          <a class="volver" href="#/">‹ Volver a la tienda</a>
        </div>
      </section>`;
      $(".btnLoginGoogle", root).onclick = async () => {
        const btn = $(".btnLoginGoogle", root);
        const errEl = $(".adminError", root);
        btn.disabled = true;
        avisar(errEl, "");
        try {
          await window.MokkaDB.signInGoogle();
        } catch (e) {
          avisar(
            errEl,
            e?.code === "auth/popup-closed-by-user"
              ? "Cerraste la ventana de inicio de sesión."
              : "No se pudo iniciar sesión con Google. Intenta nuevamente.",
          );
          btn.disabled = false;
        }
      };
      return;
    }

    if (!estado.isAdmin) {
      root.innerHTML = `<section class="adminGate">
        <div class="adminCard">
          <span class="badge">${icono("shield")} Sin permisos</span>
          <h1>Cuenta no autorizada</h1>
          <p>Iniciaste sesión como <strong>${esc(estado.user.email || "usuario")}</strong>, pero esta cuenta no tiene rol de administrador de M★kka.</p>
          <button type="button" class="secundario btnSalirAdmin">Cambiar de cuenta</button>
          <a class="volver" href="#/">‹ Volver a la tienda</a>
        </div>
      </section>`;
      $(".btnSalirAdmin", root).onclick = () => window.MokkaDB.signOutUser();
      return;
    }

    renderDashboard(estado.user);
  }

  function renderDashboard(user) {
    root.innerHTML = `<div class="adminShell envoltura">
      <header class="adminTop">
        <div>
          <span class="badge">${icono("database")} Firestore conectado</span>
          <h1>Panel de Administración</h1>
          <p>Sesión activa: <strong>${esc(user.email)}</strong></p>
        </div>
        <div class="adminTopAcciones">
          <a class="secundario" href="#/catalogo">${icono("layout-grid")} Ver tienda</a>
          <button type="button" class="secundario btnSalirAdmin">Cerrar sesión</button>
        </div>
      </header>
      <div class="adminTabs" role="tablist">
        <button type="button" role="tab" data-tab="pedidos" aria-pressed="${tabActual === "pedidos"}">${icono("package")} Pedidos y archivos</button>
        <button type="button" role="tab" data-tab="productos" aria-pressed="${tabActual === "productos"}">${icono("layers")} Catálogo y Kits</button>
        <button type="button" role="tab" data-tab="tienda" aria-pressed="${tabActual === "tienda"}">${icono("settings")} Tienda y Pagos</button>
      </div>
      <div class="adminAviso" role="status" hidden></div>
      <div class="adminCuerpo"></div>
    </div>`;

    $(".btnSalirAdmin", root).onclick = () => window.MokkaDB.signOutUser();
    $$(".adminTabs button", root).forEach((b) => {
      b.onclick = () => {
        tabActual = b.dataset.tab;
        $$(".adminTabs button", root).forEach((x) =>
          x.setAttribute("aria-pressed", String(x === b)),
        );
        cargarTabActual();
      };
    });
    cargarTabActual();
  }

  function notificar(texto, esError = false) {
    const el = $(".adminAviso", root);
    if (!el) return;
    el.textContent = texto;
    el.classList.toggle("esError", esError);
    el.hidden = !texto;
  }

  async function cargarTabActual() {
    notificar("");
    const cuerpo = $(".adminCuerpo", root);
    if (!cuerpo) return;
    cuerpo.innerHTML = `<p class="adminCargando">Cargando datos desde Firestore…</p>`;
    try {
      if (tabActual === "pedidos") await renderTabPedidos(cuerpo);
      else if (tabActual === "productos") await renderTabProductos(cuerpo);
      else await renderTabTienda(cuerpo);
    } catch (e) {
      cuerpo.innerHTML = `<p class="error">No se pudieron cargar los datos. ${esc(e.message || "")}</p>`;
    }
  }

  // --- TAB 1: PEDIDOS Y ARCHIVOS DE CLIENTES ---
  async function renderTabPedidos(cuerpo) {
    pedidosCache = await window.MokkaDB.adminListOrders(80);
    if (!activo) return;

    const pendientes = pedidosCache.filter((p) => p.estado === "pendiente").length;
    const enProd = pedidosCache.filter((p) =>
      ["pagado", "produccion"].includes(p.estado),
    ).length;
    const recaudado = pedidosCache
      .filter((p) => !["pendiente", "cancelado"].includes(p.estado))
      .reduce((s, p) => s + (Number(p.total) || 0), 0);

    const filtrados =
      filtroEstado === "todos"
        ? pedidosCache
        : pedidosCache.filter((p) => p.estado === filtroEstado);

    cuerpo.innerHTML = `
      <div class="adminKpis">
        <article><small>Pedidos totales</small><strong>${pedidosCache.length}</strong></article>
        <article><small>Pendientes de pago</small><strong>${pendientes}</strong></article>
        <article><small>Pagados / en taller</small><strong>${enProd}</strong></article>
        <article><small>Monto confirmado</small><strong>${dinero(recaudado)}</strong></article>
      </div>
      <div class="adminToolbar">
        <div class="filtros">
          ${[
            ["todos", "Todos"],
            ["pendiente", "Pendiente"],
            ["pagado", "Pagado"],
            ["produccion", "En producción"],
            ["enviado", "Enviado"],
            ["entregado", "Entregado"],
            ["cancelado", "Cancelado"],
          ]
            .map(
              ([k, lbl]) =>
                `<button type="button" data-est="${k}" aria-pressed="${filtroEstado === k}">${lbl}</button>`,
            )
            .join("")}
        </div>
        <button type="button" class="secundario btnRefrescarPedidos">${icono("rotate-ccw")} Actualizar</button>
      </div>
      <div class="listaPedidos">
        ${
          filtrados.length
            ? filtrados.map((p) => renderPedidoCard(p)).join("")
            : `<div class="adminVacio"><p>No hay pedidos ${filtroEstado === "todos" ? "registrados todavía" : "en este estado"}.</p></div>`
        }
      </div>`;

    $$(".adminToolbar .filtros button", cuerpo).forEach((b) => {
      b.onclick = () => {
        filtroEstado = b.dataset.est;
        renderTabPedidos(cuerpo);
      };
    });
    $(".btnRefrescarPedidos", cuerpo).onclick = () => renderTabPedidos(cuerpo);

    $$(".btnVerArchivos", cuerpo).forEach((b) => {
      b.onclick = async () => {
        const orderId = b.dataset.id;
        const cont = $(`.galeriaArchivos[data-order="${orderId}"]`, cuerpo);
        if (!cont) return;
        if (!cont.hidden && assetsAbiertos.has(orderId)) {
          cont.hidden = true;
          return;
        }
        cont.hidden = false;
        cont.innerHTML = `<p>Cargando imágenes subidas por el cliente…</p>`;
        try {
          const list = await window.MokkaDB.adminGetOrderAssets(orderId);
          assetsAbiertos.set(orderId, list);
          if (!list.length) {
            cont.innerHTML = `<p>Este pedido no tiene archivos adjuntos.</p>`;
            return;
          }
          cont.innerHTML = `<div class="gridArchivos">${list
            .map(
              (a) => `<figure class="archivoCard">
                <img src="${esc(a.dataUrl)}" alt="${esc(a.itemNombre)}">
                <figcaption>
                  <strong>${esc(a.itemNombre)}</strong>
                  <small>${esc(a.rol.toUpperCase())} · ${esc(a.nombreArchivo)}</small>
                  <a class="secundario" href="${esc(a.dataUrl)}" download="${esc(orderId)}-${esc(a.rol)}-${esc(a.nombreArchivo)}">${icono("download")} Descargar</a>
                </figcaption>
              </figure>`,
            )
            .join("")}</div>`;
        } catch (err) {
          cont.innerHTML = `<p class="error">Error cargando archivos: ${esc(err.message)}</p>`;
        }
      };
    });

    $$(".formEstadoPedido", cuerpo).forEach((f) => {
      f.onsubmit = async (e) => {
        e.preventDefault();
        const orderId = f.dataset.id;
        const estado = $("select", f).value;
        const notaAdmin = $("input[name=notaAdmin]", f).value.trim();
        const btn = $("button[type=submit]", f);
        btn.disabled = true;
        try {
          await window.MokkaDB.adminUpdateOrder(orderId, { estado, notaAdmin });
          notificar(`Pedido ${orderId} actualizado a «${ESTADOS_PEDIDO[estado]?.label || estado}».`);
          await renderTabPedidos(cuerpo);
        } catch (err) {
          notificar("No se pudo actualizar el pedido.", true);
          btn.disabled = false;
        }
      };
    });

    $$(".btnBorrarPedido", cuerpo).forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.id;
        if (confirmarBorradoId !== id) {
          confirmarBorradoId = id;
          b.textContent = "¿Confirmar borrado?";
          return;
        }
        b.disabled = true;
        try {
          await window.MokkaDB.adminDeleteOrder(id);
          confirmarBorradoId = "";
          notificar(`Pedido ${id} eliminado.`);
          await renderTabPedidos(cuerpo);
        } catch {
          notificar("No se pudo eliminar el pedido.", true);
          b.disabled = false;
        }
      };
    });
  }

  function renderPedidoCard(p) {
    const est = ESTADOS_PEDIDO[p.estado] || { label: p.estado, tono: "pendiente" };
    const metodoObj =
      METODOS_PAGO.find((m) => m.id === p.metodoPago) || METODOS_PAGO[0];
    const entregaTxt =
      entregas[p.entrega]?.nombre +
      (p.entrega === 1
        ? ` · ${p.estacion}`
        : p.entrega >= 2
          ? ` · ${p.direccion}, ${p.comuna} (${p.region}) · RUT ${p.rut}`
          : "");
    const telDigits = String(p.telefono || "").replace(/\D/g, "");
    return `<article class="pedidoCard">
      <div class="pedidoHead">
        <div>
          <code>${esc(p.codigo)}</code>
          <span class="estadoPill tono-${esc(est.tono)}">${esc(est.label)}</span>
          <span class="badge">${esc(metodoObj.nombre)}</span>
          ${p.prueba ? `<span class="badge">Prueba</span>` : ""}
        </div>
        <div class="pedidoTotal">
          <small>${esc(fmtFecha(p.createdAt))}</small>
          <strong>${dinero(p.total || 0)} CLP</strong>
        </div>
      </div>
      <div class="pedidoMeta">
        <div>
          <strong>${esc(p.nombre)}</strong>
          <span>${esc(p.correo)} · ${esc(p.telefono)}</span>
          <span>${esc(entregaTxt)}</span>
          ${p.comentarios ? `<p class="comentarioCliente">«${esc(p.comentarios)}»</p>` : ""}
        </div>
        ${telDigits ? `<a class="secundario btnWaCliente" target="_blank" rel="noopener noreferrer" href="https://wa.me/${esc(telDigits)}?text=${encodeURIComponent("Hola " + p.nombre + ", te escribimos de M★kka por tu pedido " + p.codigo)}">${icono("message-circle")} Escribir al cliente</a>` : ""}
      </div>
      <ul class="pedidoItems">
        ${(p.items || [])
          .map(
            (i) =>
              `<li><strong>${i.cantidad} × ${esc(i.nombre || i.producto)}</strong> <span>${esc(i.tipo || "")}</span>${i.notaPersonal ? ` <em>· Nota: ${esc(i.notaPersonal)}</em>` : ""}</li>`,
          )
          .join("")}
      </ul>
      <div class="pedidoAcciones">
        <button type="button" class="secundario btnVerArchivos" data-id="${esc(p.id)}">
          ${icono("image")} Ver imágenes subidas (${Number(p.totalAssets) || 0})
        </button>
        <form class="formEstadoPedido" data-id="${esc(p.id)}">
          <select aria-label="Estado del pedido">
            ${Object.entries(ESTADOS_PEDIDO)
              .map(
                ([k, v]) =>
                  `<option value="${k}" ${p.estado === k ? "selected" : ""}>${esc(v.label)}</option>`,
              )
              .join("")}
          </select>
          <input type="text" name="notaAdmin" maxlength="600" placeholder="Nota interna (ej. comprobante OK)" value="${esc(p.notaAdmin || "")}">
          <button type="submit" class="primario">Guardar</button>
        </form>
        <button type="button" class="secundario btnBorrarPedido" data-id="${esc(p.id)}">${icono("trash-2")} Eliminar</button>
      </div>
      <div class="galeriaArchivos" data-order="${esc(p.id)}" hidden></div>
    </article>`;
  }

  // --- TAB 2: CATÁLOGO Y KITS ---
  async function renderTabProductos(cuerpo) {
    productosCache = await window.MokkaDB.adminListAllProducts();
    if (!activo) return;

    const editado = editandoId
      ? productosCache.find((p) => p.id === editandoId) || null
      : null;

    cuerpo.innerHTML = `
      <div class="adminToolbar">
        <div>
          <h2>Catálogo y Kits en Firestore (${productosCache.length})</h2>
          <p>Crea kits de bandas, anime, cartas, stickers o dioramas. Los productos activos se ven al instante en la tienda.</p>
        </div>
        <div class="adminToolbarBtns">
          <button type="button" class="secundario btnImportarBase">${icono("database")} Importar catálogo base (${CATALOGO_BASE.length})</button>
          <button type="button" class="primario btnNuevoProd">${icono("plus")} Nuevo producto / Kit</button>
        </div>
      </div>

      <form class="adminFormProd" ${editandoId === null ? "hidden" : ""}>
        <h3>${editado ? "Editar: " + esc(editado.nombre) : "Crear nuevo producto o Kit"}</h3>
        <div class="campos">
          <label class="campo">Nombre del producto / Kit
            <input name="nombre" required maxlength="120" value="${esc(editado?.nombre || "")}" placeholder="Ej. Kit Banda Linkin Park">
          </label>
          <label class="campo">Identificador URL (slug)
            <input name="id" required maxlength="64" value="${esc(editado?.id || "")}" ${editado ? "readonly" : ""} placeholder="ej. kit-linkin-park">
          </label>
          <label class="campo">Tipo de producto
            <select name="tipo">
              ${Object.entries(TIPOS_PRODUCTO)
                .map(
                  ([k, v]) =>
                    `<option value="${k}" ${(editado?.tipo || "kit") === k ? "selected" : ""}>${esc(v)}</option>`,
                )
                .join("")}
            </select>
          </label>
          <label class="campo">Categoría / Temática
            <select name="categoria">
              ${CATEGORIAS_CATALOGO.filter((c) => c !== "Todos")
                .map(
                  (c) =>
                    `<option value="${c}" ${(editado?.categoria || "Bandas") === c ? "selected" : ""}>${esc(c)}</option>`,
                )
                .join("")}
            </select>
          </label>
          <label class="campo">Precio oferta (CLP)
            <input name="precio" type="number" min="500" step="100" required value="${esc(editado?.precio || 14900)}">
          </label>
          <label class="campo">Precio normal (CLP)
            <input name="normal" type="number" min="500" step="100" required value="${esc(editado?.normal || 18500)}">
          </label>
          <label class="campo">Stickers de regalo incluidos
            <input name="stickersRegalo" type="number" min="0" max="50" value="${esc(editado?.stickersRegalo ?? 2)}">
          </label>
          <label class="campo">Orden en grilla
            <input name="orden" type="number" min="1" max="9999" value="${esc(editado?.orden || productosCache.length + 1)}">
          </label>
          <label class="campo completo">Descripción
            <textarea name="descripcion" rows="3" required maxlength="600" placeholder="Describe qué hace especial este producto o kit...">${esc(editado?.descripcion || "")}</textarea>
          </label>
          <label class="campo completo">Contenido del Kit / Características (1 ítem por línea)
            <textarea name="contenidoKit" rows="4" placeholder="1 Diorama A5 en relieve 3D&#10;2 Cartas personalizadas&#10;4 Stickers laminados">${esc((editado?.contenidoKit || []).join("\n"))}</textarea>
          </label>
          <label class="campo completo">Imagen principal (ruta img/... o sube una foto desde tu equipo)
            <input name="imagen" required value="${esc(editado?.imagen || "img/kits/kit-custom.jpg")}" placeholder="img/kits/kit-banda.jpg">
            <input type="file" accept="image/jpeg,image/png,image/webp" class="inputImgProd">
          </label>
          <label class="campo">Capa fondo 3D (opcional, solo dioramas)
            <input name="fondo" value="${esc(editado?.fondo || "")}" placeholder="img/arte/luna-base.webp">
          </label>
          <label class="campo">Capa frente PNG 3D (opcional, solo dioramas)
            <input name="frente" value="${esc(editado?.frente || "")}" placeholder="img/arte/luna-capa.webp">
          </label>
        </div>
        <div class="adminChecks">
          <label><input type="checkbox" name="personalizable" ${editado ? (editado.personalizable ? "checked" : "") : "checked"}> Permitir que el cliente suba sus fotos</label>
          <label><input type="checkbox" name="destacado" ${editado?.destacado ? "checked" : ""}> Mostrar en inicio</label>
          <label><input type="checkbox" name="activo" ${editado ? (editado.activo !== false ? "checked" : "") : "checked"}> Visible en la tienda</label>
        </div>
        <div class="adminFormBtns">
          <button type="submit" class="primario">${editado ? "Guardar cambios" : "Crear producto"}</button>
          <button type="button" class="secundario btnCancelarProd">Cancelar</button>
        </div>
      </form>

      <div class="listaProdsAdmin">
        ${
          productosCache.length
            ? productosCache
                .map(
                  (p) => `<article class="prodAdminCard ${p.activo === false ? "pausado" : ""}">
                    <img src="${esc(recurso(p.imagen))}" alt="${esc(p.nombre)}">
                    <div>
                      <div class="prodTags">
                        <span class="badge">${esc(etiquetaTipo(p.tipo))}</span>
                        <span class="badge">${esc(p.categoria)}</span>
                        ${p.personalizable ? `<span class="badge">Personalizable</span>` : ""}
                        ${p.activo === false ? `<span class="badge">Pausado</span>` : ""}
                      </div>
                      <h3>${esc(p.nombre)}</h3>
                      <p>${dinero(p.precio)} CLP ${p.normal > p.precio ? `<del>${dinero(p.normal)}</del>` : ""}</p>
                    </div>
                    <div class="prodAdminBtns">
                      <button type="button" class="secundario btnEditarProd" data-id="${esc(p.id)}">Editar</button>
                      <button type="button" class="secundario btnBorrarProd" data-id="${esc(p.id)}">${icono("trash-2")}</button>
                    </div>
                  </article>`,
                )
                .join("")
            : `<div class="adminVacio"><p>Tu base de datos de productos está vacía. Haz clic en <strong>Importar catálogo base</strong> para cargar los 6 dioramas y 5 kits iniciales en Firestore.</p></div>`
        }
      </div>`;

    $(".btnImportarBase", cuerpo).onclick = async (e) => {
      e.currentTarget.disabled = true;
      try {
        const creados = await window.MokkaDB.adminSeedInitialCatalog(CATALOGO_BASE);
        notificar(
          creados > 0
            ? `Se importaron ${creados} productos y kits a Firestore.`
            : "Todos los productos base ya estaban cargados en Firestore.",
        );
        await renderTabProductos(cuerpo);
      } catch {
        notificar("Error importando catálogo base.", true);
        e.currentTarget.disabled = false;
      }
    };

    $(".btnNuevoProd", cuerpo).onclick = () => {
      editandoId = "__nuevo__";
      renderTabProductos(cuerpo);
    };

    $$(".btnEditarProd", cuerpo).forEach((b) => {
      b.onclick = () => {
        editandoId = b.dataset.id;
        renderTabProductos(cuerpo);
      };
    });

    $$(".btnBorrarProd", cuerpo).forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.id;
        if (confirmarBorradoId !== "prod:" + id) {
          confirmarBorradoId = "prod:" + id;
          b.textContent = "¿Borrar?";
          return;
        }
        b.disabled = true;
        try {
          await window.MokkaDB.adminDeleteProduct(id);
          confirmarBorradoId = "";
          notificar(`Producto «${id}» eliminado.`);
          await renderTabProductos(cuerpo);
        } catch {
          notificar("No se pudo eliminar el producto.", true);
          b.disabled = false;
        }
      };
    });

    const formProd = $(".adminFormProd", cuerpo);
    if (formProd && !formProd.hidden) {
      $(".btnCancelarProd", formProd).onclick = () => {
        editandoId = null;
        renderTabProductos(cuerpo);
      };

      const inpNombre = formProd.elements.namedItem("nombre");
      const inpId = formProd.elements.namedItem("id");
      if (!editado && inpNombre && inpId) {
        inpNombre.oninput = () => {
          if (!inpId.dataset.manual) {
            inpId.value = normalizarBusqueda(inpNombre.value)
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-+|-+$/g, "")
              .slice(0, 48);
          }
        };
        inpId.oninput = () => {
          inpId.dataset.manual = "1";
        };
      }

      const fileInp = $(".inputImgProd", formProd);
      if (fileInp) {
        fileInp.onchange = async () => {
          const f = fileInp.files?.[0];
          if (!f) return;
          const comp = await window.MokkaDB.compressBlobToDataUrl(f, {
            preserveAlpha: false,
            maxDim: 900,
            maxChars: 310000,
          });
          if (comp?.dataUrl) {
            formProd.elements.namedItem("imagen").value = comp.dataUrl;
            notificar("Imagen comprimida y lista para guardar.");
          } else {
            notificar("No se pudo comprimir la imagen. Usa una foto más liviana.", true);
          }
        };
      }

      formProd.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(formProd);
        const btn = $("button[type=submit]", formProd);
        btn.disabled = true;
        try {
          const prodData = {
            id: fd.get("id"),
            nombre: fd.get("nombre"),
            tipo: fd.get("tipo"),
            categoria: fd.get("categoria"),
            precio: Number(fd.get("precio")),
            normal: Number(fd.get("normal")),
            stickersRegalo: Number(fd.get("stickersRegalo") || 0),
            orden: Number(fd.get("orden") || 1),
            descripcion: fd.get("descripcion"),
            contenidoKit: String(fd.get("contenidoKit") || "")
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
            imagen: fd.get("imagen"),
            fondo: fd.get("fondo") || "",
            frente: fd.get("frente") || "",
            horizontal: false,
            personalizable: formProd.elements.namedItem("personalizable").checked,
            destacado: formProd.elements.namedItem("destacado").checked,
            activo: formProd.elements.namedItem("activo").checked,
          };
          await window.MokkaDB.adminSaveProduct(prodData, !editado);
          editandoId = null;
          notificar("Producto guardado y sincronizado con la tienda.");
          await renderTabProductos(cuerpo);
        } catch (err) {
          notificar(err.message || "Error al guardar producto.", true);
          btn.disabled = false;
        }
      };
    }
  }

  // --- TAB 3: CONFIGURACIÓN DE TIENDA Y MÉTODOS DE PAGO ---
  async function renderTabTienda(cuerpo) {
    await window.MokkaDB.loadStoreSettings();
    if (!activo) return;

    cuerpo.innerHTML = `<form class="adminFormTienda">
      <h2>Datos comerciales y métodos de pago</h2>
      <p>Todo lo que guardes aquí se actualiza en tiempo real en el checkout y en los enlaces de contacto de la tienda.</p>
      <div class="campos">
        <label class="campo">Nombre de la tienda
          <input name="nombre" required maxlength="80" value="${esc(tienda.nombre)}">
        </label>
        <label class="campo">Comuna de retiro
          <input name="comuna" required maxlength="100" value="${esc(tienda.comuna)}">
        </label>
        <label class="campo">WhatsApp (solo dígitos, ej. 56912345678)
          <input name="whatsapp" maxlength="20" value="${esc(tienda.whatsapp)}" placeholder="56912345678">
        </label>
        <label class="campo">Instagram (sin @)
          <input name="instagram" maxlength="80" value="${esc(tienda.instagram)}" placeholder="mokka.dioramas">
        </label>
        <label class="campo completo">Estaciones de Metro y horarios (1 por línea)
          <textarea name="metro" rows="3">${esc(tienda.metro.join("\n"))}</textarea>
        </label>
      </div>

      <h3>1. Transferencia bancaria</h3>
      <label class="campo completo">Datos de transferencia (1 dato por línea: Banco, Cuenta, RUT, Nombre, Correo)
        <textarea name="banco" rows="5" placeholder="BancoEstado · CuentaRUT&#10;RUT: 12.345.678-9&#10;Titular: Tu Nombre&#10;Correo: pagos@tutienda.cl">${esc(tienda.banco.join("\n"))}</textarea>
      </label>

      <h3>2. Mercado Pago · Código QR / Enlace</h3>
      <div class="campos">
        <label class="campo">Alias o nombre visible
          <input name="mercadoPagoAlias" maxlength="120" value="${esc(tienda.mercadoPagoAlias)}" placeholder="M★kka Dioramas">
        </label>
        <label class="campo">Enlace oficial de pago (https://...)
          <input name="mercadoPagoUrl" type="url" maxlength="300" value="${esc(tienda.mercadoPagoUrl)}" placeholder="https://link.mercadopago.cl/tu-link">
        </label>
      </div>

      <h3>3. Tarjeta Débito / Crédito (Webpay)</h3>
      <div class="adminChecks">
        <label><input type="checkbox" name="webpayActivo" ${tienda.webpayActivo ? "checked" : ""}> Marcar pago con tarjeta como habilitado</label>
      </div>
      <label class="campo completo">Mensaje que ve el cliente al elegir Tarjeta / Webpay
        <textarea name="webpayNota" rows="2" maxlength="240">${esc(tienda.webpayNota)}</textarea>
      </label>

      <div class="adminChecks">
        <label><input type="checkbox" name="modoPruebaManual" ${tienda.modoPruebaManual ? "checked" : ""}> Mantener aviso de Modo Prueba activo</label>
      </div>

      <button type="submit" class="primario">Guardar configuración de tienda y pagos</button>
    </form>`;

    const form = $(".adminFormTienda", cuerpo);
    form.onsubmit = async (e) => {
      e.preventDefault();
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      try {
        const fd = new FormData(form);
        await window.MokkaDB.adminSaveSettings({
          nombre: fd.get("nombre"),
          comuna: fd.get("comuna"),
          whatsapp: fd.get("whatsapp"),
          instagram: fd.get("instagram"),
          metro: String(fd.get("metro") || "")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          banco: String(fd.get("banco") || "")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          mercadoPagoAlias: fd.get("mercadoPagoAlias"),
          mercadoPagoUrl: fd.get("mercadoPagoUrl"),
          webpayActivo: form.elements.namedItem("webpayActivo").checked,
          webpayNota: fd.get("webpayNota"),
          modoPruebaManual: form.elements.namedItem("modoPruebaManual").checked,
        });
        notificar("Configuración de tienda y métodos de pago guardada en Firestore.");
      } catch (err) {
        notificar("No se pudo guardar la configuración: " + (err.message || ""), true);
      } finally {
        btn.disabled = false;
      }
    };
  }

  // Subscribe to Firebase Auth state
  root.innerHTML = `<section class="adminGate"><div class="adminCard"><p>Verificando sesión…</p></div></section>`;
  let unsub = null;
  Promise.resolve(window.MokkaDB?.ready).then(() => {
    if (!activo) return;
    if (!window.MokkaDB?.onAuthChange) {
      renderAuthGate({ user: null, isAdmin: false });
      return;
    }
    unsub = window.MokkaDB.onAuthChange((estado) => {
      if (activo) renderAuthGate(estado);
    });
  });

  return () => {
    activo = false;
    unsub?.();
  };
}
