"use strict";
const { OrbitControls, CSS3DObject, CSS3DRenderer, PerspectiveCamera, Scene } =
  T;
// Todas las dimensiones se expresan en milímetros y en coordenadas de la placa.
const zImpresion = 4.05;
function cartonTrasero(ancho, alto, mate) {
  const carton = new T.BoxGeometry(ancho, alto, 2);
  // La cara de papel ocupa Z=0. Se retira el plano coincidente de la caja.
  carton.groups = carton.groups.filter((g) => g.materialIndex !== 4);
  const trasera = new T.Mesh(carton, Array(6).fill(mate));
  trasera.position.z = -1;
  trasera.castShadow = true;
  return trasera;
}

function cartonRecorte(geo, map) {
  const carbon = new T.MeshBasicMaterial({
    map,
    alphaTest: 0.5,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    side: T.DoubleSide,
  });
  const bloque = new T.InstancedMesh(geo, carbon, 18);
  const matriz = new T.Matrix4();
  for (let i = 0; i < bloque.count; i++) {
    const z = 3.95 - (1.45 * i) / (bloque.count - 1);
    bloque.setMatrixAt(i, matriz.makeTranslation(0, 0, z));
  }
  bloque.renderOrder = 2;
  return bloque;
}

const vistas = [0, -26, 26, 82];
const rad = Math.PI / 180;
const ranura = [
  [-45, 0],
  [22, 0],
  [22, 17],
  [18, 21],
  [11, 15],
  [1, 15],
  [1, 11],
  [-1.2, 11],
  [-6.5, 55],
  [-12, 55],
  [-32, 14],
  [-45, 8],
];
function liberar(grupo) {
  const recursos = new Set();
  grupo.traverse((m) => {
    if (m instanceof T.Mesh) {
      if (m instanceof T.InstancedMesh) recursos.add(m);
      recursos.add(m.geometry);
      for (const mat of [m.material, m.customDepthMaterial]
        .flat()
        .filter(Boolean)) {
        recursos.add(mat);
        for (const t of [mat.map, mat.alphaMap, mat.bumpMap])
          if (t) recursos.add(t);
      }
    }
  });
  recursos.forEach((r) => r.dispose());
  grupo.clear();
}
function detectarSoftwareGl(gl) {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const nombre = ext
      ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
    return /SwiftShader|llvmpipe|Software|Mesa|Microsoft Basic/i.test(
      String(nombre || ""),
    );
  } catch {
    return false;
  }
}
function iniciar(canvas, cambio, portada = false) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return compatible(canvas, cambio, portada);
  const softwareGl = detectarSoftwareGl(gl);
  const render = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: !softwareGl,
    preserveDrawingBuffer: true,
  });
  render.outputColorSpace = T.SRGBColorSpace;
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFSoftShadowMap;
  const escena = new T.Scene(),
    cam = new T.PerspectiveCamera(26, 1, 30, 1700),
    orbita = new OrbitControls(cam, canvas);
  orbita.enablePan = false;
  orbita.enableZoom = !portada;
  orbita.enableDamping = true;
  orbita.dampingFactor = 0.12;
  orbita.rotateSpeed = 0.67;
  orbita.zoomSpeed = 0.55;
  orbita.minPolarAngle = 36 * rad;
  orbita.maxPolarAngle = 89 * rad;
  const principal = new T.DirectionalLight(0xfffcf8, 2.02);
  principal.position.set(175, 470, 310);
  principal.castShadow = true;
  Object.assign(principal.shadow.camera, {
    left: -175,
    right: 175,
    top: 175,
    bottom: -175,
    near: 1,
    far: 1100,
  });
  principal.shadow.camera.updateProjectionMatrix();
  const mapaSombra = softwareGl ? 1024 : 2048;
  principal.shadow.mapSize.set(mapaSombra, mapaSombra);
  principal.shadow.radius = 4.5;
  principal.shadow.bias = -0.00014;
  principal.shadow.normalBias = 0.08;
  const frontal = new T.DirectionalLight(0xffffff, 0.28);
  frontal.position.set(0, 28, 310);
  escena.add(frontal);
  const borde = new T.DirectionalLight(0xd5e3ff, 3.15);
  borde.position.set(-190, 190, -300);
  const relleno = new T.DirectionalLight(0xf3f6ff, 0.72);
  relleno.position.set(-200, 130, 190);
  escena.add(
    principal,
    principal.target,
    borde,
    relleno,
    new T.HemisphereLight(0xffffff, 0xd4d7e3, 1.42),
  );
  const mundo = new T.Group(),
    placa = new T.Group(),
    capa = new T.Group();
  escena.add(mundo);
  let w = 148,
    h = 210,
    base = 550,
    modelo,
    ultima = 1,
    anim = 0,
    frame = 0,
    reloj = 0,
    interactuando = false,
    ultimoEstadoCam = "";
  function textura(l, color = true) {
    const t = new T.CanvasTexture(l);
    if (color) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = softwareGl
      ? 1
      : Math.min(8, render.capabilities.getMaxAnisotropy());
    return t;
  }
  function satinado(l, recorte = false) {
    return new T.MeshPhysicalMaterial({
      map: textura(l),
      roughness: 0.32,
      clearcoat: 0.34,
      clearcoatRoughness: 0.34,
      specularIntensity: 0.3,
      alphaTest: recorte ? 0.5 : 0,
      transparent: false,
      depthWrite: true,
      depthTest: true,
      side: T.FrontSide,
    });
  }
  function malla(padre, geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    padre.add(m);
    return m;
  }
  let superficie;
  function fondo(f, encuadre) {
    liberar(mundo);
    placa.clear();
    capa.clear();
    const papel = lienzo(128, 128);
    for (let i = 0; i < 128 * 128; i++) {
      const c = 100 + Math.floor(Math.random() * 100);
      papel.fillStyle = "rgb(" + c + "," + c + "," + c + ")";
      papel.fillRect(i % 128, i >> 7, 1, 1);
    }
    const grano = textura(papel.canvas, false);
    grano.wrapS = grano.wrapT = T.RepeatWrapping;
    grano.repeat.set(9, 12);
    const mate = new T.MeshStandardMaterial({
      color: 0x111114,
      roughness: 0.89,
      bumpMap: grano,
      bumpScale: 0.055,
    });
    mundo.add(placa);
    placa.rotation.x = -7 * rad;
    placa.position.set(
      0,
      11 + (h / 2) * Math.cos(7 * rad),
      (-h / 2) * Math.sin(7 * rad),
    );
    placa.add(cartonTrasero(w, h, mate));
    const g = lienzo(w * 10, h * 10);
    g.fillStyle = "#111114";
    g.fillRect(0, 0, w * 10, h * 10);
    encajar(g, f.img, true, encuadre);
    superficie = new T.Mesh(new T.PlaneGeometry(w, h), satinado(g.canvas));
    placa.add(superficie);
    superficie.renderOrder = 1;
    superficie.receiveShadow = true;
    const forma = new T.Shape(ranura.map(([z, y]) => new T.Vector2(-z, y)));
    const pie = new T.ExtrudeGeometry(forma, {
      depth: 1.9,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelThickness: 0.18,
      bevelSize: 0.17,
    });
    for (const lado of [-1, 1]) {
      const p = malla(mundo, pie, mate, lado * w * 0.364 - 1);
      p.rotation.y = Math.PI / 2;
      p.castShadow = true;
      p.receiveShadow = true;
    }
    // Sombra acotada al pedestal usando PlaneGeometry incluido en el bundle de Three.js.
    const anchoSuelo = portada ? w * 1.45 : w * 2.1;
    const fondoSuelo = portada ? 145 : 220;
    const suelo = malla(
      mundo,
      new T.PlaneGeometry(anchoSuelo, fondoSuelo),
      new T.ShadowMaterial({ opacity: portada ? 0.24 : 0.3 }),
      0,
      -0.3,
      -28,
    );
    suelo.rotation.x = -Math.PI / 2;
    suelo.receiveShadow = true;
    const sombra = lienzo(256, 256),
      grad = sombra.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(0,0,0,.84)");
    grad.addColorStop(0.65, "rgba(0,0,0,.32)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    sombra.fillStyle = grad;
    sombra.fillRect(0, 0, 256, 256);
    const difusa = new T.MeshBasicMaterial({
      map: textura(sombra.canvas),
      transparent: true,
      depthWrite: false,
    });
    for (const lado of [-1, 0, 1])
      malla(
        mundo,
        new T.PlaneGeometry(lado ? 38 : w * 1.65, lado ? 103 : 122),
        difusa,
        lado * w * 0.364,
        0,
        -11,
      ).rotation.x = -Math.PI / 2;
    placa.add(capa);
  }
  function frente(m) {
    liberar(capa);
    if (!m.frente) return;
    const s = m.ajuste.escala / 100;
    const { cara, molde, negro, ancla } = troquel(m.frente.img, w, h, s);
    const geo = new T.PlaneGeometry(w, h);
    const foto = malla(capa, geo, satinado(cara, true), 0, 0, zImpresion);
    foto.renderOrder = 4;
    foto.castShadow = true;
    foto.material.shadowSide = T.DoubleSide;
    foto.customDepthMaterial = new T.MeshDepthMaterial({
      depthPacking: T.RGBADepthPacking,
      alphaMap: textura(molde, false),
      alphaTest: 0.5,
      side: T.DoubleSide,
    });
    capa.add(cartonRecorte(geo, textura(negro)));
    const separador = malla(
      capa,
      new T.CylinderGeometry(1.5, 1.5, 2.5, 16),
      new T.MeshStandardMaterial({ color: 0x101014 }),
      w * ancla[0],
      h * ancla[1],
      1.25,
    );
    separador.rotation.x = Math.PI / 2;
    separador.castShadow = true;
  }
  function reflejo(m) {
    const anterior = mundo.getObjectByName("reflejo");
    if (anterior) {
      liberar(anterior);
      mundo.remove(anterior);
    }
    const g = lienzo(w * 2, h * 2);
    g.filter = "blur(7px)";
    encajar(g, m.fondo.img, true, m.encuadre);
    if (m.frente) {
      const s = m.ajuste.escala / 100;
      g.save();
      g.translate(w + 2 * m.ajuste.x, h - 2 * m.ajuste.y);
      g.scale(s, s);
      g.translate(-w, -h);
      encajar(g, m.frente.img, false);
      g.restore();
    }
    g.filter = "none";
    g.globalCompositeOperation = "destination-in";
    const a = g.createLinearGradient(0, 2 * h, 0, 2 * h - 125);
    a.addColorStop(0, "rgba(0,0,0,.15)");
    a.addColorStop(1, "transparent");
    g.fillStyle = a;
    g.fillRect(0, 0, 2 * w, 2 * h);
    const r = malla(
      mundo,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: textura(g.canvas),
        side: T.DoubleSide,
      }),
    );
    r.name = "reflejo";
    r.position.set(0, -placa.position.y, placa.position.z);
    r.rotation.x = 7 * rad;
    r.scale.y = -1;
  }
  function distancia(aspecto) {
    return (
      Math.max(
        (h + 14) * (portada ? 1.26 : 1.21),
        ((w + 18) * 1.32) / aspecto,
      ) /
      (2 * Math.tan((cam.fov * rad) / 2))
    );
  }
  function ubicar(c, angulo, dist, elevacion = 11) {
    c.position
      .setFromSphericalCoords(dist, (90 - elevacion) * rad, angulo * rad)
      .add(orbita.target);
    c.lookAt(orbita.target);
    c.updateProjectionMatrix();
  }
  function tamano(reset = false) {
    const { clientWidth: ancho, clientHeight: alto } = canvas;
    if (!ancho || !alto) return;
    render.setPixelRatio(
      softwareGl ? 1 : Math.min(2, window.devicePixelRatio || 1),
    );
    render.setSize(ancho, alto, false);
    cam.aspect = ancho / alto;
    const anterior = base;
    base = distancia(cam.aspect);
    orbita.minDistance = base * 0.68;
    orbita.maxDistance = base * 1.6;
    if (reset) ubicar(cam, vistas[ultima] ?? -22, base, ultima === 0 ? 7 : 10);
    else
      cam.position
        .sub(orbita.target)
        .multiplyScalar(base / anterior)
        .add(orbita.target);
    cam.updateProjectionMatrix();
    orbita.update();
    dibujar();
  }
  function dibujar() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        const antes = cam.position.clone();
        orbita.update();
        render.render(escena, cam);
        const estadoActual = `${cam.position.x.toFixed(3)},${cam.position.y.toFixed(3)},${cam.position.z.toFixed(3)}`;
        if (
          interactuando ||
          antes.distanceToSquared(cam.position) > 1e-5 ||
          estadoActual !== ultimoEstadoCam
        ) {
          ultimoEstadoCam = estadoActual;
          if (!softwareGl) dibujar();
        }
      });
  }
  orbita.addEventListener("change", dibujar);
  orbita.addEventListener("start", () => {
    interactuando = true;
    cancelAnimationFrame(anim);
    ultima = -1;
    cambio(-1);
  });
  orbita.addEventListener("end", () => {
    interactuando = false;
    dibujar();
  });
  function vista(i) {
    cancelAnimationFrame(anim);
    ultima = i;
    cambio(i);
    const inicio = performance.now(),
      a = orbita.getAzimuthalAngle() / rad,
      b = 90 - orbita.getPolarAngle() / rad,
      d = orbita.getDistance();
    const delta = ((vistas[i] - a + 540) % 360) - 180;
    function paso(t) {
      const k = Math.min(
          1,
          (t - inicio) /
            (matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 480),
        ),
        v = k * k * (3 - 2 * k);
      ubicar(
        cam,
        a + delta * v,
        d + (base - d) * v,
        b + ((i === 0 ? 7 : i === 3 ? 8 : 11) - b) * v,
      );
      orbita.update();
      dibujar();
      if (k < 1) anim = requestAnimationFrame(paso);
    }
    anim = requestAnimationFrame(paso);
  }
  const obs = new ResizeObserver(() => tamano());
  obs.observe(canvas);
  return {
    webgl: true,
    vista,
    actualizar(m) {
      const nuevo =
        modelo?.horizontal !== m.horizontal || modelo?.fondo !== m.fondo;
      if (nuevo) {
        cancelAnimationFrame(anim);
        w = m.horizontal ? 210 : 148;
        h = m.horizontal ? 148 : 210;
        fondo(m.fondo, m.encuadre);
        orbita.target.set(0, h / 2 + 7, placa.position.z);
        principal.target.position.copy(orbita.target);
        tamano(true);
      }
      if (!nuevo && modelo?.encuadre !== m.encuadre) {
        const mapa = superficie.material.map;
        const g = mapa.image.getContext("2d");
        g.fillStyle = "#111114";
        g.fillRect(0, 0, g.canvas.width, g.canvas.height);
        encajar(g, m.fondo.img, true, m.encuadre);
        mapa.needsUpdate = true;
      }
      if (
        nuevo ||
        m.frente !== modelo?.frente ||
        m.ajuste.escala !== modelo?.ajuste.escala
      )
        frente(m);
      capa.scale.set(m.ajuste.escala / 100, m.ajuste.escala / 100, 1);
      capa.position.set(m.ajuste.x, m.ajuste.y, 0);
      clearTimeout(reloj);
      if (nuevo) reflejo(m);
      else {
        reloj = window.setTimeout(() => {
          reflejo(m);
          dibujar();
        }, 125);
      }
      modelo = m;
      dibujar();
    },
    captura() {
      if (modelo) {
        clearTimeout(reloj);
        reflejo(modelo);
      }
      const aux = cam.clone();
      aux.aspect = 1;
      ubicar(aux, -29, distancia(1));
      render.setPixelRatio(1);
      render.setSize(1600, 1600, false);
      const g = lienzo(1600, 1600);
      estudio(g);
      render.render(escena, aux);
      g.drawImage(canvas, 0, 0);
      tamano();
      return g.canvas.toDataURL("image/png");
    },
    cerrar() {
      clearTimeout(reloj);
      obs.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(anim);
      orbita.dispose();
      liberar(escena);
      principal.shadow.dispose();
      render.dispose();
      render.forceContextLoss();
    },
  };
}
function estudio(g) {
  const grad = g.createRadialGradient(800, 930, 0, 800, 930, 980);
  grad.addColorStop(0, "#42434b");
  grad.addColorStop(1, "#050507");
  g.fillStyle = grad;
  g.fillRect(0, 0, 1600, 1600);
}

