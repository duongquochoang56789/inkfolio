import * as THREE from 'three';
import './styles.css';
import { portfolio } from './content/portfolio';
import { SoundEngine } from './core/audio';
import { t as i18n } from './core/i18n';
import { loadSave, persist, prefersReducedMotion, type InkStyle, type Settings, type TimeMode } from './core/save';
import { InkRenderer } from './render/ink';
import { UI } from './ui/ui';
import { HOUSE_DOOR_POS, InkChaser } from './world/chaser';
import { HoangInterior, type RoomHotspot } from './world/interior';
import { Player } from './world/player';
import { buildWorld, type PlaceRT } from './world/world';

const canvas = document.getElementById('view') as HTMLCanvasElement;
const save = loadSave();
const discovered = new Set(save.discovered);
const settings = save.settings;
let introDone = save.introDone;

const sound = new SoundEngine();
sound.setConfig(settings.sound, settings.volume);

const unlockAudio = () => sound.unlock();
window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });

let renderer: THREE.WebGLRenderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
} catch {
  document.getElementById('ui')!.innerHTML =
    '<div class="noscript">Trình duyệt này chưa hỗ trợ WebGL 2 nên không vẽ được hòn đảo. Hãy thử Chrome, Edge, Safari hoặc Firefox bản mới.</div>';
  throw new Error('WebGL2 unavailable');
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.autoClear = false;

const world = buildWorld(portfolio.places);
const { scene, terrain, places, colliders } = world;
const chaser = new InkChaser(scene);
const interior = new HoangInterior();

const camera = new THREE.PerspectiveCamera(36, 1, 2, 220);
const CAM_OFF = new THREE.Vector3(0, 21, 17.5);
const CAM_OFF_INDOOR = new THREE.Vector3(0, 11.5, 10.2);
let zoom = 1;
const camTarget = new THREE.Vector3(0, 0, 4);

const player = new Player();
const ppos = new THREE.Vector3(0, terrain.height(0, 4), 4);
player.group.position.copy(ppos);
player.heading = Math.PI;
scene.add(player.group);

// điểm đánh dấu nơi nhấp chuột
const marker = new THREE.Mesh(
  new THREE.RingGeometry(0.35, 0.55, 20).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: '#b4492f', transparent: true, depthWrite: false }),
);
marker.visible = false;
scene.add(marker);

const ink = new InkRenderer(renderer, scene, camera);

// ---------------- trạng thái ----------------
let state: 'title' | 'play' = 'title';
let loc: 'island' | 'interior' = 'island';
let modal = false;
let transitioning = false;
let target: THREE.Vector3 | null = null;
let pendingOpen: string | null = null;
let pendingHotspot: RoomHotspot | null = null;
let stuckTime = 0;
const keys = new Set<string>();

let tourActive = false;
let tourIdx = 0;

let duskVal = settings.timeMode === 'dusk' ? 1 : 0;
let nightVal = settings.timeMode === 'night' ? 1 : 0;

const STYLES: InkStyle[] = ['pencil', 'sumi', 'blueprint'];
const TIMES: TimeMode[] = ['day', 'dusk', 'night', 'auto'];

function applyQuality() {
  const dpr = window.devicePixelRatio || 1;
  const pr = settings.quality === 'light' ? 1 : settings.quality === 'high' ? Math.min(dpr, 2) : Math.min(dpr, 1.6);
  renderer.setPixelRatio(pr);
  const ms = settings.quality === 'light' ? 1024 : 2048;
  if (world.sun.shadow.mapSize.x !== ms) {
    world.sun.shadow.mapSize.set(ms, ms);
    world.sun.shadow.map?.dispose();
    world.sun.shadow.map = null;
  }
  resize();
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 48 : 36;
  camera.updateProjectionMatrix();
  ink.setSize();
}

function cycleStyle() {
  settings.style = STYLES[(STYLES.indexOf(settings.style) + 1) % STYLES.length];
  ui.applySettings();
  store();
}

