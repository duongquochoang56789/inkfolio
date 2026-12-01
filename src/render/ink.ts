import * as THREE from 'three';
import type { InkStyle } from '../core/save';

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const frag = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tNormal;
uniform sampler2D tDepth;
uniform vec2 uRes;
uniform vec2 uOffset;
uniform float uScale;
uniform float uBoil;
uniform float uNear;
uniform float uFar;
uniform float uStyle; // 0 = pencil, 1 = sumi, 2 = blueprint
uniform float uDusk;
uniform float uNight;
varying vec2 vUv;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}
float linDepth(float d) {
  return uNear * uFar / (uFar - d * (uFar - uNear));
}

// một lớp nét chì: các đường song song bị đứt đoạn, rung nhẹ, dày mỏng theo lực tay
float strokes(vec2 p, float ang, float spacing, float width, float seed) {
  float c = cos(ang);
  float s = sin(ang);
  vec2 q = vec2(c * p.x + s * p.y, -s * p.x + c * p.y);
  float row0 = floor(q.y / spacing);
  float jit = (noise(vec2(q.x * 0.015 + seed * 7.0, row0 * 1.31)) - 0.5) * spacing * 0.7;
  float y = q.y + jit;
  float row = floor(y / spacing);
  float d = abs(fract(y / spacing) - 0.5) * spacing;
  float w = width * (0.65 + 0.7 * noise(vec2(q.x * 0.08, row * 2.7 + seed)));
  float line = 1.0 - smoothstep(w * 0.5, w * 0.5 + 0.85, d);
  float seg = noise(vec2(q.x * 0.04 + row * 17.17, row * 3.7 + seed * 11.0));
  line *= smoothstep(0.26, 0.42, seg);
  return line;
}

