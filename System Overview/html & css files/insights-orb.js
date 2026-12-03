(() => {
  const host = document.querySelector(".overview-insights-orb");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  if (!host || !("IntersectionObserver" in window)) return;

  let visible = false;
  let frame = 0;
  let orb;

  async function createOrb() {
    try {
      const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js");
      const renderer = new THREE.WebGLRenderer({ alpha: true });
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(36, 36);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
      camera.position.z = 3.8;
      const count = 260;
      const positions = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));

      for (let index = 0; index < count; index++) {
        const y = 1 - 2 * (index + 0.5) / count;
        const radius = Math.sqrt(1 - y * y);
        const angle = index * goldenAngle;
        positions.set([Math.cos(angle) * radius, y, Math.sin(angle) * radius], index * 3);
        sizes[index] = 1 + (index % 7) * 0.13;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
      const material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uPixelRatio: { value: pixelRatio } },
        vertexShader: `
          uniform float uTime;
          uniform float uPixelRatio;
          attribute float aSize;
          varying float vAlpha;

          void main() {
            vec3 normal = normalize(position);
            float wave = sin(normal.y * 6.0 + uTime * 2.8)
              * cos(normal.x * 5.0 + normal.z * 3.0 - uTime * 1.5) * 0.13;
            vec4 point = modelViewMatrix * vec4(position + normal * wave, 1.0);
            gl_Position = projectionMatrix * point;
            gl_PointSize = aSize * uPixelRatio * (3.3 / -point.z);
            vAlpha = (1.0 - smoothstep(2.7, 4.8, -point.z)) * 0.65 + 0.25;
          }
        `,
        fragmentShader: `
          varying float vAlpha;

          void main() {
            float distanceFromCenter = length(gl_PointCoord - 0.5);
            float dotAlpha = 1.0 - smoothstep(0.12, 0.5, distanceFromCenter);
            vec3 color = mix(vec3(0.61, 0.36, 0.98), vec3(0.94, 0.84, 1.0), vAlpha);
            gl_FragColor = vec4(color, vAlpha * dotAlpha);
          }
        `
      });

      const particles = new THREE.Points(geometry, material);
      scene.add(particles);
      return { renderer, scene, camera, particles, material };
    } catch {
      // CSS supplies a static orb when the renderer cannot load.
      return null;
    }
  }

  const canAnimate = () => visible && motion.matches && !document.hidden;

  async function sync() {
    if (!canAnimate()) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!motion.matches) host.querySelector("canvas")?.remove();
      return;
    }

    orb ??= createOrb();
    const resources = await orb;
    if (!resources || frame || !canAnimate()) return;
    const { renderer, scene, camera, particles, material } = resources;
    host.append(renderer.domElement);

    function draw(now) {
      const time = now / 1000;
      material.uniforms.uTime.value = time;
      particles.rotation.set(time * 0.29, time * 0.8, Math.sin(time * 1.7) * 0.2);
      particles.scale.setScalar(1 + Math.sin(time * 2.1) * 0.06);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(host);
  motion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
})();
