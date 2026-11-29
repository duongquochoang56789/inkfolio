import * as THREE from 'three';
import type { Place } from '../content/portfolio';
import type { Surface } from '../core/audio';
import { fbm, mulberry32, smooth, vnoise } from '../core/noise';
import { builders, box, cyl, lampMat, lantern, signpost, windowMat, type Collider } from './builders';
import { inkMat, waterMaterial } from './materials';
import { GROUND, Terrain, type Pt } from './terrain';

export interface PlaceRT {
  data: Place;
  index: number;
  x: number;
  z: number;
  radius: number;
  angle: number;
  door: Pt;
  group: THREE.Group;
  labelY: number;
}

export interface World {
  scene: THREE.Scene;
  terrain: Terrain;
  places: PlaceRT[];
  colliders: Collider[];
  pickables: THREE.Object3D[];
  terrainMesh: THREE.Mesh;
  sun: THREE.DirectionalLight;
  paths: Pt[][];
  update(t: number, dt: number): void;
  setAtmosphere(night: number, dusk: number, focusX: number, focusZ: number, playerX: number, playerY: number, playerZ: number): void;
  surfaceAt(x: number, z: number): Surface;
  shoreFactor(x: number, z: number): number;
}

const PLAZA_R = 7.5;

function layout(places: Place[]) {
  const out: { x: number; z: number; angle: number }[] = [];
  const ring = places.filter((p) => p.section !== 'about');
  let ri = 0;
  for (const p of places) {
    if (p.section === 'about') {
      out.push({ x: 0, z: -13, angle: -Math.PI / 2 });
      continue;
    }
    // góc tính theo (cos, sin) trên mặt phẳng XZ; -PI/2 là phía bắc (-z), chừa chỗ cho Nhà Mực
    const step = (Math.PI * 2) / (ring.length + 1);
    const ang = -Math.PI / 2 + step * (ri + 1);
    let r = ri % 2 === 0 ? 27 : 37;
    if (p.kind === 'lighthouse') r = 46;
    out.push({ x: Math.cos(ang) * r, z: Math.sin(ang) * r, angle: ang });
    ri++;
  }
  return out;
}

function makePath(from: Pt, to: Pt, seed: number): Pt[] {
  const mx = (from.x + to.x) / 2;
  const mz = (from.z + to.z) / 2;
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const len = Math.hypot(dx, dz);
  const off = (vnoise(seed * 3.1, 0.5) - 0.5) * len * 0.45;
  const cx = mx + (-dz / len) * off;
  const cz = mz + (dx / len) * off;
  const pts: Pt[] = [];
  const n = Math.max(8, Math.round(len / 1.5));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    pts.push({ x: a * from.x + b * cx + c * to.x, z: a * from.z + b * cz + c * to.z });
  }
  return pts;
}

