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
  mercadoPagoUrl: "",
  mercadoPagoAlias: "",
  webpayActivo: false,
  webpayNota:
    "Pago con débito o crédito vía Webpay Plus / link seguro. Se activa al confirmar el pedido o conectar tu pasarela.",
  modoPruebaManual: false,
  get modoPrueba() {
    if (this.modoPruebaManual) return true;
    return (
      !/^569\d{8}$/.test(this.whatsapp) ||
      (!this.banco.some((v) => v.trim()) && !this.mercadoPagoUrl.trim()) ||
      !this.comuna.trim() ||
      !this.metro.length ||
      !this.metro.every((m) => m.trim())
    );
  },
};

const esModoPrueba = () => tienda.modoPrueba;
// Alias histórico mantenido para compatibilidad
let demo = tienda.modoPrueba;

// Precios base en pesos chilenos.
const precioCatalogo = 8900,
  normalCatalogo = 10000;
const precio = 10900,
  normalPersonalizado = 12900;

const TIPOS_PRODUCTO = {
  diorama: "Diorama 3D",
  kit: "Kit / Pack",
  stickers: "Stickers",
  carta: "Cartas",
};

const CATEGORIAS_CATALOGO = [
  "Todos",
  "Bandas",
  "Anime",
  "Música",
  "Arte",
  "Regalos",
  "Personalizado",
];

const METODOS_PAGO = [
  {
    id: "transferencia",
    nombre: "Transferencia bancaria",
    etiqueta: "0% comisión",
    icono: "landmark",
    resumen:
      "Transfiere directo a nuestra cuenta y adjunta tu comprobante aquí o por WhatsApp.",
  },
  {
    id: "mercadopago",
    nombre: "Mercado Pago · Código QR",
    etiqueta: "QR / Link",
    icono: "qr-code",
    resumen:
      "Escanea el código QR o abre el enlace oficial de Mercado Pago con saldo o tarjeta.",
  },
  {
    id: "tarjeta",
    nombre: "Tarjeta Débito / Crédito",
    etiqueta: "Webpay",
    icono: "credit-card",
    resumen:
      "Paga con tarjeta de débito o crédito mediante pasarela Webpay / enlace de cobro.",
  },
];

const ESTADOS_PEDIDO = {
  pendiente: { label: "Pendiente de pago", tono: "pendiente" },
  pagado: { label: "Pagado", tono: "pagado" },
  produccion: { label: "En producción", tono: "produccion" },
  enviado: { label: "Enviado", tono: "enviado" },
  entregado: { label: "Entregado", tono: "entregado" },
  cancelado: { label: "Cancelado", tono: "cancelado" },
};

function obra(id, nombre, categoria, descripcion, horizontal = false) {
  return {
    id,
    nombre,
    tipo: "diorama",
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
    contenidoKit: [],
    personalizable: false,
    activo: true,
    destacado: true,
    stickersRegalo: 2,
  };
}

function pack({
  id,
  nombre,
  tipo = "kit",
  categoria,
  descripcion,
  precio: p,
  normal,
  imagen,
  contenidoKit = [],
  personalizable = true,
  destacado = true,
  stickersRegalo = 2,
}) {
  return {
    id,
    nombre,
    tipo,
    categoria,
    descripcion,
    horizontal: false,
    precio: p,
    normal,
    imagen,
    fondo: "",
    frente: "",
    contenidoKit,
    personalizable,
    activo: true,
    destacado,
    stickersRegalo,
  };
}

