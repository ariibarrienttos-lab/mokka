// Firebase Web Modular SDK (CDN ESM) bridge for M★kka zero-build storefront & Admin Panel
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";

const ADMIN_EMAIL = "arii.barrienttos@gmail.com";

export const OperationType = Object.freeze({
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
});

let app = null;
let auth = null;
let db = null;
let googleProvider = null;
let configured = false;
let currentUser = null;
let authReady = false;
const authListeners = new Set();

function handleFirestoreError(error, operationType, path) {
  const user = auth?.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo:
        user?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function isAdminUser(user = currentUser) {
  return Boolean(
    user &&
      user.emailVerified === true &&
      typeof user.email === "string" &&
      user.email.toLowerCase() === ADMIN_EMAIL,
  );
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

async function initFirebase() {
  try {
    const res = await fetch("/firebase-applet-config.json", { cache: "no-store" });
    if (!res.ok) return false;
    const cfg = await res.json();
    if (!cfg?.apiKey || !cfg?.projectId || !cfg?.firestoreDatabaseId) return false;

    app = getApps().length ? getApp() : initializeApp(cfg);
    auth = getAuth(app);
    db = getFirestore(app, cfg.firestoreDatabaseId);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: "select_account" });
    configured = true;

    if (typeof window !== "undefined") {
      testConnection();
    }

    await new Promise((resolve) => {
      let settled = false;
      onAuthStateChanged(auth, (user) => {
        currentUser = user;
        authReady = true;
        authListeners.forEach((cb) => {
          try {
            cb({ user, authReady: true, isAdmin: isAdminUser(user) });
          } catch {
            // isolate listener errors
          }
        });
        if (!settled) {
          settled = true;
          resolve();
        }
      });
    });

    return true;
  } catch (err) {
    console.warn("Firebase no disponible en este entorno:", err?.message || err);
    authReady = true;
    return false;
  }
}

/**
 * Compresses an image File/Blob into a crisp WebP/JPEG/PNG data URL strictly bounded
 * below maxChars so every OrderAsset document stays comfortably below Firestore's 1 MiB limit.
 */
async function compressBlobToDataUrl(blob, { preserveAlpha = false, maxDim = 1080, maxChars = 410000 } = {}) {
  if (!blob) return null;
  if (typeof blob === "string" && blob.startsWith("data:image/")) {
    return blob.length <= maxChars ? blob : null;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(blob);
  } catch {
    // Fallback via FileReader if bitmap decoding fails
    return await new Promise((resolve) => {
      const fr = new FileReader();
      fr.onload = () => {
        const str = typeof fr.result === "string" ? fr.result : "";
        resolve(str.length <= maxChars ? str : null);
      };
      fr.onerror = () => resolve(null);
      fr.readAsDataURL(blob);
    });
  }

  try {
    let scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height, 1));
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const mimeOrder = preserveAlpha
      ? ["image/webp", "image/png"]
      : ["image/webp", "image/jpeg"];

    for (let attempt = 0; attempt < 5; attempt++) {
      const w = Math.max(64, Math.round(bitmap.width * scale));
      const h = Math.max(64, Math.round(bitmap.height * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      if (!preserveAlpha) {
        ctx.fillStyle = "#0a0a0d";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(bitmap, 0, 0, w, h);

      const qualities = [0.84, 0.72, 0.6];
      for (const mime of mimeOrder) {
        for (const q of qualities) {
          const url = canvas.toDataURL(mime, q);
          if (
            url.startsWith("data:image/") &&
            url.length <= maxChars &&
            (mime === "image/png" || url.startsWith(`data:${mime};base64,`))
          ) {
            const actualMime = url.slice(5, url.indexOf(";"));
            return { dataUrl: url, mime: actualMime };
          }
        }
      }
      scale *= 0.72;
    }
    return null;
  } finally {
    bitmap.close?.();
  }
}

async function loadPublicCatalog() {
  if (!db) return null;
  const path = "products";
  try {
    const q = query(
      collection(db, path),
      where("activo", "==", true),
      limit(100),
    );
    const snap = await getDocs(q);
    if (snap.empty) return [];
    const list = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99));
    window.aplicarCatalogoRemoto?.(list);
    return list;
  } catch (err) {
    console.warn("No se pudo cargar catálogo remoto:", err?.message || err);
    return null;
  }
}

async function loadStoreSettings() {
  if (!db) return null;
  const path = "settings/store";
  try {
    const snap = await getDoc(doc(db, "settings", "store"));
    if (!snap.exists()) return null;
    const data = snap.data();
    window.aplicarConfiguracionRemota?.(data);
    return data;
  } catch (err) {
    console.warn("No se pudo cargar configuración remota:", err?.message || err);
    return null;
  }
}

