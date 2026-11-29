import * as THREE from 'three';
import type { Place, Portfolio } from '../content/portfolio';
import type { InkStyle, Settings, TimeMode } from '../core/save';
import type { PlaceRT, World } from '../world/world';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ICON = {
  journal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5c2.5-.6 5 0 7 1.6 2-1.6 4.5-2.2 7-1.6v14c-2.5-.6-5 0-7 1.6-2-1.6-4.5-2.2-7-1.6z"/><path d="M12 6.1v13.9"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6.2 9 4l6 2.2 5.5-2v13.6L15 20l-6-2.2-5.5 2z"/><path d="M9 4v13.8M15 6.2V20"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6.5h12M8 12h12M8 17.5h12"/><path d="M4 6.5h.6M4 12h.6M4 17.5h.6"/></svg>',
  soundOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h4l5-4v12l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  soundOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h4l5-4v12l-5-4H4z"/><path d="m16.5 9.5 5 5m0-5-5 5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M5.5 18.5l1.9-1.9M16.6 7.4l1.9-1.9"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6.3 18 17.7M17.6 6 6.4 18"/></svg>',
};

const sectionLabel: Record<Place['section'], string> = {
  about: 'Giới thiệu',
  project: 'Dự án',
  skills: 'Kỹ năng',
  experience: 'Kinh nghiệm',
  contact: 'Liên hệ',
};

const styleLabel: Record<InkStyle, string> = {
  pencil: 'Chì màu',
  sumi: 'Thủy mặc',
  blueprint: 'Blueprint',
};

const timeLabel: Record<TimeMode, string> = {
  day: 'Ngày',
  dusk: 'Hoàng hôn',
  night: 'Đêm',
  auto: 'Tự động',
};

export interface UICallbacks {
  onStart(): void;
  onTravel(id: string): void;
  onSettings(s: Settings): void;
  onModal(open: boolean): void;
  onCycleStyle(): void;
  onCycleTime(): void;
  onToggleSound(): void;
  onClick(): void;
  onPaper(open: boolean): void;
  onDiscover(allDone: boolean): void;
}

export class UI {
  root: HTMLElement;
  private el: Record<string, HTMLElement> = {};
  private labels = new Map<string, HTMLElement>();
  private islandImg: HTMLCanvasElement;
  private miniCtx: CanvasRenderingContext2D;
  private v = new THREE.Vector3();
  private openId: string | null = null;
  private lastFocus: HTMLElement | null = null;
  promptPlace: PlaceRT | null = null;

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