// Sin WebGL 2, Three.js coloca los elementos en el espacio 3D nativo del navegador.
function compatible(canvas, cambio, portada) {
  const escena = new Scene(),
    cam = new PerspectiveCamera(26, 1, 5, 2200),
    render = new CSS3DRenderer();
  // Se aísla la composición de los pies para que el navegador no divida
  // las texturas de impresión al ordenar planos perpendiculares.
  const baseCSS = new CSS3DRenderer(),
    escenaBase = new Scene();
  const basePies = document.createElement("div"),
    pies = new CSS3DObject(basePies);
  basePies.className = "pieza-css";
  baseCSS.domElement.className = "css3d";
  escenaBase.add(pies);
  canvas.parentNode.insertBefore(baseCSS.domElement, canvas);
  const zona = render.domElement;
  zona.className = "css3d";
  canvas.parentNode.insertBefore(zona, canvas);
  const orbita = new OrbitControls(cam, canvas);
  orbita.enablePan = false;
  orbita.enableDamping = true;
  orbita.dampingFactor = 0.16;
  orbita.rotateSpeed = 0.63;
  orbita.enableZoom = !portada;
  orbita.minPolarAngle = 45 * rad;
  orbita.maxPolarAngle = 89 * rad;
  const soporte = document.createElement("div"),
    pieza = new CSS3DObject(soporte);
  // Mantiene la resolución de la impresión aun si el compositor rasteriza un filtro.
  const densidad = 6;
  pieza.scale.setScalar(1 / densidad);
  soporte.className = "pieza-css";
  soporte.style.pointerEvents = "none";
  escena.add(pieza);
  let w = 148,
    h = 210,
    indice = 1,
    base = 570,
    frame = 0,
    anim = 0,
    modelo;
  let fondo, cara;
  function dibujar() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        orbita.update();
        baseCSS.render(escenaBase, cam);
        render.render(escena, cam);
      });
  }
  function ajustar() {
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return;
    baseCSS.setSize(W, H);
    render.setSize(W, H);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    base =
      Math.max(
        (h + 14) * (portada ? 1.26 : 1.21),
        ((w + 18) * 1.26) / cam.aspect,
      ) / 0.462;
    orbita.minDistance = base * 0.68;
    orbita.maxDistance = base * 1.6;
    mover(indice === -1 ? 1 : indice, false);
  }
  function mover(i, suave = true) {
    cancelAnimationFrame(anim);
    cambio(i);
    indice = i;
    const init = performance.now(),
      az = orbita.getAzimuthalAngle() / rad,
      b = orbita.getPolarAngle() / rad,
      d = orbita.getDistance();
    const delta = ((vistas[i] - az + 540) % 360) - 180;
    function ir(t) {
      const k =
          suave && !matchMedia("(prefers-reduced-motion: reduce)").matches
            ? Math.min(1, (t - init) / 420)
            : 1,
        v = k * k * (3 - 2 * k);
      cam.position.setFromSphericalCoords(
        d + (base - d) * v,
        (b + ((i === 0 ? 83 : 80) - b) * v) * rad,
        (az + delta * v) * rad,
      );
      cam.lookAt(orbita.target);
      orbita.update();
      dibujar();
      if (k < 1) anim = requestAnimationFrame(ir);
    }
    ir(init);
  }
  function plano(img, z, clase = "") {
    img.className = clase;
    img.style.transform = "translateZ(" + z + "px)";
    soporte.appendChild(img);
  }
  function actualizar(m) {
    const nuevo =
      m.horizontal !== modelo?.horizontal || m.fondo !== modelo?.fondo;
    if (nuevo) {
      w = m.horizontal ? 210 : 148;
      h = m.horizontal ? 148 : 210;
      soporte.style.width = w * densidad + "px";
      soporte.style.height = h * densidad + "px";
      pieza.rotation.x = -rad * 7;
      pieza.position.y = 5;
      pies.position.copy(pieza.position);
      pies.rotation.copy(pieza.rotation);
      pies.scale.copy(pieza.scale);
      basePies.style.width = soporte.style.width;
      basePies.style.height = soporte.style.height;
      ajustar();
    }
    if (nuevo || m.encuadre !== modelo?.encuadre) {
      const g = lienzo(w * 8, h * 8);
      encajar(g, m.fondo.img, true, m.encuadre);
      fondo = g.canvas;
    }
    if (
      nuevo ||
      m.frente !== modelo?.frente ||
      m.ajuste.escala !== modelo?.ajuste.escala
    ) {
      soporte.replaceChildren();
      basePies.replaceChildren();
      const reverso = document.createElement("div");
      reverso.className = "atras";
      soporte.appendChild(reverso);
      plano(fondo, 0, "impresion");
      for (const lado of [0.13, 0.86]) {
        const pie = document.createElement("div");
        pie.style.left = lado * 100 + "%";
        pie.className = "pie-css";
        basePies.appendChild(pie);
      }
      cara = undefined;
      if (m.frente) {
        const r = troquel(m.frente.img, w, h, m.ajuste.escala / 100);
        cara = r.cara;
        plano(r.negro, 2.5, "carbon");
        plano(r.cara, zImpresion, "tinta");
      }
    } else if (m.encuadre !== modelo?.encuadre) {
      soporte.querySelector(".impresion")?.remove();
      plano(fondo, 0, "impresion");
    }
    for (const el of soporte.querySelectorAll(".carbon,.tinta")) {
      const z = el.classList.contains("tinta") ? zImpresion : 2.5;
      el.style.transform =
        "translate3d(" +
        m.ajuste.x * densidad +
        "px," +
        -m.ajuste.y * densidad +
        "px," +
        z * densidad +
        "px) scale(" +
        m.ajuste.escala / 100 +
        ")";
    }
    modelo = m;
    dibujar();
  }
  const obs = new ResizeObserver(ajustar);
  obs.observe(canvas);
  orbita.addEventListener("change", dibujar);
  orbita.addEventListener("start", () => {
    cancelAnimationFrame(anim);
    indice = -1;
    cambio(-1);
  });
  return {
    actualizar,
    vista: mover,
    webgl: false,
    captura() {
      // Respaldo plano de impresión, sin calcular proyecciones sobre Canvas.
      const g = lienzo(1600, 1600);
      estudio(g);
      const k = 1330 / Math.max(w, h),
        an = w * k,
        al = h * k;
      g.translate(800, 800);
      g.drawImage(fondo, -an / 2, -al / 2, an, al);
      if (cara && modelo) {
        const { x, y, escala } = modelo.ajuste;
        g.beginPath();
        g.rect(-an / 2, -al / 2, an, al);
        g.clip();
        g.translate(x * k, -y * k);
        g.scale(escala / 100, escala / 100);
        g.shadowColor = "#000b";
        g.shadowBlur = 14;
        g.shadowOffsetX = -12;
        g.shadowOffsetY = 17;
        g.drawImage(cara, -an / 2, -al / 2, an, al);
      }
      return g.canvas.toDataURL();
    },
    cerrar() {
      obs.disconnect();
      cancelAnimationFrame(anim);
      cancelAnimationFrame(frame);
      orbita.dispose();
      escena.clear();
      escenaBase.clear();
      baseCSS.domElement.remove();
      zona.remove();
    },
  };
}
