import * as THREE from 'three';
import type { LandmarkKind } from '../content/portfolio';
import { inkMat, patchInk } from './materials';

export const windowMat = patchInk(new THREE.MeshLambertMaterial({ color: '#5d80b0' }));
export const lampMat = patchInk(new THREE.MeshLambertMaterial({ color: '#f6d76b', emissive: '#7a5a10', emissiveIntensity: 0.6 }));

export interface Collider {
  x: number;
  z: number;
  r: number;
}

export interface Built {
  group: THREE.Group;
  /** collider theo toạ độ local (trước khi xoay/đặt) */
  colliders: Collider[];
  radius: number;
  /** điểm sinh khói ống khói (local) */
  smoke?: THREE.Vector3[];
  /** vật thể cần quay (cánh cối xay gió) */
  spinner?: THREE.Object3D;
  lamp?: THREE.Mesh;
}

// ---------- bộ dụng cụ khối cơ bản ----------
type C = THREE.ColorRepresentation;

function mesh(g: THREE.BufferGeometry, color: C, opts: Parameters<typeof inkMat>[1] = {}) {
  const m = new THREE.Mesh(g, inkMat(color, opts));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function box(w: number, h: number, d: number, color: C, x = 0, y = 0, z = 0) {
  const m = mesh(new THREE.BoxGeometry(w, h, d), color);
  m.position.set(x, y, z);
  return m;
}
export function cyl(rt: number, rb: number, h: number, color: C, x = 0, y = 0, z = 0, seg = 14) {
  const m = mesh(new THREE.CylinderGeometry(rt, rb, h, seg), color);
  m.position.set(x, y, z);
  return m;
}
export function sphere(r: number, color: C, x = 0, y = 0, z = 0, ws = 14, hs = 10) {
  const m = mesh(new THREE.SphereGeometry(r, ws, hs), color);
  m.position.set(x, y, z);
  return m;
}
export function cone(r: number, h: number, color: C, x = 0, y = 0, z = 0, seg = 12) {
  const m = mesh(new THREE.ConeGeometry(r, h, seg), color);
  m.position.set(x, y, z);
  return m;
}
/** lăng trụ tam giác (mái nhà), sống mái chạy theo trục X */
export function prism(length: number, height: number, depth: number, color: C) {
  const s = new THREE.Shape();
  s.moveTo(-depth / 2, 0);
  s.lineTo(depth / 2, 0);
  s.lineTo(0, height);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: length, bevelEnabled: false });
  g.translate(0, 0, -length / 2);
  g.rotateY(Math.PI / 2);
  return mesh(g, color);
}

const WOOD = '#8a5a3b';
const WOOD_D = '#6b4129';
const STONE = '#b9b2a6';
const TRIM = '#f1ead9';

function windowAt(g: THREE.Group, x: number, y: number, z: number, w = 0.8, h = 0.8, rotY = 0) {
  const win = new THREE.Group();
  win.add(box(w + 0.16, h + 0.16, 0.06, TRIM, 0, 0, 0));
  const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), windowMat);
  pane.position.set(0, 0, 0.02);
  win.add(pane);
  win.add(box(0.06, h, 0.1, TRIM, 0, 0, 0.04));
  win.add(box(w, 0.06, 0.1, TRIM, 0, 0, 0.04));
  win.position.set(x, y, z);
  win.rotation.y = rotY;
  g.add(win);
}

interface HouseOpts {
  w: number;
  d: number;
  h: number;
  wall: C;
  roof: C;
  roofH?: number;
  door?: C;
  chimney?: boolean;
}

