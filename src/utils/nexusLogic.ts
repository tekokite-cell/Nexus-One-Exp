export const TOTAL_HOME_SCREENS = 5;
export const DEFAULT_HOME_SCREEN = 2; // Center screen (0, 1, [2], 3, 4)

/**
 * Mirrors Android 2.1 WallpaperManager horizontal parallax scrolling.
 * Given a landscape wallpaper scaled to fill containerHeight (cover vertically),
 * returns the horizontal translateX offset in pixels (<= 0) and the normalized
 * viewport slice [0..1] for preview indicators.
 */
export function calculateParallaxOffset(
  screenOffset: number,
  totalScreens: number,
  containerWidth: number,
  containerHeight: number,
  imageNaturalWidth: number,
  imageNaturalHeight: number,
  zoom = 1
): {
  renderedWidth: number;
  renderedHeight: number;
  maxScroll: number;
  translateX: number;
  translateY: number;
  progress: number;
  viewportFraction: number;
} {
  const safeTotal = Math.max(1, totalScreens);
  const clampedOffset = Math.max(0, Math.min(safeTotal - 1, screenOffset));
  const progress = safeTotal > 1 ? clampedOffset / (safeTotal - 1) : 0.5;

  const safeImgH = Math.max(1, imageNaturalHeight);
  const safeImgW = Math.max(1, imageNaturalWidth);
  const safeZoom = Math.max(1, Number.isFinite(zoom) ? zoom : 1);
  const baseScale = containerHeight / safeImgH;
  const renderedHeight = containerHeight * safeZoom;
  const renderedWidth = Math.max(containerWidth * safeZoom, safeImgW * baseScale * safeZoom);
  const maxScroll = Math.max(0, renderedWidth - containerWidth);
  const translateX = -progress * maxScroll;
  const translateY = -Math.max(0, renderedHeight - containerHeight) / 2;
  const viewportFraction = Math.min(1, containerWidth / renderedWidth);

  return {
    renderedWidth: Number(renderedWidth.toFixed(2)),
    renderedHeight: Number(renderedHeight.toFixed(2)),
    maxScroll: Number(maxScroll.toFixed(2)),
    translateX: Number(translateX.toFixed(2)),
    translateY: Number(translateY.toFixed(2)),
    progress: Number(progress.toFixed(4)),
    viewportFraction: Number(viewportFraction.toFixed(4)),
  };
}

export function clampScreenIndex(index: number, totalScreens = TOTAL_HOME_SCREENS): number {
  if (!Number.isFinite(index)) return DEFAULT_HOME_SCREEN;
  return Math.max(0, Math.min(totalScreens - 1, Math.round(index)));
}

export function resolveSwipeTarget(
  currentIndex: number,
  deltaX: number,
  threshold = 50,
  totalScreens = TOTAL_HOME_SCREENS
): number {
  if (Math.abs(deltaX) < threshold) {
    return clampScreenIndex(currentIndex, totalScreens);
  }
  return clampScreenIndex(deltaX < 0 ? currentIndex + 1 : currentIndex - 1, totalScreens);
}

export function formatClockTime(date: Date, is24h = false): {
  hours: string;
  minutes: string;
  period: string;
  full: string;
} {
  const rawHours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  if (is24h) {
    const h = String(rawHours).padStart(2, '0');
    return { hours: h, minutes, period: '', full: `${h}:${minutes}` };
  }
  const period = rawHours >= 12 ? 'PM' : 'AM';
  const h12 = rawHours % 12 || 12;
  const hours = String(h12);
  return { hours, minutes, period, full: `${hours}:${minutes} ${period}` };
}

export function formatAnalogAngles(date: Date): {
  hourDeg: number;
  minuteDeg: number;
  secondDeg: number;
} {
  const s = date.getSeconds();
  const m = date.getMinutes();
  const h = date.getHours() % 12;
  return {
    hourDeg: h * 30 + m * 0.5,
    minuteDeg: m * 6 + s * 0.1,
    secondDeg: s * 6,
  };
}

export function parseDialInput(current: string, key: string): string {
  const MAX_LEN = 16;
  if (key === 'BACKSPACE') {
    return current.slice(0, -1);
  }
  if (key === 'CLEAR') {
    return '';
  }
  if (/^[0-9*#+]$/.test(key) && current.length < MAX_LEN) {
    return current + key;
  }
  return current;
}

export function filterByQuery<T>(
  items: T[],
  query: string,
  extractor: (item: T) => string
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => extractor(item).toLowerCase().includes(q));
}

export function formatSpanishDate(date: Date, locale: 'es' | 'en' = 'es'): string {
  if (locale === 'en') {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  }
  const raw = date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function isValidUnlockPattern(pattern: number[], minNodes = 4): boolean {
  if (!Array.isArray(pattern) || pattern.length < minNodes) return false;
  const seen = new Set<number>();
  for (const node of pattern) {
    if (!Number.isInteger(node) || node < 0 || node > 8 || seen.has(node)) {
      return false;
    }
    seen.add(node);
  }
  return true;
}

export function patternsMatch(a: number[] | undefined, b: number[] | undefined): boolean {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length === 0 || a.length !== b.length) return false;
  return a.every((val, idx) => val === b[idx]);
}

export interface MarketFilterable {
  id: string;
  category: string;
  developer: string;
  name: { es: string; en: string };
  description: { es: string; en: string };
}

export function filterMarketApps<T extends MarketFilterable>(
  apps: T[],
  query: string,
  locale: 'es' | 'en' = 'es'
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return apps;
  return apps.filter(
    (app) =>
      app.name[locale].toLowerCase().includes(q) ||
      app.developer.toLowerCase().includes(q) ||
      app.description[locale].toLowerCase().includes(q)
  );
}

export function filterMarketByDeveloper<T extends Pick<MarketFilterable, 'developer'>>(
  apps: T[],
  developer: string
): T[] {
  const target = developer.trim().toLowerCase();
  if (!target) return apps;
  return apps.filter((app) => app.developer.toLowerCase() === target);
}

export function countUnreadEmails<T extends { unread: boolean; archived: boolean }>(
  threads: T[]
): number {
  return threads.filter((t) => !t.archived && t.unread).length;
}

export function getVisibleInboxThreads<T extends { archived: boolean }>(
  threads: T[]
): T[] {
  return threads.filter((t) => !t.archived);
}

export function formatEmailReplySubject(
  subject: string,
  mode: 'reply' | 'replyAll' | 'forward'
): string {
  const clean = subject.trim();
  if (mode === 'forward') {
    return /^fwd:/i.test(clean) ? clean : `Fwd: ${clean}`;
  }
  return /^re:/i.test(clean) ? clean : `Re: ${clean}`;
}

export function stepGalleryIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}


