"use strict";
// Configuración de la tienda. Es pública. Escribe solo datos comerciales.
const tienda = {
  nombre: "M★kka",
  comuna: "Santiago Centro",
  metro: [
    "Universidad de Chile · Martes 17:30–18:30",
    "Los Leones · Viernes 17:30–18:30",
  ],
  whatsapp: "",
  instagram: "",
  banco: [],
  get modoPrueba() {
    return (
      !/^569\d{8}$/.test(this.whatsapp) ||
      !this.banco.some((v) => v.trim()) ||
      !this.comuna.trim() ||
      !this.metro.length ||
      !this.metro.every((m) => m.trim())
    );
  },
};
const demo = tienda.modoPrueba;
// Precios en pesos chilenos. Se usan también para verificar el total en el servidor.
const precioCatalogo = 8900,
  normalCatalogo = 10000;
const precio = 10900,
  normalPersonalizado = 12900;
function obra(id, nombre, categoria, descripcion, horizontal = false) {
  return {
    id,
    nombre,
    categoria,
    descripcion,
    horizontal,
    precio: precioCatalogo,
    normal: normalCatalogo,
    imagen: "img/arte/" + id + ".webp",
    fondo:
      id === "demo" ? "img/demo/fondo.webp" : "img/arte/" + id + "-base.webp",
    frente:
      id === "demo" ? "img/demo/recorte.webp" : "img/arte/" + id + "-capa.webp",
  };
}
const CATALOGO = [
  obra(
    "luna",
    "Luna de sakura",
    "Anime",
    "Una brisa mueve los pétalos y el cabello de la protagonista. Detrás, la luna ilumina las montañas y se refleja en el lago.",
  ),
  obra(
    "guitarra",
    "Frecuencia azul",
    "Música",
    "Una guitarra de cromo sobre pinceladas de azul eléctrico. El recorte deja a la vista las curvas del cuerpo y las clavijas.",
  ),
  obra(
    "dragon",
    "Dragón de otoño",
    "Arte",
    "Un dragón de escamas blancas se eleva sobre la ciudad bajo un cielo bermellón. La distancia entre capas resalta cada curva.",
  ),
  obra(
    "michi",
    "Jardín de Momo",
    "Regalos",
    "Una pequeña nariz rosada asoma entre las margaritas. Momo y su cesta se separan de un jardín en tonos durazno.",
  ),
  obra(
    "ballena",
    "Mar de estrellas",
    "Arte",
    "Una ballena con constelaciones doradas nada hacia la luz. Su silueta flota sobre un océano de destellos.",
  ),
  obra(
    "demo",
    "Acordes compartidos",
    "Anime",
    "Una escena musical en blanco y negro sobre un fondo de color intenso. El cable y la suela en primer plano acentúan el relieve.",
  ),
];

const buscar = (id) => CATALOGO.find((p) => p.id === id);
const centro = { zoom: 100, x: 0, y: 0 };
const entregas = [
  {
    nombre: "Retiro en punto fijo",
    precio: 0,
    info:
      "Sector " +
      tienda.comuna +
      ". Recibirás la dirección al confirmar el pago. Incluye bolsa de regalo protectora y soportes aparte.",
  },
  {
    nombre: "Entrega en estación de Metro",
    precio: 1500,
    info: "Bolsa de regalo y soportes aparte. Horarios fijos. Requiere pago del 100 % por adelantado.",
  },
  {
    nombre: "Envío Región Metropolitana",
    precio: 3000,
    info: "A domicilio por CorreosChile o Blue Express, en caja rígida microcorrugada A5 con burbuja protectora.",
  },
  {
    nombre: "Envío a regiones",
    precio: 4000,
    info: "A domicilio o sucursal por CorreosChile o Blue Express en caja rígida A5 con burbuja protectora. Arica, Aysén, Magallanes e islas se coordinan por pagar.",
  },
];
const rm = "Región Metropolitana de Santiago";
const COMUNAS_POR_REGION = {
  "Región de Arica y Parinacota": [
    "Arica",
    "Camarones",
    "General Lagos",
    "Putre",
  ],
  "Región de Tarapacá": [
    "Alto Hospicio",
    "Camiña",
    "Colchane",
    "Huara",
    "Iquique",
    "Pica",
    "Pozo Almonte",
  ],
  "Región de Antofagasta": [
    "Antofagasta",
    "Calama",
    "María Elena",
    "Mejillones",
    "Ollagüe",
    "San Pedro de Atacama",
    "Sierra Gorda",
    "Taltal",
    "Tocopilla",
  ],
  "Región de Atacama": [
    "Alto del Carmen",
    "Caldera",
    "Chañaral",
    "Copiapó",
    "Diego de Almagro",
    "Freirina",
    "Huasco",
    "Tierra Amarilla",
    "Vallenar",
  ],
  "Región de Coquimbo": [
    "Andacollo",
    "Canela",
    "Combarbalá",
    "Coquimbo",
    "Illapel",
    "La Higuera",
    "La Serena",
    "Los Vilos",
    "Monte Patria",
    "Ovalle",
    "Paiguano",
    "Punitaqui",
    "Río Hurtado",
    "Salamanca",
    "Vicuña",
  ],
  "Región de Valparaíso": [
    "Algarrobo",
    "Cabildo",
    "Calera",
    "Calle Larga",
    "Cartagena",
    "Casablanca",
    "Catemu",
    "Concón",
    "El Quisco",
    "El Tabo",
    "Hijuelas",
    "Isla de Pascua",
    "Juan Fernández",
    "La Cruz",
    "La Ligua",
    "Limache",
    "Llaillay",
    "Los Andes",
    "Nogales",
    "Olmué",
    "Panquehue",
    "Papudo",
    "Petorca",
    "Puchuncaví",
    "Putaendo",
    "Quillota",
    "Quilpué",
    "Quintero",
    "Rinconada",
    "San Antonio",
    "San Esteban",
    "San Felipe",
    "Santa María",
    "Santo Domingo",
    "Valparaíso",
    "Villa Alemana",
    "Viña del Mar",
    "Zapallar",
  ],
  "Región Metropolitana de Santiago": [
    "Alhué",
    "Buin",
    "Calera de Tango",
    "Cerrillos",
    "Cerro Navia",
    "Colina",
    "Conchalí",
    "Curacaví",
    "El Bosque",
    "El Monte",
    "Estación Central",
    "Huechuraba",
    "Independencia",
    "Isla de Maipo",
    "La Cisterna",
    "La Florida",
    "La Granja",
    "La Pintana",
    "La Reina",
    "Lampa",
    "Las Condes",
    "Lo Barnechea",
    "Lo Espejo",
    "Lo Prado",
    "Macul",
    "Maipú",
    "María Pinto",
    "Melipilla",
    "Ñuñoa",
    "Padre Hurtado",
    "Paine",
    "Pedro Aguirre Cerda",
    "Peñaflor",
    "Peñalolén",
    "Pirque",
    "Providencia",
    "Pudahuel",
    "Puente Alto",
    "Quilicura",
    "Quinta Normal",
    "Recoleta",
    "Renca",
    "San Bernardo",
    "San Joaquín",
    "San José de Maipo",
    "San Miguel",
    "San Pedro",
    "San Ramón",
    "Santiago",
    "Talagante",
    "Tiltil",
    "Vitacura",
  ],
  "Región del Libertador General Bernardo O'Higgins": [
    "Chépica",
    "Chimbarongo",
    "Codegua",
    "Coinco",
    "Coltauco",
    "Doñihue",
    "Graneros",
    "La Estrella",
    "Las Cabras",
    "Litueche",
    "Lolol",
    "Machalí",
    "Malloa",
    "Marchihue",
    "Mostazal",
    "Nancagua",
    "Navidad",
    "Olivar",
    "Palmilla",
    "Paredones",
    "Peralillo",
    "Peumo",
    "Pichidegua",
    "Pichilemu",
    "Placilla",
    "Pumanque",
    "Quinta de Tilcoco",
    "Rancagua",
    "Rengo",
    "Requínoa",
    "San Fernando",
    "San Vicente",
    "Santa Cruz",
  ],
  "Región del Maule": [
    "Cauquenes",
    "Chanco",
    "Colbún",
    "Constitución",
    "Curepto",
    "Curicó",
    "Empedrado",
    "Hualañé",
    "Licantén",
    "Linares",
    "Longaví",
    "Maule",
    "Molina",
    "Parral",
    "Pelarco",
    "Pelluhue",
    "Pencahue",
    "Rauco",
    "Retiro",
    "Río Claro",
    "Romeral",
    "Sagrada Familia",
    "San Clemente",
    "San Javier",
    "San Rafael",
    "Talca",
    "Teno",
    "Vichuquén",
    "Villa Alegre",
    "Yerbas Buenas",
  ],
  "Región de Ñuble": [
    "Bulnes",
    "Chillán",
    "Chillán Viejo",
    "Cobquecura",
    "Coelemu",
    "Coihueco",
    "El Carmen",
    "Ninhue",
    "Ñiquén",
    "Pemuco",
    "Pinto",
    "Portezuelo",
    "Quillón",
    "Quirihue",
    "Ranquil",
    "San Carlos",
    "San Fabián",
    "San Ignacio",
    "San Nicolás",
    "Treguaco",
    "Yungay",
  ],
  "Región del Biobío": [
    "Alto Biobío",
    "Antuco",
    "Arauco",
    "Cabrero",
    "Cañete",
    "Chiguayante",
    "Concepción",
    "Contulmo",
    "Coronel",
    "Curanilahue",
    "Florida",
    "Hualpén",
    "Hualqui",
    "Laja",
    "Lebu",
    "Los Álamos",
    "Los Ángeles",
    "Lota",
    "Mulchén",
    "Nacimiento",
    "Negrete",
    "Penco",
    "Quilaco",
    "Quilleco",
    "San Pedro de la Paz",
    "San Rosendo",
    "Santa Bárbara",
    "Santa Juana",
    "Talcahuano",
    "Tirúa",
    "Tomé",
    "Tucapel",
    "Yumbel",
  ],
  "Región de La Araucanía": [
    "Angol",
    "Carahue",
    "Cholchol",
    "Collipulli",
    "Cunco",
    "Curacautín",
    "Curarrehue",
    "Ercilla",
    "Freire",
    "Galvarino",
    "Gorbea",
    "Lautaro",
    "Loncoche",
    "Lonquimay",
    "Los Sauces",
    "Lumaco",
    "Melipeuco",
    "Nueva Imperial",
    "Padre Las Casas",
    "Perquenco",
    "Pitrufquén",
    "Pucón",
    "Purén",
    "Renaico",
    "Saavedra",
    "Temuco",
    "Teodoro Schmidt",
    "Toltén",
    "Traiguén",
    "Victoria",
    "Vilcún",
    "Villarrica",
  ],
  "Región de Los Ríos": [
    "Corral",
    "Futrono",
    "La Unión",
    "Lago Ranco",
    "Lanco",
    "Los Lagos",
    "Máfil",
    "Mariquina",
    "Paillaco",
    "Panguipulli",
    "Río Bueno",
    "Valdivia",
  ],
  "Región de Los Lagos": [
    "Ancud",
    "Calbuco",
    "Castro",
    "Chaitén",
    "Chonchi",
    "Cochamó",
    "Curaco de Vélez",
    "Dalcahue",
    "Fresia",
    "Frutillar",
    "Futaleufú",
    "Hualaihué",
    "Llanquihue",
    "Los Muermos",
    "Maullín",
    "Osorno",
    "Palena",
    "Puerto Montt",
    "Puerto Octay",
    "Puerto Varas",
    "Puqueldón",
    "Purranque",
    "Puyehue",
    "Queilén",
    "Quellón",
    "Quemchi",
    "Quinchao",
    "Río Negro",
    "San Juan de la Costa",
    "San Pablo",
  ],
  "Región Aysén del General Carlos Ibáñez del Campo": [
    "Aysén",
    "Chile Chico",
    "Cisnes",
    "Cochrane",
    "Coyhaique",
    "Guaitecas",
    "Lago Verde",
    "O'Higgins",
    "Río Ibáñez",
    "Tortel",
  ],
  "Región de Magallanes y de la Antártica Chilena": [
    "Antártica",
    "Cabo de Hornos",
    "Laguna Blanca",
    "Natales",
    "Porvenir",
    "Primavera",
    "Punta Arenas",
    "Río Verde",
    "San Gregorio",
    "Timaukel",
    "Torres del Paine",
  ],
};
const regiones = Object.keys(COMUNAS_POR_REGION);
const dinero = (n) => "$" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const medidas = (horizontal) => (horizontal ? "21 × 14,8 cm" : "14,8 × 21 cm");
const orientacion = (h) => (h ? "Horizontal" : "Vertical");
const modo = (m) =>
  m ? "Capas manuales · Fondo + PNG" : "Foto única · Edición incluida";
