import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

function loadStoreLogic() {
  const ctx = vm.createContext({
    Math,
    Number,
    String,
    Array,
    Object,
    Set,
    Error,
    RegExp,
    JSON,
  });
  const datos = fs.readFileSync("js/datos.js", "utf8");
  const validacion = fs.readFileSync("js/validacion.js", "utf8");
  vm.runInContext(datos, ctx, { filename: "js/datos.js" });
  vm.runInContext(validacion, ctx, { filename: "js/validacion.js" });

  // Extract pure catalog search helpers from js/tienda.js without DOM boot
  const tiendaSrc = fs.readFileSync("js/tienda.js", "utf8");
  const normMatch = tiendaSrc.match(
    /function normalizarBusqueda[\s\S]*?^}\nfunction filtrarCatalogo[\s\S]*?^}/m,
  );
  assert.ok(normMatch, "Expected catalog search helpers in js/tienda.js");
  vm.runInContext(normMatch[0], ctx, { filename: "js/tienda-search.js" });
  return vm.runInContext(
    "({ dinero, rutTexto, rutValido, telefono, limitar, CATALOGO, subtotal, totalStickers, precioCatalogo, rm, validarPedido, filtrarCatalogo, esDiorama3D, METODOS_PAGO, urlSeguraExterna })",
    ctx,
  );
}

const store = loadStoreLogic();

test("dinero formats Chilean pesos with dot separators", () => {
  assert.equal(store.dinero(0), "$0");
  assert.equal(store.dinero(8900), "$8.900");
  assert.equal(store.dinero(14900), "$14.900");
  assert.equal(store.dinero(1234567), "$1.234.567");
});

test("rutTexto and rutValido validate real Chilean RUT check digits", () => {
  assert.equal(store.rutTexto("123456785"), "12.345.678-5");
  assert.equal(store.rutValido("12.345.678-5"), true);
  assert.equal(store.rutValido("12.345.678-9"), false);
  assert.equal(store.rutValido("11.111.111-1"), true);
  assert.equal(store.rutValido("1.234"), false);
});

test("telefono normalizes Chilean mobile numbers to +56 9 XXXX XXXX", () => {
  assert.equal(store.telefono("98765432"), "+56 9 9876 5432");
  assert.equal(store.telefono("+56 9 12345678"), "+56 9 1234 5678");
  assert.equal(store.telefono("56987654321"), "+56 9 8765 4321");
});

test("limitar clamps layer translation strictly within scale bounds", () => {
  const locked = store.limitar(false, { escala: 100, x: 50, y: -50 });
  assert.equal(locked.x + 0, 0);
  assert.equal(locked.y + 0, 0);

  const half = store.limitar(false, { escala: 50, x: 999, y: -999 });
  assert.equal(half.x, 37);
  assert.equal(half.y, -52.5);
});

test("filtrarCatalogo filters by product type, category (including Bandas), and accent-insensitive query", () => {
  const all = store.filtrarCatalogo(store.CATALOGO, "Todos", "", "todos");
  assert.equal(all.length, store.CATALOGO.length);

  const kitsOnly = store.filtrarCatalogo(store.CATALOGO, "Todos", "", "kits-all");
  assert.equal(kitsOnly.length, 5);
  assert.ok(kitsOnly.every((p) => p.tipo !== "diorama"));

  const bandas = store.filtrarCatalogo(store.CATALOGO, "Bandas", "", "todos");
  assert.ok(bandas.length >= 2);

  // Accent-insensitive search ("dragon" matches "Dragón de otoño")
  const dragon = store.filtrarCatalogo(store.CATALOGO, "Todos", "dragon", "todos");
  assert.equal(dragon.length, 1);
  assert.equal(dragon[0].id, "dragon");

  // Search inside kit contents ("cartas" matches kit & card packs)
  const cartas = store.filtrarCatalogo(store.CATALOGO, "Todos", "cartas", "kits-all");
  assert.ok(cartas.length >= 3);
});

test("validarPedido accepts Kits with custom notes & payment methods, and rejects invalid payment or RUT", () => {
  const dioramaItem = {
    id: "11111111-2222-4333-8444-555555555555",
    producto: "luna",
    cantidad: 1,
    horizontal: false,
    manual: false,
    ejemplo: false,
    ajuste: { escala: 100, x: 0, y: 0 },
    encuadre: { zoom: 100, x: 0, y: 0 },
  };
  const kitItem = {
    id: "22222222-3333-4444-8555-666666666666",
    producto: "kit-banda",
    cantidad: 2,
    horizontal: false,
    manual: false,
    ejemplo: false,
    ajuste: { escala: 100, x: 0, y: 0 },
    encuadre: { zoom: 100, x: 0, y: 0 },
    notaPersonal: "Banda: Arctic Monkeys",
    conImagen: true,
  };

  const ok = store.validarPedido({
    entrega: 0,
    metodoPago: "mercadopago",
    nombre: "Camila Rojas",
    telefono: "+56 9 8765 4321",
    correo: "camila@ejemplo.cl",
    comentarios: "Para regalo",
    items: [dioramaItem, kitItem],
  });
  assert.equal(ok.items.length, 2);
  assert.equal(ok.metodoPago, "mercadopago");
  assert.equal(ok.items[1].notaPersonal, "Banda: Arctic Monkeys");
  assert.equal(store.subtotal(ok.items), 8900 + 14900 * 2);
  assert.equal(store.totalStickers(ok.items), 2 + 4 * 2);

  // Rejects invalid payment method
  assert.throws(
    () =>
      store.validarPedido({
        entrega: 0,
        metodoPago: "cripto",
        nombre: "Camila Rojas",
        telefono: "+56 9 8765 4321",
        correo: "camila@ejemplo.cl",
        items: [kitItem],
      }),
    (err) => err.campo === "metodoPago",
  );

  // Rejects invalid RUT when shipping (entrega: 2)
  assert.throws(
    () =>
      store.validarPedido({
        entrega: 2,
        metodoPago: "transferencia",
        nombre: "Camila Rojas",
        telefono: "+56 9 8765 4321",
        correo: "camila@ejemplo.cl",
        rut: "12.345.678-9",
        region: store.rm,
        comuna: "Providencia",
        direccion: "Av Providencia 1234",
        items: [dioramaItem],
      }),
    (err) => err.campo === "rut",
  );
});

test("urlSeguraExterna blocks javascript: and http: schemes while allowing https:", () => {
  assert.equal(store.urlSeguraExterna("https://link.mercadopago.cl/mokka"), "https://link.mercadopago.cl/mokka");
  assert.equal(store.urlSeguraExterna("javascript:alert(1)"), "");
  assert.equal(store.urlSeguraExterna("http://insecure.example.com"), "");
});
