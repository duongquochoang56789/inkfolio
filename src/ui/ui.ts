import * as THREE from 'three';
import type { Place, Portfolio } from '../content/portfolio';
import { t } from '../core/i18n';
import type { Settings } from '../core/save';
import type { RoomHotspot } from '../world/interior';
import type { PlaceRT, World } from '../world/world';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ICON = {
  journal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5c2.5-.6 5 0 7 1.6 2-1.6 4.5-2.2 7-1.6v14c-2.5-.6-5 0-7 1.6-2-1.6-4.5-2.2-7-1.6z"/><path d="M12 6.1v13.9"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6.2 9 4l6 2.2 5.5-2v13.6L15 20l-6-2.2-5.5 2z"/><path d="M9 4v13.8M15 6.2V20"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6.5h12M8 12h12M8 17.5h12"/><path d="M4 6.5h.6M4 12h.6M4 17.5h.6"/></svg>',
  tour: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6"/></svg>',
  soundOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h4l5-4v12l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  soundOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h4l5-4v12l-5-4H4z"/><path d="m16.5 9.5 5 5m0-5-5 5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M5.5 18.5l1.9-1.9M16.6 7.4l1.9-1.9"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6.3 18 17.7M17.6 6 6.4 18"/></svg>',
};

export interface UICallbacks {
  onStart(): void;
  onStartTour(): void;
  onTourNext(): void;
  onTourArrive(): void;
  onTourStop(): void;
  onSkipChase(): void;
  onReplayChase(): void;
  onEnterHouse(): void;
  onRoomAction(action: RoomHotspot['action']): void;
  onTravel(id: string): void;
  onSettings(s: Settings): void;
  onModal(open: boolean): void;
  onCycleStyle(): void;
  onCycleTime(): void;
  onToggleLang(): void;
  onToggleSound(): void;
  onClick(): void;
  onPaper(open: boolean): void;
  onDiscover(allDone: boolean): void;
}

export interface TourCtx {
  active: boolean;
  idx: number;
  total: number;
  nextName?: string;
}

type ModalKind = 'place' | 'journal' | 'map' | 'settings' | 'list' | null;

export class UI {
  root: HTMLElement;
  private el: Record<string, HTMLElement> = {};
  private labels = new Map<string, HTMLElement>();
  private indoorLabels = new Map<string, HTMLElement>();
  private islandImg: HTMLCanvasElement;
  private miniCtx: CanvasRenderingContext2D;
  private v = new THREE.Vector3();
  private openId: string | null = null;
  private modalKind: ModalKind = null;
  private lastFocus: HTMLElement | null = null;
  private tourCtx: TourCtx = { active: false, idx: 0, total: 0 };
  private indoorMode = false;
  promptPlace: PlaceRT | null = null;
  promptHotspot: RoomHotspot | null = null;

  constructor(
    private data: Portfolio,
    private world: World,
    private discovered: Set<string>,
    private settings: Settings,
    private cb: UICallbacks,
  ) {
    this.root = document.getElementById('ui')!;
    this.root.innerHTML = this.template();
    this.root.querySelectorAll<HTMLElement>('[data-el]').forEach((n) => (this.el[n.dataset.el!] = n));
    this.islandImg = this.renderIsland(512);
    this.miniCtx = (this.el.minimap as HTMLCanvasElement).getContext('2d')!;
    this.buildLabels();
    this.bind();
    this.applySettings();
    this.updateProgress();
    if (matchMedia('(pointer: coarse)').matches) this.root.classList.add('is-touch');
  }

  private get L() {
    return t(this.settings.lang);
  }
  private get isEn() {
    return this.settings.lang === 'en';
  }
  placeName(p: Place) {
    return this.isEn ? p.nameEn : p.name;
  }

  private avatarHTML(cls: string) {
    const o = this.data.owner;
    if (o.avatar) return `<div class="${cls}"><img src="${esc(o.avatar)}" alt="${esc(o.name)}" /></div>`;
    return `<div class="${cls}" aria-hidden="true">${esc(o.initials)}</div>`;
  }