function cycleTime() {
  settings.timeMode = TIMES[(TIMES.indexOf(settings.timeMode) + 1) % TIMES.length];
  ui.applySettings();
  store();
}

function toggleLang() {
  settings.lang = settings.lang === 'vi' ? 'en' : 'vi';
  syncTourUi();
  ui.applySettings();
  ui.setArea(areaName());
  store();
}

function toggleSound() {
  sound.unlock();
  settings.sound = !settings.sound;
  sound.setConfig(settings.sound, settings.volume);
  if (settings.sound) sound.click();
  ui.applySettings();
  store();
}

function syncTourUi() {
  const next = places[tourIdx + 1];
  ui.setTourState(
    {
      active: tourActive,
      idx: tourIdx,
      total: places.length,
      nextName: next ? ui.placeName(next.data) : undefined,
    },
    Boolean(target && pendingOpen),
  );
}

// ---------------- Quái Mực & chuyển cảnh Nhà Hoàng ----------------
function startChase(resetPos = false) {
  if (loc === 'interior') {
    interior.scene.remove(player.group);
    scene.add(player.group);
    loc = 'island';
    ui.setIndoorMode(false);
  }
  if (resetPos) {
    ppos.set(0, terrain.height(0, 4), 4);
    player.group.position.copy(ppos);
    player.heading = Math.PI;
    camTarget.copy(ppos);
  }
  target = null;
  pendingOpen = null;
  pendingHotspot = null;
  marker.visible = false;
  chaser.start((x, z) => terrain.height(x, z));
  ui.setChaseBar(true);
  ui.setArea(areaName());
  sound.roar();
}

function skipChase() {
  chaser.stop();
  ui.setChaseBar(false);
  introDone = true;
  store();
}

async function enterHouse(fromChase = false) {
  if (transitioning || loc === 'interior') return;
  transitioning = true;
  chaser.stop();
  ui.setChaseBar(false);
  target = null;
  pendingOpen = null;
  pendingHotspot = null;
  marker.visible = false;
  sound.doorShut();

  await ui.fade(() => {
    scene.remove(player.group);
    interior.scene.add(player.group);
    loc = 'interior';
    ppos.set(0, 0, 2.75);
    player.group.position.copy(ppos);
    player.heading = Math.PI;
    camTarget.set(0, 0, 0.2);
    ui.setIndoorMode(true, interior.hotspots);
    ui.setArea(i18n(settings.lang).insideArea);

    if (fromChase) {
      introDone = true;
      if (!discovered.has('about')) {
        discovered.add('about');
        ui.updateProgress();
      }
      store();
      interior.playWindowGag();
      ui.toast(i18n(settings.lang).chaseSafe);
    }
  });
  transitioning = false;
}

async function exitHouse() {
  if (transitioning || loc === 'island') return;
  transitioning = true;
  target = null;
  pendingOpen = null;
  pendingHotspot = null;
  marker.visible = false;
  sound.doorOpen();

  await ui.fade(() => {
    interior.scene.remove(player.group);
    scene.add(player.group);
    loc = 'island';
    ppos.set(0, terrain.height(0, -7.2), -7.2);
    player.group.position.copy(ppos);
    player.heading = 0;
    camTarget.copy(ppos);
    ui.setIndoorMode(false);
    ui.setArea(areaName());
  });
  transitioning = false;
}

function triggerRoomAction(action: RoomHotspot['action']) {
  if (action === 'exit') void exitHouse();
  else if (action === 'about') ui.openPlace('about');
  else if (action === 'list') ui.openList();
  else if (action === 'services') ui.openPlace('services');
  else if (action === 'contact') ui.openPlace('contact');
}

function startTour(startAt = 0) {
  if (chaser.active) skipChase();
  if (state === 'title') {
    state = 'play';
    ui.showGame();
    canvas.focus();
  }
  if (modal) ui.close();
  tourActive = true;
  goTourStop(startAt);
  ui.toast(i18n(settings.lang).tourStarted);
}

function ensureIsland() {
  if (loc === 'interior') {
    interior.scene.remove(player.group);
    scene.add(player.group);
    loc = 'island';
    ui.setIndoorMode(false);
  }
}

