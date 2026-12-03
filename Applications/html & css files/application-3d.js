// Three.js scenes for the Admission Register: banner, preview confetti and the loading indicator.
// The page works without this file; every scene is decorative and skipped when WebGL or motion is unavailable.
(async () => {
let THREE;
try {
  THREE = await import("https://unpkg.com/three@0.160.0/build/three.module.js");
} catch (error) {
  console.warn("Three.js could not be loaded; the Admission Register keeps its 2D animations.", error);
  return;
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const PURPLE = 0x5b2a8c;
const DEEP = 0x2b0b4c;
const GOLD = 0xe2b155;
const AMBER = 0xe59a4c;
const IVORY = 0xfff4dd;

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}

function makeRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

function addLights(scene) {
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 4, 5);
  scene.add(key);
  const gold = new THREE.PointLight(GOLD, 18, 20);
  gold.position.set(-3, -1, 3);
  scene.add(gold);
  const violet = new THREE.PointLight(0xb98cff, 14, 20);
  violet.position.set(4, 2, 2);
  scene.add(violet);
}

/* ---------------------------------------------------------------------------
   1. Banner scene: graduation cap, books, sparkles
   --------------------------------------------------------------------------- */
function bannerScene() {
  const banner = document.querySelector(".page-banner");
  if (!banner) return;
  const canvas = document.createElement("canvas");
  canvas.className = "register-3d-banner";
  canvas.setAttribute("aria-hidden", "true");
  banner.append(canvas);

  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 100);
  camera.position.set(0, 0, 6);
  const view = { halfW: 3, halfH: 1.6 };
  addLights(scene);

  const world = new THREE.Group();
  scene.add(world);

  // Graduation cap
  const cap = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.09, 2.1),
    new THREE.MeshStandardMaterial({ color: 0x3a1466, roughness: 0.3, metalness: 0.3, emissive: DEEP, emissiveIntensity: 0.35 })
  );
  board.rotation.y = Math.PI / 4;
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.06, 2.2),
    new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.25, metalness: 0.9 })
  );
  trim.rotation.y = Math.PI / 4;
  trim.position.y = -0.03;
  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.72, 0.55, 40),
    new THREE.MeshStandardMaterial({ color: 0x7b45b8, roughness: 0.4, metalness: 0.2 })
  );
  crown.position.y = -0.32;
  const button = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 20, 20),
    new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.25, metalness: 0.9 })
  );
  button.position.y = 0.09;
  const cordPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.08, 0),
    new THREE.Vector3(0.55, 0.06, 0.2),
    new THREE.Vector3(1.0, 0.0, 0.42),
    new THREE.Vector3(1.05, -0.45, 0.44)
  ]);
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(cordPath, 40, 0.022, 8, false),
    new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.3, metalness: 0.85 })
  );
  const tassel = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.36, 18),
    new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.35, metalness: 0.8 })
  );
  tassel.position.set(1.05, -0.62, 0.44);
  tassel.rotation.x = Math.PI;
  cap.add(trim, board, crown, button, cord, tassel);
  cap.userData = { fx: 0.12, fy: 0.05 };
  cap.rotation.set(0.45, 0.2, -0.12);
  world.add(cap);

  // Books with gold page edges
  const pageMat = new THREE.MeshStandardMaterial({ color: IVORY, roughness: 0.8 });
  const books = [
    { color: 0x9a5fd6, pos: [-0.55, -0.35, -0.6], rot: [0.3, 0.6, 0.2], scale: 0.8 },
    { color: 0xe08a2c, pos: [0.62, 0.42, -1.1], rot: [-0.4, -0.5, 0.35], scale: 0.75 },
    { color: 0x19a596, pos: [0.82, -0.45, 0.2], rot: [0.5, 0.9, -0.3], scale: 0.6 }
  ].map(({ color, pos, rot, scale }) => {
    const cover = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.2, 0.8), [pageMat, cover, cover, cover, pageMat, pageMat]);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.setScalar(scale);
    mesh.userData = { fx: pos[0], fy: pos[1], base: new THREE.Vector3(0, 0, pos[2]), phase: Math.random() * Math.PI * 2, spin: 0.15 + Math.random() * 0.2 };
    world.add(mesh);
    return mesh;
  });

  // Floating gems
  const gems = [
    [new THREE.IcosahedronGeometry(0.22, 0), GOLD, [-0.25, 0.55, 0.4]],
    [new THREE.OctahedronGeometry(0.18, 0), AMBER, [0.4, -0.6, -0.4]],
    [new THREE.TorusGeometry(0.2, 0.06, 16, 40), 0xc9a2ff, [-0.82, 0.35, -0.8]],
    [new THREE.IcosahedronGeometry(0.15, 0), 0xffffff, [0.95, 0.55, -0.6]]
  ].map(([geometry, color, pos]) => {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.85 }));
    mesh.position.set(...pos);
    mesh.userData = { fx: pos[0], fy: pos[1], base: new THREE.Vector3(0, 0, pos[2]), phase: Math.random() * Math.PI * 2 };
    world.add(mesh);
    return mesh;
  });

  // Sparkles
  const sparkleCount = 140;
  const positions = new Float32Array(sparkleCount * 3);
  const speeds = new Float32Array(sparkleCount);
  for (let i = 0; i < sparkleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 2;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3;
    speeds[i] = 0.12 + Math.random() * 0.3;
  }
  const sparkleGeometry = new THREE.BufferGeometry();
  sparkleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const sparkles = new THREE.Points(sparkleGeometry, new THREE.PointsMaterial({
    color: 0xffd98a, size: 0.05, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  world.add(sparkles);

  // Interaction state
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let capSpin = 0;
  let capSpinTarget = 0;
  let burst = 0;
  banner.addEventListener("pointermove", (event) => {
    const rect = banner.getBoundingClientRect();
    pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  banner.addEventListener("pointerleave", () => { pointer.tx = 0; pointer.ty = 0; });
  window.addEventListener("register:step", (event) => {
    capSpinTarget += (event.detail?.direction ?? 1) < 0 ? -Math.PI * 2 : Math.PI * 2;
  });
  window.addEventListener("register:preview", (event) => {
    if (event.detail?.count) burst = 1;
  });

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Spread the objects across the visible width so wide, short banners stay filled.
    view.halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    view.halfW = view.halfH * camera.aspect;
    for (const item of [cap, ...books, ...gems]) {
      item.userData.base ??= new THREE.Vector3();
      item.userData.base.x = item.userData.fx * view.halfW;
      item.userData.base.y = item.userData.fy * view.halfH;
    }
    cap.position.x = cap.userData.base.x;
    for (const item of [...books, ...gems]) item.position.x = item.userData.base.x;
    sparkles.scale.set(view.halfW, view.halfH, 1);
    cap.scale.setScalar(Math.min(1, view.halfH / 1.45));
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  let visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(banner);

  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) {
      clock.getDelta();
      return;
    }
    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    world.rotation.y = pointer.x * 0.28;
    world.rotation.x = pointer.y * 0.16;

    capSpin += (capSpinTarget - capSpin) * 0.07;
    cap.position.y = cap.userData.base.y + Math.sin(time * 1.1) * 0.1;
    cap.rotation.y = 0.2 + time * 0.25 + capSpin;
    tassel.rotation.z = Math.sin(time * 2.2) * 0.18;

    for (const book of books) {
      const { base, phase, spin } = book.userData;
      book.position.y = base.y + Math.sin(time * 0.9 + phase) * 0.18;
      book.rotation.y += delta * spin;
    }
    for (const gem of gems) {
      const { base, phase } = gem.userData;
      gem.position.y = base.y + Math.sin(time * 1.4 + phase) * 0.14;
      gem.rotation.x += delta * 0.8;
      gem.rotation.y += delta * 1.1;
    }

    burst = Math.max(0, burst - delta * 0.7);
    const position = sparkleGeometry.attributes.position;
    for (let i = 0; i < sparkleCount; i++) {
      let y = position.getY(i) + delta * speeds[i] * 0.35 * (1 + burst * 6);
      if (y > 1) y = -1;
      position.setY(i, y);
    }
    position.needsUpdate = true;
    sparkles.material.size = 0.045 + burst * 0.05;
    sparkles.material.opacity = 0.55 + Math.sin(time * 3) * 0.2 + burst * 0.25;

    renderer.render(scene, camera);
  }
  frame();
  banner.classList.add("has-3d");
}

/* ---------------------------------------------------------------------------
   2. Confetti burst when a preview with records is ready
   --------------------------------------------------------------------------- */
function confettiBurst() {
  const canvas = document.createElement("canvas");
  canvas.className = "register-3d-confetti";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);

  const renderer = makeRenderer(canvas);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 12;
  addLights(scene);

  const colors = [GOLD, AMBER, 0x7440a5, 0xb98cff, 0x0f7f75, 0xffffff];
  const geometry = new THREE.PlaneGeometry(0.3, 0.16);
  const pieces = Array.from({ length: 160 }, (_, index) => {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
      color: colors[index % colors.length], side: THREE.DoubleSide, roughness: 0.4, metalness: 0.5
    }));
    const angle = Math.random() * Math.PI * 2;
    const power = 6 + Math.random() * 9;
    mesh.position.set((Math.random() - 0.5) * 6, -4.5, (Math.random() - 0.5) * 2);
    mesh.userData = {
      velocity: new THREE.Vector3(Math.cos(angle) * power * 0.55, 9 + Math.random() * 7, Math.sin(angle) * power * 0.3),
      spin: new THREE.Vector3(Math.random() * 10, Math.random() * 10, Math.random() * 10)
    };
    scene.add(mesh);
    return mesh;
  });

  const clock = new THREE.Clock();
  const lifetime = 2.6;
  function frame() {
    const delta = Math.min(clock.getDelta(), 0.05);
    const age = clock.elapsedTime;
    for (const piece of pieces) {
      const { velocity, spin } = piece.userData;
      velocity.y -= 14 * delta;
      velocity.multiplyScalar(0.985);
      piece.position.addScaledVector(velocity, delta);
      piece.rotation.x += spin.x * delta;
      piece.rotation.y += spin.y * delta;
      piece.rotation.z += spin.z * delta;
    }
    canvas.style.opacity = String(Math.min(1, (lifetime - age) / 0.6));
    renderer.render(scene, camera);
    if (age < lifetime) requestAnimationFrame(frame);
    else {
      geometry.dispose();
      pieces.forEach((piece) => piece.material.dispose());
      renderer.dispose();
      canvas.remove();
    }
  }
  frame();
}