const CATALOGO_BASE = [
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
  pack({
    id: "kit-banda",
    nombre: "Kit Fan Banda & Rock",
    tipo: "kit",
    categoria: "Bandas",
    descripcion:
      "Pack completo para fans de bandas y conciertos: combina un diorama 3D A5, dos cartas coleccionables con borde plateado y cuatro stickers troquelados.",
    precio: 14900,
    normal: 18500,
    imagen: "img/kits/kit-banda.jpg",
    contenidoKit: [
      "1 Diorama A5 en relieve 3D (de tu banda o artista favorito)",
      "2 Cartas coleccionables laminadas con borde plateado",
      "4 Stickers de vinilo laminado troquelado",
      "Caja rígida negra lista para regalar",
    ],
    personalizable: true,
    destacado: true,
    stickersRegalo: 4,
  }),
  pack({
    id: "kit-anime",
    nombre: "Kit Coleccionista Anime",
    tipo: "kit",
    categoria: "Anime",
    descripcion:
      "El set ideal para tu estantería anime: diorama A5 en relieve, cartas coleccionables con acabado satinado y stickers temáticos hechos a mano.",
    precio: 14900,
    normal: 18500,
    imagen: "img/kits/kit-anime.jpg",
    contenidoKit: [
      "1 Diorama A5 3D (diseño de catálogo o personaje a pedido)",
      "2 Cartas coleccionables laminadas de 300 g",
      "4 Stickers laminados troquelados",
      "Dos soportes de cartón piedra negro y empaque protector",
    ],
    personalizable: true,
    destacado: true,
    stickersRegalo: 4,
  }),
  pack({
    id: "kit-personalizado",
    nombre: "Kit Fan Personalizado",
    tipo: "kit",
    categoria: "Personalizado",
    descripcion:
      "Arma tu pack 100 % a medida de cualquier banda, anime, serie, pareja o mascota. Sube tus imágenes aquí y preparamos cada pieza a mano.",
    precio: 16900,
    normal: 20900,
    imagen: "img/kits/kit-custom.jpg",
    contenidoKit: [
      "1 Diorama A5 en relieve 3D con tu propia imagen",
      "4 Cartas personalizadas con tus fotos o portadas",
      "6 Stickers laminados troquelados de tu temática",
      "Caja de presentación negra con cinta satinada",
    ],
    personalizable: true,
    destacado: true,
    stickersRegalo: 6,
  }),
  pack({
    id: "pack-cartas",
    nombre: "Set 4 Cartas Personalizadas",
    tipo: "carta",
    categoria: "Bandas",
    descripcion:
      "Cuatro cartas de colección impresas en papel fotográfico grueso con borde plateado y laminado en frío. Perfectas para bandas, conciertos o anime.",
    precio: 5900,
    normal: 7500,
    imagen: "img/kits/pack-cartas.jpg",
    contenidoKit: [
      "4 Cartas formato colección (6,3 × 8,8 cm)",
      "Papel grueso 300 g + laminado satinado protector",
      "Sube tus fotos o indícanos la banda/personaje",
    ],
    personalizable: true,
    destacado: true,
    stickersRegalo: 1,
  }),
  pack({
    id: "pack-stickers",
    nombre: "Pack 8 Stickers Laminados",
    tipo: "stickers",
    categoria: "Regalos",
    descripcion:
      "Ocho stickers troquelados con borde blanco nítido y laminado resistente a salpicaduras. Ideales para notebooks, fundas, guitarras o libretas.",
    precio: 4500,
    normal: 5900,
    imagen: "img/kits/pack-stickers.jpg",
    contenidoKit: [
      "8 Stickers troquelados (5 a 7 cm aprox.)",
      "Laminado en frío satinado anti-rayaduras",
      "Temática mixta Bandas/Anime o con tus imágenes",
    ],
    personalizable: true,
    destacado: false,
    stickersRegalo: 0,
  }),
];

const CATALOGO = CATALOGO_BASE.map((p, idx) => ({ ...p, orden: idx + 1 }));

const buscar = (id) => CATALOGO.find((p) => p.id === id);
const esDiorama3D = (p) =>
  Boolean(p && (p.tipo || "diorama") === "diorama" && p.fondo && p.frente);
const etiquetaTipo = (tipo) => TIPOS_PRODUCTO[tipo] || "Diorama 3D";

function urlSeguraImagen(u) {
  if (typeof u !== "string") return "";
  const s = u.trim();
  if (!s) return "";
  if (
    s.startsWith("img/") ||
    s.startsWith("/img/") ||
    /^https?:\/\//i.test(s) ||
    /^data:image\/(webp|jpeg|png);base64,/.test(s)
  ) {
    return s;
  }
  return "";
}

function urlSeguraExterna(u) {
  if (typeof u !== "string") return "";
  const s = u.trim();
  if (/^https:\/\//i.test(s)) return s;
  return "";
}

function aplicarCatalogoRemoto(remotos) {
  if (!Array.isArray(remotos) || !remotos.length) return;
  const limpios = remotos
    .filter((p) => p && p.id && p.nombre && p.activo !== false)
    .map((p) => ({
      id: String(p.id),
      nombre: String(p.nombre),
      tipo: TIPOS_PRODUCTO[p.tipo] ? p.tipo : "diorama",
      categoria: String(p.categoria || "Arte"),
      descripcion: String(p.descripcion || ""),
      horizontal: Boolean(p.horizontal),
      precio: Number(p.precio) || precioCatalogo,
      normal: Number(p.normal) || Number(p.precio) || normalCatalogo,
      imagen: urlSeguraImagen(p.imagen) || "img/kits/kit-custom.jpg",
      fondo: urlSeguraImagen(p.fondo),
      frente: urlSeguraImagen(p.frente),
      contenidoKit: Array.isArray(p.contenidoKit) ? p.contenidoKit : [],
      personalizable: Boolean(p.personalizable),
      activo: true,
      destacado: Boolean(p.destacado),
      orden: Number(p.orden) || 99,
      stickersRegalo: Number.isFinite(Number(p.stickersRegalo))
        ? Number(p.stickersRegalo)
        : 2,
    }));
  if (!limpios.length) return;
  CATALOGO.splice(0, CATALOGO.length, ...limpios);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mokka:catalogo-actualizado"));
  }
}