function goTourStop(idx: number) {
  if (idx >= places.length) {
    stopTour(true);
    return;
  }
  ensureIsland();
  tourIdx = idx;
  const p = places[idx];
  const d = Math.hypot(p.door.x - ppos.x, p.door.z - ppos.z);
  const walkToDoor = () => {
    target = new THREE.Vector3(p.door.x, 0, p.door.z);
    pendingOpen = p.data.id;
    showMarker(target);
    syncTourUi();
  };

  if (d <= 26) {
    walkToDoor();
  } else {
    void ui.fade(() => {
      const len = Math.hypot(p.x, p.z) || 1;
      const ax = p.door.x - (p.x / len) * 9.0;
      const az = p.door.z - (p.z / len) * 9.0;
      if (walkable(ax, az)) ppos.set(ax, terrain.height(ax, az), az);
      else ppos.set(0, terrain.height(0, 4), 4);
      player.heading = Math.atan2(p.door.x - ppos.x, p.door.z - ppos.z);
      camTarget.copy(ppos);
      walkToDoor();
    });
  }
}

function arriveTourNow() {
  if (!tourActive) return;
  const p = places[tourIdx];
  if (!p) return;
  ensureIsland();
  const len = Math.hypot(p.x, p.z) || 1;
  ppos.set(p.door.x - (p.x / len) * 0.6, 0, p.door.z - (p.z / len) * 0.6);
  ppos.y = terrain.height(ppos.x, ppos.z);
  player.heading = Math.atan2(p.x - ppos.x, p.z - ppos.z);
  target = null;
  pendingOpen = null;
  marker.visible = false;
  camTarget.copy(ppos);
  syncTourUi();
  ui.openPlace(p.data.id);
}

function stopTour(completed = false, userOverride = false) {
  if (!tourActive) return;
  tourActive = false;
  if (userOverride) {
    ui.toast(i18n(settings.lang).tourStoppedFree);
  } else if (completed) {
    if (modal) ui.close();
    ui.toast(i18n(settings.lang).tourCompleted);
  } else {
    target = null;
    pendingOpen = null;
    marker.visible = false;
    if (modal) ui.close();
  }
  syncTourUi();
}

const ui = new UI(portfolio, world, discovered, settings, {
  onStart: () => {
    state = 'play';
    ui.showGame();
    canvas.focus();
    if (!introDone) startChase(true);
  },
  onStartTour: () => startTour(0),
  onTourNext: () => {
    if (!tourActive) return;
    if (modal) ui.close();
    goTourStop(tourIdx + 1);
  },
  onTourArrive: arriveTourNow,
  onTourStop: () => stopTour(tourIdx + 1 >= places.length && modal),
  onSkipChase: skipChase,
  onReplayChase: () => startChase(true),
  onEnterHouse: () => void enterHouse(false),
  onRoomAction: triggerRoomAction,
  onTravel: (id) => {
    if (tourActive) stopTour(false, true);
    if (chaser.active) skipChase();
    travel(id);
  },
  onSettings: (s: Settings) => {
    Object.assign(settings, s);
    sound.setConfig(settings.sound, settings.volume);
    applyQuality();
    ui.setArea(areaName());
    store();
  },
  onModal: (open) => {
    modal = open;
    keys.clear();
    syncTourUi();
    if (!open) store();
  },
  onCycleStyle: cycleStyle,
  onCycleTime: cycleTime,
  onToggleLang: toggleLang,
  onToggleSound: toggleSound,
  onClick: () => sound.click(),
  onPaper: (open) => sound.paper(open),
  onDiscover: (allDone) => {
    if (allDone) sound.complete();
    else sound.discover();
  },
});

function store() {
  persist({ discovered: [...discovered], settings, introDone });
}

window.addEventListener('resize', resize);
applyQuality();