async function createOrderWithAssets(orderPayload, assetsPayload = []) {
  if (!db) throw new Error("Base de datos no conectada.");
  const orderId = String(orderPayload.codigo || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!orderId) throw new Error("Código de pedido inválido.");

  const orderPath = `orders/${orderId}`;
  const docData = {
    codigo: String(orderPayload.codigo).slice(0, 40),
    estado: "pendiente",
    metodoPago: orderPayload.metodoPago || "transferencia",
    nombre: String(orderPayload.nombre || "").slice(0, 180),
    correo: String(orderPayload.correo || "").slice(0, 180),
    telefono: String(orderPayload.telefono || "").slice(0, 30),
    comentarios: String(orderPayload.comentarios || "").slice(0, 800),
    entrega: Number(orderPayload.entrega) || 0,
    estacion: String(orderPayload.estacion || "").slice(0, 180),
    region: String(orderPayload.region || "").slice(0, 120),
    comuna: String(orderPayload.comuna || "").slice(0, 100),
    direccion: String(orderPayload.direccion || "").slice(0, 180),
    rut: String(orderPayload.rut || "").slice(0, 20),
    subtotal: Math.round(Number(orderPayload.subtotal) || 0),
    costoEnvio: Math.round(Number(orderPayload.costoEnvio) || 0),
    total: Math.round(Number(orderPayload.total) || 0),
    items: (orderPayload.items || []).slice(0, 25),
    totalAssets: Math.min(50, assetsPayload.length),
    prueba: Boolean(orderPayload.prueba),
    notaAdmin: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, "orders", orderId), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, orderPath);
  }

  let savedAssets = 0;
  for (let idx = 0; idx < Math.min(assetsPayload.length, 40); idx++) {
    const asset = assetsPayload[idx];
    const assetId = `asset_${idx + 1}_${asset.rol}`;
    const assetPath = `orders/${orderId}/assets/${assetId}`;
    try {
      await setDoc(doc(db, "orders", orderId, "assets", assetId), {
        orderId,
        itemId: String(asset.itemId || "general").slice(0, 64),
        itemNombre: String(asset.itemNombre || "Archivo").slice(0, 120),
        rol: asset.rol,
        mime: asset.mime,
        nombreArchivo: String(asset.nombreArchivo || `${asset.rol}.webp`).slice(0, 160),
        dataUrl: asset.dataUrl,
        createdAt: serverTimestamp(),
      });
      savedAssets += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, assetPath);
    }
  }

  return { orderId, codigo: docData.codigo, total: docData.total, savedAssets };
}

// --- Admin Panel Operations ---