function house(o: HouseOpts) {
  const g = new THREE.Group();
  const roofH = o.roofH ?? 1.7;
  g.add(box(o.w, o.h, o.d, o.wall, 0, o.h / 2, 0));
  // dầm gỗ góc nhà
  for (const sx of [-1, 1]) g.add(box(0.18, o.h, 0.18, WOOD, (sx * o.w) / 2, o.h / 2, o.d / 2));
  const roof = prism(o.w + 0.7, roofH, o.d + 0.8, o.roof);
  roof.position.y = o.h;
  g.add(roof);
  g.add(box(0.95, 1.65, 0.1, o.door ?? WOOD, 0, 0.83, o.d / 2 + 0.03));
  g.add(sphere(0.06, '#d9a441', 0.3, 0.85, o.d / 2 + 0.1, 6, 4));
  g.add(box(1.5, 0.22, 0.7, STONE, 0, 0.11, o.d / 2 + 0.4));
  windowAt(g, -o.w * 0.3, o.h * 0.58, o.d / 2 + 0.03);
  windowAt(g, o.w * 0.3, o.h * 0.58, o.d / 2 + 0.03);
  windowAt(g, o.w / 2 + 0.03, o.h * 0.58, 0, 0.7, 0.7, Math.PI / 2);
  windowAt(g, -o.w / 2 - 0.03, o.h * 0.58, 0, 0.7, 0.7, -Math.PI / 2);
  let smoke: THREE.Vector3 | undefined;
  if (o.chimney) {
    const cx = o.w * 0.28;
    const cz = -o.d * 0.18;
    g.add(box(0.6, roofH + 1.2, 0.6, '#a69a8c', cx, o.h + (roofH + 1.2) / 2 - 0.1, cz));
    g.add(box(0.75, 0.18, 0.75, '#8f8376', cx, o.h + roofH + 1.1, cz));
    smoke = new THREE.Vector3(cx, o.h + roofH + 1.3, cz);
  }
  return { g, smoke };
}

function fence(g: THREE.Group, x0: number, z0: number, x1: number, z1: number) {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(2, Math.round(len / 1.1));
  const ang = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    g.add(box(0.14, 0.9, 0.14, WOOD, x0 + (x1 - x0) * t, 0.45, z0 + (z1 - z0) * t));
  }
  for (const y of [0.35, 0.7]) {
    const rail = box(0.07, 0.1, len, WOOD_D, (x0 + x1) / 2, y, (z0 + z1) / 2);
    rail.rotation.y = ang;
    g.add(rail);
  }
}

function flowers(g: THREE.Group, cx: number, cz: number, w: number, d: number, seed = 1) {
  const cols = ['#e07a8b', '#f2c14e', '#f5f0e6', '#c86fb0'];
  g.add(box(w, 0.18, d, '#7a5338', cx, 0.09, cz));
  let s = seed;
  for (let i = 0; i < Math.round(w * d * 5); i++) {
    s = (s * 9301 + 49297) % 233280;
    const r1 = s / 233280;
    s = (s * 9301 + 49297) % 233280;
    const r2 = s / 233280;
    g.add(sphere(0.12, cols[i % cols.length], cx + (r1 - 0.5) * w * 0.85, 0.3, cz + (r2 - 0.5) * d * 0.8, 6, 4));
  }
}

function signBoard(g: THREE.Group, x: number, z: number, color: C = '#e9dcc0') {
  g.add(cyl(0.07, 0.07, 1.4, WOOD, x, 0.7, z, 6));
  g.add(box(1.2, 0.6, 0.08, color, x, 1.3, z + 0.06));
}

function crate(g: THREE.Group, x: number, z: number, s = 0.6, y = 0) {
  const c = box(s, s, s, '#a87a4f', x, y + s / 2, z);
  c.rotation.y = (x * 13.1 + z * 7.7) % 1;
  g.add(c);
}
function barrel(g: THREE.Group, x: number, z: number) {
  g.add(cyl(0.32, 0.28, 0.8, '#9a6a44', x, 0.4, z, 10));
  g.add(cyl(0.335, 0.335, 0.08, '#4b4b52', x, 0.62, z, 10));
}

// ---------- các công trình ----------