// ---------------- di chuyển & va chạm ----------------
const R_PLAYER = 0.45;
function walkable(x: number, z: number) {
  return terrain.height(x, z) > 0.18 && Math.hypot(x, z) < 85;
}
function tryMove(dx: number, dz: number) {
  if (loc === 'interior') {
    let nx = Math.min(interior.bounds.maxX, Math.max(interior.bounds.minX, ppos.x + dx));
    let nz = Math.min(interior.bounds.maxZ, Math.max(interior.bounds.minZ, ppos.z + dz));
    for (const c of interior.colliders) {
      const ox = nx - c.x;
      const oz = nz - c.z;
      const d = Math.hypot(ox, oz);
      const m = c.r + R_PLAYER;
      if (d < m && d > 1e-4) {
        nx = c.x + (ox / d) * m;
        nz = c.z + (oz / d) * m;
      }
    }
    nx = Math.min(interior.bounds.maxX, Math.max(interior.bounds.minX, nx));
    nz = Math.min(interior.bounds.maxZ, Math.max(interior.bounds.minZ, nz));
    const moved = Math.hypot(nx - ppos.x, nz - ppos.z);
    ppos.x = nx;
    ppos.z = nz;
    return moved;
  }

  let nx = ppos.x + dx;
  let nz = ppos.z + dz;
  for (const c of colliders) {
    const ox = nx - c.x;
    const oz = nz - c.z;
    const d = Math.hypot(ox, oz);
    const m = c.r + R_PLAYER;
    if (d < m && d > 1e-4) {
      nx = c.x + (ox / d) * m;
      nz = c.z + (oz / d) * m;
    }
  }
  if (!walkable(nx, nz)) {
    if (walkable(nx, ppos.z)) nz = ppos.z;
    else if (walkable(ppos.x, nz)) nx = ppos.x;
    else return 0;
  }
  const moved = Math.hypot(nx - ppos.x, nz - ppos.z);
  ppos.x = nx;
  ppos.z = nz;
  return moved;
}

function placeById(id: string) {
  return places.find((p) => p.data.id === id);
}

function travel(id: string) {
  const p = placeById(id);
  if (!p) return;
  void ui.fade(() => {
    ensureIsland();
    const len = Math.hypot(p.x, p.z) || 1;
    ppos.set(p.door.x - (p.x / len) * 0.6, 0, p.door.z - (p.z / len) * 0.6);
    ppos.y = terrain.height(ppos.x, ppos.z);
    player.heading = Math.atan2(p.x - ppos.x, p.z - ppos.z);
    target = null;
    pendingOpen = null;
    marker.visible = false;
    camTarget.copy(ppos);
  });
}

