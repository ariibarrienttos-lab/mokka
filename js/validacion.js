"use strict";
// Las mismas reglas se aplican a la cesta del navegador y al pedido en el servidor.
function revisarArticulos(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 50)
    throw Error("Revisa la cantidad de artículos.");
  const ids = new Set();
  return items.map(
    ({
      id,
      producto,
      cantidad,
      horizontal,
      manual,
      ejemplo,
      ajuste,
      encuadre,
      notaPersonal,
      conImagen,
    }) => {
      const error = () => {
        throw Error("Hay un diseño inválido. Vuelve a agregarlo al carrito.");
      };
      if (
        typeof id !== "string" ||
        !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id) ||
        ids.has(id)
      )
        error();
      ids.add(id);
      if (
        !Number.isInteger(cantidad) ||
        cantidad < 1 ||
        cantidad > 99 ||
        ![horizontal, manual, ejemplo].every((v) => typeof v === "boolean")
      )
        error();
      const p = buscar(producto);
      if (
        producto !== "personalizado" &&
        (!p || horizontal !== Boolean(p.horizontal) || manual || ejemplo)
      )
        error();
      const { escala, x, y } = ajuste || ajusteInicial;
      const { zoom, x: cx, y: cy } = encuadre || centro;
      if (
        !Number.isInteger(escala) ||
        escala < 20 ||
        escala > 100 ||
        ![x, y, zoom, cx, cy].every(Number.isFinite)
      )
        error();
      const l = limites(horizontal, escala);
      if (
        Math.abs(x) > l.x ||
        Math.abs(y) > l.y ||
        (!manual && (escala !== 100 || x || y || ejemplo))
      )
        error();
      if (
        zoom < 100 ||
        zoom > 250 ||
        Math.abs(cx) > 100 ||
        Math.abs(cy) > 100 ||
        ((p || manual) && (zoom !== 100 || cx || cy))
      )
        error();
      const notaLimpia =
        typeof notaPersonal === "string" ? notaPersonal.trim().slice(0, 300) : "";
      return {
        id,
        producto,
        cantidad,
        horizontal,
        manual,
        ejemplo,
        ajuste: { escala, x, y },
        encuadre: { zoom, x: cx, y: cy },
        notaPersonal: notaLimpia,
        conImagen: Boolean(conImagen),
      };
    },
  );
}
function validarPedido(p) {
  const fallo = (campo, mensaje) => {
    throw Object.assign(new Error(mensaje), { campo });
  };
  const dato = (k) => (typeof p[k] === "string" ? p[k].trim() : "");
  const entrega = p.entrega;
  if (![0, 1, 2, 3].includes(entrega))
    fallo("entrega", "Elige una modalidad de entrega.");
  const metodoPago = dato("metodoPago") || "transferencia";
  if (!["transferencia", "mercadopago", "tarjeta"].includes(metodoPago))
    fallo("metodoPago", "Elige un método de pago válido.");
  const estacion = entrega === 1 ? dato("estacion") : "";
  if (entrega === 1 && !tienda.metro.includes(estacion))
    fallo("estacion", "Elige una estación y un horario.");
  const nombre = dato("nombre"),
    correo = dato("correo"),
    telefono = dato("telefono"),
    comentarios = dato("comentarios");
  if (
    nombre.length > 180 ||
    !/^\p{L}[\p{L}'’.-]*( +\p{L}[\p{L}'’.-]*)+$/u.test(nombre)
  )
    fallo("nombre", "Ingresa tu nombre y apellido.");
  if (!/^\+56 9 \d{4} \d{4}$/.test(telefono))
    fallo("telefono", "Completa los 8 dígitos después de +56 9.");
  if (correo.length > 180 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(correo))
    fallo("correo", "Revisa tu correo electrónico.");
  const envio = entrega >= 2,
    rut = envio ? dato("rut") : "",
    region = envio ? dato("region") : "",
    comuna = envio ? dato("comuna") : "",
    direccion = envio ? dato("direccion") : "";
  if (envio) {
    if (!rutValido(rut) || rut !== rutTexto(rut))
      fallo("rut", "Revisa el RUT y su dígito verificador.");
    if (!regiones.includes(region) || (entrega === 2) !== (region === rm))
      fallo("region", "Elige la región de envío.");
    if (!COMUNAS_POR_REGION[region].includes(comuna))
      fallo("comuna", "Elige una comuna de esta región.");
    if (
      direccion.length < 5 ||
      direccion.length > 180 ||
      !/\p{L}/u.test(direccion) ||
      (!/\d|s\/n/i.test(direccion) &&
        !(entrega === 3 && /sucursal/i.test(direccion)))
    )
      fallo("direccion", "Indica una calle y número o escribe s/n.");
  }
  if (comentarios.length > 800)
    fallo("comentarios", "Usa hasta 800 caracteres.");
  return {
    nombre,
    correo,
    telefono,
    comentarios,
    entrega,
    metodoPago,
    estacion,
    region,
    comuna,
    direccion,
    rut,
    items: revisarArticulos(p.items),
  };
}
