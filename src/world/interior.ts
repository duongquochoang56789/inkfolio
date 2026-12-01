import * as THREE from 'three';
import { box, cyl, sphere, type Collider } from './builders';
import { createInkBlobMesh, type InkBlobParts } from './chaser';
import { inkMat, patchInk } from './materials';

export type RoomAction = 'about' | 'list' | 'services' | 'contact' | 'exit';

export interface RoomHotspot {
  id: string;
  x: number;
  z: number;
  radius: number;
  labelVi: string;
  labelEn: string;
  titleVi: string;
  titleEn: string;
  action: RoomAction;
  labelY: number;
}

/**
 * Không gian 3D ấm cúng bên trong Nhà Hoàng.
 * Render chung qua InkRenderer để giữ nguyên 3 phong cách vẽ tay + ngày/đêm.
 */
export class HoangInterior {
  scene = new THREE.Scene();
  floorMesh: THREE.Mesh;
  pickables: THREE.Object3D[] = [];
  colliders: Collider[] = [];
  bounds = { minX: -4.7, maxX: 4.7, minZ: -3.5, maxZ: 4.0 };
  hotspots: RoomHotspot[] = [];
  sun: THREE.DirectionalLight;

  private hemi: THREE.HemisphereLight;
  private warmLight: THREE.PointLight;
  private screenMat: THREE.MeshLambertMaterial;
  private indoorLampMat: THREE.MeshLambertMaterial;
  private gardenMat: THREE.MeshLambertMaterial;
  private steamPuffs: { m: THREE.Mesh; phase: number }[] = [];

  private windowMonster: InkBlobParts;
  private angerPuffs: THREE.Mesh[] = [];
  private gagTimer = -1;

  constructor() {
    // ánh sáng nội thất
    this.hemi = new THREE.HemisphereLight('#fff5e0', '#8c7a66', 0.62);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight('#fff2da', 0.78);
    this.sun.position.set(-6, 12, 8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -9;
    sc.right = 9;
    sc.top = 9;
    sc.bottom = -9;
    sc.near = 1;
    sc.far = 35;
    this.sun.shadow.bias = -0.001;
    this.scene.add(this.sun, this.sun.target);

    this.warmLight = new THREE.PointLight('#ffd27d', 0.85, 16, 1.3);
    this.warmLight.position.set(0, 3.6, 0);
    this.scene.add(this.warmLight);

    // sàn gỗ lớn (dùng làm pickable mặt sàn)
    this.floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 9.2).rotateX(-Math.PI / 2), inkMat('#caa174'));
    this.floorMesh.receiveShadow = true;
    this.scene.add(this.floorMesh);

    // các đường ván sàn trang trí
    for (let x = -4.8; x <= 4.8; x += 1.2) {
      const plank = box(0.06, 0.02, 9.0, '#9b734a', x, 0.01, 0);
      plank.receiveShadow = true;
      this.scene.add(plank);
    }

    // thảm dệt trung tâm
    const rug = box(4.6, 0.04, 3.2, '#b4492f', 0, 0.025, 0.3);
    const rugInner = box(3.9, 0.05, 2.5, '#f2e6ce', 0, 0.028, 0.3);
    this.scene.add(rug, rugInner);

    // tường Tây, Đông và tường Bắc có khung cửa sổ lớn nhìn ra ngoài
    const WALL = '#efe6d4';
    const BEAM = '#7a4f34';
    this.scene.add(box(0.32, 4.2, 9.2, WALL, -5.65, 2.1, 0));
    this.scene.add(box(0.32, 4.2, 9.2, WALL, 5.65, 2.1, 0));
    // dầm gỗ góc tường
    this.scene.add(box(0.38, 4.2, 0.38, BEAM, -5.55, 2.1, -4.45));
    this.scene.add(box(0.38, 4.2, 0.38, BEAM, 5.55, 2.1, -4.45));

    // tường Bắc chia 4 mảng chừa khung cửa sổ ở giữa (x: -1.6 .. 1.6, y: 1.35 .. 3.25)
    this.scene.add(box(4.1, 4.2, 0.32, WALL, -3.65, 2.1, -4.5));
    this.scene.add(box(4.1, 4.2, 0.32, WALL, 3.65, 2.1, -4.5));
    this.scene.add(box(3.2, 1.35, 0.32, WALL, 0, 0.675, -4.5));
    this.scene.add(box(3.2, 0.95, 0.32, WALL, 0, 3.725, -4.5));
    // khung gỗ cửa sổ
    this.scene.add(box(3.35, 0.14, 0.42, BEAM, 0, 1.35, -4.5));
    this.scene.add(box(3.35, 0.14, 0.42, BEAM, 0, 3.25, -4.5));
    this.scene.add(box(0.1, 1.9, 0.38, BEAM, 0, 2.3, -4.5));
    this.scene.add(box(3.2, 0.08, 0.36, BEAM, 0, 2.3, -4.5));