function nearestPlace(): PlaceRT | null {
  let best: PlaceRT | null = null;
  let bd = Infinity;
  for (const p of places) {
    const d = Math.hypot(p.x - ppos.x, p.z - ppos.z) - p.radius;
    if (d < 3.0 && d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}

function nearestHotspot(): RoomHotspot | null {
  let best: RoomHotspot | null = null;
  let bd = Infinity;
  for (const h of interior.hotspots) {
    const d = Math.hypot(h.x - ppos.x, h.z - ppos.z);
    if (d < h.radius && d < bd) {
      bd = d;
      best = h;
    }
  }
  return best;
}

function areaName() {
  const L = i18n(settings.lang);
  if (loc === 'interior') return L.insideArea;
  let best: PlaceRT | null = null;
  let bd = Infinity;
  for (const p of places) {
    const d = Math.hypot(p.x - ppos.x, p.z - ppos.z);
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  if (best && bd < best.radius + 9) return ui.placeName(best.data);
  if (Math.hypot(ppos.x, ppos.z) < 10) return L.plaza;
  if (terrain.info(ppos.x, ppos.z).h < 0.7 && terrain.info(ppos.x, ppos.z).m < 0.9) return L.shore;
  return terrain.info(ppos.x, ppos.z).pd < 2.5 ? L.trail : L.meadow;
}

// ---------------- input ----------------
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let downAt: { x: number; y: number; t: number } | null = null;

canvas.tabIndex = 0;
canvas.addEventListener('pointerdown', (e) => {
  downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
});
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || state !== 'play' || modal || transitioning) return;
  const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
  downAt = null;
  if (moved > 12) return;
  ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);

  if (loc === 'interior') {
    const hitItem = raycaster.intersectObjects(interior.pickables, true)[0];
    if (hitItem) {
      let o: THREE.Object3D | null = hitItem.object;
      while (o && !o.userData.hotspotId) o = o.parent;
      const hs = o ? interior.hotspots.find((x) => x.id === o!.userData.hotspotId) : undefined;
      if (hs) {
        target = new THREE.Vector3(hs.x, 0, hs.z);
        pendingHotspot = hs;
        return;
      }
    }
    const hitFloor = raycaster.intersectObject(interior.floorMesh, false)[0];
    if (hitFloor) {
      target = new THREE.Vector3(
        Math.min(interior.bounds.maxX, Math.max(interior.bounds.minX, hitFloor.point.x)),
        0,
        Math.min(interior.bounds.maxZ, Math.max(interior.bounds.minZ, hitFloor.point.z)),
      );
      pendingHotspot = null;
    }
    return;
  }

  const hitB = raycaster.intersectObjects(world.pickables, true)[0];
  if (hitB) {
    let o: THREE.Object3D | null = hitB.object;
    while (o && !o.userData.placeId) o = o.parent;
    const p = o ? placeById(o.userData.placeId as string) : undefined;
    if (p) {
      if (tourActive) stopTour(false, true);
      target = new THREE.Vector3(p.door.x, 0, p.door.z);
      pendingOpen = p.data.id;
      showMarker(target);
      return;
    }
  }
  const hitT = raycaster.intersectObject(world.terrainMesh, false)[0];
  if (hitT && walkable(hitT.point.x, hitT.point.z)) {
    if (tourActive) stopTour(false, true);
    target = hitT.point.clone();
    pendingOpen = null;
    showMarker(target);
  }
});
canvas.addEventListener(
  'wheel',
  (e) => {
    if (state !== 'play') return;
    zoom = Math.min(1.45, Math.max(0.6, zoom * (1 + Math.sign(e.deltaY) * 0.08)));
  },
  { passive: true },
);

function showMarker(p: THREE.Vector3) {
  marker.position.set(p.x, terrain.height(p.x, p.z) + 0.06, p.z);
  marker.visible = true;
  marker.scale.setScalar(1.4);
}

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
    if (e.key.toLowerCase() === 'escape' && modal) ui.close();
    return;
  }
  const k = e.key.toLowerCase();
  if (k === 'escape') {
    if (modal) ui.close();
    else if (state === 'play') ui.openSettings();
    return;
  }
  if (k === 'b') return toggleLang();
  if (state === 'title') {
    if (k === 'enter' && document.activeElement === document.body) ui.root.querySelector<HTMLButtonElement>('[data-act="start"]')?.click();
    return;
  }
  if (modal) {
    if (k === 'j' && ui.currentPlaceId === null) ui.close();
    return;
  }
  if (k === 'e' || (k === 'enter' && document.activeElement === canvas)) {
    if (loc === 'interior') {
      if (ui.promptHotspot) triggerRoomAction(ui.promptHotspot.action);
    } else if (ui.promptPlace) {
      if (ui.promptPlace.data.id === 'about') void enterHouse(false);
      else ui.openPlace(ui.promptPlace.data.id);
    }
    return;
  }
  if (k === 'j') return ui.openJournal();
  if (k === 'm') return ui.openMap();
  if (k === 'l') return ui.openList();
  if (k === 'g') {
    if (tourActive) stopTour(false);
    else startTour(0);
    return;
  }
  if (k === 't') return cycleTime();
  if (k === 'v') return cycleStyle();
  if (k === 'u') return toggleSound();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    if (tourActive) stopTour(false, true);
    keys.add(k);
    if (k.startsWith('arrow')) e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

// ---------------- vòng lặp ----------------
const clock = new THREE.Clock();
let t = 0;
const SPEED = 7;
const lookAt = new THREE.Vector3();

