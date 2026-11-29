import * as THREE from 'three';

/**
 * Vật liệu "ink": dùng MeshLambertMaterial (có bóng đổ) nhưng ghi ra
 *   rgb = màu gốc (albedo, linear)
 *   a   = cường độ sáng / 2  (để shader hậu kỳ quyết định gạch chéo và phát sáng)
 * Bề mặt thường giữ inkLight <= 1.65; bề mặt emissive vượt ngưỡng này sẽ phát sáng trong đêm.
 */
const OUT = /* glsl */ `
  float inkAlb = max(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)), 0.02);
  float inkLum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
  float inkEmit = dot(totalEmissiveRadiance, vec3(0.299, 0.587, 0.114));
  float inkLight = min(inkLum / inkAlb * 3.14159, 1.65) + clamp(inkEmit * 0.25, 0.0, 0.35);
  INK_EXTRA
  gl_FragColor = vec4(diffuseColor.rgb, inkLight * 0.5);
`;

export function patchInk(m: THREE.MeshLambertMaterial, extra = '', key = 'ink') {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', OUT.replace('INK_EXTRA', extra));
  };
  m.customProgramCacheKey = () => key;
  return m;
}

const cache = new Map<string, THREE.MeshLambertMaterial>();

export function inkMat(color: THREE.ColorRepresentation, opts: { emissive?: THREE.ColorRepresentation; flat?: boolean; vertexColors?: boolean } = {}) {
  const k = `${new THREE.Color(color).getHexString()}|${opts.emissive ?? ''}|${opts.flat ? 1 : 0}|${opts.vertexColors ? 1 : 0}`;
  let m = cache.get(k);
  if (!m) {
    m = patchInk(
      new THREE.MeshLambertMaterial({
        color,
        emissive: opts.emissive ?? 0x000000,
        flatShading: !!opts.flat,
        vertexColors: !!opts.vertexColors,
      }),
    );
    cache.set(k, m);
  }
  return m;
}

/** Nước: gợn sóng thay đổi "ánh sáng" để tạo dải gạch chéo trôi chậm */
export function waterMaterial() {
  const uTime = { value: 0 };
  const m = new THREE.MeshLambertMaterial({ color: '#8db4cf' });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = uTime;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vInkW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvInkW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vInkW;\nuniform float uTime;')
      .replace(
        '#include <opaque_fragment>',
        OUT.replace(
          'INK_EXTRA',
          `float rip = sin(vInkW.x * 0.32 + sin(vInkW.z * 0.21 + uTime * 0.3) * 2.2 + uTime * 0.7) * sin(vInkW.z * 0.55 - uTime * 0.5);
           inkLight *= 0.86 + 0.22 * rip;`,
        ),
      );
  };
  m.customProgramCacheKey = () => 'ink-water';
  return { material: m, uTime };
}