  // ---------------- khung ----------------
  private template() {
    const o = this.data.owner;
    return `
    <section class="title" data-el="title" aria-label="Title">
      <div class="title__card sketch">
        <button class="pill sketch title__lang" data-act="toggleLang" data-el="titleLang"></button>
        ${o.avatar ? `<div class="title__avatar"><img src="${esc(o.avatar)}" alt="${esc(o.name)}" /></div>` : ''}
        <h1 class="title__name">${esc(o.name)}</h1>
        <p class="title__tag" data-el="titleTag"></p>
        <p class="title__quote" data-el="titleQuote"></p>
        <div class="title__actions">
          <button class="btn btn--primary" data-act="start" data-el="btnStart"></button>
          <button class="btn" data-act="startTour" data-el="btnTour"></button>
          <button class="btn" data-act="list" data-el="btnList"></button>
        </div>
        <p class="title__hint hint-desktop" data-el="hintDesktop"></p>
        <p class="title__hint hint-touch" data-el="hintTouch"></p>
      </div>
    </section>

    <div class="hud" data-el="hud" hidden>
      <div class="profile sketch">
        ${this.avatarHTML('profile__avatar')}
        <div class="profile__info">
          <div class="profile__top">
            <span class="profile__name">${esc(o.name)}</span>
            <span class="profile__badge" data-el="badge" hidden>100%</span>
          </div>
          <div class="profile__role" data-el="profileRole"></div>
          <div class="profile__meter" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${this.data.places.length}" data-el="meter">
            <span data-el="meterFill"></span>
          </div>
          <div class="profile__count" data-el="count"></div>
        </div>
      </div>

      <div class="corner">
        <button class="minimap sketch" data-act="map" aria-label="Map (M)"><canvas data-el="minimap" width="300" height="300"></canvas></button>
        <div class="area sketch" data-el="area"></div>
        <div class="quickbar">
          <button class="pill sketch" data-act="cycleTime" data-el="timeBtn" aria-label="Time (T)"></button>
          <button class="pill sketch" data-act="cycleStyle" data-el="styleBtn" aria-label="Style (V)"></button>
          <button class="pill sketch" data-act="toggleLang" data-el="langBtn" aria-label="Language (B)"></button>
        </div>
      </div>

      <div class="tourbar sketch" data-el="tourbar" hidden>
        <span class="tourbar__text" data-el="tourbarText"></span>
        <div class="tourbar__acts">
          <button class="btn btn--small btn--primary" data-act="tourArrive" data-el="tourArriveBtn"></button>
          <button class="btn btn--small" data-act="tourStop" data-el="tourStopBtn"></button>
        </div>
      </div>

      <div class="chasebar sketch" data-el="chasebar" hidden>
        <span class="chasebar__text" data-el="chaseText"></span>
        <button class="btn btn--small" data-act="skipChase" data-el="chaseSkipBtn"></button>
      </div>

      <div class="prompt sketch" data-el="prompt" hidden>
        <div class="prompt__text">
          <div class="prompt__kicker" data-el="promptKind"></div>
          <div class="prompt__title" data-el="promptTitle"></div>
        </div>
        <button class="btn btn--primary" data-act="open" data-el="promptBtn"></button>
      </div>

      <nav class="dock" aria-label="Tools">
        <button class="dock__btn sketch" data-act="journal" aria-label="Journal (J)">${ICON.journal}<kbd>J</kbd></button>
        <button class="dock__btn sketch" data-act="map" aria-label="Map (M)">${ICON.map}<kbd>M</kbd></button>
        <button class="dock__btn sketch" data-act="list" aria-label="List (L)">${ICON.list}<kbd>L</kbd></button>
        <button class="dock__btn sketch" data-act="toggleTour" data-el="tourBtn" aria-label="Guided tour (G)">${ICON.tour}<kbd>G</kbd></button>
        <button class="dock__btn sketch" data-act="toggleSound" data-el="soundBtn" aria-label="Audio (U)">${ICON.soundOn}<kbd>U</kbd></button>
        <button class="dock__btn sketch" data-act="settings" aria-label="Settings">${ICON.gear}<kbd>Esc</kbd></button>
      </nav>
    </div>

    <div class="labels" data-el="labels" aria-hidden="true"></div>
    <div class="labels labels--indoor is-hidden" data-el="indoorLabels" aria-hidden="true"></div>
    <div class="ink-splat" data-el="splat" aria-hidden="true"></div>
    <div class="toast sketch" data-el="toast" role="status" aria-live="polite" hidden></div>
    <div class="fade" data-el="fade"></div>

    <div class="modal" data-el="modal" hidden>
      <div class="modal__backdrop" data-act="close"></div>
      <div class="sheet sketch" role="dialog" aria-modal="true" aria-labelledby="sheet-title" data-el="sheet">
        <button class="sheet__close" data-act="close" aria-label="Close (Esc)">${ICON.close}</button>
        <div class="sheet__body" data-el="sheetBody"></div>
      </div>
    </div>`;
  }