function rutTexto(v) {
  const r = v
    .toUpperCase()
    .replace(/[^\dK]/g, "")
    .slice(0, 9);
  return r.length < 2
    ? r
    : r.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "-" + r.at(-1);
}
function rutValido(v) {
  const r = v.replace(/[.\-]/g, "").toUpperCase();
  if (!/^[1-9]\d{6,7}[\dK]$/.test(r)) return false;
  const suma = Array.from(r.slice(0, -1))
    .reverse()
    .reduce((s, c, i) => s + Number(c) * (2 + (i % 6)), 0);
  return "0123456789K"[(11 - (suma % 11)) % 11] === r.at(-1);
}
function telefono(v) {
  const cifras = v.replace(/\D/g, "");
  const n = (
    cifras.length === 8 && !v.includes("+")
      ? cifras
      : cifras.replace(/^56/, "").replace(/^0?9/, "")
  ).slice(0, 8);
  return "+56 9 " + n.slice(0, 4) + (n.length > 4 ? " " + n.slice(4) : "");
}
const ajusteInicial = { escala: 100, x: 0, y: 0 };
const limites = (h, e) => ({
  x: ((h ? 210 : 148) * (100 - e)) / 200,
  y: ((h ? 148 : 210) * (100 - e)) / 200,
});
function limitar(h, a) {
  const l = limites(h, a.escala);
  const acotar = (v, max) => Math.min(max, Math.max(-max, v));
  return { ...a, x: acotar(a.x, l.x), y: acotar(a.y, l.y) };
}
const nombreItem = (i) => buscar(i.producto)?.nombre || "Diorama personalizado";
const tipoItem = (i) =>
  i.producto === "personalizado" ? modo(i.manual) : "Diseño de catálogo";
const valor = (i) => buscar(i.producto)?.precio ?? precio;
const subtotal = (items) =>
  items.reduce((s, i) => s + valor(i) * i.cantidad, 0);
const unidades = (items) => items.reduce((s, i) => s + i.cantidad, 0);

;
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
        (!p || horizontal !== p.horizontal || manual || ejemplo)
      )
        error();
      const { escala, x, y } = ajuste;
      const { zoom, x: cx, y: cy } = encuadre;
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
      return {
        id,
        producto,
        cantidad,
        horizontal,
        manual,
        ejemplo,
        ajuste: { escala, x, y },
        encuadre: { zoom, x: cx, y: cy },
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
    estacion,
    region,
    comuna,
    direccion,
    rut,
    items: revisarArticulos(p.items),
  };
}

