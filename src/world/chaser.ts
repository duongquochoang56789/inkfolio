import * as THREE from 'three';
import { inkMat } from './materials';
import { GROUND } from './terrain';

export interface InkBlobParts {
  root: THREE.Group;
  body: THREE.Mesh;
  tentacles: THREE.Mesh[];
  orbits: THREE.Mesh[];
}

export function createInkBlobMesh(): InkBlobParts {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  const inkDark = inkMat('#24202b', { flat: true });
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), inkDark);
  body.position.y = 1.05;
  body.castShadow = true;
  body.receiveShadow = true;
  rig.add(body);

  // mắt đỏ cam phát sáng & lông mày cau có
  const eyeMat = inkMat('#ff5630', { emissive: '#ff4824' });
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), eyeMat);
    eye.position.set(sx * 0.32, 1.18, 0.82);
    rig.add(eye);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.08), inkMat('#f4ecda'));
    brow.position.set(sx * 0.32, 1.38, 0.86);
    brow.rotation.z = sx * 0.32;
    rig.add(brow);
  }

  // tấm bảng "Deadline" nhỏ trên đỉnh đầu
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.08), inkMat('#f4ecda'));
  sign.position.set(0, 2.24, 0);
  sign.rotation.z = -0.06;
  sign.castShadow = true;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 5), inkDark);
  post.position.set(0, 1.96, 0);
  const dot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.1), inkMat('#b4492f'));
  dot.position.set(0, 2.24, 0.02);
  dot.rotation.z = -0.06;
  rig.add(post, sign, dot);

  // 6 xúc tu vẫy quanh chân
  const tentacles: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.82, 6), inkDark);
    t.position.set(Math.cos(a) * 0.88, 0.42, Math.sin(a) * 0.88);
    t.rotation.z = -Math.cos(a) * 0.72;
    t.rotation.x = Math.sin(a) * 0.72;
    t.castShadow = true;
    rig.add(t);
    tentacles.push(t);
  }

  // 4 cục mực nhỏ quay xung quanh
  const orbits: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), inkDark);
    orb.castShadow = true;
    rig.add(orb);
    orbits.push(orb);
  }

  return { root, body, tentacles, orbits };
}

export const HOUSE_DOOR_POS = new THREE.Vector3(0, GROUND, -8.4);

/**
 * Quái Mực Deadline cho màn mở đầu: đuổi theo nhân vật (chậm hơn nhân vật ~24% để luôn chạy kịp)
 * và dẫn đường về cửa Nhà Hoàng.
 */
export class InkChaser {
  active = false;
  group: THREE.Group;
  guide = new THREE.Group();
  private parts: InkBlobParts;
  private arrow: THREE.Mesh;
  private ring: THREE.Mesh;
  private bonkCooldown = 0;

  constructor(scene: THREE.Scene) {
    this.parts = createInkBlobMesh();
    this.group = this.parts.root;
    this.group.visible = false;
    scene.add(this.group);

    // vòng sáng vàng + mũi tên dẫn đường trước cửa Nhà Hoàng
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.48, 28).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: '#d9a441', transparent: true, opacity: 0.9, depthWrite: false }),
    );
    this.ring.position.set(HOUSE_DOOR_POS.x, GROUND + 0.08, HOUSE_DOOR_POS.z);

    this.arrow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.95, 6), inkMat('#d9a441', { emissive: '#a06a10' }));
    this.arrow.position.set(HOUSE_DOOR_POS.x, GROUND + 2.35, HOUSE_DOOR_POS.z);
    this.arrow.rotation.x = Math.PI;
    this.guide.add(this.ring, this.arrow);
    this.guide.visible = false;
    scene.add(this.guide);
  }

  start(terrainHeight: (x: number, z: number) => number) {
    this.active = true;
    this.bonkCooldown = 0.7;
    this.group.position.set(0, terrainHeight(0, 13.5), 13.5);
    this.group.rotation.y = Math.PI;
    this.group.visible = true;
    this.guide.visible = true;
  }

  stop() {
    this.active = false;
    this.group.visible = false;
    this.guide.visible = false;
  }

  update(dt: number, t: number, playerPos: THREE.Vector3, terrainHeight: (x: number, z: number) => number): 'bonk' | null {
    if (!this.active) return null;
    if (this.bonkCooldown > 0) this.bonkCooldown -= dt;

    const dx = playerPos.x - this.group.position.x;
    const dz = playerPos.z - this.group.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 0.1) {
      const speed = 5.3;
      const step = Math.min(dist, speed * dt);
      this.group.position.x += (dx / dist) * step;
      this.group.position.z += (dz / dist) * step;
      this.group.rotation.y = Math.atan2(dx, dz);
    }
    this.group.position.y = terrainHeight(this.group.position.x, this.group.position.z);

    // hoạt ảnh 12 fps kiểu vẽ tay
    const qt = Math.floor(t * 12) / 12;
    this.parts.body.scale.set(1 + Math.sin(qt * 14) * 0.08, 1 - Math.sin(qt * 14) * 0.07, 1 + Math.cos(qt * 14) * 0.08);
    this.parts.tentacles.forEach((tent, i) => {
      const a = (i / 6) * Math.PI * 2;
      const wag = Math.sin(qt * 12 + i * 1.4) * 0.28;
      tent.rotation.z = -Math.cos(a) * (0.72 + wag);
      tent.rotation.x = Math.sin(a) * (0.72 + wag);
    });
    this.parts.orbits.forEach((orb, i) => {
      const a = qt * 3.4 + (i * Math.PI) / 2;
      orb.position.set(Math.cos(a) * 1.4, 1.15 + Math.sin(qt * 5 + i) * 0.25, Math.sin(a) * 1.4);
    });

    // vòng dẫn đường nhấp nháy trước cửa Nhà Hoàng
    this.ring.scale.setScalar(1 + Math.sin(t * 5) * 0.08);
    this.arrow.position.y = GROUND + 2.35 + Math.sin(t * 5.5) * 0.28;
    this.arrow.rotation.y = t * 1.6;

    if (dist < 1.35 && this.bonkCooldown <= 0) {
      this.bonkCooldown = 1.3;
      return 'bonk';
    }
    return null;
  }
}