  // ---------------- khung ----------------
  private template() {
    const o = this.data.owner;
    return `
    <section class="title" data-el="title" aria-label="Màn hình bắt đầu">
      <div class="title__card sketch">
        <h1 class="title__name">${esc(o.name)}</h1>
        <p class="title__tag">${esc(o.tagline)}</p>
        <div class="title__actions">
          <button class="btn btn--primary" data-act="start">Bắt đầu dạo</button>
          <button class="btn" data-act="list">Xem nhanh dạng danh sách</button>
        </div>
        <p class="title__hint hint-desktop">Nhấp chuột hoặc dùng WASD để đi · E để xem · T đổi ngày/đêm · V đổi nét vẽ.</p>
        <p class="title__hint hint-touch">Chạm vào mặt đất để đi. Chạm vào công trình để ghé thăm.</p>
      </div>
    </section>

    <div class="hud" data-el="hud" hidden>
      <div class="profile sketch">
        <div class="profile__avatar" aria-hidden="true">${esc(o.initials)}</div>
        <div class="profile__info">
          <div class="profile__top">
            <span class="profile__name">${esc(o.name)}</span>
            <span class="profile__badge" data-el="badge" hidden>100%</span>
          </div>
          <div class="profile__role">${esc(o.role)}</div>
          <div class="profile__meter" role="progressbar" aria-label="Tiến độ khám phá" aria-valuemin="0" aria-valuemax="${this.data.places.length}" data-el="meter">
            <span data-el="meterFill"></span>
          </div>
          <div class="profile__count" data-el="count"></div>
        </div>
      </div>

      <div class="corner">
        <button class="minimap sketch" data-act="map" aria-label="Mở bản đồ (M)"><canvas data-el="minimap" width="300" height="300"></canvas></button>
        <div class="area sketch" data-el="area">Quảng trường</div>
        <div class="quickbar">
          <button class="pill sketch" data-act="cycleTime" data-el="timeBtn" aria-label="Đổi thời gian (T)"></button>
          <button class="pill sketch" data-act="cycleStyle" data-el="styleBtn" aria-label="Đổi nét vẽ (V)"></button>
        </div>
      </div>

      <div class="prompt sketch" data-el="prompt" hidden>
        <div class="prompt__text">
          <div class="prompt__kicker" data-el="promptKind"></div>
          <div class="prompt__title" data-el="promptTitle"></div>
        </div>
        <button class="btn btn--primary" data-act="open">Xem <kbd>E</kbd></button>
      </div>

      <nav class="dock" aria-label="Công cụ">
        <button class="dock__btn sketch" data-act="journal" aria-label="Nhật ký (J)">${ICON.journal}<kbd>J</kbd></button>
        <button class="dock__btn sketch" data-act="map" aria-label="Bản đồ (M)">${ICON.map}<kbd>M</kbd></button>
        <button class="dock__btn sketch" data-act="list" aria-label="Danh sách (L)">${ICON.list}<kbd>L</kbd></button>
        <button class="dock__btn sketch" data-act="toggleSound" data-el="soundBtn" aria-label="Âm thanh (U)">${ICON.soundOn}<kbd>U</kbd></button>
        <button class="dock__btn sketch" data-act="settings" aria-label="Cài đặt">${ICON.gear}<kbd>Esc</kbd></button>
      </nav>
    </div>

    <div class="labels" data-el="labels" aria-hidden="true"></div>
    <div class="toast sketch" data-el="toast" role="status" aria-live="polite" hidden></div>
    <div class="fade" data-el="fade"></div>

    <div class="modal" data-el="modal" hidden>
      <div class="modal__backdrop" data-act="close"></div>
      <div class="sheet sketch" role="dialog" aria-modal="true" aria-labelledby="sheet-title" data-el="sheet">
        <button class="sheet__close" data-act="close" aria-label="Đóng (Esc)">${ICON.close}</button>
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
      } else if (act === 'toggleSound') {
        this.cb.onToggleSound();
      } else if (act === 'copyEmail') {
        this.cb.onClick();
        this.copyEmail();
      } else if (act === 'close') {
        this.close();
      } else if (act === 'open' && this.promptPlace) {
        this.openPlace(this.promptPlace.data.id);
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
      const t = e.target as HTMLInputElement | HTMLSelectElement;
      const k = t.dataset.setting as keyof Settings | undefined;
      if (!k) return;
      let val: unknown;
      if (t instanceof HTMLInputElement && t.type === 'checkbox') val = t.checked;
      else if (t instanceof HTMLInputElement && t.type === 'range') val = Number(t.value);
      else val = t.value;
      (this.settings as unknown as Record<string, unknown>)[k] = val;
      this.applySettings();
      this.cb.onSettings(this.settings);
    };
    this.root.addEventListener('change', handleSetting);
    this.root.addEventListener('input', (e) => {
      const t = e.target as HTMLInputElement;
      if (t instanceof HTMLInputElement && t.type === 'range' && t.dataset.setting) handleSetting(e);
    });

    this.el.modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = [...this.el.sheet.querySelectorAll<HTMLElement>('button, a[href], input, textarea, select')].filter((n) => !n.hasAttribute('disabled'));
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

  private async copyEmail() {
    const email = this.data.owner.email;
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      this.toast(`Đã chép email: ${email}`);
    } catch {
      this.toast(`Email: ${email}`);
    }
  }

  private async submitContact(form: HTMLFormElement) {
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const sender = String(fd.get('email') || '').trim();
    const msg = String(fd.get('message') || '').trim();
    const statusEl = form.querySelector<HTMLElement>('.contact-form__status');
    if (!name || !msg) {
      if (statusEl) statusEl.textContent = 'Anh vui lòng điền tên và lời nhắn trước nhé.';
      return;
    }
    const endpoint = this.data.owner.formEndpoint;
    if (endpoint) {
      const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      if (btn) btn.disabled = true;
      if (statusEl) statusEl.textContent = 'Đang gửi thư...';
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email: sender, message: msg }),
        });
        if (!res.ok) throw new Error('HTTP error');
        form.reset();
        if (statusEl) statusEl.textContent = 'Đã gửi thành công! Cảm ơn anh đã nhắn tin.';
        this.toast('Thư đã được gửi đi!');
      } catch {
        if (statusEl) statusEl.textContent = 'Gửi chưa thành công, anh thử chép email để gửi trực tiếp nhé.';
      } finally {
        if (btn) btn.disabled = false;
      }
      return;
    }

    const to = this.data.owner.email || 'hello@example.com';
    const subject = encodeURIComponent(`[Inkfolio] Lời nhắn từ ${name}`);
    const body = encodeURIComponent(`Người gửi: ${name}${sender ? ` (${sender})` : ''}\n\n${msg}`);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    if (statusEl) statusEl.textContent = 'Đã mở ứng dụng email với nội dung soạn sẵn.';
    this.toast('Đã mở ứng dụng email!');
  }

  setEffectiveTime(time: 'day' | 'dusk' | 'night') {
    if (document.documentElement.dataset.time !== time) {
      document.documentElement.dataset.time = time;
    }
  }

  applySettings() {
    const doc = document.documentElement;
    doc.classList.toggle('font-readable', this.settings.readableFont);
    doc.dataset.style = this.settings.style;
    if (this.settings.timeMode !== 'auto') doc.dataset.time = this.settings.timeMode;
    this.el.labels.classList.toggle('is-off', !this.settings.labels);

    if (this.el.timeBtn) this.el.timeBtn.textContent = `Giờ: ${timeLabel[this.settings.timeMode]}`;
    if (this.el.styleBtn) this.el.styleBtn.textContent = `Nét: ${styleLabel[this.settings.style]}`;
    if (this.el.soundBtn) {
      const on = this.settings.sound;
      this.el.soundBtn.classList.toggle('is-muted', !on);
      this.el.soundBtn.innerHTML = `${on ? ICON.soundOn : ICON.soundOff}<kbd>U</kbd>`;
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
    const n = this.data.places.length;
    const k = this.data.places.filter((p) => this.discovered.has(p.id)).length;
    this.el.meterFill.style.transform = `scaleX(${k / n})`;
    this.el.meter.setAttribute('aria-valuenow', String(k));
    this.el.count.textContent = k === n ? 'Đã khám phá cả hòn đảo' : `Đã ghé ${k} trên ${n} nơi`;
    this.el.badge.hidden = k < n;
    for (const [id, l] of this.labels) l.classList.toggle('is-seen', this.discovered.has(id));
  }

  setPrompt(p: PlaceRT | null) {
    if (p === this.promptPlace) return;
    this.promptPlace = p;
    if (!p) {
      this.el.prompt.hidden = true;
      return;
    }
    this.el.promptKind.textContent = `${p.data.name}, ${sectionLabel[p.data.section].toLowerCase()}`;
    this.el.promptTitle.textContent = p.data.title;
    this.el.prompt.hidden = false;
  }

  setArea(name: string) {
    if (this.el.area.textContent !== name) this.el.area.textContent = name;
  }

  toast(msg: string) {
    const t = this.el.toast;
    t.textContent = msg;
    t.hidden = false;
    t.classList.remove('is-in');
    void t.offsetWidth;
    t.classList.add('is-in');
    clearTimeout((t as unknown as { _t: number })._t);
    (t as unknown as { _t: number })._t = window.setTimeout(() => (t.hidden = true), 3200);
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
  private openModal(html: string, wide = false) {
    if (this.el.modal.hidden) this.lastFocus = document.activeElement as HTMLElement;
    this.el.sheetBody.innerHTML = html;
    this.el.sheet.classList.toggle('sheet--wide', wide);
    this.el.modal.hidden = false;
    this.el.sheetBody.scrollTop = 0;
    requestAnimationFrame(() => this.el.sheet.querySelector<HTMLElement>('.sheet__close')?.focus());
    this.cb.onModal(true);
    this.cb.onPaper(true);
  }

  close() {
    if (this.el.modal.hidden) return;
    this.el.modal.hidden = true;
    this.openId = null;
    this.cb.onPaper(false);
    this.cb.onModal(false);
    this.lastFocus?.focus?.();
  }

  openPlace(id: string) {
    const p = this.data.places.find((x) => x.id === id);
    if (!p) return;
    const first = !this.discovered.has(id);
    this.discovered.add(id);
    this.openId = id;
    this.openModal(this.placeHTML(p, first));
    this.updateProgress();
    if (first) {
      const n = this.data.places.length;
      const k = this.data.places.filter((x) => this.discovered.has(x.id)).length;
      const allDone = k === n;
      this.cb.onDiscover(allDone);
      if (allDone) this.celebrate();
      this.toast(allDone ? 'Anh đã ghé mọi nơi trên đảo. Cảm ơn đã dạo cùng mình!' : `Đã khám phá ${p.name} (${k} trên ${n})`);
    }
  }

  get currentPlaceId() {
    return this.openId;
  }

  private placeHTML(p: Place, first: boolean) {
    const meta = [p.year, p.role].filter(Boolean) as string[];
    const o = this.data.owner;
    let h = `<header class="sheet__head">
      <div class="sheet__kicker">${esc(p.name)}, ${esc(sectionLabel[p.section].toLowerCase())}</div>
      <h2 id="sheet-title" class="sheet__title">${esc(p.title)}</h2>
      ${meta.length ? `<div class="sheet__meta">${meta.map((m) => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
      ${first ? '<div class="stamp" aria-hidden="true">Đã ghé</div>' : ''}
    </header>
    <p class="sheet__lead">${esc(p.summary)}</p>`;

    if (p.image) {
      h += `<figure class="sheet__figure"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" />${p.imageCaption ? `<figcaption>${esc(p.imageCaption)}</figcaption>` : ''}</figure>`;
    }

    for (const b of p.body ?? []) h += `<p>${esc(b)}</p>`;
    if (p.highlights?.length) {
      h += `<h3>${p.section === 'about' ? 'Điều mình quan tâm' : 'Điểm nhấn'}</h3><ul class="ticks">${p.highlights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    }
    if (p.skills?.length) {
      h += p.skills.map((g) => `<h3>${esc(g.group)}</h3><ul class="chips">${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('');
    }
    if (p.timeline?.length) {
      h += `<ol class="timeline">${p.timeline
        .map(
          (t) => `<li><div class="timeline__period">${esc(t.period)}</div><div class="timeline__title">${esc(t.title)}</div><div class="timeline__org">${esc(t.org)}</div>${t.note ? `<p>${esc(t.note)}</p>` : ''}</li>`,
        )
        .join('')}</ol>`;
    }
    if (p.contacts?.length) {
      h += `<ul class="contacts">${p.contacts
        .map((c) => `<li><span class="contacts__label">${esc(c.label)}</span>${this.linkHTML(c.value, c.url)}</li>`)
        .join('')}</ul>`;
    }
    if (p.section === 'contact') {
      h += `<div class="contact-actions">
        ${o.email ? `<button type="button" class="btn btn--primary" data-act="copyEmail">Chép email</button>` : ''}
        ${o.cvUrl ? `<a class="btn" href="${esc(o.cvUrl)}" target="_blank" rel="noopener">Tải CV (PDF)</a>` : ''}
      </div>
      <form class="contact-form">
        <h3>Gửi lời nhắn nhanh</h3>
        <div class="contact-form__grid">
          <label><span>Tên của anh/bạn</span><input name="name" type="text" required placeholder="Minh..." /></label>
          <label><span>Email liên hệ</span><input name="email" type="email" placeholder="ten@domain.com" /></label>
        </div>
        <label><span>Lời nhắn</span><textarea name="message" rows="3" required placeholder="Kể ngắn gọn về dự án hoặc cơ hội hợp tác..."></textarea></label>
        <div class="contact-form__foot">
          <button type="submit" class="btn btn--primary">Gửi thư</button>
          <span class="contact-form__status" aria-live="polite"></span>
        </div>
      </form>`;
    }
    if (p.tags?.length) h += `<ul class="chips chips--quiet">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
    if (p.links?.length) h += `<div class="sheet__links">${p.links.map((l) => this.linkHTML(l.label, l.url, 'btn')).join('')}</div>`;

    const next = this.data.places.find((x) => !this.discovered.has(x.id) && x.id !== p.id);
    h += `<footer class="sheet__foot">${
      next
        ? `<span>Nơi tiếp theo chưa ghé: <strong>${esc(next.name)}</strong></span><button class="btn btn--primary" data-act="travel" data-id="${next.id}">Đi tới đó</button>`
        : '<span>Anh đã ghé hết các nơi trên đảo.</span><button class="btn" data-act="journal">Mở nhật ký</button>'
    }</footer>`;
    return h;
  }

  private linkHTML(label: string, url?: string, cls = 'link') {
    if (!url || url === '#') return `<span class="${cls} is-placeholder" title="Chưa gắn link">${esc(label)}</span>`;
    const ext = /^https?:/.test(url);
    return `<a class="${cls}" href="${esc(url)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`;
  }

  openJournal() {
    const rows = this.data.places
      .map((p) => {
        const seen = this.discovered.has(p.id);
        return `<li class="jrow${seen ? ' is-seen' : ''}">
          <div class="jrow__text"><div class="jrow__name">${esc(p.name)}</div><div class="jrow__title">${esc(sectionLabel[p.section])}: ${esc(p.title)}</div></div>
          <div class="jrow__acts"><button class="btn btn--small" data-act="read" data-id="${p.id}">Đọc</button><button class="btn btn--small" data-act="travel" data-id="${p.id}">Đi tới</button></div>
        </li>`;
      })
      .join('');
    this.openModal(`<header class="sheet__head"><div class="sheet__kicker">Nhật ký lữ khách</div><h2 id="sheet-title" class="sheet__title">Những nơi trên đảo</h2></header><ul class="journal">${rows}</ul>`);
  }

  openMap() {
    const pins = this.world.places
      .map((p) => {
        const x = ((p.x + 80) / 160) * 100;
        const y = ((p.z + 80) / 160) * 100;
        const seen = this.discovered.has(p.data.id);
        return `<button class="pin${seen ? ' is-seen' : ''}" style="left:${x}%;top:${y}%" data-act="travel" data-id="${p.data.id}"><span>${esc(p.data.name)}</span></button>`;
      })
      .join('');
    this.openModal(
      `<header class="sheet__head"><div class="sheet__kicker">Bản đồ</div><h2 id="sheet-title" class="sheet__title">Chọn một nơi để tới</h2></header>
       <div class="bigmap"><img alt="Bản đồ hòn đảo" src="${this.islandImg.toDataURL()}" />${pins}<span class="bigmap__you" data-el2="you"></span></div>`,
      true,
    );
    const you = this.el.sheetBody.querySelector<HTMLElement>('.bigmap__you')!;
    const pp = this.playerPos;
    you.style.left = `${((pp.x + 80) / 160) * 100}%`;
    you.style.top = `${((pp.z + 80) / 160) * 100}%`;
  }

  openSettings() {
    const s = this.settings;
    this.openModal(`<header class="sheet__head"><div class="sheet__kicker">Cài đặt</div><h2 id="sheet-title" class="sheet__title">Tuỳ chỉnh cách vẽ &amp; không gian</h2></header>
      <div class="settings">
        <label class="row"><span><strong>Phong cách vẽ</strong><small>Đổi chất liệu hiển thị trực tiếp bằng shader</small></span>
          <select data-setting="style">
            <option value="pencil" ${s.style === 'pencil' ? 'selected' : ''}>Chì màu &amp; Giấy kem</option>
            <option value="sumi" ${s.style === 'sumi' ? 'selected' : ''}>Thủy mặc &amp; Giấy dó</option>
            <option value="blueprint" ${s.style === 'blueprint' ? 'selected' : ''}>Bản vẽ Kỹ thuật</option>
          </select></label>
        <label class="row"><span><strong>Thời gian trong ngày</strong><small>Chuyển ánh nắng, hoàng hôn hoặc đêm đèn lồng</small></span>
          <select data-setting="timeMode">
            <option value="day" ${s.timeMode === 'day' ? 'selected' : ''}>Ban ngày</option>
            <option value="dusk" ${s.timeMode === 'dusk' ? 'selected' : ''}>Hoàng hôn</option>
            <option value="night" ${s.timeMode === 'night' ? 'selected' : ''}>Ban đêm</option>
            <option value="auto" ${s.timeMode === 'auto' ? 'selected' : ''}>Tự động xoay vòng</option>
          </select></label>
        <label class="row"><span><strong>Âm thanh không gian</strong><small>Bước chân, lật trang giấy và gió biển</small></span><input type="checkbox" data-setting="sound" ${s.sound ? 'checked' : ''}></label>
        <label class="row"><span><strong>Âm lượng</strong><small>Mức âm lượng tổng của hiệu ứng</small></span><input type="range" min="0" max="1" step="0.05" data-setting="volume" value="${s.volume}"></label>
        <label class="row"><span><strong>Nét chì rung</strong><small>Nét vẽ đổi nhẹ 6 lần mỗi giây như hoạt hình vẽ tay</small></span><input type="checkbox" data-setting="boil" ${s.boil ? 'checked' : ''}></label>
        <label class="row"><span><strong>Nhãn tên địa danh</strong><small>Hiện tên nổi trên các công trình</small></span><input type="checkbox" data-setting="labels" ${s.labels ? 'checked' : ''}></label>
        <label class="row"><span><strong>Phông chữ dễ đọc</strong><small>Thay chữ viết tay bằng phông hệ thống</small></span><input type="checkbox" data-setting="readableFont" ${s.readableFont ? 'checked' : ''}></label>
        <label class="row"><span><strong>Chất lượng đồ hoạ</strong><small>Chọn Nhẹ nếu máy bị nóng hoặc giật</small></span>
          <select data-setting="quality">
            <option value="auto" ${s.quality === 'auto' ? 'selected' : ''}>Tự động</option>
            <option value="high" ${s.quality === 'high' ? 'selected' : ''}>Cao</option>
            <option value="light" ${s.quality === 'light' ? 'selected' : ''}>Nhẹ</option>
          </select></label>
      </div>
      <p class="muted">Phím tắt: WASD đi, E xem, T đổi giờ, V đổi nét vẽ, U bật/tắt âm, J nhật ký, M bản đồ, L danh sách.</p>`);
  }

  openList() {
    const o = this.data.owner;
    const nav = this.data.places.map((p) => `<li><a href="#doc-${p.id}">${esc(p.name)}</a></li>`).join('');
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
      `<header class="sheet__head"><div class="sheet__kicker">Bản xem nhanh</div><h2 id="sheet-title" class="sheet__title">${esc(o.name)}</h2><div class="sheet__meta"><span>${esc(o.role)}</span><span>${esc(o.location)}</span></div></header>
       <p class="sheet__lead">${esc(o.tagline)}</p><ul class="doc__nav">${nav}</ul>${body}`,
      true,
    );
  }

  // ---------------- nhãn nổi ----------------
  private buildLabels() {
    for (const p of this.world.places) {
      const d = document.createElement('div');
      d.className = 'label';
      d.textContent = p.data.name;
      this.el.labels.appendChild(d);
      this.labels.set(p.data.id, d);
    }
  }

  playerPos = new THREE.Vector3();

  updateLabels(camera: THREE.Camera, w: number, h: number) {
    if (!this.settings.labels) return;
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
    // viền bờ biển bằng mực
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
