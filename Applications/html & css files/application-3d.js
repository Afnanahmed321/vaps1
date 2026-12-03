// Three.js loading indicator for the Admission Register.
// The page works without this file; the scene is decorative and skipped when WebGL or motion is unavailable.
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
const GOLD = 0xe2b155;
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

// Decorative 3D report loading indicator.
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
  try { loadingScene(); } catch (error) { console.warn("Admission Register loader 3D unavailable", error); }
}
})();
