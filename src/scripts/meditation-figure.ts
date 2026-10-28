import * as THREE from 'three';

/** Original procedural mannequin: a replaceable study asset, not a scanned human. */
export function mountFigure(stage: HTMLElement): () => void {
  const canvas = stage.querySelector<HTMLCanvasElement>('canvas')!;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
  } catch {
    return () => {};
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 1.65, 6.3);
  camera.lookAt(0, 1.12, 0);
  const figure = new THREE.Group();
  scene.add(figure);
  const material = new THREE.MeshStandardMaterial({
    color: '#4d4e4d',
    roughness: 0.85,
    metalness: 0.16,
  });
  const sphere = new THREE.SphereGeometry(1, 40, 28);
  function ellipsoid(
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
  ) {
    const mesh = new THREE.Mesh(sphere, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    figure.add(mesh);
    return mesh;
  }
  function limb(points: number[][], radii: number[]) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    const segments = 40,
      sides = 20;
    const frames = curve.computeFrenetFrames(segments, false);
    const vertices: number[] = [],
      indices: number[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments,
        point = curve.getPointAt(t);
      const part = t * (radii.length - 1),
        a = Math.min(Math.floor(part), radii.length - 2);
      const radius = THREE.MathUtils.lerp(radii[a], radii[a + 1], part - a);
      for (let j = 0; j <= sides; j++) {
        const angle = (j / sides) * Math.PI * 2;
        const offset = frames.normals[i]
          .clone()
          .multiplyScalar(Math.cos(angle) * radius)
          .addScaledVector(frames.binormals[i], Math.sin(angle) * radius);
        vertices.push(
          point.x + offset.x,
          point.y + offset.y,
          point.z + offset.z,
        );
        if (i < segments && j < sides) {
          const n = i * (sides + 1) + j;
          indices.push(
            n,
            n + 1,
            n + sides + 1,
            n + 1,
            n + sides + 2,
            n + sides + 1,
          );
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(vertices, 3),
    );
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    figure.add(new THREE.Mesh(geometry, material));
  }
  // A continuous turned torso, gently flattened front-to-back.
  const profile = [
    [0.03, 0.36],
    [0.3, 0.4],
    [0.38, 0.58],
    [0.29, 0.83],
    [0.31, 1.05],
    [0.43, 1.35],
    [0.46, 1.49],
    [0.34, 1.6],
    [0.14, 1.7],
    [0.11, 1.85],
  ];
  const torso = new THREE.Mesh(
    new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(r, y)),
      64,
    ),
    material,
  );
  torso.scale.z = 0.68;
  figure.add(torso);
  ellipsoid(0, 1.83, 0, 0.12, 0.21, 0.12);
  ellipsoid(0, 2.13, 0.005, 0.23, 0.31, 0.225);
  ellipsoid(0, 0.46, -0.01, 0.43, 0.28, 0.28);
  for (const side of [-1, 1]) {
    ellipsoid(side * 0.42, 1.47, 0, 0.18, 0.2, 0.18);
    limb(
      [
        [side * 0.43, 1.48, 0],
        [side * 0.56, 1.16, 0.015],
        [side * 0.66, 0.91, 0.09],
        [side * 0.85, 0.65, 0.24],
      ],
      [0.16, 0.145, 0.105, 0.075],
    );
    ellipsoid(side * 0.88, 0.62, 0.27, 0.125, 0.065, 0.15);
    // Crossed shins sit in front of the hips; hands rest near the knees.
    limb(
      [
        [side * 0.27, 0.45, 0],
        [side * 0.63, 0.37, 0.05],
        [side * 0.89, 0.24, 0.24],
        [side * 0.52, 0.14, 0.49],
        [-side * 0.34, 0.15, 0.57],
      ],
      [0.21, 0.23, 0.21, 0.13, 0.085],
    );
    ellipsoid(-side * 0.34, 0.15, 0.59, 0.19, 0.085, 0.12);
  }
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.03, 1.08, 0.06, 80),
    new THREE.MeshStandardMaterial({ color: '#242820', roughness: 1 }),
  );
  base.position.y = -0.025;
  figure.add(base);
  scene.add(new THREE.HemisphereLight('#e0e1df', '#151515', 2.1));
  const key = new THREE.DirectionalLight('#ececea', 3.3);
  key.position.set(-3, 4, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#b6c0ba', 4.2);
  rim.position.set(3, 3, -2);
  scene.add(rim);
  const fill = new THREE.DirectionalLight('#626c66', 0.8);
  fill.position.set(1, 1, 4);
  scene.add(fill);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const maxYaw = THREE.MathUtils.degToRad(20);
  const maxTilt = THREE.MathUtils.degToRad(8);
  let frame = 0,
    target = 0,
    angle = 0,
    targetTilt = 0,
    tilt = 0,
    previousTime = 0,
    disposed = false;
  function render(time: number) {
    frame = 0;
    if (disposed || document.hidden) return;
    const dt = previousTime
      ? Math.min((time - previousTime) / 1000, 0.05)
      : 1 / 60;
    previousTime = time;
    const ease = 1 - Math.exp(-14 * dt);
    angle = reduced.matches ? 0 : THREE.MathUtils.lerp(angle, target, ease);
    tilt = reduced.matches ? 0 : THREE.MathUtils.lerp(tilt, targetTilt, ease);
    figure.rotation.y = angle;
    figure.rotation.x = tilt;
    renderer.render(scene, camera);
    if (
      (Math.abs(angle - target) > 0.0005 ||
        Math.abs(tilt - targetTilt) > 0.0005) &&
      !reduced.matches
    )
      frame = requestAnimationFrame(render);
    else previousTime = 0;
  }
  function requestRender() {
    if (!frame && !disposed) frame = requestAnimationFrame(render);
  }
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    // Use layout dimensions so shrinking the persistent figure doesn't reduce its resolution.
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    requestRender();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  function pointerMove(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    // Keep destination targets still and let the sculpture settle while choosing.
    if (
      (event.target as Element).closest('.chakra-link, .context-trigger') ||
      document.querySelector('dialog[open]')
    ) {
      reset();
      return;
    }
    const rect = stage.getBoundingClientRect();
    target =
      THREE.MathUtils.clamp(
        ((event.clientX - rect.left) / rect.width - 0.5) * 2,
        -1,
        1,
      ) * maxYaw;
    targetTilt =
      THREE.MathUtils.clamp(
        ((event.clientY - rect.top) / rect.height - 0.5) * 2,
        -1,
        1,
      ) * maxTilt;
    requestRender();
  }
  function reset() {
    target = 0;
    targetTilt = 0;
    requestRender();
  }
  function visibility() {
    if (!document.hidden) requestRender();
  }
  stage.addEventListener('pointermove', pointerMove);
  stage.addEventListener('pointerleave', reset);
  stage.addEventListener('figure-neutral', reset);
  function focusChoice(event: FocusEvent) {
    if ((event.target as Element).closest('.chakra-link, .context-trigger'))
      reset();
  }
  stage.addEventListener('focusin', focusChoice);
  reduced.addEventListener('change', reset);
  document.addEventListener('visibilitychange', visibility);
  resize();
  canvas.parentElement!.classList.add('is-rendered');
  const lost = (event: Event) => {
    event.preventDefault();
    canvas.parentElement!.classList.remove('is-rendered');
  };
  const restored = () => {
    canvas.parentElement!.classList.add('is-rendered');
    requestRender();
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    stage.removeEventListener('pointermove', pointerMove);
    stage.removeEventListener('pointerleave', reset);
    stage.removeEventListener('figure-neutral', reset);
    stage.removeEventListener('focusin', focusChoice);
    reduced.removeEventListener('change', reset);
    document.removeEventListener('visibilitychange', visibility);
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', restored);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        geometries.add(object.geometry);
        materials.add(object.material);
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((value) => value.dispose());
    renderer.dispose();
  };
}