    // khoảng sân ngoài cửa sổ (cây + nền cỏ) để nhìn ra thấy Quái Mực tức tối
    this.gardenMat = patchInk(new THREE.MeshLambertMaterial({ color: '#7ea35a' }));
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(14, 7).rotateX(-Math.PI / 2), this.gardenMat);
    yard.position.set(0, -0.05, -7.8);
    this.scene.add(yard);
    for (const tx of [-2.4, 2.6]) {
      this.scene.add(cyl(0.18, 0.24, 1.6, BEAM, tx, 0.8, -8.5, 7));
      this.scene.add(sphere(1.1, '#668f48', tx, 2.3, -8.5, 10, 8));
    }

    // Quái Mực ló mặt ngoài cửa sổ khi vừa chạy thoát vào nhà
    this.windowMonster = createInkBlobMesh();
    this.windowMonster.root.position.set(0, -0.1, -6.0);
    this.windowMonster.root.visible = false;
    this.scene.add(this.windowMonster.root);

    const puffMat = inkMat('#e0553a', { emissive: '#b43018' });
    const puffGeo = new THREE.IcosahedronGeometry(0.22, 0);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(puffGeo, puffMat);
      m.visible = false;
      this.scene.add(m);
      this.angerPuffs.push(m);
    }

    // ---------- 1. Bàn làm việc (Góc Tây-Bắc -> Giới thiệu) ----------
    const desk = new THREE.Group();
    desk.position.set(-3.2, 0, -2.5);
    desk.rotation.y = 0.28;
    desk.add(box(2.3, 0.12, 1.15, '#8a5a3b', 0, 0.92, 0));
    for (const sx of [-0.95, 0.95]) for (const sz of [-0.45, 0.45]) desk.add(box(0.12, 0.9, 0.12, BEAM, sx, 0.45, sz));
    // màn hình máy tính phát sáng nhẹ
    desk.add(box(0.95, 0.62, 0.08, '#32303a', 0, 1.38, -0.2));
    desk.add(box(0.14, 0.26, 0.12, '#4a4754', 0, 1.06, -0.2));
    this.screenMat = patchInk(new THREE.MeshLambertMaterial({ color: '#7bb5d9', emissive: '#2c5c7a', emissiveIntensity: 0.7 }));
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.5, 0.09), this.screenMat);
    scr.position.set(0, 1.38, -0.19);
    desk.add(scr);
    // đèn bàn
    desk.add(cyl(0.06, 0.14, 0.45, '#4b4956', -0.78, 1.18, -0.22, 8));
    this.indoorLampMat = patchInk(new THREE.MeshLambertMaterial({ color: '#f6d76b', emissive: '#d89b28', emissiveIntensity: 0.8 }));
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 10), this.indoorLampMat);
    shade.position.set(-0.78, 1.46, -0.22);
    desk.add(shade);
    // cốc cà phê + hơi ấm
    desk.add(cyl(0.09, 0.08, 0.18, '#f4efe6', 0.72, 1.07, 0.18, 10));
    const steamGeo = new THREE.IcosahedronGeometry(0.08, 0);
    const steamMat = inkMat('#ebe5d8');
    for (let i = 0; i < 3; i++) {
      const st = new THREE.Mesh(steamGeo, steamMat);
      st.position.set(-3.0, 1.3 + i * 0.2, -2.2);
      this.scene.add(st);
      this.steamPuffs.push({ m: st, phase: i / 3 });
    }
    // ghế làm việc
    desk.add(box(0.7, 0.1, 0.65, '#4b69a8', 0, 0.56, 0.85));
    desk.add(box(0.7, 0.6, 0.1, '#4b69a8', 0, 0.9, 1.12));
    desk.add(cyl(0.08, 0.08, 0.5, '#3e3c44', 0, 0.28, 0.85, 6));
    desk.userData.hotspotId = 'desk';
    this.scene.add(desk);
    this.pickables.push(desk);
    this.colliders.push({ x: -3.2, z: -2.4, r: 1.4 });
    this.hotspots.push({
      id: 'desk',
      x: -3.0,
      z: -1.1,
      radius: 1.8,
      labelVi: 'Bàn làm việc',
      labelEn: 'Work Desk',
      titleVi: 'Giới thiệu Dương Quốc Hoàng',
      titleEn: 'About Dương Quốc Hoàng',
      action: 'about',
      labelY: 2.35,
    });

    // ---------- 2. Kệ sách 48 sản phẩm (Góc Đông-Bắc -> Xem nhanh 48 dự án) ----------
    const shelf = new THREE.Group();
    shelf.position.set(3.4, 0, -2.8);
    shelf.rotation.y = -0.3;
    shelf.add(box(2.5, 2.8, 0.75, '#8a5a3b', 0, 1.4, 0));
    shelf.add(box(2.3, 2.55, 0.6, '#6b4129', 0, 1.4, 0.1));
    const bookCols = ['#b4492f', '#4b69a8', '#d9a441', '#6f9a4f', '#9a6fb0', '#e07a52'];
    for (let row = 0; row < 3; row++) {
      const y = 0.6 + row * 0.78;
      shelf.add(box(2.34, 0.08, 0.72, '#a87a4f', 0, y, 0.04));
      for (let b = 0; b < 7; b++) {
        const bh = 0.42 + ((b + row) % 3) * 0.08;
        shelf.add(box(0.22, bh, 0.42, bookCols[(b + row * 2) % bookCols.length], -0.9 + b * 0.29, y + 0.04 + bh / 2, 0.14));
      }
    }
    shelf.userData.hotspotId = 'shelf';
    this.scene.add(shelf);
    this.pickables.push(shelf);
    this.colliders.push({ x: 3.4, z: -2.7, r: 1.45 });
    this.hotspots.push({
      id: 'shelf',
      x: 3.0,
      z: -1.2,
      radius: 1.9,
      labelVi: 'Kệ 48 dự án',
      labelEn: '48-Project Shelf',
      titleVi: 'Toàn bộ 48 sản phẩm',
      titleEn: 'All 48 products',
      action: 'list',
      labelY: 3.15,
    });

    // ---------- 3. Bảng ghim kế hoạch & giá (Góc Tây -> Bảng giá & Dịch vụ) ----------
    const board = new THREE.Group();
    board.position.set(-4.35, 0, 1.1);
    board.rotation.y = Math.PI / 2.3;
    board.add(cyl(0.06, 0.07, 2.2, BEAM, -0.75, 1.1, 0, 6));
    board.add(cyl(0.06, 0.07, 2.2, BEAM, 0.75, 1.1, 0, 6));
    board.add(box(2.0, 1.35, 0.1, '#d8be98', 0, 1.6, 0.04));
    const notes: [number, number, string][] = [
      [-0.5, 1.85, '#f2c14e'],
      [0.1, 1.88, '#f4efe6'],
      [0.58, 1.75, '#e07a8b'],
      [-0.25, 1.32, '#8cb8d0'],
      [0.35, 1.28, '#f2c14e'],
    ];
    for (const [nx, ny, col] of notes) board.add(box(0.42, 0.36, 0.04, col, nx, ny, 0.11));
    board.userData.hotspotId = 'board';
    this.scene.add(board);
    this.pickables.push(board);
    this.colliders.push({ x: -4.2, z: 1.1, r: 1.0 });
    this.hotspots.push({
      id: 'board',
      x: -2.8,
      z: 1.1,
      radius: 1.7,
      labelVi: 'Bảng dịch vụ & giá',
      labelEn: 'Services Board',
      titleVi: 'Dịch vụ & Bảng giá',
      titleEn: 'Services & Pricing',
      action: 'services',
      labelY: 2.55,
    });

    // ---------- 4. Bàn trà & Góc liên hệ Zalo (Góc Đông -> Bưu Điện Hoàng) ----------
    const tea = new THREE.Group();
    tea.position.set(4.0, 0, 1.2);
    tea.rotation.y = -0.35;
    tea.add(cyl(0.82, 0.82, 0.1, '#8a5a3b', 0, 0.72, 0, 12));
    tea.add(cyl(0.14, 0.24, 0.7, BEAM, 0, 0.36, 0, 8));
    // ấm trà + tách + hộp thư đỏ nhỏ
    tea.add(sphere(0.22, '#f4efe6', -0.18, 0.94, 0.05, 10, 8));
    tea.add(cyl(0.08, 0.06, 0.14, '#f4efe6', 0.22, 0.84, 0.25, 8));
    tea.add(box(0.36, 0.28, 0.44, '#c0443a', 0.25, 0.91, -0.22));
    // ghế bành cạnh bàn trà
    tea.add(box(0.85, 0.35, 0.85, '#b4492f', 0.1, 0.35, 1.15));
    tea.add(box(0.85, 0.65, 0.2, '#b4492f', 0.1, 0.72, 1.52));
    tea.userData.hotspotId = 'tea';
    this.scene.add(tea);
    this.pickables.push(tea);
    this.colliders.push({ x: 4.0, z: 1.4, r: 1.2 });
    this.hotspots.push({
      id: 'tea',
      x: 2.6,
      z: 1.1,
      radius: 1.7,
      labelVi: 'Góc trà & Zalo',
      labelEn: 'Tea & Zalo Desk',
      titleVi: 'Nhắn Zalo / Gửi yêu cầu',
      titleEn: 'Contact via Zalo',
      action: 'contact',
      labelY: 1.85,
    });

    // ---------- 5. Thảm cửa phía Nam -> Ra lại ngoài đảo ----------
    const exit = new THREE.Group();
    exit.position.set(0, 0, 4.15);
    exit.add(box(2.1, 0.06, 0.9, '#6f8f4e', 0, 0.03, 0));
    exit.add(box(1.9, 0.07, 0.7, '#d9a441', 0, 0.032, 0));
    exit.add(box(0.16, 2.2, 0.16, BEAM, -1.05, 1.1, 0.22));
    exit.add(box(0.16, 2.2, 0.16, BEAM, 1.05, 1.1, 0.22));
    exit.add(box(2.26, 0.16, 0.2, BEAM, 0, 2.22, 0.22));
    exit.userData.hotspotId = 'exit';
    this.scene.add(exit);
    this.pickables.push(exit);
    this.hotspots.push({
      id: 'exit',
      x: 0,
      z: 3.4,
      radius: 1.35,
      labelVi: 'Cửa ra đảo',
      labelEn: 'Exit Door',
      titleVi: 'Bước ra ngoài đảo',
      titleEn: 'Step outside',
      action: 'exit',
      labelY: 2.5,
    });
  }

  playWindowGag() {
    this.gagTimer = 0;
    this.windowMonster.root.visible = true;
    this.windowMonster.root.position.set(-0.2, -0.05, -6.0);
    this.windowMonster.root.rotation.y = 0;
  }

  setAtmosphere(night: number, dusk: number) {
    const glow = Math.min(1, Math.max(dusk * 0.75, night));
    this.sun.intensity = 0.78 - night * 0.28;
    this.hemi.intensity = 0.62 - night * 0.20;
    this.warmLight.intensity = 0.75 + glow * 0.85;
    this.indoorLampMat.emissiveIntensity = 0.7 + glow * 1.5;
    this.screenMat.emissiveIntensity = 0.65 + glow * 0.9;
    this.gardenMat.color.set('#7ea35a').lerp(new THREE.Color('#3b4e5a'), night);
  }

  update(t: number, dt: number) {
    // hơi cà phê bay nhẹ
    for (const s of this.steamPuffs) {
      const k = (t * 0.42 + s.phase) % 1;
      s.m.position.set(-2.5 + Math.sin(k * 6) * 0.08, 1.2 + k * 0.85, -2.18);
      s.m.scale.setScalar(0.5 + k * 0.75);
      s.m.visible = k < 0.88;
    }

    // gag Quái Mực tức tối ngoài cửa sổ sau khi đóng cửa kịp
    if (this.gagTimer >= 0) {
      this.gagTimer += dt;
      const g = this.gagTimer;
      const qt = Math.floor(t * 12) / 12;

      if (g < 2.8) {
        // nhảy ló mặt + lắc tức tối nhìn vào phòng
        this.windowMonster.root.position.set(-0.15 + Math.sin(qt * 22) * 0.14, 0.35 + Math.abs(Math.sin(qt * 10)) * 0.22, -5.8);
        this.windowMonster.root.rotation.y = Math.sin(qt * 12) * 0.22;
        this.angerPuffs.forEach((p, i) => {
          const k = (g * 1.1 + i * 0.33) % 1;
          p.position.set(-0.15 + (i - 1) * 0.45 + Math.sin(k * 5) * 0.1, 2.55 + k * 1.1, -5.8);
          p.scale.setScalar(0.6 + k * 0.9);
          p.visible = k < 0.85;
        });
      } else if (g < 4.5) {
        // hậm hực bỏ đi sang phải
        const p = (g - 2.8) / 1.7;
        this.windowMonster.root.position.set(-0.15 + p * 5.2, 0.1 + Math.abs(Math.sin(qt * 10)) * 0.12, -5.8 - p * 0.8);
        this.windowMonster.root.rotation.y = Math.PI / 2;
        for (const puff of this.angerPuffs) puff.visible = false;
      } else {
        this.windowMonster.root.visible = false;
        for (const puff of this.angerPuffs) puff.visible = false;
        this.gagTimer = -1;
      }
    }
  }
}
