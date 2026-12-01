export type Quality = 'auto' | 'high' | 'light';
export type InkStyle = 'pencil' | 'sumi' | 'blueprint';
export type TimeMode = 'day' | 'dusk' | 'night' | 'auto';
export type Lang = 'vi' | 'en';

export interface Settings {
  boil: boolean;
  quality: Quality;
  labels: boolean;
  readableFont: boolean;
  style: InkStyle;
  timeMode: TimeMode;
  sound: boolean;
  volume: number;
  lang: Lang;
}

export interface SaveData {
  discovered: string[];
  settings: Settings;
  introDone: boolean;
}

const KEY = 'inkfolio:v1';
const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const defaultSettings: Settings = {
  boil: !reduced,
  quality: 'auto',
  labels: true,
  readableFont: false,
  style: 'pencil',
  timeMode: 'day',
  sound: true,
  volume: 0.65,
  lang: 'vi',
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<SaveData>;
      return {
        discovered: Array.isArray(d.discovered) ? d.discovered : [],
        settings: { ...defaultSettings, ...(d.settings ?? {}) },
        introDone: Boolean(d.introDone),
      };
    }
  } catch {
    /* bộ nhớ bị chặn: dùng mặc định */
  }
  return { discovered: [], settings: { ...defaultSettings }, introDone: false };
}

export function persist(data: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* bỏ qua */
  }
}

export const prefersReducedMotion = reduced;
