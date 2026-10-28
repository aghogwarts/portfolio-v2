import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

type Point = [number, number, number];
type Volume = {
  center: THREE.Vector3;
  bound: number;
  blend: number;
  distance: (x: number, y: number, z: number) => number;
};

/** A single blended skin surface closes joints instead of covering gaps with caps. */
export function createMeditationAnatomy(
  material: THREE.Material,
): THREE.BufferGeometry {
  const volumes: Volume[] = [];
  function ellipsoid(
    center: Point,
    radii: Point,
    blend = 0.045,
    rotation = new THREE.Quaternion(),
  ) {
    const origin = new THREE.Vector3(...center);
    const e = new THREE.Matrix4().makeRotationFromQuaternion(rotation).elements;
    const scale = Math.min(...radii);
    volumes.push({
      center: origin,
      bound: Math.max(...radii) + blend * 3,
      blend,
      distance(x, y, z) {
        const px = (e[0] * x + e[1] * y + e[2] * z) / radii[0];
        const py = (e[4] * x + e[5] * y + e[6] * z) / radii[1];
        const pz = (e[8] * x + e[9] * y + e[10] * z) / radii[2];
        return (Math.sqrt(px * px + py * py + pz * pz) - 1) * scale;
      },
    });
  }
  function arm(points: Point[], profile: Point[]) {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p)),
      false,
      'centripetal',
    );
    const samples = curve.getSpacedPoints(28);
    const center = samples
      .reduce((sum, p) => sum.add(p), new THREE.Vector3())
      .multiplyScalar(1 / samples.length);
    const segments = samples.slice(0, -1).map((a, i) => {
      const b = samples[i + 1],
        axis = b.clone().sub(a);
      return {
        a,
        axis,
        length2: axis.lengthSq(),
        ra: radius(i / (samples.length - 1)),
        rb: radius((i + 1) / (samples.length - 1)),
      };
    });
    function radius(t: number) {
      const k = Math.min(
        profile.length - 2,
        Math.max(
          0,
          profile.findIndex(
            (p, i) => i < profile.length - 1 && t <= profile[i + 1][0],
          ),
        ),
      );
      const a = profile[k],
        b = profile[k + 1];
      const u = THREE.MathUtils.clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
      return THREE.MathUtils.lerp(a[1], b[1], u * u * (3 - 2 * u));
    }
    const bound = Math.max(...samples.map((p) => p.distanceTo(center))) + 0.25;
    volumes.push({
      center,
      bound,
      blend: 0.065,
      distance(x, y, z) {
        const wx = x + center.x,
          wy = y + center.y,
          wz = z + center.z;
        let distance = 0.5;
        for (const segment of segments) {
          const dx = wx - segment.a.x,
            dy = wy - segment.a.y,
            dz = wz - segment.a.z;
          const u = THREE.MathUtils.clamp(
            (dx * segment.axis.x + dy * segment.axis.y + dz * segment.axis.z) /
              segment.length2,
            0,
            1,
          );
          const px = dx - segment.axis.x * u,
            py = dy - segment.axis.y * u,
            pz = dz - segment.axis.z * u;
          const r = THREE.MathUtils.lerp(segment.ra, segment.rb, u);
          const d2 = px * px + py * py + pz * pz;
          if (d2 < (distance + r) * (distance + r))
            distance = Math.min(distance, Math.sqrt(d2) - r);
        }
        return distance;
      },
    });
  }
  function bridge(a: Point, b: Point, ra: number, rb: number, blend = 0.045) {
    const start = new THREE.Vector3(...a),
      end = new THREE.Vector3(...b);
    const axis = end.clone().sub(start),
      length2 = axis.lengthSq();
    const center = start.clone().add(end).multiplyScalar(0.5);
    const offset = center.clone().sub(start);
    volumes.push({
      center,
      bound: axis.length() * 0.5 + Math.max(ra, rb) + blend * 3,
      blend,
      distance(x, y, z) {
        const px = x + offset.x,
          py = y + offset.y,
          pz = z + offset.z;
        const t = THREE.MathUtils.clamp(
          (px * axis.x + py * axis.y + pz * axis.z) / length2,
          0,
          1,
        );
        const dx = px - axis.x * t,
          dy = py - axis.y * t,
          dz = pz - axis.z * t;
        return (
          Math.sqrt(dx * dx + dy * dy + dz * dz) -
          THREE.MathUtils.lerp(ra, rb, t)
        );
      },
    });
  }

  // Rib cage, abdomen, pelvis and neck overlap into one continuous body.
  ellipsoid([0, 1.4, -0.015], [0.39, 0.29, 0.22]);
  ellipsoid([0, 1.11, -0.015], [0.31, 0.3, 0.2]);
  ellipsoid([0, 0.84, -0.005], [0.285, 0.28, 0.195]);
  ellipsoid([0, 0.61, -0.015], [0.35, 0.23, 0.23]);
  ellipsoid([0, 1.82, -0.03], [0.105, 0.245, 0.095], 0.065);
  for (const side of [-1, 1]) {
    const p = (x: number, y: number, z: number): Point => [side * x, y, z];
    bridge(p(0.085, 1.7, -0.025), p(0.38, 1.52, -0.035), 0.08, 0.095, 0.08);
    const handY = side === 1 ? 0.67 : 0.625;
    const handZ = side === 1 ? 0.545 : 0.53;
    // A single smoothly varying contour replaces separate muscle balls/ridges.
    arm(
      [
        p(0.32, 1.54, -0.015),
        p(0.46, 1.45, 0),
        p(0.54, 1.2, 0.01),
        p(0.59, 0.92, 0.08),
        p(0.51, 0.78, 0.26),
        p(0.32, 0.7, 0.415),
        p(0.22, 0.665, 0.485),
        p(0.115, handY, handZ),
      ],
      [
        [0, 0.09, 0],
        [0.13, side === 1 ? 0.14 : 0.105, 0],
        [0.32, 0.118, 0],
        [0.52, 0.079, 0],
        [0.68, 0.087, 0],
        [0.88, 0.047, 0],
        [1, 0.037, 0],
      ],
    );
  }

  const resolution = 84,
    extent = 1.0;
  const center = new THREE.Vector3(0, 1.18, 0.16);
  const field = new MarchingCubes(resolution, material, false, false, 70000);
  field.isolation = 0;
  for (let z = 0; z < resolution; z++) {
    const wz = ((z / resolution) * 2 - 1) * extent + center.z;
    for (let y = 0; y < resolution; y++) {
      const wy = ((y / resolution) * 2 - 1) * extent + center.y;
      for (let x = 0; x < resolution; x++) {
        const wx = ((x / resolution) * 2 - 1) * extent;
        let distance = 0.5;
        for (const volume of volumes) {
          const dx = wx - volume.center.x,
            dy = wy - volume.center.y,
            dz = wz - volume.center.z;
          if (dx * dx + dy * dy + dz * dz > volume.bound * volume.bound)
            continue;
          const next = volume.distance(dx, dy, dz);
          const h =
            Math.max(volume.blend - Math.abs(distance - next), 0) /
            volume.blend;
          distance = Math.min(distance, next) - h * h * volume.blend * 0.25;
        }
        field.field[z * resolution * resolution + y * resolution + x] =
          -distance;
      }
    }
  }
  // Smooth the sampled field before extracting normals; one separable pass
  // removes voxel-sized ripples without adding new anatomy volumes.
  let smooth = field.field;
  for (const stride of [1, resolution, resolution * resolution]) {
    const next = new Float32Array(smooth);
    for (let z = 1; z < resolution - 1; z++) {
      for (let y = 1; y < resolution - 1; y++) {
        for (let x = 1; x < resolution - 1; x++) {
          const i = z * resolution * resolution + y * resolution + x;
          next[i] =
            smooth[i] * 0.5 + (smooth[i - stride] + smooth[i + stride]) * 0.25;
        }
      }
    }
    smooth = next;
  }
  field.field.set(smooth);
  field.update();
  const count = field.count;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(
    field.geometry.getAttribute('position').array.slice(0, count * 3),
  );
  const normals = new Float32Array(
    field.geometry.getAttribute('normal').array.slice(0, count * 3),
  );
  const uv = new Float32Array(count * 2),
    indices = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = positions[i * 3] * extent;
    positions[i * 3 + 1] = positions[i * 3 + 1] * extent + center.y;
    positions[i * 3 + 2] = positions[i * 3 + 2] * extent + center.z;
    uv[i * 2] =
      Math.atan2(positions[i * 3], positions[i * 3 + 2]) / (Math.PI * 2) + 0.5;
    uv[i * 2 + 1] = positions[i * 3 + 1] / 2;
    indices[i] = i;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  field.geometry.dispose();
  return geometry;
}