  private bind() {
    this.root.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
      if (!t) return;
      const act = t.dataset.act!;
      if (act === 'start') {
        this.cb.onClick();
        this.cb.onStart();
      } else if (act === 'startTour') {
        this.cb.onClick();
        this.cb.onStartTour();
      } else if (act === 'toggleTour') {
        this.cb.onClick();
        if (this.tourCtx.active) this.cb.onTourStop();
        else this.cb.onStartTour();
      } else if (act === 'tourNext') {
        this.cb.onClick();
        this.cb.onTourNext();
      } else if (act === 'tourArrive') {
        this.cb.onClick();
        this.cb.onTourArrive();
      } else if (act === 'tourStop') {
        this.cb.onClick();
        this.cb.onTourStop();
      } else if (act === 'skipChase') {
        this.cb.onClick();
        this.cb.onSkipChase();
      } else if (act === 'replayChase') {
        this.cb.onClick();
        this.close();
        this.cb.onReplayChase();
      } else if (act === 'list') {
        this.cb.onClick();
        this.openList();
      } else if (act === 'journal') {
        this.cb.onClick();
        this.openJournal();
      } else if (act === 'map') {
        this.cb.onClick();
        this.openMap();
      } else if (act === 'settings') {
        this.cb.onClick();
        this.openSettings();
      } else if (act === 'cycleStyle') {
        this.cb.onClick();
        this.cb.onCycleStyle();
      } else if (act === 'cycleTime') {
        this.cb.onClick();
        this.cb.onCycleTime();
      } else if (act === 'toggleLang') {
        this.cb.onClick();
        this.cb.onToggleLang();
      } else if (act === 'toggleSound') {
        this.cb.onToggleSound();
      } else if (act === 'copyEmail') {
        this.cb.onClick();
        void this.copyText(this.data.owner.email, 'email');
      } else if (act === 'copyZalo') {
        this.cb.onClick();
        void this.copyText(this.data.owner.zalo, 'Zalo');
      } else if (act === 'close') {
        this.close();
      } else if (act === 'open') {
        if (this.promptHotspot) this.cb.onRoomAction(this.promptHotspot.action);
        else if (this.promptPlace?.data.id === 'about') this.cb.onEnterHouse();
        else if (this.promptPlace) this.openPlace(this.promptPlace.data.id);
      } else if (act === 'read') {
        this.openPlace(t.dataset.id!);
      } else if (act === 'travel') {
        this.cb.onClick();
        this.close();
        this.cb.onTravel(t.dataset.id!);
      }
    });

    this.root.addEventListener('submit', (e) => {
      const form = e.target as HTMLFormElement;
      if (!form.matches('.contact-form')) return;
      e.preventDefault();
      void this.submitContact(form);
    });

    const handleSetting = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLSelectElement;
      const k = target.dataset.setting as keyof Settings | undefined;
      if (!k) return;
      let val: unknown;
      if (target instanceof HTMLInputElement && target.type === 'checkbox') val = target.checked;
      else if (target instanceof HTMLInputElement && target.type === 'range') val = Number(target.value);
      else val = target.value;
      (this.settings as unknown as Record<string, unknown>)[k] = val;
      this.applySettings();
      this.cb.onSettings(this.settings);
    };
    this.root.addEventListener('change', handleSetting);
    this.root.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      if (target instanceof HTMLInputElement && target.type === 'range' && target.dataset.setting) handleSetting(e);
    });

    this.el.modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = [...this.el.sheet.querySelectorAll<HTMLElement>('button, a[href], input, textarea, select, summary')].filter(
        (n) => !n.hasAttribute('disabled'),
      );
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  private async copyText(val: string | undefined, label: string) {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      this.toast(this.L.copiedToast(label, val));
    } catch {
      this.toast(`${label}: ${val}`);
    }
  }

  private async submitContact(form: HTMLFormElement) {
    const L = this.L;
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const sender = String(fd.get('contact') || '').trim();
    const category = String(fd.get('category') || '').trim();
    const msg = String(fd.get('message') || '').trim();
    const statusEl = form.querySelector<HTMLElement>('.contact-form__status');
    if (!name || !msg) {
      if (statusEl) statusEl.textContent = L.formMissing;
      return;
    }

    const endpoint = this.data.owner.formEndpoint;
    if (endpoint) {
      const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      if (btn) btn.disabled = true;
      if (statusEl) statusEl.textContent = L.formSending;
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, contact: sender, category, message: msg }),
        });
        if (!res.ok) throw new Error('HTTP error');
        form.reset();
        if (statusEl) statusEl.textContent = L.formSent;
        this.toast(L.formSent);
      } catch {
        if (statusEl) statusEl.textContent = L.formErr;
      } finally {
        if (btn) btn.disabled = false;
      }
      return;
    }

    const summary = `[Inkfolio] ${name}${sender ? ` (${sender})` : ''}\n${L.formCategory}: ${category}\n${msg}`;
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      /* ignore */
    }
    if (this.data.owner.zaloUrl) {
      window.open(this.data.owner.zaloUrl, '_blank', 'noopener');
      if (statusEl) statusEl.textContent = L.formZaloCopied;
      this.toast(L.toastZaloCopied);
    } else if (this.data.owner.email) {
      const subject = encodeURIComponent(`[Inkfolio] ${name}`);
      window.location.href = `mailto:${this.data.owner.email}?subject=${subject}&body=${encodeURIComponent(summary)}`;
    }
  }

  setEffectiveTime(time: 'day' | 'dusk' | 'night') {
    if (document.documentElement.dataset.time !== time) {
      document.documentElement.dataset.time = time;
    }
  }

  setClean(clean: boolean) {
    this.root.classList.toggle('is-clean', clean);
  }

  setIndoorMode(indoor: boolean, hotspots?: RoomHotspot[]) {
    this.indoorMode = indoor;
    this.el.hud.classList.toggle('is-indoor', indoor);
    this.el.labels.classList.toggle('is-hidden', indoor);
    this.el.indoorLabels.classList.toggle('is-hidden', !indoor);
    if (indoor && hotspots && this.indoorLabels.size === 0) {
      for (const h of hotspots) {
        const d = document.createElement('div');
        d.className = 'label';
        d.textContent = this.isEn ? h.labelEn : h.labelVi;
        this.el.indoorLabels.appendChild(d);
        this.indoorLabels.set(h.id, d);
      }
    }
    if (indoor) {
      this.promptPlace = null;
      this.el.prompt.hidden = true;
    } else {
      this.promptHotspot = null;
      this.el.prompt.hidden = true;
    }
  }

  setChaseBar(active: boolean) {
    this.el.chasebar.hidden = !active;
    if (active) {
      this.el.chaseText.textContent = this.L.chaseAlert;
      this.el.chaseSkipBtn.textContent = this.L.chaseSkip;
    }
  }

  flashSplat() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const s = this.el.splat;
    s.classList.remove('is-on');
    void s.offsetWidth;
    s.classList.add('is-on');
  }

  setTourState(ctx: TourCtx, walking: boolean) {
    this.tourCtx = ctx;
    this.el.tourBtn?.classList.toggle('is-active', ctx.active);
    if (!ctx.active || !walking) {
      this.el.tourbar.hidden = true;
      return;
    }
    const p = this.world.places[ctx.idx];
    const name = p ? this.placeName(p.data) : '';
    this.el.tourbarText.textContent = this.L.tourHeading(name, ctx.idx + 1, ctx.total);
    this.el.tourArriveBtn.textContent = this.L.tourJump;
    this.el.tourStopBtn.textContent = this.L.tourStop;
    this.el.tourbar.hidden = false;
  }

  applySettings() {
    const L = this.L;
    const o = this.data.owner;
    const doc = document.documentElement;
    doc.lang = this.settings.lang;
    doc.classList.toggle('font-readable', this.settings.readableFont);
    doc.dataset.style = this.settings.style;
    if (this.settings.timeMode !== 'auto') doc.dataset.time = this.settings.timeMode;
    this.el.labels.classList.toggle('is-off', !this.settings.labels);
    document.title = L.docTitle;

    // title screen & HUD strings
    const langTag = this.settings.lang === 'vi' ? 'VI · EN' : 'EN · VI';
    if (this.el.titleLang) this.el.titleLang.textContent = langTag;
    if (this.el.langBtn) this.el.langBtn.textContent = langTag;
    if (this.el.titleTag) this.el.titleTag.textContent = this.isEn ? o.taglineEn : o.tagline;
    if (this.el.titleQuote) this.el.titleQuote.textContent = (this.isEn ? o.quoteEn : o.quote) ?? '';
    if (this.el.btnStart) this.el.btnStart.textContent = L.startWalk;
    if (this.el.btnTour) this.el.btnTour.textContent = L.startTour;
    if (this.el.btnList) this.el.btnList.textContent = L.quickList;
    if (this.el.hintDesktop) this.el.hintDesktop.textContent = L.hintDesktop;
    if (this.el.hintTouch) this.el.hintTouch.textContent = L.hintTouch;
    if (this.el.profileRole) this.el.profileRole.textContent = this.isEn ? o.roleEn : o.role;
    if (this.el.badge) this.el.badge.textContent = L.badgeDone;

    if (this.el.timeBtn) this.el.timeBtn.textContent = `${L.timePrefix}: ${L.timeLabel[this.settings.timeMode]}`;
    if (this.el.styleBtn) this.el.styleBtn.textContent = `${L.stylePrefix}: ${L.styleLabel[this.settings.style]}`;
    if (this.el.soundBtn) {
      const on = this.settings.sound;
      this.el.soundBtn.classList.toggle('is-muted', !on);
      this.el.soundBtn.innerHTML = `${on ? ICON.soundOn : ICON.soundOff}<kbd>U</kbd>`;
    }

    for (const p of this.world.places) {
      const lbl = this.labels.get(p.data.id);
      if (lbl) lbl.textContent = this.placeName(p.data);
    }
    if (!this.el.chasebar.hidden) {
      this.el.chaseText.textContent = L.chaseAlert;
      this.el.chaseSkipBtn.textContent = L.chaseSkip;
    }
    this.updateProgress();
    if (this.promptHotspot) {
      const h = this.promptHotspot;
      this.el.promptKind.textContent = this.isEn ? h.labelEn : h.labelVi;
      this.el.promptTitle.textContent = this.isEn ? h.titleEn : h.titleVi;
      this.el.promptBtn.innerHTML = `${h.action === 'exit' ? L.exitDoor : L.viewBtn} <kbd>E</kbd>`;
    } else if (this.promptPlace) {
      const p = this.promptPlace;
      this.el.promptKind.textContent = `${this.placeName(p.data)}, ${L.sectionLabel[p.data.section].toLowerCase()}`;
      this.el.promptTitle.textContent = this.isEn ? p.data.titleEn : p.data.title;
      const btnText = p.data.id === 'about' ? L.enterHouse : L.viewBtn;
      this.el.promptBtn.innerHTML = `${btnText} <kbd>E</kbd>`;
    } else if (this.el.promptBtn) {
      this.el.promptBtn.innerHTML = `${L.viewBtn} <kbd>E</kbd>`;
    }

    // re-render active modal if open when language switches
    if (!this.el.modal.hidden) {
      if (this.modalKind === 'place' && this.openId) this.openPlace(this.openId, true);
      else if (this.modalKind === 'journal') this.openJournal();
      else if (this.modalKind === 'map') this.openMap();
      else if (this.modalKind === 'settings') this.openSettings();
      else if (this.modalKind === 'list') this.openList();
    }
  }

  // ---------------- trạng thái ----------------
  get modalOpen() {
    return !this.el.modal.hidden;
  }

  showGame() {
    this.el.title.classList.add('is-leaving');
    setTimeout(() => (this.el.title.hidden = true), 400);
    this.el.hud.hidden = false;
  }

  updateProgress() {
    const L = this.L;
    const n = this.data.places.length;
    const k = this.data.places.filter((p) => this.discovered.has(p.id)).length;
    this.el.meterFill.style.transform = `scaleX(${k / n})`;
    this.el.meter.setAttribute('aria-valuenow', String(k));
    this.el.count.textContent = k === n ? L.progressDone : L.progressCount(k, n);
    this.el.badge.hidden = k < n;
    for (const [id, l] of this.labels) l.classList.toggle('is-seen', this.discovered.has(id));
  }

  setPrompt(p: PlaceRT | null) {
    if (this.indoorMode) return;
    if (p === this.promptPlace) return;
    this.promptPlace = p;
    this.promptHotspot = null;
    if (!p) {
      this.el.prompt.hidden = true;
      return;
    }
    const L = this.L;
    this.el.promptKind.textContent = `${this.placeName(p.data)}, ${L.sectionLabel[p.data.section].toLowerCase()}`;
    this.el.promptTitle.textContent = this.isEn ? p.data.titleEn : p.data.title;
    const btnText = p.data.id === 'about' ? L.enterHouse : L.viewBtn;
    this.el.promptBtn.innerHTML = `${btnText} <kbd>E</kbd>`;
    this.el.prompt.hidden = false;
  }

  setRoomPrompt(h: RoomHotspot | null) {
    if (!this.indoorMode) return;
    if (h === this.promptHotspot) return;
    this.promptHotspot = h;
    this.promptPlace = null;
    if (!h) {
      this.el.prompt.hidden = true;
      return;
    }
    const L = this.L;
    this.el.promptKind.textContent = this.isEn ? h.labelEn : h.labelVi;
    this.el.promptTitle.textContent = this.isEn ? h.titleEn : h.titleVi;
    this.el.promptBtn.innerHTML = `${h.action === 'exit' ? L.exitDoor : L.viewBtn} <kbd>E</kbd>`;
    this.el.prompt.hidden = false;
  }

  setArea(name: string) {
    if (this.el.area.textContent !== name) this.el.area.textContent = name;
  }

  toast(msg: string) {
    const toastEl = this.el.toast;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastEl.classList.remove('is-in');
    void toastEl.offsetWidth;
    toastEl.classList.add('is-in');
    clearTimeout((toastEl as unknown as { _t: number })._t);
    (toastEl as unknown as { _t: number })._t = window.setTimeout(() => (toastEl.hidden = true), 3200);
  }

  private celebrate() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div');
    box.className = 'confetti';
    const cols = ['#b4492f', '#d9a441', '#4b69a8', '#6f9a4f', '#c86fb0'];
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('i');
      p.style.left = `${8 + Math.random() * 84}%`;
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = `${Math.random() * 0.45}s`;
      p.style.setProperty('--dx', `${(Math.random() - 0.5) * 140}px`);
      p.style.setProperty('--rot', `${(Math.random() - 0.5) * 540}deg`);
      box.appendChild(p);
    }
    this.root.appendChild(box);
    setTimeout(() => box.remove(), 2600);
  }

  async fade(fn: () => void) {
    const f = this.el.fade;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return fn();
    f.classList.add('is-on');
    await new Promise((r) => setTimeout(r, 260));
    fn();
    await new Promise((r) => setTimeout(r, 60));
    f.classList.remove('is-on');
  }

  // ---------------- modal ----------------
  private openModal(html: string, wide = false, kind: ModalKind = null, silent = false) {
    if (this.el.modal.hidden) this.lastFocus = document.activeElement as HTMLElement;
    const prevScroll = silent ? this.el.sheetBody.scrollTop : 0;
    this.modalKind = kind;
    this.el.sheetBody.innerHTML = html;
    this.el.sheet.classList.toggle('sheet--wide', wide);
    this.el.modal.hidden = false;
    this.el.sheetBody.scrollTop = prevScroll;
    if (!silent) {
      requestAnimationFrame(() => this.el.sheet.querySelector<HTMLElement>('.sheet__close')?.focus());
      this.cb.onModal(true);
      this.cb.onPaper(true);
    }
  }

  close() {
    if (this.el.modal.hidden) return;
    this.el.modal.hidden = true;
    this.openId = null;
    this.modalKind = null;
    this.cb.onPaper(false);
    this.cb.onModal(false);
    this.lastFocus?.focus?.();
  }

  openPlace(id: string, silent = false) {
    const p = this.data.places.find((x) => x.id === id);
    if (!p) return;
    const L = this.L;
    const first = !this.discovered.has(id);
    this.discovered.add(id);
    this.openId = id;
    const wide = Boolean(p.catalog?.length || p.packages?.length);
    this.openModal(this.placeHTML(p, first), wide, 'place', silent);
    this.updateProgress();
    if (first && !silent) {
      const n = this.data.places.length;
      const k = this.data.places.filter((x) => this.discovered.has(x.id)).length;
      const allDone = k === n;
      this.cb.onDiscover(allDone);
      if (allDone) this.celebrate();
      this.toast(allDone ? L.discoveredAllToast : L.discoveredToast(this.placeName(p), k, n));
    }
  }

  get currentPlaceId() {
    return this.openId;
  }

  private placeHTML(p: Place, first: boolean) {
    const L = this.L;
    const en = this.isEn;
    const o = this.data.owner;
    const role = en ? p.roleEn ?? p.role : p.role;
    const meta = [p.year, role].filter(Boolean) as string[];
    const title = en ? p.titleEn : p.title;
    const summary = en ? p.summaryEn : p.summary;
    const quote = en ? p.quoteEn ?? p.quote : p.quote;
    const caption = en ? p.imageCaptionEn ?? p.imageCaption : p.imageCaption;
    const body = en ? p.bodyEn ?? p.body : p.body;
    const highlights = en ? p.highlightsEn ?? p.highlights : p.highlights;

    let h = `<header class="sheet__head">
      <div class="sheet__kicker">${esc(this.placeName(p))}, ${esc(L.sectionLabel[p.section].toLowerCase())}</div>
      <h2 id="sheet-title" class="sheet__title">${esc(title)}</h2>
      ${meta.length ? `<div class="sheet__meta">${meta.map((m) => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
      ${first ? `<div class="stamp" aria-hidden="true">${esc(L.stampVisited)}</div>` : ''}
    </header>
    <p class="sheet__lead">${esc(summary)}</p>`;

    if (quote) h += `<blockquote class="sheet__quote">${esc(quote)}</blockquote>`;

    if (p.image) {
      h += `<figure class="sheet__figure"><img src="${esc(p.image)}" alt="${esc(title)}" loading="lazy" />${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;
    }

    for (const b of body ?? []) h += `<p>${esc(b)}</p>`;
    if (highlights?.length) {
      h += `<h3>${p.section === 'about' ? L.principlesHeading : L.highlightsHeading}</h3><ul class="ticks">${highlights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    }

    if (p.packages?.length) {
      h += `<h3>${L.pricingHeading}</h3><div class="packages">${p.packages
        .map(
          (pkg) => `<article class="pkg">
            <div class="pkg__head"><strong>${esc(en ? pkg.nameEn : pkg.name)}</strong><span class="pkg__price">${esc(en ? pkg.priceEn : pkg.price)}</span></div>
            <div class="pkg__time">${L.timelineLabel}: ${esc(en ? pkg.timelineEn : pkg.timeline)}</div>
            <p class="pkg__desc">${esc(en ? pkg.summaryEn : pkg.summary)}</p>
            <ul class="ticks">${(en ? pkg.featuresEn : pkg.features).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
          </article>`,
        )
        .join('')}</div>`;
    }

    if (p.skills?.length) {
      h += p.skills.map((g) => `<h3>${esc(en ? g.groupEn : g.group)}</h3><ul class="chips">${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('');
    }
    if (p.timeline?.length) {
      h += `<ol class="timeline">${p.timeline
        .map((item) => {
          const note = en ? item.noteEn ?? item.note : item.note;
          return `<li><div class="timeline__period">${esc(en ? item.periodEn : item.period)}</div><div class="timeline__title">${esc(en ? item.titleEn : item.title)}</div><div class="timeline__org">${esc(en ? item.orgEn : item.org)}</div>${note ? `<p>${esc(note)}</p>` : ''}</li>`;
        })
        .join('')}</ol>`;
    }
    if (p.faqs?.length) {
      h += `<h3>${L.faqHeading}</h3><div class="faqs">${p.faqs
        .map((f, idx) => `<details class="faq"${idx === 0 ? ' open' : ''}><summary>${esc(en ? f.qEn : f.q)}</summary><p>${esc(en ? f.aEn : f.a)}</p></details>`)
        .join('')}</div>`;
    }
    if (p.contacts?.length) {
      h += `<ul class="contacts">${p.contacts
        .map((c) => `<li><span class="contacts__label">${esc(en ? c.labelEn ?? c.label : c.label)}</span>${this.linkHTML(c.value, c.url)}</li>`)
        .join('')}</ul>`;
    }
    if (p.section === 'contact') {
      h += `<div class="zalo-box">
        ${o.zaloQr ? `<img class="zalo-box__qr" src="${esc(o.zaloQr)}" alt="Zalo QR" />` : ''}
        <div class="zalo-box__info">
          <div class="zalo-box__title">${esc(L.zaloTitle(o.zalo ?? '0567 893 499'))}</div>
          <p class="zalo-box__note">${esc(L.zaloNote)}</p>
          <div class="contact-actions">
            ${o.zaloUrl ? `<a class="btn btn--primary" href="${esc(o.zaloUrl)}" target="_blank" rel="noopener">${esc(L.zaloBtn)}</a>` : ''}
            ${o.zalo ? `<button type="button" class="btn" data-act="copyZalo">${esc(L.copyZalo)}</button>` : ''}
            ${o.email ? `<button type="button" class="btn" data-act="copyEmail">${esc(L.copyEmail)}</button>` : ''}
            ${o.cvUrl ? `<a class="btn" href="${esc(o.cvUrl)}" target="_blank" rel="noopener">${esc(L.downloadCv)}</a>` : ''}
          </div>
        </div>
      </div>
      <form class="contact-form">
        <h3>${esc(L.formTitle)}</h3>
        <div class="contact-form__grid">
          <label><span>${esc(L.formName)}</span><input name="name" type="text" required placeholder="${esc(L.formNamePh)}" /></label>
          <label><span>${esc(L.formContact)}</span><input name="contact" type="text" placeholder="${esc(L.formContactPh)}" /></label>
        </div>
        <label><span>${esc(L.formCategory)}</span>
          <select name="category">
            ${L.formCategories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
          </select>
        </label>
        <label><span>${esc(L.formMessage)}</span><textarea name="message" rows="3" required placeholder="${esc(L.formMessagePh)}"></textarea></label>
        <div class="contact-form__foot">
          <button type="submit" class="btn btn--primary">${esc(L.formSubmit)}</button>
          <span class="contact-form__status" aria-live="polite"></span>
        </div>
      </form>`;
    }
    if (p.tags?.length) h += `<ul class="chips chips--quiet">${p.tags.map((tg) => `<li>${esc(tg)}</li>`).join('')}</ul>`;
    if (p.links?.length) {
      h += `<div class="sheet__links">${p.links.map((l) => this.linkHTML(en ? l.labelEn ?? l.label : l.label, l.url, 'btn')).join('')}</div>`;
    }

    if (p.catalog?.length) {
      const liveItems = p.catalog.filter((x) => x.status === 'live');
      const protoItems = p.catalog.filter((x) => x.status === 'prototype');
      const renderCard = (item: NonNullable<Place['catalog']>[number]) => {
        const cat = en ? item.categoryEn ?? item.category : item.category;
        const desc = en ? item.summaryEn : item.summary;
        const isLive = item.status === 'live';
        return `<article class="catalog__card${isLive ? '' : ' catalog__card--proto'}">
          <div class="catalog__top">
            <strong>${esc(item.title)}</strong>
            <span class="catalog__badge ${isLive ? 'is-live' : 'is-proto'}">${esc(isLive ? L.statusLive : L.statusProto)}</span>
          </div>
          ${cat ? `<div class="catalog__sub">${esc(cat)}</div>` : ''}
          <p class="catalog__desc">${esc(desc)}</p>
          ${item.tags?.length ? `<ul class="chips chips--quiet">${item.tags.map((tg) => `<li>${esc(tg)}</li>`).join('')}</ul>` : ''}
          ${isLive && item.url ? `<div class="catalog__foot">${this.linkHTML(L.openApp, item.url, 'btn btn--small')}</div>` : ''}
        </article>`;
      };

      if (liveItems.length) {
        h += `<h3>${esc(L.liveProjectsHeading(liveItems.length))}</h3><div class="catalog">${liveItems.map(renderCard).join('')}</div>`;
      }
      if (protoItems.length) {
        h += `<details class="proto-group"><summary>${esc(L.protoGroupTitle(protoItems.length))}</summary><div class="catalog">${protoItems.map(renderCard).join('')}</div></details>`;
      }
    }

    if (this.tourCtx.active) {
      const hasNext = this.tourCtx.idx + 1 < this.tourCtx.total;
      h += `<footer class="sheet__foot sheet__foot--tour">
        ${
          hasNext && this.tourCtx.nextName
            ? `<button class="btn btn--primary" data-act="tourNext">${esc(L.tourNext(this.tourCtx.nextName, this.tourCtx.idx + 2, this.tourCtx.total))}</button>`
            : `<button class="btn btn--primary" data-act="tourStop">${esc(L.tourFinish)}</button>`
        }
        <button class="btn" data-act="tourStop">${esc(L.tourStopBtn)}</button>
      </footer>`;
    } else {
      const next = this.data.places.find((x) => !this.discovered.has(x.id) && x.id !== p.id);
      h += `<footer class="sheet__foot">${
        next
          ? `<span>${esc(L.nextPlace)} <strong>${esc(this.placeName(next))}</strong></span><button class="btn btn--primary" data-act="travel" data-id="${next.id}">${esc(L.goThere)}</button>`
          : `<span>${esc(L.allVisitedFoot)}</span><button class="btn" data-act="journal">${esc(L.openJournalBtn)}</button>`
      }</footer>`;
    }
    return h;
  }

  private linkHTML(label: string, url?: string, cls = 'link') {
    if (!url || url === '#') return `<span class="${cls} is-placeholder" title="No URL">${esc(label)}</span>`;
    const ext = /^https?:/.test(url);
    return `<a class="${cls}" href="${esc(url)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`;
  }

  openJournal() {
    const L = this.L;
    const rows = this.data.places
      .map((p) => {
        const seen = this.discovered.has(p.id);
        const title = this.isEn ? p.titleEn : p.title;
        return `<li class="jrow${seen ? ' is-seen' : ''}">
          <div class="jrow__text"><div class="jrow__name">${esc(this.placeName(p))}</div><div class="jrow__title">${esc(L.sectionLabel[p.section])}: ${esc(title)}</div></div>
          <div class="jrow__acts"><button class="btn btn--small" data-act="read" data-id="${p.id}">${esc(L.readBtn)}</button><button class="btn btn--small" data-act="travel" data-id="${p.id}">${esc(L.travelBtn)}</button></div>
        </li>`;
      })
      .join('');
    this.openModal(
      `<header class="sheet__head"><div class="sheet__kicker">${esc(L.journalKicker)}</div><h2 id="sheet-title" class="sheet__title">${esc(L.journalTitle)}</h2></header><ul class="journal">${rows}</ul>`,
      false,
      'journal',
    );
  }

  openMap() {
    const L = this.L;
    const pins = this.world.places
      .map((p) => {
        const x = ((p.x + 80) / 160) * 100;
        const y = ((p.z + 80) / 160) * 100;
        const seen = this.discovered.has(p.data.id);
        return `<button class="pin${seen ? ' is-seen' : ''}" style="left:${x}%;top:${y}%" data-act="travel" data-id="${p.data.id}"><span>${esc(this.placeName(p.data))}</span></button>`;
      })
      .join('');
    this.openModal(
      `<header class="sheet__head"><div class="sheet__kicker">${esc(L.mapKicker)}</div><h2 id="sheet-title" class="sheet__title">${esc(L.mapTitle)}</h2></header>
       <div class="bigmap"><img alt="Island map" src="${this.islandImg.toDataURL()}" />${pins}<span class="bigmap__you" data-el2="you"></span></div>`,
      true,
      'map',
    );
    const you = this.el.sheetBody.querySelector<HTMLElement>('.bigmap__you')!;
    const pp = this.playerPos;
    you.style.left = `${((pp.x + 80) / 160) * 100}%`;
    you.style.top = `${((pp.z + 80) / 160) * 100}%`;
  }

  openSettings() {
    const L = this.L;
    const s = this.settings;
    this.openModal(
      `<header class="sheet__head"><div class="sheet__kicker">${esc(L.settingsKicker)}</div><h2 id="sheet-title" class="sheet__title">${esc(L.settingsTitle)}</h2></header>
      <div class="settings">
        <label class="row"><span><strong>${esc(L.setLangTitle)}</strong><small>${esc(L.setLangDesc)}</small></span>
          <select data-setting="lang">
            <option value="vi" ${s.lang === 'vi' ? 'selected' : ''}>Tiếng Việt</option>
            <option value="en" ${s.lang === 'en' ? 'selected' : ''}>English</option>
          </select></label>
        <label class="row"><span><strong>${esc(L.setStyleTitle)}</strong><small>${esc(L.setStyleDesc)}</small></span>
          <select data-setting="style">
            <option value="pencil" ${s.style === 'pencil' ? 'selected' : ''}>${esc(L.setStyleOpts.pencil)}</option>
            <option value="sumi" ${s.style === 'sumi' ? 'selected' : ''}>${esc(L.setStyleOpts.sumi)}</option>
            <option value="blueprint" ${s.style === 'blueprint' ? 'selected' : ''}>${esc(L.setStyleOpts.blueprint)}</option>
          </select></label>
        <label class="row"><span><strong>${esc(L.setTimeTitle)}</strong><small>${esc(L.setTimeDesc)}</small></span>
          <select data-setting="timeMode">
            <option value="day" ${s.timeMode === 'day' ? 'selected' : ''}>${esc(L.setTimeOpts.day)}</option>
            <option value="dusk" ${s.timeMode === 'dusk' ? 'selected' : ''}>${esc(L.setTimeOpts.dusk)}</option>
            <option value="night" ${s.timeMode === 'night' ? 'selected' : ''}>${esc(L.setTimeOpts.night)}</option>
            <option value="auto" ${s.timeMode === 'auto' ? 'selected' : ''}>${esc(L.setTimeOpts.auto)}</option>
          </select></label>
        <label class="row"><span><strong>${esc(L.setSoundTitle)}</strong><small>${esc(L.setSoundDesc)}</small></span><input type="checkbox" data-setting="sound" ${s.sound ? 'checked' : ''}></label>
        <label class="row"><span><strong>${esc(L.setVolumeTitle)}</strong><small>${esc(L.setVolumeDesc)}</small></span><input type="range" min="0" max="1" step="0.05" data-setting="volume" value="${s.volume}"></label>
        <label class="row"><span><strong>${esc(L.setBoilTitle)}</strong><small>${esc(L.setBoilDesc)}</small></span><input type="checkbox" data-setting="boil" ${s.boil ? 'checked' : ''}></label>
        <label class="row"><span><strong>${esc(L.setLabelsTitle)}</strong><small>${esc(L.setLabelsDesc)}</small></span><input type="checkbox" data-setting="labels" ${s.labels ? 'checked' : ''}></label>
        <label class="row"><span><strong>${esc(L.setFontTitle)}</strong><small>${esc(L.setFontDesc)}</small></span><input type="checkbox" data-setting="readableFont" ${s.readableFont ? 'checked' : ''}></label>
        <label class="row"><span><strong>${esc(L.setQualityTitle)}</strong><small>${esc(L.setQualityDesc)}</small></span>
          <select data-setting="quality">
            <option value="auto" ${s.quality === 'auto' ? 'selected' : ''}>${esc(L.setQualityOpts.auto)}</option>
            <option value="high" ${s.quality === 'high' ? 'selected' : ''}>${esc(L.setQualityOpts.high)}</option>
            <option value="light" ${s.quality === 'light' ? 'selected' : ''}>${esc(L.setQualityOpts.light)}</option>
          </select></label>
        <div class="row"><span><strong>${esc(L.replayChaseTitle)}</strong><small>${esc(L.replayChaseDesc)}</small></span><button type="button" class="btn btn--small" data-act="replayChase">${esc(L.replayChaseBtn)}</button></div>
      </div>
      <p class="muted">${esc(L.settingsHint)}</p>`,
      false,
      'settings',
    );
  }

  openList() {
    const L = this.L;
    const o = this.data.owner;
    const totalProjects = this.data.places.reduce((acc, p) => acc + (p.section === 'project' ? 1 + (p.catalog?.length ?? 0) : 0), 0);
    const nav = this.data.places.map((p) => `<li><a href="#doc-${p.id}">${esc(this.placeName(p))}</a></li>`).join('');
    const body = this.data.places
      .map(
        (p) =>
          `<article class="doc__item" id="doc-${p.id}">${this.placeHTML(p, false)
            .replace(/<footer[\s\S]*<\/footer>/, '')
            .replace(/<form class="contact-form">[\s\S]*<\/form>/, '')
            .replace('id="sheet-title"', '')}</article>`,
      )
      .join('');
    this.openModal(
      `<header class="sheet__head"><div class="sheet__kicker">${esc(L.quickListKicker(totalProjects))}</div><h2 id="sheet-title" class="sheet__title">${esc(o.name)}</h2><div class="sheet__meta"><span>${esc(this.isEn ? o.roleEn : o.role)}</span><span>Zalo ${esc(o.zalo ?? '')}</span></div></header>
       <p class="sheet__lead">${esc(this.isEn ? o.taglineEn : o.tagline)}</p><ul class="doc__nav">${nav}</ul>${body}`,
      true,
      'list',
    );
  }

  // ---------------- nhãn nổi ----------------
  private buildLabels() {
    for (const p of this.world.places) {
      const d = document.createElement('div');
      d.className = 'label';
      d.textContent = this.placeName(p.data);
      this.el.labels.appendChild(d);
      this.labels.set(p.data.id, d);
    }
  }

  playerPos = new THREE.Vector3();

  updateLabels(camera: THREE.Camera, w: number, h: number) {
    if (!this.settings.labels || this.indoorMode) return;
    for (const p of this.world.places) {
      const l = this.labels.get(p.data.id)!;
      this.v.set(p.x, p.labelY, p.z).project(camera);
      const vis = this.v.z < 1 && Math.abs(this.v.x) < 1.15 && Math.abs(this.v.y) < 1.15;
      if (!vis) {
        l.style.opacity = '0';
        continue;
      }
      const x = (this.v.x * 0.5 + 0.5) * w;
      const y = (-this.v.y * 0.5 + 0.5) * h;
      const dist = Math.hypot(p.x - this.playerPos.x, p.z - this.playerPos.z);
      l.style.opacity = String(Math.max(0.35, Math.min(1, 1.4 - dist / 45)));
      l.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
  }

  updateIndoorLabels(hotspots: RoomHotspot[], camera: THREE.Camera, w: number, h: number) {
    if (!this.settings.labels || !this.indoorMode) return;
    for (const hs of hotspots) {
      const l = this.indoorLabels.get(hs.id);
      if (!l) continue;
      l.textContent = this.isEn ? hs.labelEn : hs.labelVi;
      this.v.set(hs.x, hs.labelY, hs.z).project(camera);
      const vis = this.v.z < 1 && Math.abs(this.v.x) < 1.15 && Math.abs(this.v.y) < 1.15;
      if (!vis) {
        l.style.opacity = '0';
        continue;
      }
      const x = (this.v.x * 0.5 + 0.5) * w;
      const y = (-this.v.y * 0.5 + 0.5) * h;
      l.style.opacity = '0.95';
      l.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
  }

  // ---------------- bản đồ ----------------
  private renderIsland(size: number) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const g = cv.getContext('2d')!;
    const img = g.createImageData(size, size);
    const t = this.world.terrain;
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const x = (i / size) * 160 - 80;
        const z = (j / size) * 160 - 80;
        const inf = t.info(x, z);
        let r: number, gg: number, b: number;
        if (inf.h < 0.02) {
          const line = j % 6 === 0 && (i + j * 3) % 23 < 15 ? 1 : 0;
          r = 196 - line * 40;
          gg = 216 - line * 34;
          b = 226 - line * 20;
        } else if (inf.pd < 1.7) {
          r = 204;
          gg = 176;
          b = 132;
        } else if (inf.h < 0.4) {
          r = 230;
          gg = 214;
          b = 168;
        } else {
          const k = Math.min(1, inf.h / 3);
          r = 180 - k * 30;
          gg = 198 - k * 25;
          b = 140 - k * 20;
        }
        const o = (j * size + i) * 4;
        img.data[o] = r;
        img.data[o + 1] = gg;
        img.data[o + 2] = b;
        img.data[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    g.strokeStyle = 'rgba(42,40,48,0.75)';
    g.lineWidth = size / 280;
    g.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.02) {
      let lo = 20;
      let hi = 78;
      for (let k = 0; k < 18; k++) {
        const m = (lo + hi) / 2;
        if (t.height(Math.cos(a) * m, Math.sin(a) * m) > 0.02) lo = m;
        else hi = m;
      }
      const px = ((Math.cos(a) * lo + 80) / 160) * size;
      const py = ((Math.sin(a) * lo + 80) / 160) * size;
      if (a === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
    return cv;
  }

  drawMinimap(px: number, pz: number, heading: number) {
    const c = this.miniCtx;
    const S = c.canvas.width;
    const R = S / 2;
    const span = 70;
    const scale = S / span;
    c.save();
    c.clearRect(0, 0, S, S);
    c.beginPath();
    c.arc(R, R, R - 4, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#c4d8e2';
    c.fillRect(0, 0, S, S);
    const imgScale = (160 / this.islandImg.width) * scale;
    c.drawImage(this.islandImg, R - (px + 80) * scale, R - (pz + 80) * scale, this.islandImg.width * imgScale, this.islandImg.height * imgScale);
    for (const p of this.world.places) {
      const x = R + (p.x - px) * scale;
      const y = R + (p.z - pz) * scale;
      const seen = this.discovered.has(p.data.id);
      c.beginPath();
      c.arc(x, y, 9, 0, Math.PI * 2);
      c.fillStyle = seen ? '#2a2830' : '#f4ecda';
      c.fill();
      c.lineWidth = 3.5;
      c.strokeStyle = seen ? '#2a2830' : '#b4492f';
      c.stroke();
    }
    c.translate(R, R);
    c.rotate(-heading + Math.PI);
    c.beginPath();
    c.moveTo(0, -16);
    c.lineTo(11, 12);
    c.lineTo(0, 6);
    c.lineTo(-11, 12);
    c.closePath();
    c.fillStyle = '#b4492f';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#2a2830';
    c.stroke();
    c.restore();
  }
}
