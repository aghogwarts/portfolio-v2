import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createMeditationAnatomy } from './meditation-anatomy.ts';
import { createMeditationGarment } from './meditation-garment.ts';

type Point = [number, number, number];

/** Original meditating sculpture with a continuous body and closed robe. */
export function createMeditationSculpture() {
  const figure = new THREE.Group();
  function surfaceTexture(fabric: boolean) {
    const size = 128,
      pixels = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const grain = (seed - Math.floor(seed)) * 2 - 1;
        const weave = fabric
          ? Math.sin((x * Math.PI) / 2) * 7 +
            Math.cos((y * Math.PI) / 2) * 5 +
            Math.sin(((x + y) * Math.PI) / 4) * 2
          : 0;
        const i = (y * size + x) * 4;
        pixels[i] = Math.round(128 + weave + grain * (fabric ? 3 : 4));
        pixels[i + 1] = Math.round((fabric ? 243 : 180) + grain * 8);
        pixels[i + 2] = pixels[i];
        pixels[i + 3] = 255;
      }
    const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(fabric ? 6 : 3, fabric ? 6 : 3);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    return texture;
  }
  const weave = surfaceTexture(true),
    patina = surfaceTexture(false);
  const robe = new THREE.MeshStandardMaterial({
    roughness: 0.98,
    metalness: 0.015,
    bumpMap: weave,
    bumpScale: 0.0014,
    roughnessMap: weave,
  });
  const shell = new THREE.MeshStandardMaterial({
    roughness: 0.88,
    metalness: 0.22,
    bumpMap: patina,
    bumpScale: 0.0006,
    roughnessMap: patina,
  });
  const joint = new THREE.MeshStandardMaterial({
    roughness: 0.74,
    metalness: 0.28,
  });
  const baseMaterial = new THREE.MeshStandardMaterial({
    roughness: 0.98,
  });
  function setAccent(color: THREE.Color) {
    shell.color.copy(color);
    robe.color.copy(color);
    joint.color.copy(color).multiplyScalar(0.42);
    baseMaterial.color.copy(color).multiplyScalar(0.32);
  }
  const sphere = new THREE.SphereGeometry(1, 32, 22);
  function add(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    parent = figure,
  ) {
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  }
  function oval(
    position: Point,
    scale: Point,
    material: THREE.Material,
    parent = figure,
  ) {
    const mesh = add(sphere, material, parent);
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    return mesh;
  }
  add(createMeditationAnatomy(shell), shell);
  add(createMeditationGarment(robe), robe);

  const head = new THREE.Group();
  head.position.set(0, 1.86, 0.025);
  head.rotation.set(0.16, -0.08, 0.025);
  figure.add(head);
  const profile: Point[] = [
    [0, 0.015, 0],
    [0.075, 0.03, 0.075],
    [0.135, 0.085, 0.12],
    [0.175, 0.17, 0.16],
    [0.215, 0.29, 0.185],
    [0.225, 0.405, 0.2],
    [0.195, 0.515, 0.18],
    [0.115, 0.58, 0.115],
    [0, 0.603, 0],
  ];
  const curve = new THREE.CatmullRomCurve3(
    profile.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal',
  );
  const rings = 52,
    sides = 64,
    positions: number[] = [],
    indices: number[] = [],
    uv: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const p = curve.getPoint(i / rings);
    for (let j = 0; j <= sides; j++) {
      const theta = (j / sides) * Math.PI * 2,
        front = Math.max(0, Math.cos(theta));
      let x = Math.max(0, p.x) * Math.sin(theta),
        z = Math.max(0, p.z) * Math.cos(theta);
      if (front > 0) {
        z = Math.max(0, p.z) * Math.pow(front, 0.65);
        x *= 1 - 0.035 * front;
      } else z *= 1.08;
      z += 0.025 * Math.exp(-Math.pow((p.y - 0.09) / 0.07, 2)) - 0.025;
      positions.push(x, p.y, z);
      uv.push(j / sides, i / rings);
      if (i < rings && j < sides) {
        const a = i * (sides + 1) + j;
        indices.push(
          a,
          a + 1,
          a + sides + 1,
          a + 1,
          a + sides + 2,
          a + sides + 1,
        );
      }
    }
  }
  const headGeometry = new THREE.BufferGeometry();
  headGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  headGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  headGeometry.setIndex(indices);
  headGeometry.computeVertexNormals();
  const normals = headGeometry.getAttribute('normal'),
    normal = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    const a = i * (sides + 1),
      b = a + sides;
    normal
      .set(
        normals.getX(a) + normals.getX(b),
        normals.getY(a) + normals.getY(b),
        normals.getZ(a) + normals.getZ(b),
      )
      .normalize();
    normals.setXYZ(a, normal.x, normal.y, normal.z);
    normals.setXYZ(b, normal.x, normal.y, normal.z);
  }
  add(headGeometry, shell, head);
  for (const side of [-1, 1]) {
    const ear = oval(
      [side * 0.208, 0.255, -0.052],
      [0.018, 0.057, 0.035],
      joint,
      head,
    );
    ear.rotation.x = -0.14;
    const front = side === 1;
    const foot = oval(
      [-side * 0.43, front ? 0.245 : 0.3, front ? 0.625 : 0.515],
      [0.18, 0.064, 0.095],
      shell,
    );
    foot.rotation.set(0.15, side * 0.25, side * 0.21);
    const palm = oval(
      [side * 0.09, side === 1 ? 0.67 : 0.625, side === 1 ? 0.545 : 0.53],
      [0.135, 0.032, 0.075],
      shell,
    );
    palm.rotation.z = side * 0.09;
  }
  const base = add(
    new THREE.CylinderGeometry(1.035, 1.06, 0.045, 72),
    baseMaterial,
  );
  base.position.y = -0.015;
  base.scale.z = 0.75;

  figure.updateMatrixWorld(true);
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const originals = new Set<THREE.BufferGeometry>();
  figure.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const material = object.material as THREE.Material;
    const parts = batches.get(material) ?? [];
    parts.push(object.geometry.clone().applyMatrix4(object.matrixWorld));
    batches.set(material, parts);
    originals.add(object.geometry);
  });
  const batched = new THREE.Group();
  for (const [material, parts] of batches) {
    const geometry = mergeGeometries(parts, false);
    parts.forEach((part) => part.dispose());
    if (!geometry) {
      batched.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      batches.forEach((values) => values.forEach((part) => part.dispose()));
      return { group: figure, setAccent };
    }
    batched.add(new THREE.Mesh(geometry, material));
  }
  originals.forEach((geometry) => geometry.dispose());
  return { group: batched, setAccent };
}