function cottage(): Built {
  const { g, smoke } = house({ w: 4.6, d: 3.6, h: 2.6, wall: '#f0e7d4', roof: '#4b69a8', chimney: true });
  fence(g, -3.8, 2.6, -1.2, 2.6);
  fence(g, 1.2, 2.6, 3.8, 2.6);
  fence(g, -3.8, 2.6, -3.8, -1.6);
  fence(g, 3.8, 2.6, 3.8, -1.6);
  flowers(g, -2.4, 3.3, 1.8, 0.7, 3);
  flowers(g, 2.4, 3.3, 1.8, 0.7, 7);
  // ghế dài
  g.add(box(1.6, 0.12, 0.5, WOOD, -3.0, 0.5, 1.2));
  g.add(box(0.12, 0.5, 0.4, WOOD_D, -3.6, 0.25, 1.2));
  g.add(box(0.12, 0.5, 0.4, WOOD_D, -2.4, 0.25, 1.2));
  return { group: g, colliders: [{ x: 0, z: 0, r: 3.0 }], radius: 3.4, smoke: smoke ? [smoke] : [] };
}

function workshop(): Built {
  const { g, smoke } = house({ w: 5.2, d: 3.8, h: 2.7, wall: '#d9c6a5', roof: '#b5543c', chimney: true, roofH: 1.6 });
  // đe
  g.add(box(0.5, 0.5, 0.5, '#6b6b72', 3.6, 0.25, 1.4));
  g.add(box(0.9, 0.25, 0.4, '#4a4a52', 3.6, 0.62, 1.4));
  crate(g, -3.4, 1.3, 0.7);
  crate(g, -3.9, 0.4, 0.55);
  crate(g, -3.5, 1.2, 0.45, 0.7);
  barrel(g, 3.4, -0.6);
  signBoard(g, 1.9, 3.1, '#f2d9a6');
  // bánh răng trên biển hiệu
  const gear = cyl(0.22, 0.22, 0.06, '#7b7f8a', 1.9, 1.3, 3.22, 8);
  gear.rotation.x = Math.PI / 2;
  g.add(gear);
  return { group: g, colliders: [{ x: 0, z: 0, r: 3.2 }, { x: 3.6, z: 1.4, r: 0.6 }], radius: 3.6, smoke: smoke ? [smoke] : [] };
}