function aplicarConfiguracionRemota(cfg) {
  if (!cfg || typeof cfg !== "object") return;
  if (typeof cfg.nombre === "string" && cfg.nombre.trim())
    tienda.nombre = cfg.nombre.trim();
  if (typeof cfg.comuna === "string" && cfg.comuna.trim())
    tienda.comuna = cfg.comuna.trim();
  if (Array.isArray(cfg.metro) && cfg.metro.length)
    tienda.metro = cfg.metro.filter((s) => typeof s === "string" && s.trim());
  if (typeof cfg.whatsapp === "string") tienda.whatsapp = cfg.whatsapp.trim();
  if (typeof cfg.instagram === "string")
    tienda.instagram = cfg.instagram.trim();
  if (Array.isArray(cfg.banco))
    tienda.banco = cfg.banco.filter((s) => typeof s === "string" && s.trim());
  if (typeof cfg.mercadoPagoUrl === "string")
    tienda.mercadoPagoUrl = urlSeguraExterna(cfg.mercadoPagoUrl);
  if (typeof cfg.mercadoPagoAlias === "string")
    tienda.mercadoPagoAlias = cfg.mercadoPagoAlias.trim();
  if (typeof cfg.webpayActivo === "boolean")
    tienda.webpayActivo = cfg.webpayActivo;
  if (typeof cfg.webpayNota === "string" && cfg.webpayNota.trim())
    tienda.webpayNota = cfg.webpayNota.trim();
  if (typeof cfg.modoPruebaManual === "boolean")
    tienda.modoPruebaManual = cfg.modoPruebaManual;
  demo = tienda.modoPrueba;
  entregas[0].info =
    "Sector " +
    tienda.comuna +
    ". Recibirás la dirección al confirmar el pago. Incluye empaque protector.";
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mokka:config-actualizada"));
  }
}

if (typeof window !== "undefined") {
  window.aplicarCatalogoRemoto = aplicarCatalogoRemoto;
  window.aplicarConfiguracionRemota = aplicarConfiguracionRemota;
}

const centro = { zoom: 100, x: 0, y: 0 };
const entregas = [
  {
    nombre: "Retiro en punto fijo",
    precio: 0,
    info:
      "Sector " +
      tienda.comuna +
      ". Recibirás la dirección al confirmar el pago. Incluye empaque protector y soportes aparte.",
  },
  {
    nombre: "Entrega en estación de Metro",
    precio: 1500,
    info: "Bolsa de regalo y soportes aparte. Horarios fijos. Requiere pago del 100 % por adelantado.",
  },
  {
    nombre: "Envío Región Metropolitana",
    precio: 3000,
    info: "A domicilio por CorreosChile o Blue Express, en caja rígida microcorrugada con burbuja protectora.",
  },
  {
    nombre: "Envío a regiones",
    precio: 4000,
    info: "A domicilio o sucursal por CorreosChile o Blue Express en caja rígida con burbuja protectora. Arica, Aysén, Magallanes e islas se coordinan por pagar.",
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
const tipoItem = (i) => {
  if (i.producto === "personalizado") return modo(i.manual);
  const p = buscar(i.producto);
  if (!p) return "Diseño de catálogo";
  if (p.tipo === "diorama") return "Diorama de catálogo";
  return etiquetaTipo(p.tipo) + (i.conImagen ? " · Con tu imagen" : "");
};
const valor = (i) => buscar(i.producto)?.precio ?? precio;
const stickersDeItem = (i) => {
  if (i.producto === "personalizado") return 2 * i.cantidad;
  const p = buscar(i.producto);
  const base = Number.isFinite(Number(p?.stickersRegalo))
    ? Number(p.stickersRegalo)
    : 2;
  return base * i.cantidad;
};
const totalStickers = (items) =>
  items.reduce((s, i) => s + stickersDeItem(i), 0);
const subtotal = (items) =>
  items.reduce((s, i) => s + valor(i) * i.cantidad, 0);
const unidades = (items) => items.reduce((s, i) => s + i.cantidad, 0);