/* ---------------------------------------------------------------------------
   3. Loading indicator: a 3D stack of report pages
   --------------------------------------------------------------------------- */
function loadingScene() {
  const overlay = document.getElementById("register-loading");
  const card = overlay?.querySelector(".register-loading-card");
  if (!card) return;
  const canvas = document.createElement("canvas");
  canvas.className = "register-3d-loader";
  canvas.setAttribute("aria-hidden", "true");
  card.prepend(canvas);
  card.classList.add("has-3d");

  const renderer = makeRenderer(canvas);
  renderer.setSize(72, 72, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 1.5, 3.6);
  camera.lookAt(0, 0, 0);
  addLights(scene);

  const stack = new THREE.Group();
  const pageColors = [IVORY, 0xf2e8ff, 0xfff0dc, IVORY];
  const pages = pageColors.map((color, index) => {
    const page = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.05, 1.7),
      new THREE.MeshStandardMaterial({ color, roughness: 0.6 })
    );
    page.position.y = index * 0.14 - 0.2;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.052, 0.12),
      new THREE.MeshStandardMaterial({ color: index % 2 ? GOLD : PURPLE, roughness: 0.4, metalness: 0.4 })
    );
    stripe.position.set(0, 0.002, -0.6);
    page.add(stripe);
    stack.add(page);
    return page;
  });
  scene.add(stack);

  let running = false;
  const clock = new THREE.Clock();
  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    const time = clock.getElapsedTime();
    stack.rotation.y = time * 1.6;
    pages.forEach((page, index) => {
      page.position.y = index * 0.14 - 0.2 + Math.max(0, Math.sin(time * 4 - index * 0.7)) * 0.22;
      page.rotation.z = Math.sin(time * 4 - index * 0.7) * 0.06;
    });
    renderer.render(scene, camera);
  }
  const sync = () => {
    const show = !overlay.hidden;
    if (show && !running) {
      running = true;
      clock.start();
      frame();
    } else if (!show) running = false;
  };
  new MutationObserver(sync).observe(overlay, { attributes: true, attributeFilter: ["hidden"] });
  sync();
}

if (!reduceMotion && canUseWebGL()) {
  try { bannerScene(); } catch (error) { console.warn("Admission Register banner 3D unavailable", error); }
  try { loadingScene(); } catch (error) { console.warn("Admission Register loader 3D unavailable", error); }
  window.addEventListener("register:preview", (event) => {
    if (!event.detail?.count) return;
    try { confettiBurst(); } catch (error) { console.warn("Admission Register confetti unavailable", error); }
  });
}
})();
