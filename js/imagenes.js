"use strict";
const DEMO_ASSETS = {
  backgroundUrl: "img/demo/fondo.webp",
  foregroundPngUrl: "img/demo/recorte.webp",
  productUrl: "img/demo/pieza.webp",
};

function lienzo(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c.getContext("2d", { willReadFrequently: true });
}
function respaldo(fondo) {
  const g = lienzo(740, 1050);
  if (fondo) {
    const grad = g.createLinearGradient(0, 0, 700, 1000);
    grad.addColorStop(0, "#11122b");
    grad.addColorStop(0.55, "#9a7198");
    grad.addColorStop(1, "#f6b989");
    g.fillStyle = grad;
    g.fillRect(0, 0, 740, 1050);
    g.fillStyle = "#fff9ef";
    for (let i = 1; i < 300; i++)
      g.fillRect((i * 371.23) % 740, (i * i * 9) % 875, 2, 2);
    g.beginPath();
    g.arc(390, 420, 207, 0, 7);
    g.fill();
  } else {
    for (let j = 0; j < 4; j++) {
      g.fillStyle = ["#85648b", "#59476e", "#302943", "#141729"][j];
      g.beginPath();
      g.moveTo(0, 1050);
      for (let x = 0; x <= 740; x++)
        g.lineTo(
          x,
          530 +
            j * 117 +
            Math.sin(x * 0.012 + j * 4) * 95 +
            Math.cos(x * 0.056) * 13,
        );
      g.lineTo(740, 1050);
      g.fill();
    }
  }
  return g.canvas.toDataURL();
}
async function leer(url, file) {
  const img = new Image();
  img.src = recurso(url);
  await img.decode();
  return { img, url, file };
}
async function ejemplo() {
  return Promise.all(
    [DEMO_ASSETS.backgroundUrl, DEMO_ASSETS.foregroundPngUrl].map((v, i) =>
      leer(v).catch(() => leer(respaldo(!i))),
    ),
  );
}
async function abrir(file, png) {
  if (file.size > 12 * 1024 ** 2)
    throw Error("El máximo es 12 MB. Prueba con una copia más liviana.");
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer()),
    sig = String.fromCharCode(...b);
  const esPng = sig.startsWith("\x89PNG\r\n\x1a\n");
  if (png && !esPng)
    throw Error("Para el recorte elige un PNG con fondo transparente.");
  if (
    !esPng &&
    !(b[0] === 255 && b[1] === 216 && b[2] === 255) &&
    !(sig.startsWith("RIFF") && sig.endsWith("WEBP"))
  )
    throw Error("Elige una imagen JPG, PNG o WEBP.");
  const url = URL.createObjectURL(file);
  try {
    const f = await leer(url, file).catch(() => {
      throw Error("No pudimos abrir la imagen. Prueba con otro archivo.");
    });
    const { naturalWidth: w, naturalHeight: h } = f.img;
    if (w * h > 42000000 || Math.max(w, h) > 16000)
      throw Error(
        "La imagen es demasiado grande. Exporta una copia de hasta 42 megapíxeles.",
      );
    if (png) {
      const k = Math.min(1, 2048 / Math.max(w, h)),
        g = lienzo(Math.max(1, w * k), Math.max(1, h * k));
      g.drawImage(f.img, 0, 0, g.canvas.width, g.canvas.height);
      const a = g.getImageData(0, 0, g.canvas.width, g.canvas.height).data;
      let hueco = false,
        tinta = false;
      for (let i = 3; i < a.length; i += 4) {
        if (a[i] < 30) hueco = true;
        if (a[i] > 128) tinta = true;
        if (hueco && tinta) break;
      }
      if (!hueco || !tinta)
        throw Error(
          "Necesitamos un PNG con un recorte visible y fondo transparente.",
        );
    }
    return f;
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}
function encajar(g, img, cover, encuadre = { zoom: 100, x: 0, y: 0 }) {
  const { width: w, height: h } = g.canvas,
    k = (cover ? Math.max : Math.min)(
      w / img.naturalWidth,
      h / img.naturalHeight,
    );
  const z = cover ? encuadre.zoom / 100 : 1,
    x = img.naturalWidth * k * z,
    y = img.naturalHeight * k * z;
  g.imageSmoothingQuality = "high";
  g.drawImage(
    img,
    (w - x) / 2 + (cover ? (encuadre.x * (x - w)) / 200 : 0),
    (h - y) / 2 + (cover ? (encuadre.y * (y - h)) / 200 : 0),
    x,
    y,
  );
}
// Distancia horizontal al píxel opaco más cercano, seguida de dilatación circular vertical.
function troquel(img, w, h, escala) {
  const ppm = Math.min(10, 2048 / Math.max(w, h)) * escala;
  const g = lienzo(w * ppm, h * ppm),
    { width: W, height: H } = g.canvas;
  encajar(g, img, false);
  const pixels = g.getImageData(0, 0, W, H),
    a = pixels.data,
    r = (0.8 * ppm) / escala,
    R = Math.ceil(r);
  const dist = new Uint8Array(W * H),
    mascara = lienzo(W, H),
    datos = mascara.createImageData(W, H);
  let centro = Infinity,
    ancla = [0, 0];
  for (let y = 0; y < H; y++) {
    let d = R + 1;
    for (let x = 0, i = y * W; x < W; x++, i++) {
      const opaco = a[i * 4 + 3] >= 115;
      d = opaco ? 0 : Math.min(R + 1, d + 1);
      dist[i] = d;
      if (opaco) {
        const p = (x - W / 2) ** 2 + (y - H / 2) ** 2;
        if (p < centro) {
          centro = p;
          ancla = [x / W - 0.5, 0.5 - y / H];
        }
      }
    }
    d = R + 1;
    for (let x = W - 1, i = y * W + x; x >= 0; x--, i--)
      dist[i] = Math.min(dist[i], (d = dist[i] === 0 ? 0 : d + 1));
  }
  for (let i = 0; i < W * H; i++) {
    let ok = dist[i] <= r;
    for (let j = 1; !ok && j <= R; j++) {
      const s = Math.min(dist[i - j * W] ?? 255, dist[i + j * W] ?? 255);
      ok = s * s + j * j <= r * r;
    }
    const t = i * 4;
    if (ok && dist[i]) a[t] = a[t + 1] = a[t + 2] = 255;
    a[t + 3] = ok ? 255 : 0;
    datos.data[t] = datos.data[t + 1] = datos.data[t + 2] = ok ? 255 : 0;
    datos.data[t + 3] = 255;
  }
  mascara.putImageData(datos, 0, 0);
  g.putImageData(pixels, 0, 0);
  const negro = lienzo(W, H);
  negro.drawImage(g.canvas, 0, 0);
  negro.globalCompositeOperation = "source-in";
  negro.fillStyle = "#0F0F12";
  negro.fillRect(0, 0, W, H);
  return { cara: g.canvas, molde: mascara.canvas, negro: negro.canvas, ancla };
}