function smoothstep(a: number, b: number, x: number) {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
}

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  t += dt;

  let targetDusk = 0;
  let targetNight = 0;
  if (settings.timeMode === 'auto') {
    const sunAlt = Math.cos((t / 120) * Math.PI * 2);
    targetNight = smoothstep(-0.08, -0.42, sunAlt);
    targetDusk = Math.max(0, 1 - Math.abs(sunAlt) / 0.36) * (1 - targetNight * 0.6);
  } else if (settings.timeMode === 'dusk') {
    targetDusk = 1;
  } else if (settings.timeMode === 'night') {
    targetNight = 1;
  }
  const atmoRate = prefersReducedMotion ? 1 : Math.min(1, dt * 3.2);
  duskVal += (targetDusk - duskVal) * atmoRate;
  nightVal += (targetNight - nightVal) * atmoRate;
  ui.setEffectiveTime(nightVal > 0.52 ? 'night' : duskVal > 0.42 ? 'dusk' : 'day');

  let moving = false;
  if (state === 'title') {
    const a = t * 0.05;
    camera.position.set(Math.sin(a) * 30, 26, Math.cos(a) * 30);
    camera.lookAt(0, 0, 0);
    world.setAtmosphere(nightVal, duskVal, 0, 0, ppos.x, ppos.y, ppos.z);
  } else {
    if (!modal && !transitioning) {
      let dx = 0;
      let dz = 0;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;
      if (keys.has('w') || keys.has('arrowup')) dz -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dz += 1;
      if (dx || dz) {
        target = null;
        pendingOpen = null;
        pendingHotspot = null;
        marker.visible = false;
        const l = Math.hypot(dx, dz);
        player.heading = Math.atan2(dx, dz);
        tryMove((dx / l) * (loc === 'interior' ? 5.6 : SPEED) * dt, (dz / l) * (loc === 'interior' ? 5.6 : SPEED) * dt);
        moving = true;
      } else if (target) {
        const vx = target.x - ppos.x;
        const vz = target.z - ppos.z;
        const d = Math.hypot(vx, vz);
        if (d < 0.35) {
          target = null;
          marker.visible = false;
          if (loc === 'interior' && pendingHotspot) {
            const hs = pendingHotspot;
            pendingHotspot = null;
            triggerRoomAction(hs.action);
          } else if (pendingOpen) {
            const id = pendingOpen;
            pendingOpen = null;
            syncTourUi();
            if (id === 'about' && !tourActive) void enterHouse(chaser.active);
            else ui.openPlace(id);
          }
        } else {
          const sp = loc === 'interior' ? 5.6 : SPEED;
          const step = Math.min(d, sp * dt);
          player.heading = Math.atan2(vx, vz);
          const m = tryMove((vx / d) * step, (vz / d) * step);
          moving = true;
          if (m < step * 0.25) {
            stuckTime += dt;
            if (stuckTime > 0.4) {
              if (loc === 'interior' && pendingHotspot) {
                const hs = pendingHotspot;
                pendingHotspot = null;
                target = null;
                triggerRoomAction(hs.action);
              } else {
                const p = pendingOpen ? placeById(pendingOpen) : null;
                if (p && Math.hypot(p.x - ppos.x, p.z - ppos.z) < p.radius + 3.5) {
                  target = null;
                  pendingOpen = null;
                  marker.visible = false;
                  syncTourUi();
                  if (p.data.id === 'about' && !tourActive) void enterHouse(chaser.active);
                  else ui.openPlace(p.data.id);
                } else {
                  target = null;
                  pendingOpen = null;
                  marker.visible = false;
                }
              }
              stuckTime = 0;
            }
          } else stuckTime = 0;
        }
      }
    }

    if (loc === 'interior') {
      ppos.y = 0;
      player.group.position.copy(ppos);
      const follow = prefersReducedMotion ? 1 : Math.min(1, dt * 6);
      camTarget.lerp(new THREE.Vector3(ppos.x * 0.38, 0, ppos.z * 0.28 - 0.5), follow);
      camera.position.copy(camTarget).add(CAM_OFF_INDOOR);
      lookAt.copy(camTarget).y += 1.0;
      camera.lookAt(lookAt);
      interior.setAtmosphere(nightVal, duskVal);
      ui.setRoomPrompt(modal ? ui.promptHotspot : nearestHotspot());
    } else {
      ppos.y += (terrain.height(ppos.x, ppos.z) - ppos.y) * Math.min(1, dt * 20);
      player.group.position.copy(ppos);

      const follow = prefersReducedMotion ? 1 : Math.min(1, dt * 5);
      camTarget.lerp(ppos, follow);
      camera.position.copy(camTarget).addScaledVector(CAM_OFF, zoom);
      lookAt.copy(camTarget).y += 1.2;
      camera.lookAt(lookAt);
      world.setAtmosphere(nightVal, duskVal, camTarget.x, camTarget.z, ppos.x, ppos.y, ppos.z);

      // cập nhật màn Quái Mực rượt đuổi
      if (chaser.active && !modal && !transitioning) {
        const hit = chaser.update(dt, t, ppos, (x, z) => terrain.height(x, z));
        if (hit === 'bonk') {
          sound.splat();
          ui.flashSplat();
          ui.toast(i18n(settings.lang).chaseBonk);
          tryMove(0, -2.2);
        }
        if (Math.hypot(ppos.x - HOUSE_DOOR_POS.x, ppos.z - HOUSE_DOOR_POS.z) < 2.6) {
          void enterHouse(true);
        }
      }

      ui.setPrompt(modal ? ui.promptPlace : nearestPlace());
      if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) {
        ui.setArea(areaName());
        sound.updateAmbient(world.shoreFactor(ppos.x, ppos.z), nightVal);
      }
      ui.playerPos.copy(ppos);
      ui.drawMinimap(ppos.x, ppos.z, player.heading);
    }
  }

  if (marker.visible && loc === 'island') {
    marker.scale.setScalar(Math.max(1, marker.scale.x - dt * 2));
    marker.rotation.y += dt;
  }
  player.update(dt, t, moving, () => sound.step(loc === 'interior' ? 'wood' : world.surfaceAt(ppos.x, ppos.z)));
  if (loc === 'interior') interior.update(t, dt);
  else world.update(t, dt);

  ink.render(t, settings.boil, settings.style, duskVal, nightVal, loc === 'interior' ? interior.scene : scene);
  if (state === 'play') {
    if (loc === 'interior') ui.updateIndoorLabels(interior.hotspots, camera, window.innerWidth, window.innerHeight);
    else ui.updateLabels(camera, window.innerWidth, window.innerHeight);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// hỗ trợ chụp ảnh sạch (?clean=1) hoặc deep link (#id-dự-án?open)
const searchParams = new URLSearchParams(location.search);
if (searchParams.get('clean') === '1') {
  state = 'play';
  ui.showGame();
  ui.setClean(true);
  settings.style = 'pencil';
  settings.timeMode = 'day';
  duskVal = 0;
  nightVal = 0;
  ppos.set(0.8, terrain.height(0.8, -2.5), -2.5);
  player.group.position.copy(ppos);
  player.heading = Math.PI * 0.92;
  camTarget.set(1.5, terrain.height(1.5, -5.5), -5.5);
  zoom = 0.88;
} else {
  function handleHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    if (state === 'title') {
      state = 'play';
      ui.showGame();
    }
    if (id === 'tour') {
      startTour(0);
      return;
    }
    const p = placeById(id);
    if (p) {
      travel(id);
      if (searchParams.has('open')) setTimeout(() => ui.openPlace(id), 400);
    }
  }
  window.addEventListener('hashchange', handleHash);
  handleHash();
}

(window as unknown as { __inkfolio: unknown }).__inkfolio = {
  travel,
  startTour,
  stopTour,
  toggleLang,
  startChase,
  enterHouse,
  exitHouse,
  ui,
  world,
  interior,
  chaser,
  sound,
};