float edgeAt(vec2 uv, float dc, vec3 nc, vec3 cc) {
  float dn = linDepth(texture2D(tDepth, uv).x);
  vec3 nn = texture2D(tNormal, uv).xyz * 2.0 - 1.0;
  vec3 cn = texture2D(tColor, uv).rgb;
  float de = smoothstep(0.012, 0.035, abs(dn - dc) / min(dn, dc));
  float ne = smoothstep(0.22, 0.5, 1.0 - dot(nn, nc));
  float ce = smoothstep(0.07, 0.16, length(sqrt(max(cn, 0.0)) - sqrt(max(cc, 0.0))));
  return max(de, max(ne * 0.9, ce * 0.7));
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 jitter = vec2(hash(vec2(uBoil, 1.7)), hash(vec2(uBoil, 9.2))) - 0.5;
  vec2 wp = (px + uOffset) / uScale + jitter * 1.4;
  vec2 texel = 1.0 / uRes;

  // nét mực run tay: lệch toạ độ lấy mẫu theo nhiễu, đổi mỗi bước "boil"
  vec2 wob = vec2(noise(wp * 0.045 + uBoil * 3.17), noise(wp * 0.045 + 19.3 + uBoil * 2.71)) - 0.5;
  float wobAmt = uStyle > 1.5 ? 1.4 : (uStyle > 0.5 ? 3.2 : 2.6);
  vec2 uvE = vUv + wob * wobAmt * uScale * texel;
  float dc = linDepth(texture2D(tDepth, uvE).x);
  vec3 nc = texture2D(tNormal, uvE).xyz * 2.0 - 1.0;
  vec3 cc = texture2D(tColor, uvE).rgb;
  float r = (uStyle > 0.5 && uStyle < 1.5 ? 1.45 : 1.2) * uScale;
  float e = edgeAt(uvE + vec2(r, 0.0) * texel, dc, nc, cc);
  e = max(e, edgeAt(uvE + vec2(-r, 0.0) * texel, dc, nc, cc));
  e = max(e, edgeAt(uvE + vec2(0.0, r) * texel, dc, nc, cc));
  e = max(e, edgeAt(uvE + vec2(0.0, -r) * texel, dc, nc, cc));
  e *= 0.72 + 0.4 * noise(wp * 0.11 + uBoil * 1.3);
  e = clamp(e, 0.0, 1.0);

  vec4 col = texture2D(tColor, vUv);
  float dHere = texture2D(tDepth, vUv).x;
  vec3 alb = pow(max(col.rgb, 0.0), vec3(1.0 / 2.2));
  float L = col.a * 2.0;
  float lanternGlow = smoothstep(1.68, 1.92, L);
  float lum = dot(alb, vec3(0.299, 0.587, 0.114));

  float paper = fbm(wp * 0.22);
  float fiber = fbm(vec2(wp.x * 0.9, wp.y * 0.1));
  vec3 c;
  vec3 paperCol;

  if (uStyle > 1.5) {
    // ---------- PHONG CÁCH 3: BẢN VẼ KỸ THUẬT (BLUEPRINT) ----------
    vec3 bpDay = vec3(0.086, 0.212, 0.388);
    vec3 bpDusk = vec3(0.070, 0.175, 0.335);
    vec3 bpNight = vec3(0.047, 0.114, 0.224);
    vec3 basePaper = mix(mix(bpDay, bpDusk, uDusk), bpNight, uNight);

    vec2 g18 = abs(fract(wp / 18.0 - 0.5) - 0.5) * 18.0;
    float gridMinor = 1.0 - smoothstep(0.35, 0.95, min(g18.x, g18.y));
    vec2 g72 = abs(fract(wp / 72.0 - 0.5) - 0.5) * 72.0;
    float gridMajor = 1.0 - smoothstep(0.45, 1.15, min(g72.x, g72.y));
    paperCol = basePaper * (0.94 + 0.12 * paper) + vec3(0.08, 0.16, 0.26) * (gridMinor * 0.35 + gridMajor * 0.72);

    vec3 chalk = vec3(0.90, 0.96, 1.0);
    vec3 fillCol = mix(basePaper * 0.85, vec3(0.22, 0.44, 0.68), clamp(lum * 0.9, 0.0, 1.0));
    fillCol = mix(fillCol, chalk, smoothstep(1.05, 1.62, L) * 0.22);

    float h1 = strokes(wp, 0.785, 5.4, 1.2, 1.0) * (1.0 - smoothstep(0.68, 0.88, L));
    float h2 = strokes(wp, -0.62, 5.0, 1.1, 2.0) * (1.0 - smoothstep(0.40, 0.58, L));
    c = mix(fillCol, chalk * 0.78, clamp(h1 * 0.45 + h2 * 0.55, 0.0, 0.82));
    c = mix(c, chalk, e * 0.94);
    if (dHere >= 0.99999) c = paperCol;
    c = mix(c, vec3(1.0, 0.90, 0.54), lanternGlow * (0.45 + 0.55 * max(uDusk, uNight)));
  } else if (uStyle > 0.5) {
    // ---------- PHONG CÁCH 2: THỦY MẶC & GIẤY DÓ ----------
    vec3 sDay = vec3(0.945, 0.910, 0.835);
    vec3 sDusk = vec3(0.910, 0.805, 0.695);
    vec3 sNight = vec3(0.115, 0.138, 0.175);
    float longFiber = fbm(vec2(wp.x * 0.42, wp.y * 0.06));
    paperCol = mix(mix(sDay, sDusk, uDusk), sNight, uNight) * (0.94 + 0.08 * paper) - 0.025 * longFiber * (1.0 - 0.65 * uNight);

    vec3 inkCol = mix(mix(vec3(0.10, 0.095, 0.11), vec3(0.14, 0.10, 0.11), uDusk), vec3(0.03, 0.035, 0.05), uNight);
    // giữ chọn lọc sắc đỏ son / vàng đất trên nền mực tàu
    float warm = smoothstep(0.05, 0.24, alb.r - min(alb.g, alb.b));
    vec3 sumiMono = mix(vec3(lum * 0.78 + 0.10), vec3(lum * 0.34 + 0.12, lum * 0.38 + 0.14, lum * 0.44 + 0.18), uNight);
    vec3 sumiTint = mix(alb * vec3(0.95, 0.70, 0.56), alb * vec3(0.68, 0.48, 0.40), uNight);
    vec3 sumiAlb = mix(sumiMono, sumiTint, warm * 0.82);

    float wash = fbm(wp * 0.045);
    float gA = strokes(wp, 0.48, 2.8, 1.6, 3.0);
    float cover = clamp(0.45 + 0.30 * gA + 0.22 * wash - 0.25 * (paper - 0.45), 0.0, 1.0);
    c = mix(paperCol, sumiAlb, cover * 0.88);
    c = mix(c, paperCol, smoothstep(1.05, 1.60, L) * 0.44);

    vec3 washDark = mix(inkCol, paperCol * 0.45, 0.35);
    float h1 = strokes(wp, 0.785, 6.0, 1.5, 1.0) * (1.0 - smoothstep(0.62, 0.85, L));
    float h2 = strokes(wp, -0.58, 5.5, 1.3, 2.0) * (1.0 - smoothstep(0.32, 0.52, L));
    c = mix(c, washDark, clamp(h1 * 0.40 + h2 * 0.55 + (1.0 - smoothstep(0.25, 0.65, L)) * 0.25 * wash, 0.0, 0.86));
    c = mix(c, inkCol, clamp(e * 1.15, 0.0, 0.96));
    if (dHere >= 0.99999) c = paperCol;
    c = mix(c, vec3(1.0, 0.85, 0.46), lanternGlow * (0.40 + 0.60 * max(uDusk, uNight)));
  } else {
    // ---------- PHONG CÁCH 1: CHÌ MÀU & GIẤY KEM ----------
    vec3 pDay = vec3(0.957, 0.925, 0.855);
    vec3 pDusk = vec3(0.945, 0.845, 0.735);
    vec3 pNight = vec3(0.118, 0.145, 0.215);
    paperCol = mix(mix(pDay, pDusk, uDusk), pNight, uNight) * (0.955 + 0.06 * paper) - 0.018 * fiber * (1.0 - 0.6 * uNight);

    vec3 inkCol = mix(mix(vec3(0.165, 0.157, 0.188), vec3(0.20, 0.14, 0.17), uDusk), vec3(0.045, 0.055, 0.09), uNight);
    vec3 albDusk = alb * vec3(1.04, 0.86, 0.76);
    vec3 albNight = alb * vec3(0.36, 0.44, 0.62) + vec3(0.03, 0.04, 0.07);
    vec3 tintedAlb = mix(mix(alb, albDusk, uDusk), albNight, uNight);

    float gA = strokes(wp, 0.55, 2.3, 1.5, 3.0);
    float gB = strokes(wp, 0.68, 3.2, 1.3, 5.0);
    float cover = clamp(0.5 + 0.3 * gA + 0.2 * gB - 0.3 * (paper - 0.45), 0.0, 1.0);
    c = mix(paperCol, tintedAlb, cover);
    c = mix(c, paperCol, smoothstep(1.05, 1.6, L) * 0.4);
    c *= mix(0.86, 1.0, smoothstep(0.3, 1.0, L));

    vec3 shadeDay = tintedAlb * vec3(0.44, 0.42, 0.54);
    vec3 shadeNight = tintedAlb * vec3(0.28, 0.34, 0.50);
    vec3 shade = mix(shadeDay, shadeNight, uNight);
    float h1 = strokes(wp, 0.785, 5.2, 1.35, 1.0) * (1.0 - smoothstep(0.68, 0.86, L));
    float h2 = strokes(wp, -0.62, 4.8, 1.25, 2.0) * (1.0 - smoothstep(0.42, 0.56, L));
    float h3 = strokes(wp, 1.45, 3.8, 1.0, 4.0) * (1.0 - smoothstep(0.16, 0.28, L));
    c = mix(c, shade, clamp(h1 * 0.72 + h2 * 0.78, 0.0, 0.92));
    c = mix(c, inkCol, h3 * 0.55);

    c = mix(c, inkCol, e * 0.9);
    if (dHere >= 0.99999) c = paperCol;
    c = mix(c, vec3(1.0, 0.86, 0.48), lanternGlow * (0.35 + 0.65 * max(uDusk, uNight)));
  }

  vec2 q = vUv - 0.5;
  c *= 1.0 - dot(q, q) * 0.22;
  gl_FragColor = vec4(c, 1.0);
}
`;

export class InkRenderer {
  private rtColor: THREE.WebGLRenderTarget;
  private rtNormal: THREE.WebGLRenderTarget;
  private normalMat = new THREE.MeshNormalMaterial();
  private post: THREE.Mesh;
  private postScene = new THREE.Scene();
  private postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private mat: THREE.ShaderMaterial;
  private origin = new THREE.Vector3();

  constructor(
    private renderer: THREE.WebGLRenderer,
    private scene: THREE.Scene,
    private camera: THREE.PerspectiveCamera,
  ) {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const half = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
    this.rtColor = new THREE.WebGLRenderTarget(size.x, size.y, {
      type: half ? THREE.HalfFloatType : THREE.UnsignedByteType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    this.rtNormal = new THREE.WebGLRenderTarget(size.x, size.y, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    this.rtNormal.depthTexture = new THREE.DepthTexture(size.x, size.y);
    this.mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tColor: { value: this.rtColor.texture },
        tNormal: { value: this.rtNormal.texture },
        tDepth: { value: this.rtNormal.depthTexture },
        uRes: { value: new THREE.Vector2(size.x, size.y) },
        uOffset: { value: new THREE.Vector2() },
        uScale: { value: renderer.getPixelRatio() },
        uBoil: { value: 0 },
        uNear: { value: camera.near },
        uFar: { value: camera.far },
        uStyle: { value: 0 },
        uDusk: { value: 0 },
        uNight: { value: 0 },
      },
    });
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.post = new THREE.Mesh(tri, this.mat);
    this.post.frustumCulled = false;
    this.postScene.add(this.post);
  }

  setSize() {
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.rtColor.setSize(size.x, size.y);
    this.rtNormal.setSize(size.x, size.y);
    (this.mat.uniforms.uRes.value as THREE.Vector2).set(size.x, size.y);
    this.mat.uniforms.uScale.value = this.renderer.getPixelRatio();
  }

  render(t: number, boil: boolean, style: InkStyle = 'pencil', dusk = 0, night = 0, activeScene?: THREE.Scene) {
    const r = this.renderer;
    const s = activeScene ?? this.scene;
    const u = this.mat.uniforms;
    u.uBoil.value = boil ? Math.floor(t * 6) % 64 : 0;
    u.uStyle.value = style === 'blueprint' ? 2 : style === 'sumi' ? 1 : 0;
    u.uDusk.value = dusk;
    u.uNight.value = night;
    // neo mẫu nét vào thế giới: lấy vị trí màn hình của gốc toạ độ
    this.origin.set(0, 0, 0).project(this.camera);
    const res = u.uRes.value as THREE.Vector2;
    (u.uOffset.value as THREE.Vector2).set(-(this.origin.x * 0.5 + 0.5) * res.x, -(this.origin.y * 0.5 + 0.5) * res.y);
    u.uNear.value = this.camera.near;
    u.uFar.value = this.camera.far;

    r.setClearColor(0x000000, 0);
    r.setRenderTarget(this.rtColor);
    r.clear();
    r.render(s, this.camera);

    s.overrideMaterial = this.normalMat;
    r.setClearColor(0x8080ff, 1);
    r.setRenderTarget(this.rtNormal);
    r.clear();
    r.render(s, this.camera);
    s.overrideMaterial = null;

    r.setRenderTarget(null);
    r.render(this.postScene, this.postCam);
  }
}
