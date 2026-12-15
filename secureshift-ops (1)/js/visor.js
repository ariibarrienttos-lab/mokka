"use strict";
// Cada página utiliza un solo visor. Salir de ella libera su cámara y sus texturas.
function crearVisor(escena) {
  const canvas = $("canvas", escena),
    portada = escena.classList.contains("compacta");
  const botones = $$(".camaras button", escena),
    nombre = $(".nombreVista", escena),
    aviso = $(".cargando", escena);
  let motor,
    fin = false,
    temporizador,
    version = 0,
    modelo,
    preparado = false;
  function estado(i) {
    botones.forEach((b, n) => b.setAttribute("aria-pressed", String(i === n)));
  }
  function elegir(i) {
    motor?.vista(i);
    nombre.textContent = botones[i].getAttribute("aria-label");
    nombre.classList.add("mostrar");
    clearTimeout(temporizador);
    temporizador = setTimeout(() => nombre.classList.remove("mostrar"), 1500);
  }
  function ampliar() {
    const grande = escena.classList.toggle("grande");
    document.body.classList.toggle("ampliado", grande);
    const btn = $(".ampliar", escena);
    btn.innerHTML = icono(grande ? "minimize" : "maximize");
    btn.setAttribute(
      "aria-label",
      grande ? "Cerrar vista ampliada" : "Ampliar vista",
    );
  }
  function atajosTeclado(e) {
    if (document.querySelector("dialog[open]")) return;
    if (
      e.key === "Escape" &&
      escena.classList.contains("grande")
    ) {
      ampliar();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (["1", "2", "3", "4"].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (botones[idx]) elegir(idx);
    } else if (e.key === "+" || e.key === "=") {
      canvas.dispatchEvent(
        new WheelEvent("wheel", { deltaY: -240, cancelable: true }),
      );
    } else if (e.key === "-") {
      canvas.dispatchEvent(
        new WheelEvent("wheel", { deltaY: 240, cancelable: true }),
      );
    } else if (e.key === "0") {
      elegir(1);
    }
  }
  if (!portada) {
    $(".ampliar", escena).onclick = ampliar;
    window.addEventListener("keydown", atajosTeclado);
    botones.forEach((b, i) => (b.onclick = () => elegir(i)));
    $$(".zoom button", escena).forEach(
      (b, i) =>
        (b.onclick = () =>
          i === 2
            ? elegir(1)
            : canvas.dispatchEvent(
                new WheelEvent("wheel", {
                  deltaY: i ? 240 : -240,
                  cancelable: true,
                }),
              )),
    );
  }
  function mostrar(m) {
    if (fin) return;
    try {
      if (!motor) motor = iniciar(canvas, estado, portada);
      motor.actualizar(m);
      modelo = m;
      preparado = true;
      aviso.hidden = true;
    } catch (e) {
      error(
        "No se pudo mostrar el diseño. Intenta otra imagen o recarga la página.",
      );
      console.warn(e);
    }
  }
  function error(mensaje) {
    aviso.hidden = false;
    aviso.textContent = mensaje;
    preparado = false;
  }
  async function obra(o) {
    const actual = ++version;
    preparado = false;
    aviso.hidden = false;
    aviso.textContent = "Preparando el diorama…";
    try {
      const [fondo, frente] = await Promise.all([
        leer(o.fondo),
        leer(o.frente),
      ]);
      if (!fin && actual === version)
        mostrar({
          fondo,
          frente,
          horizontal: o.horizontal,
          ajuste: ajusteInicial,
        });
    } catch {
      if (actual === version)
        error(
          "No pudimos cargar este diseño. Revisa la conexión y recarga la página.",
        );
    }
    return preparado;
  }
  async function capturar() {
    if (!preparado || fin || !modelo)
      throw Error("Espera a que se cargue la vista previa.");
    const url = motor.captura();
    // La captura se convierte en un Blob local sin subir nada al servidor.
    const bin = atob(url.split(",")[1]),
      b = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) b[k] = bin.charCodeAt(k);
    const vista = new Blob([b], { type: "image/png" }),
      img = new Image();
    img.src = url;
    await img.decode();
    const g = lienzo(240, 240);
    g.imageSmoothingQuality = "high";
    g.drawImage(img, 0, 0, 240, 240);
    return { vista, mini: g.canvas.toDataURL("image/webp", 0.87) };
  }
  function cerrar() {
    fin = true;
    clearTimeout(temporizador);
    window.removeEventListener("keydown", atajosTeclado);
    document.body.classList.remove("ampliado");
    motor?.cerrar();
    motor = null;
    modelo = null;
  }
  return { mostrar, obra, capturar, cerrar };
}