export function buildWorld(places: Place[]): World {
  const scene = new THREE.Scene();
  const rnd = mulberry32(20261127);

  // ---------- bố cục địa danh + đường đi ----------
  const lay = layout(places);
  const built = places.map((p) => builders[p.kind]());
  const rts: PlaceRT[] = [];
  const paths: Pt[][] = [];
  places.forEach((p, i) => {
    const { x, z } = lay[i];
    const b = built[i];
    const toC = Math.hypot(x, z) || 1;
    const ux = -x / toC;
    const uz = -z / toC;
    const door = { x: x + ux * (b.radius + 1.6), z: z + uz * (b.radius + 1.6) };
    const start = { x: -ux * PLAZA_R * 0.8, z: -uz * PLAZA_R * 0.8 };
    paths.push(makePath(start, door, i + 1));
    rts.push({ data: p, index: i, x, z, radius: b.radius, angle: Math.atan2(-x, -z), door, group: b.group, labelY: 6 });
  });

  const flats = [{ x: 0, z: 0, r: PLAZA_R }, ...rts.map((r) => ({ x: r.x, z: r.z, r: r.radius + 2.2 }))];
  const terrain = new Terrain(flats, paths);

  // ---------- địa hình ----------
  const SIZE = 180;
  const SEG = 180;
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const grassA = new THREE.Color().setRGB(0.6, 0.71, 0.4, THREE.SRGBColorSpace);
  const grassB = new THREE.Color().setRGB(0.5, 0.64, 0.36, THREE.SRGBColorSpace);
  const grassC = new THREE.Color().setRGB(0.7, 0.73, 0.43, THREE.SRGBColorSpace);
  const sand = new THREE.Color().setRGB(0.88, 0.81, 0.62, THREE.SRGBColorSpace);
  const wet = new THREE.Color().setRGB(0.74, 0.69, 0.55, THREE.SRGBColorSpace);
  const dirt = new THREE.Color().setRGB(0.82, 0.7, 0.52, THREE.SRGBColorSpace);
  const cobble = new THREE.Color().setRGB(0.78, 0.75, 0.69, THREE.SRGBColorSpace);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const inf = terrain.info(x, z);
    pos.setY(i, inf.h);
    const n = fbm(x * 0.06, z * 0.06);
    c.copy(grassA).lerp(grassB, smooth(0.35, 0.65, n)).lerp(grassC, smooth(0.6, 0.8, fbm(x * 0.02 + 9, z * 0.02)) * 0.6);
    c.lerp(sand, 1 - smooth(0.35, 0.75, inf.h));
    if (inf.h < 0.05) c.copy(wet);
    const pw = 1.6 + (vnoise(x * 0.4, z * 0.4) - 0.5) * 0.8;
    if (inf.pd < pw && inf.h > 0.2) c.lerp(dirt, 1 - smooth(pw - 0.5, pw, inf.pd));
    const rr = Math.hypot(x, z);
    if (rr < PLAZA_R) c.lerp(cobble, 1 - smooth(PLAZA_R - 1.2, PLAZA_R, rr));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(geo, inkMat('#ffffff', { vertexColors: true }));
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  const water = waterMaterial();
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), water.material);
  sea.position.y = 0;
  sea.receiveShadow = true;
  scene.add(sea);

  // ---------- ánh sáng ----------
  const hemi = new THREE.HemisphereLight('#fff6e5', '#8a8070', 0.42);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff3dc', 0.85);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -34;
  sc.right = 34;
  sc.top = 34;
  sc.bottom = -34;
  sc.near = 1;
  sc.far = 90;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  const playerLight = new THREE.PointLight('#ffd27d', 0, 14, 1.4);
  scene.add(playerLight);

  // ---------- đặt công trình ----------
  const colliders: Collider[] = [];
  const pickables: THREE.Object3D[] = [];
  const smokes: { m: THREE.Mesh; base: THREE.Vector3; phase: number }[] = [];
  const spinners: THREE.Object3D[] = [];
  const lamps: THREE.Mesh[] = [];
  const smokeMat = inkMat('#e4ded3');
  const smokeGeo = new THREE.IcosahedronGeometry(0.4, 1);
  rts.forEach((rt, i) => {
    const b = built[i];
    const g = rt.group;
    g.position.set(rt.x, GROUND - 0.02, rt.z);
    g.rotation.y = rt.angle;
    g.userData.placeId = rt.data.id;
    scene.add(g);
    pickables.push(g);
    g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(g);
    rt.labelY = bb.max.y + 0.9;
    for (const col of b.colliders) {
      const v = new THREE.Vector3(col.x, 0, col.z).applyMatrix4(g.matrixWorld);
      colliders.push({ x: v.x, z: v.z, r: col.r });
    }
    for (const s of b.smoke ?? []) {
      const wp = s.clone().applyMatrix4(g.matrixWorld);
      for (let k = 0; k < 4; k++) {
        const m = new THREE.Mesh(smokeGeo, smokeMat);
        scene.add(m);
        smokes.push({ m, base: wp, phase: k / 4 });
      }
    }
    if (b.spinner) spinners.push(b.spinner);
    if (b.lamp) lamps.push(b.lamp);
  });

  // ---------- quảng trường ----------
  const plaza = new THREE.Group();
  plaza.position.y = GROUND;
  const sp = signpost(
    rts.map((r, i) => ({ angle: Math.atan2(r.z, r.x), color: ['#b5543c', '#4b69a8', '#d9a441', '#6f8f4e', '#9a6fb0'][i % 5] })),
  );
  plaza.add(sp);
  colliders.push({ x: 0, z: 0, r: 0.5 });
  const stoneCols = ['#c9c3b8', '#bdb6aa', '#d3cdc2', '#b3ada2'];
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.2 + Math.sqrt(rnd()) * (PLAZA_R - 1.6);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.55 + rnd() * 0.25, 0.6 + rnd() * 0.25, 0.08, 6), inkMat(stoneCols[i % 4]));
    st.position.set(Math.cos(a) * r, 0.03, Math.sin(a) * r);
    st.rotation.y = rnd() * 3;
    st.receiveShadow = true;
    plaza.add(st);
  }
  for (const a of [0.7, 2.4, 3.9, 5.5]) {
    const l = lantern();
    l.position.set(Math.cos(a) * (PLAZA_R - 0.6), 0, Math.sin(a) * (PLAZA_R - 0.6));
    plaza.add(l);
    colliders.push({ x: l.position.x, z: l.position.z, r: 0.3 });
  }
  // ghế quanh quảng trường
  for (const a of [1.55, 4.7]) {
    const bench = new THREE.Group();
    bench.add(box(1.8, 0.12, 0.55, '#8a5a3b', 0, 0.5, 0));
    bench.add(box(1.8, 0.45, 0.1, '#8a5a3b', 0, 0.8, -0.25));
    bench.add(box(0.12, 0.5, 0.5, '#6b4129', -0.75, 0.25, 0));
    bench.add(box(0.12, 0.5, 0.5, '#6b4129', 0.75, 0.25, 0));
    bench.position.set(Math.cos(a) * (PLAZA_R - 1.7), 0, Math.sin(a) * (PLAZA_R - 1.7));
    bench.rotation.y = Math.atan2(-bench.position.x, -bench.position.z);
    plaza.add(bench);
    colliders.push({ x: bench.position.x, z: bench.position.z, r: 0.9 });
  }
  scene.add(plaza);

  // đèn dọc đường
  paths.forEach((p, pi) => {
    for (let i = 5; i < p.length - 3; i += 7) {
      const a = p[i];
      const b = p[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const L = Math.hypot(dx, dz) || 1;
      const side = (i + pi) % 2 ? 1 : -1;
      const x = a.x + (-dz / L) * 2.1 * side;
      const z = a.z + (dx / L) * 2.1 * side;
      const l = lantern();
      l.position.set(x, terrain.height(x, z), z);
      scene.add(l);
      colliders.push({ x, z, r: 0.3 });
    }
  });

  // ---------- rải cây, đá, cỏ ----------
  const occupied = (x: number, z: number, pad: number) => {
    if (Math.hypot(x, z) < PLAZA_R + pad + 1) return true;
    for (const r of rts) if (Math.hypot(x - r.x, z - r.z) < r.radius + pad + 2.5) return true;
    return false;
  };
  const scatter = (count: number, pad: number, pathPad: number, minMask = 0.85, minH = 0.35) => {
    const pts: { x: number; z: number; h: number }[] = [];
    let tries = 0;
    while (pts.length < count && tries < count * 30) {
      tries++;
      const x = (rnd() - 0.5) * 140;
      const z = (rnd() - 0.5) * 140;
      const inf = terrain.info(x, z);
      if (inf.m < minMask || inf.h < minH) continue;
      if (inf.pd < pathPad) continue;
      if (occupied(x, z, pad)) continue;
      pts.push({ x, z, h: inf.h });
    }
    return pts;
  };

  const dummy = new THREE.Object3D();
  const inst = (geom: THREE.BufferGeometry, color: THREE.ColorRepresentation, n: number, opts: Parameters<typeof inkMat>[1] = {}, shadow = true) => {
    const m = new THREE.InstancedMesh(geom, inkMat(color, opts), n);
    m.castShadow = shadow;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };

  // cây tán tròn
  const roundTrees = scatter(120, 0.5, 3.2);
  const trunkG = new THREE.CylinderGeometry(0.18, 0.28, 1.6, 7).translate(0, 0.8, 0);
  const crownG = new THREE.IcosahedronGeometry(1.25, 1).translate(0, 2.5, 0);
  const trunks = inst(trunkG, '#ffffff', roundTrees.length);
  const crowns = inst(crownG, '#ffffff', roundTrees.length);
  const trunkC = new THREE.Color('#7a5236');
  const crownCols = ['#6f9a4f', '#5f8a46', '#86a85a', '#e2a33c', '#d98c3a', '#7fa35a'].map((h) => new THREE.Color(h));
  roundTrees.forEach((p, i) => {
    const s = 0.8 + rnd() * 0.6;
    dummy.position.set(p.x, p.h - 0.05, p.z);
    dummy.rotation.set(0, rnd() * 6, 0);
    dummy.scale.set(s, s * (0.9 + rnd() * 0.3), s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);
    trunks.setColorAt(i, trunkC);
    const autumn = rnd() < 0.18;
    crowns.setColorAt(i, crownCols[autumn ? 3 + Math.floor(rnd() * 2) : Math.floor(rnd() * 3)]);
    colliders.push({ x: p.x, z: p.z, r: 0.45 * s });
  });

  // cây thông
  const pines = scatter(70, 0.5, 3.2, 0.9, 0.8);
  const pineA = new THREE.ConeGeometry(1.2, 2.2, 8).translate(0, 2.0, 0);
  const pineB = new THREE.ConeGeometry(0.85, 1.7, 8).translate(0, 3.1, 0);
  const pineT = inst(trunkG, '#7a5236', pines.length);
  const pA = inst(pineA, '#ffffff', pines.length);
  const pB = inst(pineB, '#ffffff', pines.length);
  const pineCols = ['#4f7a4a', '#5c8650', '#46704a'].map((h) => new THREE.Color(h));
  pines.forEach((p, i) => {
    const s = 0.8 + rnd() * 0.7;
    dummy.position.set(p.x, p.h - 0.05, p.z);
    dummy.rotation.set(0, rnd() * 6, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    pineT.setMatrixAt(i, dummy.matrix);
    pA.setMatrixAt(i, dummy.matrix);
    pB.setMatrixAt(i, dummy.matrix);
    const col = pineCols[i % 3];
    pA.setColorAt(i, col);
    pB.setColorAt(i, col);
    colliders.push({ x: p.x, z: p.z, r: 0.45 * s });
  });

  // đá
  const rocks = scatter(55, 0, 2.6, 0.6, 0.15);
  const rockG = new THREE.DodecahedronGeometry(0.6, 0);
  const rockM = inst(rockG, '#ffffff', rocks.length, { flat: true });
  const rockCols = ['#b4ada2', '#a59e93', '#c2bcb1'].map((h) => new THREE.Color(h));
  rocks.forEach((p, i) => {
    const s = 0.5 + rnd() * 1.1;
    dummy.position.set(p.x, p.h + 0.1 * s, p.z);
    dummy.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    dummy.scale.set(s, s * 0.7, s);
    dummy.updateMatrix();
    rockM.setMatrixAt(i, dummy.matrix);
    rockM.setColorAt(i, rockCols[i % 3]);
    if (s > 0.9) colliders.push({ x: p.x, z: p.z, r: 0.5 * s });
  });

  // bụi cây
  const bushes = scatter(90, 0, 2.2, 0.85, 0.4);
  const bushG = new THREE.IcosahedronGeometry(0.55, 1);
  const bushM = inst(bushG, '#ffffff', bushes.length);
  const bushCols = ['#6f9a4f', '#7fa35a', '#5f8a46'].map((h) => new THREE.Color(h));
  bushes.forEach((p, i) => {
    const s = 0.7 + rnd() * 0.8;
    dummy.position.set(p.x, p.h + 0.25 * s, p.z);
    dummy.rotation.set(0, rnd() * 6, 0);
    dummy.scale.set(s * 1.2, s * 0.8, s);
    dummy.updateMatrix();
    bushM.setMatrixAt(i, dummy.matrix);
    bushM.setColorAt(i, bushCols[i % 3]);
  });

  // cỏ
  const grass = scatter(1600, -2.4, 1.7, 0.7, 0.3);
  const grassG = new THREE.ConeGeometry(0.07, 0.42, 3).translate(0, 0.21, 0);
  const grassM = inst(grassG, '#ffffff', grass.length, {}, false);
  const grassCols = ['#4f7a3c', '#5e8a44', '#6e9a4e'].map((h) => new THREE.Color(h));
  grass.forEach((p, i) => {
    const s = 0.7 + rnd() * 0.9;
    dummy.position.set(p.x, p.h - 0.02, p.z);
    dummy.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6, (rnd() - 0.5) * 0.5);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    grassM.setMatrixAt(i, dummy.matrix);
    grassM.setColorAt(i, grassCols[i % 3]);
  });

  // hoa dại
  const fl = scatter(380, -2.4, 1.8, 0.8, 0.4);
  const flG = new THREE.IcosahedronGeometry(0.1, 0).translate(0, 0.28, 0);
  const flM = inst(flG, '#ffffff', fl.length, {}, false);
  const flCols = ['#f5f0e6', '#f2c14e', '#e07a8b', '#c86fb0', '#f5f0e6'].map((h) => new THREE.Color(h));
  fl.forEach((p, i) => {
    dummy.position.set(p.x, p.h, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(0.8 + rnd() * 0.6);
    dummy.updateMatrix();
    flM.setMatrixAt(i, dummy.matrix);
    flM.setColorAt(i, flCols[i % flCols.length]);
  });

  // vài con thuyền nhỏ ngoài khơi
  const boats: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group();
    b.add(box(2.2, 0.5, 0.9, '#8a5a3b', 0, 0.15, 0));
    b.add(box(2.3, 0.1, 1.0, '#6b4129', 0, 0.42, 0));
    b.add(cyl(0.05, 0.05, 2.2, '#6b4129', 0.2, 1.4, 0, 5));
    const sail = box(0.05, 1.5, 1.1, '#f3ead6', 0.2, 1.5, 0.0);
    sail.rotation.x = 0.0;
    b.add(sail);
    const a = 0.8 + i * 2.1;
    b.position.set(Math.cos(a) * 72, 0, Math.sin(a) * 72);
    b.rotation.y = a;
    b.userData.a = a;
    scene.add(b);
    boats.push(b);
  }

  for (const m of [trunks, crowns, pineT, pA, pB, rockM, bushM, grassM, flM]) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }

  const update = (t: number, dt: number) => {
    water.uTime.value = t;
    for (const s of spinners) s.rotation.z -= dt * 0.6;
    for (const l of lamps) l.scale.setScalar(1 + Math.sin(t * 2) * 0.02);
    for (const s of smokes) {
      const k = (t * 0.22 + s.phase) % 1;
      s.m.position.set(s.base.x + Math.sin(k * 5 + s.phase * 9) * 0.3 + k * 0.9, s.base.y + k * 3.2, s.base.z - k * 0.4);
      s.m.scale.setScalar(0.35 + k * 1.1);
      s.m.visible = k < 0.92;
    }
    for (const b of boats) {
      b.userData.a += dt * 0.012;
      const a = b.userData.a as number;
      b.position.set(Math.cos(a) * 72, Math.sin(t * 1.3 + a) * 0.08, Math.sin(a) * 72);
      b.rotation.y = -a;
      b.rotation.z = Math.sin(t * 1.1 + a * 3) * 0.05;
    }
  };

  const winDay = new THREE.Color('#5d80b0');
  const winGlow = new THREE.Color('#ffd778');
  const winEmit = new THREE.Color('#ffb938');
  const lampDayEmit = new THREE.Color('#7a5a10');
  const lampNightEmit = new THREE.Color('#ffd45a');

  const setAtmosphere = (night: number, dusk: number, focusX: number, focusZ: number, playerX: number, playerY: number, playerZ: number) => {
    // xoay mặt trời hạ thấp lúc hoàng hôn, trăng chếch lúc đêm
    const sx = -14 - dusk * 10 + night * 24;
    const sy = 26 - dusk * 13 + night * 4;
    const sz = 12 + dusk * 6 - night * 18;
    sun.position.set(focusX + sx, sy, focusZ + sz);
    sun.target.position.set(focusX, 0, focusZ);
    sun.intensity = 0.85 - dusk * 0.07 - night * 0.30;
    hemi.intensity = 0.42 - dusk * 0.04 - night * 0.12;

    const glow = Math.min(1, Math.max(dusk * 0.78, night));
    windowMat.color.copy(winDay).lerp(winGlow, glow);
    windowMat.emissive.copy(winEmit);
    windowMat.emissiveIntensity = glow * 1.6;

    lampMat.emissive.copy(lampDayEmit).lerp(lampNightEmit, glow);
    lampMat.emissiveIntensity = 0.6 + glow * 1.8;

    playerLight.position.set(playerX, playerY + 2.2, playerZ);
    playerLight.intensity = glow * 0.85;
  };

  const surfaceAt = (x: number, z: number): Surface => {
    if (Math.hypot(x, z) < PLAZA_R) return 'stone';
    const inf = terrain.info(x, z);
    if (inf.pd < 2.2) return 'dirt';
    if (inf.h < 0.42) return 'sand';
    return 'grass';
  };

  const shoreFactor = (x: number, z: number) => {
    const inf = terrain.info(x, z);
    return 1 - smooth(0.35, 1.35, inf.h);
  };

  return { scene, terrain, places: rts, colliders, pickables, terrainMesh, sun, paths, update, setAtmosphere, surfaceAt, shoreFactor };
}