async function adminListOrders(maxCount = 80) {
  if (!db || !isAdminUser()) throw new Error("Acceso restringido al administrador.");
  const path = "orders";
  try {
    const q = query(
      collection(db, path),
      orderBy("createdAt", "desc"),
      limit(maxCount),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function adminGetOrderAssets(orderId) {
  if (!db || !isAdminUser()) throw new Error("Acceso restringido al administrador.");
  const path = `orders/${orderId}/assets`;
  try {
    const q = query(collection(db, "orders", orderId, "assets"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function adminUpdateOrder(orderId, { estado, notaAdmin }) {
  if (!db || !isAdminUser()) throw new Error("Acceso restringido al administrador.");
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, "orders", orderId), {
      estado,
      notaAdmin: String(notaAdmin || "").slice(0, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function adminDeleteOrder(orderId) {
  if (!db || !isAdminUser()) throw new Error("Acceso restringido al administrador.");
  const assets = await adminGetOrderAssets(orderId);
  for (const a of assets) {
    try {
      await deleteDoc(doc(db, "orders", orderId, "assets", a.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}/assets/${a.id}`);
    }
  }
  try {
    await deleteDoc(doc(db, "orders", orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
  }
}

async function adminListAllProducts() {
  if (!db || !isAdminUser()) throw new Error("Acceso restringido al administrador.");
  const path = "products";
  try {
    const q = query(collection(db, path), limit(120));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function adminSaveProduct(prod, isNew = false) {
  if (!db || !isAdminUser()) throw new Error("Acceso restringido al administrador.");
  const id = String(prod.id || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  if (!id || id.length < 2) throw new Error("El identificador del producto debe tener al menos 2 caracteres.");

  const path = `products/${id}`;
  const cleanContenido = Array.isArray(prod.contenidoKit)
    ? prod.contenidoKit
        .map((s) => String(s).trim().slice(0, 160))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  const baseFields = {
    nombre: String(prod.nombre || "").trim().slice(0, 120),
    tipo: prod.tipo || "kit",
    categoria: prod.categoria || "Bandas",
    descripcion: String(prod.descripcion || "").trim().slice(0, 600),
    precio: Math.max(500, Math.round(Number(prod.precio) || 0)),
    normal: Math.max(500, Math.round(Number(prod.normal) || Number(prod.precio) || 0)),
    horizontal: Boolean(prod.horizontal),
    imagen: String(prod.imagen || "").trim().slice(0, 350000),
    fondo: String(prod.fondo || "").trim().slice(0, 500),
    frente: String(prod.frente || "").trim().slice(0, 500),
    contenidoKit: cleanContenido,
    personalizable: Boolean(prod.personalizable),
    activo: prod.activo !== false,
    destacado: Boolean(prod.destacado),
    orden: Math.max(0, Math.min(9999, Math.round(Number(prod.orden) || 0))),
    stickersRegalo: Math.max(0, Math.min(50, Math.round(Number(prod.stickersRegalo) || 0))),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, "products", id);
    if (isNew) {
      await setDoc(ref, {
        id,
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, baseFields);
    }
    await loadPublicCatalog();
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

async function adminDeleteProduct(productId) {
  if (!db || !isAdminUser()) throw new Error("Acceso restringido al administrador.");
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, "products", productId));
    await loadPublicCatalog();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function adminSeedInitialCatalog(defaultList = []) {
  if (!db || !isAdminUser()) throw new Error("Acceso restringido al administrador.");
  const existing = await adminListAllProducts();
  const existingIds = new Set(existing.map((p) => p.id));
  let created = 0;
  for (let i = 0; i < defaultList.length; i++) {
    const p = defaultList[i];
    if (existingIds.has(p.id)) continue;
    await adminSaveProduct({ ...p, orden: i + 1 }, true);
    created += 1;
  }
  await loadPublicCatalog();
  return created;
}

async function adminSaveSettings(settingsObj) {
  if (!db || !isAdminUser()) throw new Error("Acceso restringido al administrador.");
  const path = "settings/store";
  const payload = {
    nombre: String(settingsObj.nombre || "M★kka").trim().slice(0, 80),
    comuna: String(settingsObj.comuna || "Santiago Centro").trim().slice(0, 100),
    metro: (settingsObj.metro || [])
      .map((s) => String(s).trim().slice(0, 160))
      .filter(Boolean)
      .slice(0, 10),
    whatsapp: String(settingsObj.whatsapp || "").replace(/\D/g, "").slice(0, 20),
    instagram: String(settingsObj.instagram || "").trim().slice(0, 80),
    banco: (settingsObj.banco || [])
      .map((s) => String(s).trim().slice(0, 160))
      .filter(Boolean)
      .slice(0, 8),
    mercadoPagoUrl: String(settingsObj.mercadoPagoUrl || "").trim().slice(0, 300),
    mercadoPagoAlias: String(settingsObj.mercadoPagoAlias || "").trim().slice(0, 120),
    webpayActivo: Boolean(settingsObj.webpayActivo),
    webpayNota: String(settingsObj.webpayNota || "").trim().slice(0, 240),
    modoPruebaManual: Boolean(settingsObj.modoPruebaManual),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, "settings", "store"), payload);
    window.aplicarConfiguracionRemota?.(payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function signInGoogle() {
  if (!auth || !googleProvider) throw new Error("Firebase Auth no está inicializado.");
  const cred = await signInWithPopup(auth, googleProvider);
  currentUser = cred.user;
  return cred.user;
}

async function signOutUser() {
  if (!auth) return;
  await signOut(auth);
  currentUser = null;
}

function onAuthChange(cb) {
  authListeners.add(cb);
  if (authReady) {
    cb({ user: currentUser, authReady: true, isAdmin: isAdminUser(currentUser) });
  }
  return () => authListeners.delete(cb);
}

const readyPromise = initFirebase().then(async (ok) => {
  if (ok) {
    await Promise.all([loadPublicCatalog(), loadStoreSettings()]);
  }
  return ok;
});

window.MokkaDB = {
  ADMIN_EMAIL,
  ready: readyPromise,
  isConfigured: () => configured,
  getUser: () => currentUser,
  isAdminUser,
  onAuthChange,
  signInGoogle,
  signOutUser,
  compressBlobToDataUrl,
  loadPublicCatalog,
  loadStoreSettings,
  createOrderWithAssets,
  adminListOrders,
  adminGetOrderAssets,
  adminUpdateOrder,
  adminDeleteOrder,
  adminListAllProducts,
  adminSaveProduct,
  adminDeleteProduct,
  adminSeedInitialCatalog,
  adminSaveSettings,
};