function observatory(): Built {
  const g = new THREE.Group();
  g.add(cyl(1.75, 2.0, 4.2, '#d2c9b6', 0, 2.1, 0, 18));
  g.add(cyl(1.98, 1.98, 0.28, TRIM, 0, 4.25, 0, 18));
  const dome = mesh(new THREE.SphereGeometry(1.85, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#6fa39a');
  dome.position.y = 4.35;
  g.add(dome);
  const slit = box(0.5, 1.9, 0.3, '#2f3a44', 0, 5.0, 0.95);
  slit.rotation.x = -0.5;
  g.add(slit);
  const scope = cyl(0.16, 0.24, 2.2, '#c49a52', 0, 5.6, 1.1, 10);
  scope.rotation.x = 0.9;
  g.add(scope);
  g.add(box(0.95, 1.7, 0.12, WOOD, 0, 0.85, 1.95));
  windowAt(g, 0, 2.9, 1.82, 0.5, 0.6);
  windowAt(g, 1.7, 2.6, 0.5, 0.45, 0.55, 1.3);
  windowAt(g, -1.7, 2.6, 0.5, 0.45, 0.55, -1.3);
  g.add(box(1.5, 0.22, 0.7, STONE, 0, 0.11, 2.3));
  // kính viễn vọng nhỏ ngoài sân
  const tri = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const leg = cyl(0.04, 0.04, 1.3, WOOD_D, Math.sin((i * Math.PI * 2) / 3) * 0.3, 0.6, Math.cos((i * Math.PI * 2) / 3) * 0.3, 5);
    leg.rotation.z = Math.sin((i * Math.PI * 2) / 3) * 0.35;
    leg.rotation.x = -Math.cos((i * Math.PI * 2) / 3) * 0.35;
    tri.add(leg);
  }
  const t2 = cyl(0.08, 0.12, 1.1, '#c49a52', 0, 1.35, 0, 8);
  t2.rotation.x = 1.0;
  tri.add(t2);
  tri.position.set(2.6, 0, 1.6);
  g.add(tri);
  return { group: g, colliders: [{ x: 0, z: 0, r: 2.2 }, { x: 2.6, z: 1.6, r: 0.5 }], radius: 3.0 };
}

function windmill(): Built {
  const g = new THREE.Group();
  g.add(cyl(1.15, 1.8, 5.2, '#ece2cb', 0, 2.6, 0, 12));
  g.add(cone(1.55, 1.7, '#a0523d', 0, 6.05, 0, 12));
  g.add(box(0.95, 1.7, 0.12, WOOD, 0, 0.85, 1.78));
  windowAt(g, 0, 3.4, 1.38, 0.45, 0.55);
  g.add(cyl(0.18, 0.18, 0.8, WOOD_D, 0, 5.0, 1.45, 8).rotateX(Math.PI / 2));
  const blades = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.add(box(0.16, 4.3, 0.1, WOOD_D, 0, 2.15, 0));
    arm.add(box(0.85, 3.2, 0.05, '#f3ead6', 0.5, 2.55, 0.06));
    for (let k = 0; k < 5; k++) arm.add(box(0.9, 0.05, 0.08, WOOD, 0.5, 1.1 + k * 0.72, 0.09));
    arm.rotation.z = (i * Math.PI) / 2;
    blades.add(arm);
  }
  blades.add(sphere(0.3, '#6b4129', 0, 0, 0, 8, 6));
  blades.position.set(0, 5.0, 1.9);
  g.add(blades);
  // bao lúa
  for (let i = 0; i < 3; i++) g.add(sphere(0.38, '#d8c08a', -2.0 - i * 0.45, 0.35, 1.0 + (i % 2) * 0.4, 8, 6));
  barrel(g, 2.0, 1.2);
  return { group: g, colliders: [{ x: 0, z: 0, r: 2.0 }], radius: 2.8, spinner: blades };
}

function lighthouse(): Built {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rk = mesh(new THREE.DodecahedronGeometry(0.7 + (i % 3) * 0.25), '#a9a39a', { flat: true });
    rk.position.set(Math.cos(a) * 2.0, 0.2, Math.sin(a) * 2.0);
    g.add(rk);
  }
  const bands = ['#f4efe6', '#c0443a', '#f4efe6', '#c0443a', '#f4efe6'];
  let y = 0;
  for (let i = 0; i < bands.length; i++) {
    const h = 1.55;
    const r0 = 1.5 - i * 0.11;
    const r1 = 1.5 - (i + 1) * 0.11;
    g.add(cyl(r1, r0, h, bands[i], 0, y + h / 2, 0, 16));
    y += h;
  }
  g.add(cyl(1.35, 1.35, 0.22, '#3e3c44', 0, y + 0.11, 0, 16));
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.1, 12), lampMat);
  lamp.position.y = y + 0.77;
  g.add(lamp);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.add(box(0.07, 1.1, 0.07, '#3e3c44', Math.cos(a) * 0.78, y + 0.77, Math.sin(a) * 0.78));
  }
  g.add(cone(1.05, 1.1, '#c0443a', 0, y + 1.85, 0, 12));
  g.add(sphere(0.14, '#3e3c44', 0, y + 2.45, 0, 6, 4));
  g.add(box(0.9, 1.6, 0.12, WOOD, 0, 0.8, 1.47));
  return { group: g, colliders: [{ x: 0, z: 0, r: 1.8 }], radius: 2.4, lamp };
}