;
const dia = 86400000;
const respuesta = (error, status = 400) => Response.json({ error }, { status });
async function uploadTempAssets(bucket, codigo, archivos) {
  const claves = [];
  try {
    for (const [nombre, f] of archivos) {
      const ruta = "pendiente/" + codigo + "/" + nombre;
      await bucket.put(ruta, f.stream(), {
        httpMetadata: { contentType: "application/octet-stream" },
      });
      claves.push(ruta);
    }
    return claves;
  } catch (e) {
    if (claves.length) await bucket.delete(claves);
    throw e;
  }
}
async function createPendingOrder({ db, bucket }, request) {
  if (Number(request.headers.get("content-length")) > 49 * 1024 ** 2)
    return respuesta("El pedido supera los 48 MB.", 413);
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return respuesta("Solicitud no válida.", 403);
  const fd = await request.formData().catch(() => null);
  if (!fd) return respuesta("No se recibió el formulario.");
  const clave = String(fd.get("clave"));
  if (!/^[a-f\d-]{36}$/.test(clave))
    return respuesta("Identificador no válido.");
  let datos;
  try {
    datos = validarPedido(JSON.parse(String(fd.get("pedido"))));
  } catch {
    return respuesta("Revisa tus datos de contacto y despacho.");
  }
  const archivos = new Map();
  let prueba = demo;
  const lineas = [];
  for (const it of datos.items) {
    const referencias = {};
    const campos =
      it.producto !== "personalizado"
        ? ["vista"]
        : it.manual
          ? ["fondo", "frente", "vista"]
          : ["foto", "vista"];
    for (const nombre of campos) {
      const key = it.id + "_" + nombre;
      const f = fd.get(key);
      if (f === "demo" && it.ejemplo && ["fondo", "frente"].includes(nombre)) {
        prueba = true;
        referencias[nombre] =
          nombre === "fondo" ? "img/demo/fondo.webp" : "img/demo/recorte.webp";
        continue;
      }
      if (f === "demo" || (nombre === "vista" && typeof f === "string"))
        return respuesta("Faltan archivos del pedido.");

      if (!f || typeof f === "string" || !f.size || f.size > 12 * 1024 ** 2)
        return respuesta("Cada imagen debe pesar hasta 12 MB.");
      const b = new Uint8Array(await f.slice(0, 32).arrayBuffer()),
        s = String.fromCharCode(...b);
      const png = s.startsWith("\x89PNG\r\n\x1a\n");
      const ext = png
        ? "png"
        : s.startsWith("RIFF") && s.slice(8, 12) === "WEBP"
          ? "webp"
          : b[0] === 255 && b[1] === 216 && b[2] === 255
            ? "jpg"
            : "";
      if (!ext || (["frente", "vista"].includes(nombre) && !png))
        return respuesta("Formato de imagen inválido.");
      if (
        nombre === "frente" &&
        ![3, 4, 6].includes(b[25]) &&
        !new TextDecoder("latin1")
          .decode(await f.slice(0, 65536).arrayBuffer())
          .includes("tRNS")
      )
        return respuesta("El recorte requiere transparencia.");
      const ruta = key + "." + ext;
      archivos.set(ruta, f);
      referencias[nombre] = ruta;
    }
    lineas.push({
      ...it,
      nombre: nombreItem(it),
      precio: valor(it),
      archivos: referencias,
    });
  }
  if ([...archivos.values()].reduce((n, f) => n + f.size, 0) > 48 * 1024 ** 2)
    return respuesta("El pedido supera los 48 MB.", 413);
  const total = subtotal(datos.items) + entregas[datos.entrega].precio;
  const consultar = () =>
    db
      .prepare("SELECT codigo,total,estado FROM pedidos WHERE clave=?")
      .bind(clave)
      .first();
  const anterior = await consultar();
  if (anterior)
    return Response.json({
      codigo: anterior.codigo,
      total: anterior.total,
      prueba: anterior.estado === "prueba",
    });
  const codigo =
    "MKK-" +
    new Intl.DateTimeFormat("es-CL", {
      year: "numeric",
      timeZone: "America/Santiago",
    }).format(new Date()) +
    "-" +
    crypto.randomUUID().slice(0, 8).toUpperCase() +
    crypto.randomUUID().slice(0, 4).toUpperCase();
  const creado = Date.now();
  const { items, ...cliente } = datos;
  const detalle = {
    ...cliente,
    modalidad: entregas[datos.entrega].nombre,
    despacho: entregas[datos.entrega].precio,
    prueba,
  };
  const claves = await uploadTempAssets(bucket, codigo, archivos);
  try {
    await db
      .prepare(
        "INSERT INTO pedidos (codigo,clave,creado,estado,total,resumen,archivos,items,expira) VALUES (?,?,?,?,?,?,?,?,?)",
      )
      .bind(
        codigo,
        clave,
        creado,
        prueba ? "prueba" : "pendiente",
        total,
        JSON.stringify(detalle),
        JSON.stringify(claves),
        JSON.stringify(lineas),
        creado + dia,
      )
      .run();
  } catch (e) {
    const previo = await consultar();
    if (previo?.codigo !== codigo) await bucket.delete(claves);
    if (previo)
      return Response.json({
        codigo: previo.codigo,
        total: previo.total,
        prueba: previo.estado === "prueba",
      });
    throw e;
  }
  return Response.json({ codigo, total, prueba }, { status: 201 });
}
async function autenticar(req, secret) {
  if (!secret || secret.length < 32) return null;
  const fecha = req.headers.get("x-fecha") || "",
    firma = req.headers.get("x-firma") || "";
  if (
    !/^\d{13}$/.test(fecha) ||
    Math.abs(Date.now() - Number(fecha)) > 300000 ||
    !/^([a-f\d]{2}){32}$/i.test(firma)
  )
    return null;
  const raw = await req.text(),
    enc = new TextEncoder(),
    key = await crypto.subtle.importKey(
      "raw",
      enc.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
  const valida = await crypto.subtle.verify(
    "HMAC",
    key,
    Uint8Array.from(firma.match(/../g), (v) => parseInt(v, 16)),
    enc.encode(fecha + "." + raw),
  );
  if (!valida) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
async function confirmPaymentWebhook({ db, bucket }, req, secret) {
  const evento = await autenticar(req, secret);
  if (
    !evento ||
    evento.estado !== "pagado" ||
    evento.moneda !== "CLP" ||
    typeof evento.codigo !== "string" ||
    typeof evento.id !== "string" ||
    !evento.id
  )
    return respuesta("Pago sin verificar.", 403);
  const fila = await db
    .prepare("SELECT * FROM pedidos WHERE codigo=?")
    .bind(evento.codigo)
    .first();
  if (
    !fila ||
    fila.total !== evento.total ||
    !["pendiente", "procesando", "pagado"].includes(fila.estado) ||
    (fila.pago && fila.pago !== evento.id)
  )
    return respuesta("Pago inconsistente.", 409);
  if (fila.estado === "pendiente" && fila.expira && fila.expira <= Date.now())
    return respuesta("El pedido venció.", 409);
  if (fila.estado === "pagado") return Response.json({ ok: true });
  const reserva = await db
    .prepare(
      "UPDATE pedidos SET estado='procesando', pago=? WHERE codigo=? AND (estado='pendiente' OR (estado='procesando' AND pago=?))",
    )
    .bind(evento.id, fila.codigo, evento.id)
    .run();
  if (!reserva.meta.changes) return respuesta("Pedido no disponible.", 409);
  const antes = JSON.parse(fila.archivos),
    despues = antes.map((a) => a.replace(/^pendiente\//, "pagado/"));
  for (let i = 0; i < antes.length; i++) {
    const objeto = await bucket.get(antes[i]);
    if (!objeto) return respuesta("Falta un archivo.", 409);
    await bucket.put(despues[i], objeto.body, {
      httpMetadata: objeto.httpMetadata,
    });
  }
  await db
    .prepare(
      "UPDATE pedidos SET estado='pagado',expira=NULL,archivos=? WHERE codigo=? AND pago=?",
    )
    .bind(JSON.stringify(despues), fila.codigo, evento.id)
    .run();
  await bucket.delete(antes);
  return Response.json({ ok: true });
}
async function limpiar({ db, bucket }) {
  const vencidos = await db
    .prepare(
      "SELECT codigo,archivos FROM pedidos WHERE estado IN ('pendiente','prueba','vencido') AND COALESCE(expira,creado+86400000)<=? LIMIT 40",
    )
    .bind(Date.now())
    .all();
  for (const p of vencidos.results) {
    const r = await db
      .prepare(
        "UPDATE pedidos SET estado='vencido' WHERE codigo=? AND estado IN ('pendiente','prueba','vencido')",
      )
      .bind(p.codigo)
      .run();
    if (!r.meta.changes) continue;
    await bucket.delete(JSON.parse(p.archivos));
    await db
      .prepare("DELETE FROM pedidos WHERE codigo=? AND estado='vencido'")
      .bind(p.codigo)
      .run();
  }
}
async function pedidos(req, env, ctx) {
  const ruta = new URL(req.url).pathname;
  if (!env.BUCKET || !env.DB)
    return respuesta("Servicio de pedidos no disponible.", 503);
  const r = { db: env.DB, bucket: env.BUCKET };
  if (req.method !== "POST") return respuesta("Método no permitido.", 405);
  try {
    if (ruta === "/api/pedidos") {
      const res = await createPendingOrder(r, req);
      ctx.waitUntil(limpiar(r));
      return res;
    }
    if (ruta === "/api/pago")
      return await confirmPaymentWebhook(r, req, env.FIRMA_PAGO);
    if (
      ruta === "/api/limpiar" &&
      env.CLAVE_TALLER &&
      req.headers.get("Authorization") === "Bearer " + env.CLAVE_TALLER
    ) {
      await limpiar(r);
      return Response.json({ ok: true });
    }
    if (
      ruta === "/api/taller" &&
      env.CLAVE_TALLER &&
      req.headers.get("Authorization") === "Bearer " + env.CLAVE_TALLER
    ) {
      const { codigo, archivo } = await req.json();
      if (!codigo)
        return Response.json(
          (
            await r.db
              .prepare(
                "SELECT codigo,creado,estado,total FROM pedidos ORDER BY creado DESC LIMIT 100",
              )
              .all()
          ).results,
        );
      const fila = await r.db
        .prepare(
          "SELECT codigo,creado,estado,total,resumen,archivos,items,expira FROM pedidos WHERE codigo=?",
        )
        .bind(codigo)
        .first();
      if (!fila) return respuesta("Pedido inexistente.", 404);
      if (!archivo) return Response.json(fila);
      if (!JSON.parse(fila.archivos).includes(archivo))
        return respuesta("Archivo inexistente.", 404);
      const f = await r.bucket.get(archivo);
      return f
        ? new Response(f.body, {
            headers: {
              "Content-Type": "application/octet-stream",
              "Content-Disposition": "attachment",
              "Cache-Control": "no-store",
            },
          })
        : respuesta("Archivo inexistente.", 404);
    }
    return respuesta("Ruta no disponible.", 404);
  } catch {
    return respuesta(
      "No pudimos completar la operación. Inténtalo nuevamente.",
      503,
    );
  }
}

const portadaHTML="<!doctype html>\n<html lang=\"es-CL\">\n  <head><base href=\"/\"><meta name=\"api-mokka\" content=\"/api/pedidos\">\n    <meta charset=\"utf-8\" />\n    <meta\n      name=\"viewport\"\n      content=\"width=device-width,initial-scale=1,viewport-fit=cover\"\n    />\n    <title>M★kka · Dioramas 3D personalizados</title>\n    <meta\n      name=\"description\"\n      content=\"Dioramas A5 en relieve 3D hechos a mano en Chile. Personaliza tu foto o elige un diseño y recibe dos stickers de regalo.\"\n    />\n    <meta property=\"og:title\" content=\"M★kka · Dioramas 3D personalizados\" />\n    <meta\n      property=\"og:description\"\n      content=\"Dioramas A5 en relieve 3D hechos a mano en Chile. Personaliza tu foto o elige un diseño y recibe dos stickers de regalo.\"\n    />\n    <meta property=\"og:type\" content=\"website\" />\n    <meta property=\"og:locale\" content=\"es_CL\" />\n    <meta name=\"twitter:card\" content=\"summary_large_image\" />\n    <meta name=\"twitter:title\" content=\"M★kka · Dioramas 3D personalizados\" />\n    <meta\n      name=\"twitter:description\"\n      content=\"Dioramas A5 en relieve 3D hechos a mano en Chile. Personaliza tu foto o elige un diseño y recibe dos stickers de regalo.\"\n    />\n    <meta name=\"theme-color\" content=\"#070709\" />\n    <link rel=\"icon\" href=\"img/favicon.svg\" />\n    <link rel=\"stylesheet\" href=\"css/estilos.css\" />\n  </head>\n  <body>\n    <header class=\"cabecera\">\n      <div class=\"envoltura\">\n        <a class=\"marca\" aria-label=\"M★kka · Inicio\" href=\"#/\">\n          <img alt=\"M★kka\" src=\"img/logo-mokka.png\" width=\"145\" height=\"51\" />\n        </a>\n        <nav aria-label=\"Navegación principal\">\n          <a href=\"#/\">Inicio</a>\n          <a href=\"#/catalogo\">Catálogo</a>\n          <a href=\"#/personalizar\">Personalizar 3D</a>\n          <a href=\"#envios-faq\">Envíos y FAQ</a>\n        </nav>\n        <div class=\"utiles\">\n          <button class=\"bolsa\">\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-shopping-bag\" />\n            </svg>\n            <span>Carrito</span>\n            <b>0</b>\n          </button>\n          <button\n            class=\"hamburguesa\"\n            aria-label=\"Abrir menú\"\n            aria-expanded=\"false\"\n          >\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-menu\" />\n            </svg>\n          </button>\n        </div>\n      </div>\n    </header>\n    <button class=\"fondoMenu\" aria-label=\"Ocultar menú\" hidden></button>\n    <main class=\"inicio\">\n      <section class=\"hero\">\n        <div class=\"envoltura\">\n          <div class=\"mensaje\">\n            <div class=\"origen\">\n              <svg viewBox=\"0 0 48 48\" aria-hidden=\"true\" fill=\"currentColor\">\n                <path\n                  d=\"M24 0C26 19 29 22 48 24 29 26 26 29 24 48 22 29 19 26 0 24 19 22 22 19 24 0Z\"\n                ></path>\n              </svg>\n              DIORAMAS ARTESANALES · CHILE\n            </div>\n            <h1>\n              Tu mundo en\n              <br />\n              <em>relieve 3D</em>\n              <svg viewBox=\"0 0 48 48\" aria-hidden=\"true\" fill=\"currentColor\">\n                <path\n                  d=\"M24 0C26 19 29 22 48 24 29 26 26 29 24 48 22 29 19 26 0 24 19 22 22 19 24 0Z\"\n                ></path>\n              </svg>\n            </h1>\n            <p>\n              Convierte tus fotos, ilustraciones y recuerdos en dioramas A5 de\n              cartón piedra negro de 2 mm, con relieve artesanal de 4 mm y\n              laminado en frío satinado.\n            </p>\n            <div class=\"llamadas\">\n              <a class=\"primario\" href=\"#/personalizar\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-box\" />\n                </svg>\n                Personalizar mi diorama 3D\n              </a>\n              <a class=\"secundario\" href=\"#/catalogo\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-layout-grid\" />\n                </svg>\n                Explorar catálogo listo\n              </a>\n            </div>\n            <div class=\"regalo\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-gift\" />\n              </svg>\n              2 stickers de regalo con cada diorama\n            </div>\n          </div>\n          <div class=\"exhibicion\">\n            <div class=\"telon\"></div>\n            <section\n              class=\"escena compacta\"\n              aria-label=\"Visor interactivo del diorama\"\n            >\n              <canvas\n                aria-label=\"Arrastra para girar la pieza, usa dos dedos o la rueda para ajustar el zoom\"\n              ></canvas>\n              <div class=\"cargando\">Preparando el diorama…</div>\n            </section>\n            <div class=\"giro\">\n              <svg\n                xmlns=\"http://www.w3.org/2000/svg\"\n                width=\"24\"\n                height=\"24\"\n                viewBox=\"0 0 24 24\"\n                fill=\"none\"\n                stroke=\"currentColor\"\n                stroke-width=\"2\"\n                stroke-linecap=\"round\"\n                stroke-linejoin=\"round\"\n                class=\"lucide lucide-rotate3d lucide-rotate-3d\"\n                aria-hidden=\"true\"\n              >\n                <path d=\"m15.194 13.707 3.814 1.86-1.86 3.814\"></path>\n                <path d=\"M16.47214 7.52786 A 5 10 0 1 0 13 21.79796\"></path>\n                <path d=\"M21.79796 11 A 10 5 0 1 0 19 15.57071\"></path>\n              </svg>\n              Arrastra para girar\n            </div>\n            <a class=\"obraHero\" href=\"#/catalogo/luna\">\n              <span>\n                <strong>Luna de sakura</strong>\n                <small>Anime · $8.900 CLP</small>\n              </span>\n              <span class=\"verDiseño\">\n                Ver diseño\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-arrow-right\" />\n                </svg>\n              </span>\n            </a>\n            <div class=\"carrusel\">\n              <button aria-label=\"Diseño anterior\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-chevron-left\" />\n                </svg>\n              </button>\n              <button aria-label=\"Diseño siguiente\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-chevron-right\" />\n                </svg>\n              </button>\n            </div>\n          </div>\n        </div>\n      </section>\n      <section class=\"como envoltura\">\n        <h2 class=\"titulo\">\n          <svg viewBox=\"0 0 48 48\" aria-hidden=\"true\" fill=\"currentColor\">\n            <path\n              d=\"M24 0C26 19 29 22 48 24 29 26 26 29 24 48 22 29 19 26 0 24 19 22 22 19 24 0Z\"\n            ></path>\n          </svg>\n          Cómo funciona\n          <svg viewBox=\"0 0 48 48\" aria-hidden=\"true\" fill=\"currentColor\">\n            <path\n              d=\"M24 0C26 19 29 22 48 24 29 26 26 29 24 48 22 29 19 26 0 24 19 22 22 19 24 0Z\"\n            ></path>\n          </svg>\n        </h2>\n        <div class=\"pasosInicio\">\n          <article>\n            <div class=\"medallon\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-image-plus\" />\n              </svg>\n              <b>1</b>\n            </div>\n            <div>\n              <h3>Elige tu diseño</h3>\n              <p>Explora el catálogo o sube tu propia foto.</p>\n            </div>\n          </article>\n          <article>\n            <div class=\"medallon\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-layers\" />\n              </svg>\n              <b>2</b>\n            </div>\n            <div>\n              <h3>Le damos relieve</h3>\n              <p>Montamos las capas a mano para crear 4 mm de relieve.</p>\n            </div>\n          </article>\n          <article>\n            <div class=\"medallon\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-package-open\" />\n              </svg>\n              <b>3</b>\n            </div>\n            <div>\n              <h3>Recibe tu diorama</h3>\n              <p>\n                Recibe tu pieza A5 con dos soportes y dos stickers de regalo.\n              </p>\n            </div>\n          </article>\n        </div>\n      </section>\n      <section class=\"envoltura seleccion\">\n        <div class=\"entre\">\n          <h2 class=\"titulo\">Diseños destacados</h2>\n          <a href=\"#/catalogo\">\n            Ver catálogo completo\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-arrow-right\" />\n            </svg>\n          </a>\n        </div>\n        <div class=\"grilla\"></div>\n      </section>\n      <section class=\"envoltura faq\" id=\"envios-faq\">\n        <div>\n          <h2 class=\"titulo\">Envíos y preguntas frecuentes</h2>\n          <p>\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-ruler\" />\n            </svg>\n            A5 · 14,8 × 21 cm · Vertical u horizontal\n          </p>\n          <p>\n            <svg\n              xmlns=\"http://www.w3.org/2000/svg\"\n              width=\"24\"\n              height=\"24\"\n              viewBox=\"0 0 24 24\"\n              fill=\"none\"\n              stroke=\"currentColor\"\n              stroke-width=\"2\"\n              stroke-linecap=\"round\"\n              stroke-linejoin=\"round\"\n              class=\"lucide lucide-clock3 lucide-clock-3\"\n              aria-hidden=\"true\"\n            >\n              <circle cx=\"12\" cy=\"12\" r=\"10\"></circle>\n              <path d=\"M12 6v6h4\"></path>\n            </svg>\n            Producción en 2 a 4 días hábiles\n          </p>\n          <p>\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-truck\" />\n            </svg>\n            Un despacho por pedido\n          </p>\n          <div class=\"tarifas\"></div>\n        </div>\n        <div>\n          <details>\n            <summary>\n              ¿Puedo usar cualquier foto o ilustración?\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-plus\" />\n              </svg>\n            </summary>\n            <p>\n              Sí. Elige una imagen que tengas autorización para reproducir.\n              Aceptamos JPG, PNG y WEBP de hasta 12 MB. Para imprimir con más\n              detalle, recomendamos al menos 1748 × 2480 píxeles en vertical o\n              las medidas invertidas en horizontal.\n            </p>\n          </details>\n          <details>\n            <summary>\n              ¿Necesito recortar mi foto?\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-plus\" />\n              </svg>\n            </summary>\n            <p>\n              No. En «Solo sube tu foto» puedes ajustar el encuadre. Cuéntanos\n              en los comentarios qué parte quieres destacar y prepararemos el\n              relieve a mano. Si ya tienes un PNG transparente y un fondo, elige\n              «Ajuste manual».\n            </p>\n          </details>\n          <details>\n            <summary>\n              ¿Cómo se sostiene el diorama?\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-plus\" />\n              </svg>\n            </summary>\n            <p>\n              Cada pieza incluye dos soportes ranurados de cartón piedra negro.\n              Encájalos en el borde inferior sobre una superficie plana. Para\n              cuidar el laminado, usa un paño suave y seco.\n            </p>\n          </details>\n          <details>\n            <summary>\n              ¿Cómo se entrega mi pedido?\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-plus\" />\n              </svg>\n            </summary>\n            <p>\n              Los retiros y las entregas en Metro incluyen bolsa de regalo\n              protectora y soportes aparte. Los envíos por CorreosChile o Blue\n              Express van en caja rígida microcorrugada con burbuja. En Arica,\n              Aysén, Magallanes e islas coordinamos el envío por pagar.\n            </p>\n          </details>\n          <details>\n            <summary>\n              ¿Cuándo empieza la producción?\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-plus\" />\n              </svg>\n            </summary>\n            <p>\n              La fabricación comienza al confirmar tu transferencia y tarda de 2\n              a 4 días hábiles. El tiempo de despacho se suma a ese plazo. Para\n              las entregas en Metro se exige el pago completo por adelantado.\n            </p>\n          </details>\n        </div>\n      </section>\n    </main>\n    <footer>\n      <div class=\"envoltura\">\n        <a class=\"marca\" aria-label=\"M★kka · Inicio\" href=\"#/\">\n          <img alt=\"M★kka\" src=\"img/logo-mokka.png\" width=\"145\" height=\"51\" />\n        </a>\n        <div class=\"atajos\">\n          <a href=\"#/\">Inicio</a>\n          <a href=\"#/catalogo\">Catálogo</a>\n          <a href=\"#/personalizar\">Personalizar 3D</a>\n          <a href=\"#envios-faq\">Envíos y FAQ</a>\n        </div>\n        <div class=\"redes\">\n          <button>\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-camera\" />\n            </svg>\n            Instagram\n          </button>\n          <button>\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-message-circle\" />\n            </svg>\n            WhatsApp\n          </button>\n        </div>\n      </div>\n    </footer>\n    <dialog aria-label=\"Contacto\">\n      <button class=\"cerrar\" aria-label=\"Cerrar\">\n        <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n          <use href=\"#i-x\" />\n        </svg>\n      </button>\n      <h2>\n        M★kka en\n        <span></span>\n      </h2>\n      <p>\n        Este canal todavía no está habilitado. Puedes consultar las opciones de\n        envío, los plazos y el cuidado de las piezas aquí.\n      </p>\n      <a class=\"primario\" href=\"#envios-faq\">Ver preguntas frecuentes</a>\n    </dialog>\n    <dialog class=\"drawer\" aria-label=\"Tu carrito\">\n      <div>\n        <div class=\"drawerTop\">\n          <h2>\n            Tu carrito\n            <small>(0)</small>\n          </h2>\n          <button aria-label=\"Cerrar carrito\">\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-x\" />\n            </svg>\n          </button>\n        </div>\n        <p role=\"status\" hidden></p>\n        <div class=\"items\">\n          <div class=\"vacio\">\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-shopping-bag\" />\n            </svg>\n            <h2>Tu carrito está vacío</h2>\n            <p>Elige una obra o crea una con tu foto.</p>\n            <a class=\"primario\" href=\"#/catalogo\">\n              Explorar catálogo\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-chevron-right\" />\n              </svg>\n            </a>\n          </div>\n        </div>\n        <div class=\"drawerPie\">\n          <div>\n            Subtotal\n            <strong></strong>\n          </div>\n          <p class=\"stickersResumen\" hidden></p>\n          <p>Un solo despacho para todo tu pedido.</p>\n          <a class=\"primario\" href=\"#/checkout\">Ir a Entrega y Pago →</a>\n          <button>Seguir comprando</button>\n        </div>\n      </div>\n    </dialog>\n    <dialog class=\"confirmacion\" aria-label=\"Pedido confirmado\"></dialog>\n    <noscript>\n      Activa JavaScript para personalizar tu diorama y utilizar el carrito.\n    </noscript>\n    <!-- Vistas que js/tienda.js monta al navegar -->\n    <template id=\"vista-catalogo\">\n      <main class=\"envoltura catalogo\">\n        <div class=\"intro\">\n          <h1>Catálogo de Dioramas A5</h1>\n          <p>\n            Diseños listos para fabricar con 2 stickers temáticos de regalo.\n          </p>\n          <div class=\"monto\">\n            <span>Lanzamiento</span>\n            $8.900 CLP\n            <del>$10.000</del>\n          </div>\n        </div>\n        <div class=\"barraCatalogo\">\n          <div class=\"filtros\" aria-label=\"Filtrar por categoría\">\n            <button aria-pressed=\"true\" data-cat=\"Todos\">Todos</button>\n            <button aria-pressed=\"false\" data-cat=\"Anime\">Anime</button>\n            <button aria-pressed=\"false\" data-cat=\"Música\">Música</button>\n            <button aria-pressed=\"false\" data-cat=\"Arte\">Arte</button>\n            <button aria-pressed=\"false\" data-cat=\"Regalos\">Regalos</button>\n          </div>\n          <label class=\"buscador\">\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-search\" />\n            </svg>\n            <input\n              type=\"search\"\n              placeholder=\"Buscar diseño o temática…\"\n              aria-label=\"Buscar diseño en el catálogo\"\n              autocomplete=\"off\"\n            />\n            <button\n              type=\"button\"\n              class=\"limpiarBusqueda\"\n              aria-label=\"Limpiar búsqueda\"\n              hidden\n            >\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-x\" />\n              </svg>\n            </button>\n          </label>\n        </div>\n        <div class=\"grilla\"></div>\n        <div class=\"sinResultados\" hidden>\n          <p></p>\n          <button type=\"button\" class=\"secundario\">Ver todos los diseños</button>\n        </div>\n        <a class=\"invitacion\" href=\"#/personalizar\">\n          <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n            <use href=\"#i-box\" />\n          </svg>\n          <span>¿Quieres uno con tu propia foto?</span>\n          Personalízalo en 3D\n          <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n            <use href=\"#i-arrow-right\" />\n          </svg>\n        </a>\n      </main>\n    </template>\n    <template id=\"vista-ficha\">\n      <main class=\"envoltura detalle\">\n        <div class=\"migas\">\n          <a href=\"#/\">Inicio</a>\n          /\n          <a href=\"#/catalogo\">Catálogo</a>\n          /\n          <span></span>\n        </div>\n        <div class=\"ficha\">\n          <section\n            class=\"escena fichaVisor\"\n            aria-label=\"Visor interactivo del diorama\"\n          >\n            <div class=\"piso\"></div>\n            <div class=\"grano\"></div>\n            <button class=\"redondo ampliar\" aria-label=\"Ampliar vista\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-maximize\" />\n              </svg>\n            </button>\n            <canvas\n              aria-label=\"Arrastra para girar la pieza, usa dos dedos o la rueda para ajustar el zoom\"\n            ></canvas>\n            <div class=\"cargando\">Preparando el diorama…</div>\n            <div class=\"zoom\">\n              <button aria-label=\"Acercar\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-zoom-in\" />\n                </svg>\n              </button>\n              <button aria-label=\"Alejar\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-zoom-out\" />\n                </svg>\n              </button>\n              <button title=\"Restablecer vista\" aria-label=\"Restablecer vista\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-rotate-ccw\" />\n                </svg>\n              </button>\n            </div>\n            <div class=\"inferior\">\n              <div class=\"ayudagira\">\n                <svg\n                  xmlns=\"http://www.w3.org/2000/svg\"\n                  width=\"24\"\n                  height=\"24\"\n                  viewBox=\"0 0 24 24\"\n                  fill=\"none\"\n                  stroke=\"currentColor\"\n                  stroke-width=\"2\"\n                  stroke-linecap=\"round\"\n                  stroke-linejoin=\"round\"\n                  class=\"lucide lucide-rotate3d lucide-rotate-3d\"\n                  aria-hidden=\"true\"\n                >\n                  <path d=\"m15.194 13.707 3.814 1.86-1.86 3.814\"></path>\n                  <path d=\"M16.47214 7.52786 A 5 10 0 1 0 13 21.79796\"></path>\n                  <path d=\"M21.79796 11 A 10 5 0 1 0 19 15.57071\"></path>\n                </svg>\n                Arrastra para girar\n                <span>·</span>\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-mouse\" />\n                </svg>\n                Desplaza para acercar\n              </div>\n              <div class=\"camaras\">\n                <button aria-pressed=\"false\" aria-label=\"Frontal\">\n                  <svg\n                    width=\"19\"\n                    height=\"19\"\n                    viewBox=\"0 0 24 24\"\n                    fill=\"none\"\n                    stroke=\"currentColor\"\n                    stroke-width=\"1.55\"\n                    stroke-linejoin=\"round\"\n                    aria-hidden=\"true\"\n                  >\n                    <g>\n                      <rect\n                        x=\"5.5\"\n                        y=\"3\"\n                        width=\"13\"\n                        height=\"18\"\n                        rx=\"1.4\"\n                      ></rect>\n                    </g>\n                  </svg>\n                  <span>Frontal</span>\n                </button>\n                <button aria-pressed=\"true\" aria-label=\"3/4 Izquierdo\">\n                  <svg\n                    width=\"19\"\n                    height=\"19\"\n                    viewBox=\"0 0 24 24\"\n                    fill=\"none\"\n                    stroke=\"currentColor\"\n                    stroke-width=\"1.55\"\n                    stroke-linejoin=\"round\"\n                    aria-hidden=\"true\"\n                  >\n                    <g><path d=\"M5 3l14 3v12L5 21z M8 4v16\"></path></g>\n                  </svg>\n                  <span>3/4 Izquierdo</span>\n                </button>\n                <button aria-pressed=\"false\" aria-label=\"3/4 Derecho\">\n                  <svg\n                    width=\"19\"\n                    height=\"19\"\n                    viewBox=\"0 0 24 24\"\n                    fill=\"none\"\n                    stroke=\"currentColor\"\n                    stroke-width=\"1.55\"\n                    stroke-linejoin=\"round\"\n                    aria-hidden=\"true\"\n                  >\n                    <g transform=\"translate(24 0) scale(-1 1)\">\n                      <path d=\"M5 3l14 3v12L5 21z M8 4v16\"></path>\n                    </g>\n                  </svg>\n                  <span>3/4 Derecho</span>\n                </button>\n                <button aria-pressed=\"false\" aria-label=\"Perfil 3D\">\n                  <svg\n                    width=\"19\"\n                    height=\"19\"\n                    viewBox=\"0 0 24 24\"\n                    fill=\"none\"\n                    stroke=\"currentColor\"\n                    stroke-width=\"1.55\"\n                    stroke-linejoin=\"round\"\n                    aria-hidden=\"true\"\n                  >\n                    <g><path d=\"M9 3v18 M15 3v18\"></path></g>\n                  </svg>\n                  <span>Perfil 3D</span>\n                </button>\n              </div>\n            </div>\n            <div aria-live=\"polite\" class=\"nombreVista\"></div>\n          </section>\n          <section>\n            <span class=\"badge\"></span>\n            <h1></h1>\n            <p class=\"formato\">Formato A5 · 14,8 × 21 cm · Vertical</p>\n            <div class=\"monto\">\n              $8.900\n              <span>CLP</span>\n              <del>$10.000</del>\n              <span class=\"badge\">Lanzamiento</span>\n            </div>\n            <div class=\"regalo\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-gift\" />\n              </svg>\n              Incluye 2 stickers laminados de regalo de esta temática\n            </div>\n            <p class=\"descripcion\"></p>\n            <ul>\n              <li>\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-check\" />\n                </svg>\n                Cartón piedra negro de 2 mm\n              </li>\n              <li>\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-check\" />\n                </svg>\n                Relieve de 4 mm y borde blanco de 0,8 mm\n              </li>\n              <li>\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-check\" />\n                </svg>\n                Laminado en frío satinado\n              </li>\n              <li>\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-check\" />\n                </svg>\n                Dos soportes de base incluidos\n              </li>\n            </ul>\n            <div class=\"unidades\">\n              Cantidad\n              <div class=\"cantidad\">\n                <button\n                  type=\"button\"\n                  aria-label=\"Disminuir cantidad\"\n                  disabled=\"\"\n                >\n                  <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                    <use href=\"#i-minus\" />\n                  </svg>\n                </button>\n                <output>1</output>\n                <button type=\"button\" aria-label=\"Aumentar cantidad\">\n                  <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                    <use href=\"#i-plus\" />\n                  </svg>\n                </button>\n              </div>\n            </div>\n            <button class=\"primario\" disabled=\"\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-shopping-bag\" />\n              </svg>\n              Agregar al carrito\n            </button>\n            <button class=\"secundario\" disabled=\"\">Comprar ahora</button>\n            <p role=\"alert\" class=\"error\" hidden></p>\n            <div class=\"confianzaFicha\">\n              <span>\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-clock\" />\n                </svg>\n                Fabricación 2 a 4 días hábiles\n              </span>\n              <span>\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-truck\" />\n                </svg>\n                Retiro gratis en Santiago Centro · Envíos a todo Chile\n              </span>\n            </div>\n          </section>\n        </div>\n        <h2 class=\"titulo\">También te puede interesar</h2>\n        <div class=\"grilla tres\"></div>\n        <a class=\"invitacion\" href=\"#/personalizar\">\n          <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n            <use href=\"#i-box\" />\n          </svg>\n          <span>¿Quieres uno con tu propia foto?</span>\n          Personalízalo en 3D\n          <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n            <use href=\"#i-arrow-right\" />\n          </svg>\n        </a>\n      </main>\n    </template>\n    <template id=\"vista-personalizar\">\n      <main class=\"taller\">\n        <section\n          class=\"escena configurador\"\n          aria-label=\"Visor interactivo del diorama\"\n        >\n          <div class=\"piso\"></div>\n          <div class=\"grano\"></div>\n          <div class=\"superior\">\n            <div class=\"switch\">\n              <button aria-pressed=\"true\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-box\" />\n                </svg>\n                <span>\n                  Ejemplo 3D\n                  <span class=\"largo\">en relieve</span>\n                </span>\n              </button>\n              <button aria-pressed=\"false\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-image\" />\n                </svg>\n                <span>Mi foto en A5</span>\n              </button>\n            </div>\n          </div>\n          <button class=\"redondo ampliar\" aria-label=\"Ampliar vista\">\n            <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n              <use href=\"#i-maximize\" />\n            </svg>\n          </button>\n          <canvas\n            aria-label=\"Arrastra para girar la pieza, usa dos dedos o la rueda para ajustar el zoom\"\n          ></canvas>\n          <div class=\"cargando\">Preparando el diorama…</div>\n          <div class=\"zoom\">\n            <button aria-label=\"Acercar\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-zoom-in\" />\n              </svg>\n            </button>\n            <button aria-label=\"Alejar\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-zoom-out\" />\n              </svg>\n            </button>\n            <button title=\"Restablecer vista\" aria-label=\"Restablecer vista\">\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-rotate-ccw\" />\n              </svg>\n            </button>\n          </div>\n          <div class=\"inferior\">\n            <div class=\"ayudagira\">\n              <svg\n                xmlns=\"http://www.w3.org/2000/svg\"\n                width=\"24\"\n                height=\"24\"\n                viewBox=\"0 0 24 24\"\n                fill=\"none\"\n                stroke=\"currentColor\"\n                stroke-width=\"2\"\n                stroke-linecap=\"round\"\n                stroke-linejoin=\"round\"\n                class=\"lucide lucide-rotate3d lucide-rotate-3d\"\n                aria-hidden=\"true\"\n              >\n                <path d=\"m15.194 13.707 3.814 1.86-1.86 3.814\"></path>\n                <path d=\"M16.47214 7.52786 A 5 10 0 1 0 13 21.79796\"></path>\n                <path d=\"M21.79796 11 A 10 5 0 1 0 19 15.57071\"></path>\n              </svg>\n              Arrastra para girar\n              <span>·</span>\n              <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                <use href=\"#i-mouse\" />\n              </svg>\n              Desplaza para acercar\n            </div>\n            <div class=\"camaras\">\n              <button aria-pressed=\"false\" aria-label=\"Frontal\">\n                <svg\n                  width=\"19\"\n                  height=\"19\"\n                  viewBox=\"0 0 24 24\"\n                  fill=\"none\"\n                  stroke=\"currentColor\"\n                  stroke-width=\"1.55\"\n                  stroke-linejoin=\"round\"\n                  aria-hidden=\"true\"\n                >\n                  <g>\n                    <rect x=\"5.5\" y=\"3\" width=\"13\" height=\"18\" rx=\"1.4\"></rect>\n                  </g>\n                </svg>\n                <span>Frontal</span>\n              </button>\n              <button aria-pressed=\"true\" aria-label=\"3/4 Izquierdo\">\n                <svg\n                  width=\"19\"\n                  height=\"19\"\n                  viewBox=\"0 0 24 24\"\n                  fill=\"none\"\n                  stroke=\"currentColor\"\n                  stroke-width=\"1.55\"\n                  stroke-linejoin=\"round\"\n                  aria-hidden=\"true\"\n                >\n                  <g><path d=\"M5 3l14 3v12L5 21z M8 4v16\"></path></g>\n                </svg>\n                <span>3/4 Izquierdo</span>\n              </button>\n              <button aria-pressed=\"false\" aria-label=\"3/4 Derecho\">\n                <svg\n                  width=\"19\"\n                  height=\"19\"\n                  viewBox=\"0 0 24 24\"\n                  fill=\"none\"\n                  stroke=\"currentColor\"\n                  stroke-width=\"1.55\"\n                  stroke-linejoin=\"round\"\n                  aria-hidden=\"true\"\n                >\n                  <g transform=\"translate(24 0) scale(-1 1)\">\n                    <path d=\"M5 3l14 3v12L5 21z M8 4v16\"></path>\n                  </g>\n                </svg>\n                <span>3/4 Derecho</span>\n              </button>\n              <button aria-pressed=\"false\" aria-label=\"Perfil 3D\">\n                <svg\n                  width=\"19\"\n                  height=\"19\"\n                  viewBox=\"0 0 24 24\"\n                  fill=\"none\"\n                  stroke=\"currentColor\"\n                  stroke-width=\"1.55\"\n                  stroke-linejoin=\"round\"\n                  aria-hidden=\"true\"\n                >\n                  <g><path d=\"M9 3v18 M15 3v18\"></path></g>\n                </svg>\n                <span>Perfil 3D</span>\n              </button>\n            </div>\n          </div>\n          <div aria-live=\"polite\" class=\"nombreVista\"></div>\n        </section>\n        <aside class=\"panel\">\n          <div class=\"contenido\">\n            <section class=\"producto\">\n              <h1>\n                Personaliza tu diorama\n                <span>A5</span>\n              </h1>\n              <div class=\"precio\">\n                <strong>$10.900</strong>\n                <span>CLP</span>\n                <del>$12.900</del>\n                <span class=\"badge\">Lanzamiento</span>\n              </div>\n              <div class=\"regalo\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-gift\" />\n                </svg>\n                Incluye 2 stickers de regalo de tu diseño\n              </div>\n            </section>\n            <section>\n              <h2>Orientación</h2>\n              <div class=\"orientaciones\">\n                <button aria-pressed=\"true\">\n                  <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                    <use href=\"#i-rectangle-vertical\" />\n                  </svg>\n                  <span>\n                    Vertical\n                    <small>14,8 × 21 cm</small>\n                  </span>\n                  <i>\n                    <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                      <use href=\"#i-check\" />\n                    </svg>\n                  </i>\n                </button>\n                <button aria-pressed=\"false\">\n                  <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                    <use href=\"#i-rectangle-horizontal\" />\n                  </svg>\n                  <span>\n                    Horizontal\n                    <small>21 × 14,8 cm</small>\n                  </span>\n                  <i></i>\n                </button>\n              </div>\n              <p class=\"nota\">\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-info\" />\n                </svg>\n                Tu imagen se adapta al tamaño real A5 de 14,8 × 21 cm.\n              </p>\n            </section>\n            <section class=\"personaliza\">\n              <h2>Personalización</h2>\n              <div class=\"tabs\">\n                <button aria-pressed=\"true\">\n                  <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                    <use href=\"#i-image\" />\n                  </svg>\n                  Solo sube tu foto\n                </button>\n                <button aria-pressed=\"false\">\n                  <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                    <use href=\"#i-layers\" />\n                  </svg>\n                  Ajuste manual\n                </button>\n              </div>\n              <section id=\"foto\"></section>\n              <div id=\"encuadre\" class=\"ajuste recuadre\" hidden></div>\n              <section class=\"manual\" hidden>\n                <p>\n                  Usa un fondo completo y un PNG transparente. Solo puedes mover\n                  el recorte.\n                </p>\n                <div id=\"fondo\"></div>\n                <div id=\"frente\"></div>\n                <button class=\"secundario\" id=\"ejemplo\">\n                  Cargar ejemplo de 2 capas\n                </button>\n                <div class=\"ajuste\" id=\"ajustes\" hidden></div>\n              </section>\n              <details class=\"proceso\" open=\"\">\n                <summary>\n                  Cómo transformamos tu foto\n                  <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                    <use href=\"#i-chevron-down\" />\n                  </svg>\n                </summary>\n                <div class=\"pasos\">\n                  <div>\n                    <div class=\"muestra muestra0\">\n                      <img src=\"img/demo/fondo.webp\" alt=\"Fondo limpio\" />\n                    </div>\n                    <span>Fondo limpio</span>\n                    <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                      <use href=\"#i-chevron-right\" />\n                    </svg>\n                  </div>\n                  <div>\n                    <div class=\"muestra muestra1\">\n                      <img src=\"img/demo/recorte.webp\" alt=\"Recorte PNG\" />\n                    </div>\n                    <span>Recorte PNG</span>\n                    <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                      <use href=\"#i-chevron-right\" />\n                    </svg>\n                  </div>\n                  <div>\n                    <div class=\"muestra muestra2\">\n                      <img src=\"img/demo/pieza.webp\" alt=\"Relieve 3D\" />\n                    </div>\n                    <span>Relieve 3D</span>\n                  </div>\n                </div>\n                <p>\n                  No necesitas recortar nada. Nuestro equipo separa el fondo,\n                  limpia los bordes y prepara el relieve de 4 mm a mano antes de\n                  fabricar.\n                </p>\n              </details>\n            </section>\n          </div>\n          <div class=\"piepanel\">\n            <div role=\"alert\" class=\"error\" hidden></div>\n            <div class=\"comprarPersonal\">\n              <button class=\"primario\" disabled=\"\">Preparando…</button>\n              <button disabled=\"\">\n                Ir directo a pagar\n                <svg class=\"lucide\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">\n                  <use href=\"#i-arrow-right\" />\n                </svg>\n              </button>\n            </div>\n          </div>\n        </aside>\n      </main>\n    </template>\n    <template id=\"vista-checkout\">\n      <main class=\"checkout\">\n        <section class=\"resumen\">\n          <button type=\"button\" class=\"volver\">‹ Editar carrito</button>\n          <h1>Resumen del pedido</h1>\n          <div id=\"lineas\"></div>\n          <div class=\"regalo\"></div>\n          <p class=\"plazo\">\n            Producción artesanal de 2 a 4 días hábiles desde la confirmación del\n            pago, más el tiempo de despacho.\n          </p>\n          <div class=\"cuenta\" aria-live=\"polite\"></div>\n        </section>\n        <form novalidate>\n          <h1>Entrega y pago</h1>\n          <p class=\"prueba\" hidden></p>\n          <fieldset>\n            <legend>Elige tu entrega</legend>\n            <div id=\"envios\"></div>\n            <div id=\"estaciones\"></div>\n            <h2>Datos de contacto</h2>\n            <div class=\"campos\" id=\"contacto\"></div>\n            <div id=\"despacho\" hidden>\n              <h2>Datos de despacho</h2>\n              <div class=\"campos\"></div>\n            </div>\n            <div id=\"comentarios\"></div>\n          </fieldset>\n          <p role=\"alert\" hidden class=\"error\"></p>\n          <p class=\"carritoAviso\"></p>\n          <p class=\"totalmovil\">\n            Total a pagar\n            <strong></strong>\n          </p>\n          <button class=\"primario\" type=\"submit\">\n            Confirmar pedido y ver datos de pago\n          </button>\n        </form>\n      </main>\n    </template>\n    <svg\n      xmlns=\"http://www.w3.org/2000/svg\"\n      aria-hidden=\"true\"\n      width=\"0\"\n      height=\"0\"\n      style=\"position: absolute\"\n    >\n      <defs>\n        <symbol id=\"i-scan\" viewBox=\"0 0 24 24\">\n          <path d=\"M3 7V5a2 2 0 0 1 2-2h2\"></path>\n          <path d=\"M17 3h2a2 2 0 0 1 2 2v2\"></path>\n          <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"></path>\n          <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"></path>\n        </symbol>\n        <symbol id=\"i-train-front\" viewBox=\"0 0 24 24\">\n          <path d=\"M8 3.1V7a4 4 0 0 0 8 0V3.1\"></path>\n          <path d=\"m9 15-1-1\"></path>\n          <path d=\"m15 15 1-1\"></path>\n          <path\n            d=\"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z\"\n          ></path>\n          <path d=\"m8 19-2 3\"></path>\n          <path d=\"m16 19 2 3\"></path>\n        </symbol>\n        <symbol id=\"i-house\" viewBox=\"0 0 24 24\">\n          <path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"></path>\n          <path\n            d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"\n          ></path>\n        </symbol>\n        <symbol id=\"i-minimize\" viewBox=\"0 0 24 24\">\n          <path d=\"M8 3v3a2 2 0 0 1-2 2H3\"></path>\n          <path d=\"M21 8h-3a2 2 0 0 1-2-2V3\"></path>\n          <path d=\"M3 16h3a2 2 0 0 1 2 2v3\"></path>\n          <path d=\"M16 21v-3a2 2 0 0 1 2-2h3\"></path>\n        </symbol>\n        <symbol id=\"i-circle-alert\" viewBox=\"0 0 24 24\">\n          <circle cx=\"12\" cy=\"12\" r=\"10\"></circle>\n          <line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"></line>\n          <line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"></line>\n        </symbol>\n        <symbol id=\"i-package\" viewBox=\"0 0 24 24\">\n          <path\n            d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"\n          ></path>\n          <path d=\"M12 22V12\"></path>\n          <polyline points=\"3.29 7 12 12 20.71 7\"></polyline>\n          <path d=\"m7.5 4.27 9 5.15\"></path>\n        </symbol>\n        <symbol id=\"i-download\" viewBox=\"0 0 24 24\">\n          <path d=\"M12 15V3\"></path>\n          <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"></path>\n          <path d=\"m7 10 5 5 5-5\"></path>\n        </symbol>\n        <symbol id=\"i-layers\" viewBox=\"0 0 24 24\">\n          <path\n            d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"\n          ></path>\n          <path\n            d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"\n          ></path>\n          <path\n            d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"\n          ></path>\n        </symbol>\n        <symbol id=\"i-check\" viewBox=\"0 0 24 24\">\n          <path d=\"M20 6 9 17l-5-5\"></path>\n        </symbol>\n        <symbol id=\"i-gift\" viewBox=\"0 0 24 24\">\n          <path d=\"M12 7v14\"></path>\n          <path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"></path>\n          <path\n            d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\"\n          ></path>\n          <rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\"></rect>\n        </symbol>\n        <symbol id=\"i-truck\" viewBox=\"0 0 24 24\">\n          <path\n            d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"\n          ></path>\n          <path d=\"M15 18H9\"></path>\n          <path\n            d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\"\n          ></path>\n          <circle cx=\"17\" cy=\"18\" r=\"2\"></circle>\n          <circle cx=\"7\" cy=\"18\" r=\"2\"></circle>\n        </symbol>\n        <symbol id=\"i-image\" viewBox=\"0 0 24 24\">\n          <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"></rect>\n          <circle cx=\"9\" cy=\"9\" r=\"2\"></circle>\n          <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"></path>\n        </symbol>\n        <symbol id=\"i-cloud-upload\" viewBox=\"0 0 24 24\">\n          <path d=\"M12 13v8\"></path>\n          <path\n            d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"\n          ></path>\n          <path d=\"m8 17 4-4 4 4\"></path>\n        </symbol>\n        <symbol id=\"i-zoom-in\" viewBox=\"0 0 24 24\">\n          <circle cx=\"11\" cy=\"11\" r=\"8\"></circle>\n          <line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"></line>\n          <line x1=\"11\" x2=\"11\" y1=\"8\" y2=\"14\"></line>\n          <line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"></line>\n        </symbol>\n        <symbol id=\"i-zoom-out\" viewBox=\"0 0 24 24\">\n          <circle cx=\"11\" cy=\"11\" r=\"8\"></circle>\n          <line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"></line>\n          <line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"></line>\n        </symbol>\n        <symbol id=\"i-shopping-bag\" viewBox=\"0 0 24 24\">\n          <path d=\"M16 10a4 4 0 0 1-8 0\"></path>\n          <path d=\"M3.103 6.034h17.794\"></path>\n          <path\n            d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\"\n          ></path>\n        </symbol>\n        <symbol id=\"i-menu\" viewBox=\"0 0 24 24\">\n          <path d=\"M4 5h16\"></path>\n          <path d=\"M4 12h16\"></path>\n          <path d=\"M4 19h16\"></path>\n        </symbol>\n        <symbol id=\"i-box\" viewBox=\"0 0 24 24\">\n          <path\n            d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\"\n          ></path>\n          <path d=\"m3.3 7 8.7 5 8.7-5\"></path>\n          <path d=\"M12 22V12\"></path>\n        </symbol>\n        <symbol id=\"i-layout-grid\" viewBox=\"0 0 24 24\">\n          <rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"></rect>\n          <rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"></rect>\n          <rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"></rect>\n          <rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"></rect>\n        </symbol>\n        <symbol id=\"i-chevron-left\" viewBox=\"0 0 24 24\">\n          <path d=\"m15 18-6-6 6-6\"></path>\n        </symbol>\n        <symbol id=\"i-chevron-right\" viewBox=\"0 0 24 24\">\n          <path d=\"m9 18 6-6-6-6\"></path>\n        </symbol>\n        <symbol id=\"i-image-plus\" viewBox=\"0 0 24 24\">\n          <path d=\"M16 5h6\"></path>\n          <path d=\"M19 2v6\"></path>\n          <path\n            d=\"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5\"\n          ></path>\n          <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"></path>\n          <circle cx=\"9\" cy=\"9\" r=\"2\"></circle>\n        </symbol>\n        <symbol id=\"i-package-open\" viewBox=\"0 0 24 24\">\n          <path d=\"M12 22v-9\"></path>\n          <path\n            d=\"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z\"\n          ></path>\n          <path\n            d=\"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13\"\n          ></path>\n          <path\n            d=\"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z\"\n          ></path>\n        </symbol>\n        <symbol id=\"i-arrow-right\" viewBox=\"0 0 24 24\">\n          <path d=\"M5 12h14\"></path>\n          <path d=\"m12 5 7 7-7 7\"></path>\n        </symbol>\n        <symbol id=\"i-ruler\" viewBox=\"0 0 24 24\">\n          <path\n            d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z\"\n          ></path>\n          <path d=\"m14.5 12.5 2-2\"></path>\n          <path d=\"m11.5 9.5 2-2\"></path>\n          <path d=\"m8.5 6.5 2-2\"></path>\n          <path d=\"m17.5 15.5 2-2\"></path>\n        </symbol>\n        <symbol id=\"i-plus\" viewBox=\"0 0 24 24\">\n          <path d=\"M5 12h14\"></path>\n          <path d=\"M12 5v14\"></path>\n        </symbol>\n        <symbol id=\"i-camera\" viewBox=\"0 0 24 24\">\n          <path\n            d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"\n          ></path>\n          <circle cx=\"12\" cy=\"13\" r=\"3\"></circle>\n        </symbol>\n        <symbol id=\"i-message-circle\" viewBox=\"0 0 24 24\">\n          <path\n            d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"\n          ></path>\n        </symbol>\n        <symbol id=\"i-x\" viewBox=\"0 0 24 24\">\n          <path d=\"M18 6 6 18\"></path>\n          <path d=\"m6 6 12 12\"></path>\n        </symbol>\n        <symbol id=\"i-maximize\" viewBox=\"0 0 24 24\">\n          <path d=\"M8 3H5a2 2 0 0 0-2 2v3\"></path>\n          <path d=\"M21 8V5a2 2 0 0 0-2-2h-3\"></path>\n          <path d=\"M3 16v3a2 2 0 0 0 2 2h3\"></path>\n          <path d=\"M16 21h3a2 2 0 0 0 2-2v-3\"></path>\n        </symbol>\n        <symbol id=\"i-rotate-ccw\" viewBox=\"0 0 24 24\">\n          <path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"></path>\n          <path d=\"M3 3v5h5\"></path>\n        </symbol>\n        <symbol id=\"i-mouse\" viewBox=\"0 0 24 24\">\n          <rect x=\"5\" y=\"2\" width=\"14\" height=\"20\" rx=\"7\"></rect>\n          <path d=\"M12 6v4\"></path>\n        </symbol>\n        <symbol id=\"i-minus\" viewBox=\"0 0 24 24\">\n          <path d=\"M5 12h14\"></path>\n        </symbol>\n        <symbol id=\"i-rectangle-vertical\" viewBox=\"0 0 24 24\">\n          <rect width=\"12\" height=\"20\" x=\"6\" y=\"2\" rx=\"2\"></rect>\n        </symbol>\n        <symbol id=\"i-rectangle-horizontal\" viewBox=\"0 0 24 24\">\n          <rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"></rect>\n        </symbol>\n        <symbol id=\"i-info\" viewBox=\"0 0 24 24\">\n          <circle cx=\"12\" cy=\"12\" r=\"10\"></circle>\n          <path d=\"M12 16v-4\"></path>\n          <path d=\"M12 8h.01\"></path>\n        </symbol>\n        <symbol id=\"i-chevron-down\" viewBox=\"0 0 24 24\">\n          <path d=\"m6 9 6 6 6-6\"></path>\n        </symbol>\n        <symbol id=\"i-trash-2\" viewBox=\"0 0 24 24\">\n          <path d=\"M3 6h18\"></path>\n          <path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\"></path>\n          <path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\"></path>\n          <line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\"></line>\n          <line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\"></line>\n        </symbol>\n        <symbol id=\"i-search\" viewBox=\"0 0 24 24\">\n          <circle cx=\"11\" cy=\"11\" r=\"8\"></circle>\n          <path d=\"m21 21-4.3-4.3\"></path>\n        </symbol>\n        <symbol id=\"i-copy\" viewBox=\"0 0 24 24\">\n          <rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"></rect>\n          <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"></path>\n        </symbol>\n        <symbol id=\"i-clock\" viewBox=\"0 0 24 24\">\n          <circle cx=\"12\" cy=\"12\" r=\"10\"></circle>\n          <polyline points=\"12 6 12 12 16 14\"></polyline>\n        </symbol>\n      </defs>\n    </svg>\n    <!-- Scripts clásicos en orden de carga. El último inicia la tienda. -->\n    <script src=\"js/datos.js\"></script>\n    <script src=\"js/validacion.js\"></script>\n    <script src=\"js/imagenes.js\"></script>\n    <script src=\"js/three.min.js\"></script>\n    <script src=\"js/motor.js\"></script>\n    <script src=\"js/visor.js\"></script>\n    <script src=\"js/carrito.js\"></script>\n    <script src=\"js/personalizar.js\"></script>\n    <script src=\"js/pago.js\"></script>\n    <script src=\"js/tienda.js\"></script>\n  </body>\n</html>\n";
// Punto de entrada del Worker. La interfaz y los recursos públicos se sirven por separado.
export default {
  async fetch(req, env, ctx) {
    const ruta = new URL(req.url).pathname;
    if (ruta.startsWith("/api/")) return pedidos(req, env, ctx);
    if (!["GET", "HEAD"].includes(req.method))
      return new Response(null, { status: 405 });
    if (/^\/(?:img|css|js|fuentes|licencias)\//.test(ruta) && env.ASSETS)
      return env.ASSETS.fetch(req);
    const pagina = ruta.replace(/\/+$/, "") || "/";
    const existe =
      ["/", "/index.html", "/catalogo", "/personalizar", "/checkout"].includes(
        pagina,
      ) || CATALOGO.some((o) => pagina === "/catalogo/" + o.id);
    return new Response(req.method === "HEAD" ? null : portadaHTML, {
      status: existe ? 200 : 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
      },
    });
  },
};
