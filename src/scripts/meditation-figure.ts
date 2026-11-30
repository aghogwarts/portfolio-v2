import * as THREE from 'three';
import { createMeditationSculpture } from './meditation-sculpture';

/** Event-driven renderer for the original meditating automaton study. */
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
  // Keep the theme hue visible in the statue's highlights.
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.68;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 1.65, 6.3);
  camera.lookAt(0, 1.12, 0);
  const { group: figure, setAccent } = createMeditationSculpture();
  scene.add(figure);
  scene.add(new THREE.HemisphereLight('#e0e1df', '#151515', 1.5));
  const key = new THREE.DirectionalLight('#ececea', 3.3);
  key.position.set(-3, 4, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#c0c2be', 2.5);
  rim.position.set(3, 3, -2);
  scene.add(rim);
  const fill = new THREE.DirectionalLight('#696b67', 0.5);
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
  const root = document.documentElement;
  let currentAccent = '';
  function syncAccent() {
    const accent = getComputedStyle(root)
      .getPropertyValue('--color-hero-accent')
      .trim();
    if (!accent || accent === currentAccent) return;
    currentAccent = accent;
    setAccent(new THREE.Color(accent));
    requestRender();
  }
  const themeObserver = new MutationObserver(syncAccent);
  themeObserver.observe(root, {
    attributeFilter: ['data-theme', 'style'],
  });
  syncAccent();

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
    themeObserver.disconnect();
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
    const textures = new Set<THREE.Texture>();
    materials.forEach((value) => {
      Object.values(value).forEach((property) => {
        if (property instanceof THREE.Texture) textures.add(property);
      });
      value.dispose();
    });
    textures.forEach((texture) => texture.dispose());
    renderer.dispose();
  };
}