function library(): Built {
  const g = new THREE.Group();
  g.add(box(7.4, 0.45, 5.6, STONE, 0, 0.22, 0));
  g.add(box(6.2, 3.1, 3.6, '#e7ddca', 0, 0.45 + 1.55, -0.6));
  for (let i = 0; i < 5; i++) {
    const x = -2.6 + i * 1.3;
    g.add(cyl(0.24, 0.27, 3.1, '#f2ece0', x, 0.45 + 1.55, 1.75, 12));
    g.add(box(0.6, 0.18, 0.6, '#e2dace', x, 0.45 + 3.15, 1.75));
  }
  g.add(box(6.8, 0.35, 4.9, '#ddd3c2', 0, 3.75, 0));
  const roof = prism(6.8, 1.3, 5.0, '#7d8fa6');
  roof.position.y = 3.92;
  g.add(roof);
  for (let i = 0; i < 3; i++) g.add(box(3.4 - i * 0.4, 0.18, 0.5, STONE, 0, 0.09 + i * 0.13, 3.0 - i * 0.28 + 0.3));
  g.add(box(1.1, 2.0, 0.1, WOOD_D, 0, 1.45, 1.22));
  windowAt(g, -2.0, 2.3, 1.22, 0.7, 1.2);
  windowAt(g, 2.0, 2.3, 1.22, 0.7, 1.2);
  // chồng sách
  const bk = ['#b5543c', '#4b69a8', '#d9a441', '#6f8f4e'];
  for (let i = 0; i < 4; i++) g.add(box(0.7, 0.16, 0.5, bk[i], 3.1, 0.53 + i * 0.16, 2.3).rotateY(i * 0.3));
  return { group: g, colliders: [{ x: 0, z: -0.3, r: 3.8 }], radius: 4.4 };
}

function market(): Built {
  const g = new THREE.Group();
  const awnings: [C, C][] = [
    ['#b5543c', '#f3ead6'],
    ['#4b69a8', '#f3ead6'],
    ['#d9a441', '#f3ead6'],
  ];
  const goods: C[][] = [
    ['#e07a52', '#f2c14e', '#7fa35a'],
    ['#9a6fb0', '#5d80b0', '#e0d6c0'],
    ['#c0443a', '#6f8f4e', '#e8b04a'],
  ];
  const cols: { x: number; z: number; r: number }[] = [];
  for (let s = 0; s < 3; s++) {
    const a = (s - 1) * 0.75;
    const st = new THREE.Group();
    st.add(box(2.2, 0.95, 1.0, '#a87a4f', 0, 0.48, 0));
    st.add(box(2.3, 0.08, 1.1, '#8a5a3b', 0, 0.98, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) st.add(box(0.1, 2.3, 0.1, WOOD_D, sx * 1.05, 1.15, sz * 0.5));
    for (let k = 0; k < 6; k++) {
      const strip = box(2.4 / 6, 0.06, 1.6, awnings[s][k % 2], -1.2 + (k + 0.5) * (2.4 / 6), 2.35, 0.25);
      strip.rotation.x = 0.28;
      st.add(strip);
    }
    for (let k = 0; k < 6; k++) st.add(sphere(0.17, goods[s][k % 3], -0.8 + (k % 3) * 0.8 + (k > 2 ? 0.3 : 0), 1.14, k > 2 ? -0.2 : 0.2, 8, 6));
    st.position.set(Math.sin(a) * 4, 0, Math.cos(a) * 4 - 4);
    st.rotation.y = a;
    g.add(st);
    cols.push({ x: st.position.x, z: st.position.z, r: 1.3 });
  }
  crate(g, -3.6, 1.4);
  crate(g, -3.2, 2.0, 0.5);
  barrel(g, 3.4, 1.6);
  barrel(g, 3.9, 1.0);
  return { group: g, colliders: cols, radius: 4.8 };
}

function milestones(): Built {
  const g = new THREE.Group();
  const cols: Collider[] = [];
  const n = 5;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = -4.2 + t * 8.4;
    const z = Math.sin(t * Math.PI) * -1.6;
    const h = 0.9 + i * 0.32;
    const st = mesh(new THREE.BoxGeometry(0.75, h, 0.42), i % 2 ? '#b8b1a3' : '#c8c1b2', { flat: true });
    st.position.set(x, h / 2, z);
    st.rotation.y = (t - 0.5) * 0.6;
    st.rotation.z = (i % 2 ? 1 : -1) * 0.04;
    g.add(st);
    g.add(cone(0.4, 0.3, '#b0a998', x, h + 0.12, z, 4).rotateY(Math.PI / 4));
    // cờ nhỏ
    g.add(cyl(0.03, 0.03, 0.9, WOOD_D, x + 0.45, h * 0.5 + 0.45, z, 5));
    g.add(box(0.36, 0.22, 0.03, i === n - 1 ? '#b5543c' : '#d9a441', x + 0.64, h * 0.5 + 0.78, z));
    cols.push({ x, z, r: 0.55 });
  }
  signBoard(g, 0, 1.8, '#f2d9a6');
  return { group: g, colliders: cols, radius: 4.6 };
}

