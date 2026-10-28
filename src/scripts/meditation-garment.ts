import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

type Point = [number, number, number];
type Shape = {
  center: THREE.Vector3;
  bound: number;
  sample: (x: number, y: number, z: number) => number;
};

/** Closed, continuous robe envelope: no open patches at shoulders, hips or knees. */
export function createMeditationGarment(
  material: THREE.Material,
): THREE.BufferGeometry {
  function oval(center: Point, radius: Point): Shape {
    return {
      center: new THREE.Vector3(...center),
      bound: Math.max(...radius) + 0.2,
      sample(x, y, z) {
        const a = x / radius[0],
          b = y / radius[1],
          c = z / radius[2];
        const k0 = Math.sqrt(a * a + b * b + c * c);
        const k1 = Math.sqrt(
          (a * a) / (radius[0] * radius[0]) +
            (b * b) / (radius[1] * radius[1]) +
            (c * c) / (radius[2] * radius[2]),
        );
        return k1 > 1e-8 ? (k0 * (k0 - 1)) / k1 : -Math.min(...radius);
      },
    };
  }
  function sweep(points: Point[], radii: number[], vertical = 1): Shape {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p)),
      false,
      'centripetal',
    );
    const samples = curve.getSpacedPoints(28);
    const center = samples
      .reduce((sum, p) => sum.add(p), new THREE.Vector3())
      .divideScalar(samples.length);
    const radius = (t: number) => {
      const part = t * (radii.length - 1),
        k = Math.min(Math.floor(part), radii.length - 2);
      const u = part - k;
      return THREE.MathUtils.lerp(radii[k], radii[k + 1], u * u * (3 - 2 * u));
    };
    const segments = samples.slice(0, -1).map((a, i) => ({
      a,
      axis: samples[i + 1].clone().sub(a),
      ra: radius(i / 28),
      rb: radius((i + 1) / 28),
    }));
    return {
      center,
      bound:
        Math.max(...samples.map((p) => p.distanceTo(center))) +
        Math.max(...radii) +
        0.12,
      sample(x, y, z) {
        const wx = x + center.x,
          wy = y + center.y,
          wz = z + center.z;
        let distance = 0.6;
        for (const s of segments) {
          const x = wx - s.a.x,
            y = wy - s.a.y,
            z = wz - s.a.z;
          const t = THREE.MathUtils.clamp(
            (x * s.axis.x + y * s.axis.y + z * s.axis.z) / s.axis.lengthSq(),
            0,
            1,
          );
          const dx = x - t * s.axis.x,
            dy = y - t * s.axis.y,
            dz = z - t * s.axis.z;
          const r = THREE.MathUtils.lerp(s.ra, s.rb, t),
            d2 = dx * dx + (dy * dy) / (vertical * vertical) + dz * dz;
          if (d2 < (distance + r) * (distance + r))
            distance = Math.min(distance, Math.sqrt(d2) - r);
        }
        return distance;
      },
    };
  }
  const smoothMin = (a: number, b: number, width: number) => {
    const h = Math.max(width - Math.abs(a - b), 0) / width;
    return Math.min(a, b) - h * h * width * 0.25;
  };
  const distance = (shape: Shape, x: number, y: number, z: number) => {
    const dx = x - shape.center.x,
      dy = y - shape.center.y,
      dz = z - shape.center.z;
    if (dx * dx + dy * dy + dz * dz > shape.bound * shape.bound) return 0.6;
    return shape.sample(dx, dy, dz);
  };
  const torso = [
    oval([0, 1.38, -0.015], [0.425, 0.345, 0.255]),
    oval([0, 1.05, -0.005], [0.345, 0.34, 0.242]),
    oval([0, 0.74, 0.005], [0.355, 0.3, 0.255]),
  ];
  const lower = [
    oval([0, 0.49, -0.015], [0.43, 0.25, 0.31]),
    oval([0, 0.35, 0.34], [0.48, 0.29, 0.36]),
  ];
  for (const side of [-1, 1]) {
    lower.push(
      sweep(
        [
          [side * 0.19, 0.49, -0.02],
          [side * 0.51, 0.4, 0.055],
          [side * 0.77, 0.29, 0.19],
          [side * 0.8, 0.25, 0.3],
        ],
        [0.205, 0.22, 0.205, 0.165],
        0.84,
      ),
    );
    lower.push(
      sweep(
        [
          [side * 0.8, 0.25, 0.29],
          [side * 0.61, 0.18, 0.46],
          [side * 0.15, side === 1 ? 0.13 : 0.21, side === 1 ? 0.65 : 0.49],
          [-side * 0.34, side === 1 ? 0.22 : 0.28, side === 1 ? 0.63 : 0.52],
        ],
        [0.17, 0.145, 0.105, 0.073],
        0.82,
      ),
    );
  }
  const cuff = new THREE.Vector3(-0.22, 0.666, 0.485);
  const cuffNormal = new THREE.Vector3(0.21, -0.074, 0.155).normalize();
  const sleeve = sweep(
    [
      [-0.31, 1.55, -0.02],
      [-0.46, 1.46, 0],
      [-0.55, 1.19, 0.005],
      [-0.615, 0.93, 0.08],
      [-0.54, 0.8, 0.23],
      [-0.42, 0.735, 0.34],
      [-0.205, 0.66, 0.497],
    ],
    [0.15, 0.165, 0.155, 0.14, 0.125, 0.1, 0.066],
  );
  const foldPaths = [
    [
      [-0.31, 1.58],
      [-0.2, 1.32],
      [0.06, 1.18],
      [0.27, 1.13],
    ],
    [
      [-0.29, 1.24],
      [-0.17, 1.0],
      [0.04, 0.89],
      [0.25, 0.84],
    ],
    [
      [-0.24, 0.96],
      [-0.1, 0.74],
      [0.12, 0.66],
      [0.27, 0.65],
    ],
  ].map((points) =>
    new THREE.CatmullRomCurve3(
      points.map(([x, y]) => new THREE.Vector3(x, y, 0)),
      false,
      'centripetal',
    ).getPoints(16),
  );
  function clothRelief(x: number, y: number, z: number) {
    let relief = 0;
    if (y > 0.65 && z > 0.1) {
      for (let f = 0; f < foldPaths.length; f++) {
        const path = foldPaths[f];
        let best = Infinity,
          along = 0;
        for (let i = 0; i < path.length - 1; i++) {
          const a = path[i],
            b = path[i + 1],
            dx = b.x - a.x,
            dy = b.y - a.y;
          const t = THREE.MathUtils.clamp(
            ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy),
            0,
            1,
          );
          const px = x - a.x - t * dx,
            py = y - a.y - t * dy,
            d = px * px + py * py;
          if (d < best) {
            best = d;
            along = (i + t) / 16;
          }
        }
        const fade = Math.sin(Math.PI * along);
        const width = [0.026, 0.033, 0.03][f];
        relief +=
          [0.009, 0.012, 0.008][f] *
          fade *
          (Math.exp(-best / (width * width)) -
            0.28 * Math.exp(-best / (width * width * 3)));
      }
    }
    if (y < 0.66 && z > 0.26) {
      const t = THREE.MathUtils.clamp((z - 0.26) / 0.45, 0, 1);
      for (const anchor of [-0.42, -0.12, 0.24, 0.51]) {
        const d =
          x - anchor * (0.22 + 0.78 * t) - 0.025 * Math.sin(t * 4 + anchor * 3);
        relief += 0.012 * Math.exp((-d * d) / 0.0013) * Math.sin(Math.PI * t);
      }
    }
    return relief * THREE.MathUtils.smoothstep(z, 0.03, 0.23);
  }

  const resolution = 104,
    extent = 1.06,
    center = new THREE.Vector3(0, 0.88, 0.1);
  const mesh = new MarchingCubes(resolution, material, false, false, 110000);
  mesh.isolation = 0;
  for (let z = 0; z < resolution; z++) {
    const wz = ((z / resolution) * 2 - 1) * extent + center.z;
    for (let y = 0; y < resolution; y++) {
      const wy = ((y / resolution) * 2 - 1) * extent + center.y;
      for (let x = 0; x < resolution; x++) {
        const wx = ((x / resolution) * 2 - 1) * extent;
        let upper = 0.6;
        for (const shape of torso)
          upper = smoothMin(upper, distance(shape, wx, wy, wz), 0.09);
        // This diagonal is a closed neckline, not the boundary of an open sheet.
        upper = Math.max(upper, (wy + 0.55 * wx - 1.45) / 1.14);
        let value = upper;
        for (const shape of lower)
          value = smoothMin(value, distance(shape, wx, wy, wz), 0.075);
        const endPlane =
          (wx - cuff.x) * cuffNormal.x +
          (wy - cuff.y) * cuffNormal.y +
          (wz - cuff.z) * cuffNormal.z;
        const arm = Math.max(distance(sleeve, wx, wy, wz), endPlane);
        value = smoothMin(value, arm, 0.075);
        if (Math.abs(value) < 0.065) value -= clothRelief(wx, wy, wz);
        mesh.field[z * resolution * resolution + y * resolution + x] = -value;
      }
    }
  }
  mesh.update();
  const count = mesh.count,
    geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(
    mesh.geometry.getAttribute('position').array.slice(0, count * 3),
  );
  const normals = new Float32Array(
    mesh.geometry.getAttribute('normal').array.slice(0, count * 3),
  );
  const uv = new Float32Array(count * 2),
    indices = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] *= extent;
    positions[i * 3 + 1] = positions[i * 3 + 1] * extent + center.y;
    positions[i * 3 + 2] = positions[i * 3 + 2] * extent + center.z;
    uv[i * 2] = positions[i * 3] * 0.6 + 0.5;
    uv[i * 2 + 1] = positions[i * 3 + 1] * 0.6;
    indices[i] = i;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  mesh.geometry.dispose();
  return geometry;
}
