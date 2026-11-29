import { fbm, smooth, vnoise } from '../core/noise';

export interface Flat {
  x: number;
  z: number;
  r: number;
}
export interface Pt {
  x: number;
  z: number;
}

export const GROUND = 0.55;

export class Terrain {
  private segs: number[] = [];

  constructor(
    public flats: Flat[],
    paths: Pt[][],
  ) {
    for (const p of paths) for (let i = 0; i < p.length - 1; i++) this.segs.push(p[i].x, p[i].z, p[i + 1].x, p[i + 1].z);
  }

  coastRadius(a: number) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return 57 + (vnoise(c * 1.6 + 11, s * 1.6 + 4) - 0.5) * 16 + (vnoise(c * 4 + 2, s * 4 + 9) - 0.5) * 6;
  }

  mask(x: number, z: number) {
    const r = Math.hypot(x, z);
    const R = this.coastRadius(Math.atan2(z, x));
    return 1 - smooth(R - 7, R + 2, r);
  }

  pathDist(x: number, z: number) {
    let best = 1e9;
    const s = this.segs;
    for (let i = 0; i < s.length; i += 4) {
      const ax = s[i];
      const az = s[i + 1];
      const vx = s[i + 2] - ax;
      const vz = s[i + 3] - az;
      const wx = x - ax;
      const wz = z - az;
      const L = vx * vx + vz * vz;
      let t = L > 0 ? (wx * vx + wz * vz) / L : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = wx - vx * t;
      const dz = wz - vz * t;
      const d = dx * dx + dz * dz;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }

  flatInfluence(x: number, z: number) {
    let f = 0;
    for (const fl of this.flats) {
      const d = Math.hypot(x - fl.x, z - fl.z);
      f = Math.max(f, 1 - smooth(fl.r, fl.r + 6, d));
    }
    return f;
  }

  info(x: number, z: number) {
    const m = this.mask(x, z);
    const r = Math.hypot(x, z);
    const hill = 0.45 + fbm(x * 0.03 + 3.1, z * 0.03 + 7.7) * 2.6 * (0.3 + 0.7 * smooth(12, 42, r));
    let h = m * hill + (m - 1) * 2.6;
    const pd = this.pathDist(x, z);
    const pf = 1 - smooth(1.8, 4.5, pd);
    h += (GROUND - h) * pf * 0.85;
    const ff = this.flatInfluence(x, z);
    h += (GROUND - h) * ff;
    return { h, pd, m, ff };
  }

  height(x: number, z: number) {
    return this.info(x, z).h;
  }
}