function postoffice(): Built {
  const { g, smoke } = house({ w: 4.4, d: 3.4, h: 2.6, wall: '#e6c98a', roof: '#8b3a3a', roofH: 1.5 });
  // hòm thư
  g.add(cyl(0.07, 0.07, 1.0, WOOD_D, 2.9, 0.5, 2.0, 6));
  g.add(box(0.55, 0.45, 0.75, '#c0443a', 2.9, 1.2, 2.0));
  const top = mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.75, 10, 1, false, 0, Math.PI), '#c0443a');
  top.rotation.z = Math.PI / 2;
  top.rotation.y = Math.PI / 2;
  top.position.set(2.9, 1.42, 2.0);
  g.add(top);
  g.add(box(0.3, 0.04, 0.02, '#2b2a33', 2.9, 1.25, 2.38));
  // biển phong bì
  g.add(box(1.4, 0.8, 0.1, '#f4efe6', 0, 3.25, 1.75));
  const flap = prism(1.38, 0.38, 0.02, '#e1d6c0');
  flap.rotation.x = Math.PI;
  flap.position.set(0, 3.64, 1.82);
  g.add(flap);
  crate(g, -2.9, 1.6, 0.6);
  return { group: g, colliders: [{ x: 0, z: 0, r: 2.9 }, { x: 2.9, z: 2.0, r: 0.45 }], radius: 3.2, smoke: smoke ? [smoke] : [] };
}

export const builders: Record<LandmarkKind, () => Built> = {
  cottage,
  workshop,
  observatory,
  windmill,
  lighthouse,
  library,
  market,
  milestones,
  postoffice,
};

// ---------- đồ trang trí dùng chung ----------
export function lantern() {
  const g = new THREE.Group();
  g.add(cyl(0.06, 0.08, 1.7, '#3e3c44', 0, 0.85, 0, 6));
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.32), lampMat);
  bulb.position.set(0, 1.85, 0);
  g.add(bulb);
  g.add(cone(0.28, 0.25, '#3e3c44', 0, 2.17, 0, 4).rotateY(Math.PI / 4));
  return g;
}

export function signpost(targets: { angle: number; color: C }[]) {
  const g = new THREE.Group();
  g.add(cyl(0.12, 0.14, 3.4, WOOD, 0, 1.7, 0, 8));
  targets.forEach((t, i) => {
    const b = new THREE.Group();
    const board = box(1.25, 0.26, 0.07, i % 2 ? '#e9dcc0' : '#f2d9a6', 0.75, 0, 0);
    b.add(board);
    b.add(box(0.12, 0.26, 0.08, t.color, 1.4, 0, 0));
    b.position.y = 1.1 + i * 0.25;
    b.rotation.y = -t.angle;
    g.add(b);
  });
  return g;
}

export function charPart(g: THREE.BufferGeometry, color: C) {
  return mesh(g, color);
}
