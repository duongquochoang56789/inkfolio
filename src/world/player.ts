import * as THREE from 'three';
import { charPart } from './builders';

/**
 * Nhân vật lữ khách: dựng từ khối cơ bản, đeo một cây bút chì khổng lồ sau lưng.
 * Tư thế được cập nhật ở 12 khung hình/giây giống hoạt hình vẽ tay.
 */
export class Player {
  group = new THREE.Group();
  private rig = new THREE.Group();
  private legL = new THREE.Group();
  private legR = new THREE.Group();
  private armL = new THREE.Group();
  private armR = new THREE.Group();
  heading = 0;
  private shownHeading = 0;
  private walkPhase = 0;

  constructor() {
    const P = charPart;
    const SKIN = '#e9c6a2';
    const TUNIC = '#c4533e';
    const PANTS = '#4c4c5c';
    const BOOT = '#5a3a26';
    const HAIR = '#5b3a27';

    for (const [leg, x] of [
      [this.legL, -0.17],
      [this.legR, 0.17],
    ] as const) {
      leg.position.set(x, 0.72, 0);
      const thigh = P(new THREE.BoxGeometry(0.22, 0.6, 0.24), PANTS);
      thigh.position.y = -0.3;
      const boot = P(new THREE.BoxGeometry(0.25, 0.18, 0.34), BOOT);
      boot.position.set(0, -0.63, 0.04);
      leg.add(thigh, boot);
      this.rig.add(leg);
    }

    const body = P(new THREE.CylinderGeometry(0.3, 0.42, 0.78, 10), TUNIC);
    body.position.y = 1.1;
    const belt = P(new THREE.CylinderGeometry(0.39, 0.39, 0.09, 10), '#5a3a26');
    belt.position.y = 0.86;
    const scarf = P(new THREE.TorusGeometry(0.25, 0.09, 6, 12), '#d9a441');
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.47;
    const satchel = P(new THREE.BoxGeometry(0.28, 0.3, 0.14), '#8a5a3b');
    satchel.position.set(0.38, 0.92, 0.08);
    this.rig.add(body, belt, scarf, satchel);

    for (const [arm, x] of [
      [this.armL, -0.38],
      [this.armR, 0.38],
    ] as const) {
      arm.position.set(x, 1.42, 0);
      const sleeve = P(new THREE.BoxGeometry(0.16, 0.5, 0.18), TUNIC);
      sleeve.position.y = -0.25;
      const hand = P(new THREE.SphereGeometry(0.09, 8, 6), SKIN);
      hand.position.y = -0.55;
      arm.add(sleeve, hand);
      this.rig.add(arm);
    }

    const head = P(new THREE.SphereGeometry(0.34, 16, 12), SKIN);
    head.position.y = 1.86;
    const hair = P(new THREE.SphereGeometry(0.36, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), HAIR);
    hair.position.set(0, 1.9, -0.03);
    hair.rotation.x = -0.25;
    const fringe = P(new THREE.BoxGeometry(0.5, 0.12, 0.1), HAIR);
    fringe.position.set(0, 2.08, 0.26);
    fringe.rotation.x = 0.3;
    const eyeL = P(new THREE.SphereGeometry(0.035, 6, 4), '#2b2a33');
    eyeL.position.set(-0.11, 1.88, 0.31);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.11;
    this.rig.add(head, hair, fringe, eyeL, eyeR);

    // bút chì khổng lồ sau lưng
    const pencil = new THREE.Group();
    const shaft = P(new THREE.CylinderGeometry(0.09, 0.09, 1.3, 6), '#e8b23a');
    const ferrule = P(new THREE.CylinderGeometry(0.095, 0.095, 0.1, 6), '#b9b2a6');
    ferrule.position.y = 0.7;
    const eraser = P(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 6), '#e07a8b');
    eraser.position.y = 0.81;
    const wood = P(new THREE.ConeGeometry(0.09, 0.22, 6), '#e6c49a');
    wood.position.y = -0.76;
    wood.rotation.x = Math.PI;
    const lead = P(new THREE.ConeGeometry(0.035, 0.08, 6), '#2b2a33');
    lead.position.y = -0.9;
    lead.rotation.x = Math.PI;
    pencil.add(shaft, ferrule, eraser, wood, lead);
    pencil.position.set(0.05, 1.25, -0.36);
    pencil.rotation.z = 0.55;
    this.rig.add(pencil);

    this.group.add(this.rig);
  }

  /** dt: giây; moving: đang đi; t: thời gian tổng; onStep: kích hoạt mỗi bước chân */
  update(dt: number, t: number, moving: boolean, onStep?: () => void) {
    // xoay mặt mượt
    let d = this.heading - this.shownHeading;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.shownHeading += d * Math.min(1, dt * 14);
    this.group.rotation.y = this.shownHeading;

    if (moving) {
      const prev = this.walkPhase;
      this.walkPhase += dt * 9.5;
      if (onStep && Math.floor(this.walkPhase / Math.PI) !== Math.floor(prev / Math.PI)) {
        onStep();
      }
    }
    // lượng tử hoá 12 fps
    const qt = Math.floor(t * 12) / 12;
    const qp = Math.floor(this.walkPhase * (12 / 9.5)) / (12 / 9.5);
    const sw = moving ? Math.sin(qp) * 0.75 : 0;
    this.legL.rotation.x = sw;
    this.legR.rotation.x = -sw;
    this.armL.rotation.x = -sw * 0.8;
    this.armR.rotation.x = sw * 0.8;
    this.armL.rotation.z = -0.08;
    this.armR.rotation.z = 0.08;
    this.rig.position.y = moving ? Math.abs(Math.sin(qp)) * 0.09 : Math.sin(qt * 2) * 0.015;
    this.rig.rotation.x = moving ? 0.08 : 0;
  }
}
