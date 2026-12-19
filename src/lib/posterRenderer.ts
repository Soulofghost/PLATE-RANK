export type PosterFormat = 'feed' | 'story' | 'square';
export type PosterThemeId = 'obsidian' | 'chalk' | 'trackside' | 'carbon';

export interface PosterTheme {
  id: PosterThemeId;
  name: string;
  bg: string;
  bgAlt: string;
  surface: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  proteinColor: string;
  carbsColor: string;
  fatColor: string;
  fiberColor: string;
  trackBg: string;
  swatch: [string, string];
  isLight: boolean;
}

export const POSTER_FORMATS: Array<{ id: PosterFormat; label: string; ratio: string; width: number; height: number }> = [
  { id: 'feed', label: 'Feed', ratio: '4:5', width: 1080, height: 1350 },
  { id: 'story', label: 'Story', ratio: '9:16', width: 1080, height: 1920 },
  { id: 'square', label: 'Square', ratio: '1:1', width: 1080, height: 1080 },
];

export const POSTER_THEMES: Record<PosterThemeId, PosterTheme> = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian',
    bg: '#0B0D0F',
    bgAlt: '#14191D',
    surface: '#12161A',
    border: 'rgba(243, 245, 248, 0.11)',
    textPrimary: '#F3F5F8',
    textSecondary: '#A8B1BC',
    textMuted: '#6E7886',
    accent: '#A3E635',
    accentSoft: 'rgba(163, 230, 53, 0.14)',
    proteinColor: '#A3E635',
    carbsColor: '#38BDF8',
    fatColor: '#F59E0B',
    fiberColor: '#10B981',
    trackBg: 'rgba(243, 245, 248, 0.08)',
    swatch: ['#0B0D0F', '#A3E635'],
    isLight: false,
  },
  chalk: {
    id: 'chalk',
    name: 'Chalk',
    bg: '#F4F3EE',
    bgAlt: '#E9E7DF',
    surface: '#FFFFFF',
    border: 'rgba(17, 19, 21, 0.12)',
    textPrimary: '#111315',
    textSecondary: '#4A5058',
    textMuted: '#737A84',
    accent: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.12)',
    proteinColor: '#059669',
    carbsColor: '#0284C7',
    fatColor: '#D97706',
    fiberColor: '#16A34A',
    trackBg: 'rgba(17, 19, 21, 0.08)',
    swatch: ['#F4F3EE', '#059669'],
    isLight: true,
  },
  trackside: {
    id: 'trackside',
    name: 'Trackside',
    bg: '#0E1512',
    bgAlt: '#16211C',
    surface: '#131C18',
    border: 'rgba(244, 242, 236, 0.12)',
    textPrimary: '#F4F2EC',
    textSecondary: '#B3BDB5',
    textMuted: '#77857B',
    accent: '#F59E0B',
    accentSoft: 'rgba(245, 158, 11, 0.14)',
    proteinColor: '#F59E0B',
    carbsColor: '#34D399',
    fatColor: '#FB7185',
    fiberColor: '#38BDF8',
    trackBg: 'rgba(244, 242, 236, 0.09)',
    swatch: ['#0E1512', '#F59E0B'],
    isLight: false,
  },
  carbon: {
    id: 'carbon',
    name: 'Carbon',
    bg: '#0C1118',
    bgAlt: '#15202D',
    surface: '#111822',
    border: 'rgba(226, 234, 244, 0.11)',
    textPrimary: '#F1F5F9',
    textSecondary: '#A3B2C2',
    textMuted: '#6A7B8E',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.15)',
    proteinColor: '#38BDF8',
    carbsColor: '#A3E635',
    fatColor: '#FBBF24',
    fiberColor: '#2DD4BF',
    trackBg: 'rgba(226, 234, 244, 0.09)',
    swatch: ['#0C1118', '#38BDF8'],
    isLight: false,
  },
};

export interface PosterData {
  dateLabel: string;
  kcal: number;
  kcalTarget: number;
  proteinG: number;
  proteinTargetG: number;
  carbsG: number;
  carbsTargetG: number;
  fatG: number;
  fatTargetG: number;
  fiberG: number;
  fiberTargetG: number;
  avgScore: number;
  grade: string;
  streakDays: number;
  mealsCount: number;
  isTrainingDay: boolean;
  goalLabel: string;
}

export interface PosterOptions {
  format: PosterFormat;
  themeId: PosterThemeId;
  displayName: string;
  handle: string;
  caption: string;
  avatarSrc: string | null;
  showAvatar: boolean;
  showScore: boolean;
  showTargets: boolean;
  showMeta: boolean;
}

const SANS_STACK = '"Manrope", system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
const MONO_STACK = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'PR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function formatPosterDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function loadPosterAvatar(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (value: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), 4500);
    // Avoid tainting the canvas when loading remote Google/HTTPS avatars
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
    }
    img.onload = () => finish(img.naturalWidth > 0 ? img : null);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

export async function waitForPosterFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 1200)),
    ]);
  } catch {
    // Proceed with fallback system fonts if font loading fails
  }
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateToWidth(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  const clean = text.trim();
  if (!clean) return '';
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let out = clean;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out.trimEnd()}…`;
}

function drawProgressBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pct: number,
  trackColor: string,
  fillColor: string,
) {
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = trackColor;
  ctx.fill();

  const clamped = Math.max(0, Math.min(1, pct));
  if (clamped > 0.005) {
    const fw = Math.max(h, w * clamped);
    roundRectPath(ctx, x, y, fw, h, h / 2);
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
}

function drawAvatar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  img: HTMLImageElement | null,
  displayName: string,
  theme: PosterTheme,
) {
  // Subtle outer accent ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Clip circle for image or monogram
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const size = radius * 2;
    const scale = Math.max(size / iw, size / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  } else {
    const grad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    grad.addColorStop(0, theme.bgAlt);
    grad.addColorStop(1, theme.surface);
    ctx.fillStyle = grad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    const initials = getInitials(displayName);
    ctx.fillStyle = theme.accent;
    ctx.font = `700 ${Math.round(radius * 0.72)}px ${SANS_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, cx, cy + 2);
  }

  ctx.restore();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: PosterTheme,
) {
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, w, h);

  if (theme.id === 'obsidian') {
    // Refined atmospheric lime radial + crisp dot grid
    const g1 = ctx.createRadialGradient(w * 0.88, h * 0.1, 20, w * 0.88, h * 0.1, w * 0.72);
    g1.addColorStop(0, 'rgba(163, 230, 53, 0.17)');
    g1.addColorStop(1, 'rgba(11, 13, 15, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.1, h * 0.9, 10, w * 0.1, h * 0.9, w * 0.55);
    g2.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
    g2.addColorStop(1, 'rgba(11, 13, 15, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(243, 245, 248, 0.045)';
    for (let x = 48; x < w; x += 56) {
      for (let y = 48; y < h; y += 56) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  } else if (theme.id === 'chalk') {
    // Editorial broadsheet paper gradient + subtle diagonal texture lines
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#F8F7F2');
    g.addColorStop(1, '#EBE9E0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(17, 19, 21, 0.04)';
    ctx.lineWidth = 1;
    for (let y = 96; y < h; y += 120) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (theme.id === 'trackside') {
    // Scoreboard diagonal wash + warm amber glow
    const g1 = ctx.createRadialGradient(w * 0.15, h * 0.12, 20, w * 0.15, h * 0.12, w * 0.78);
    g1.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
    g1.addColorStop(1, 'rgba(14, 21, 18, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.9, h * 0.88, 20, w * 0.9, h * 0.88, w * 0.65);
    g2.addColorStop(0, 'rgba(52, 211, 153, 0.10)');
    g2.addColorStop(1, 'rgba(14, 21, 18, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Subtle track lanes at top right
    ctx.strokeStyle = 'rgba(244, 242, 236, 0.045)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(w + 60, 80, 180 + i * 44, Math.PI * 0.5, Math.PI * 1.15);
      ctx.stroke();
    }
  } else {
    // Carbon blue gradient + crisp vertical hairlines
    const g1 = ctx.createLinearGradient(0, 0, 0, h);
    g1.addColorStop(0, '#0F1926');
    g1.addColorStop(0.55, '#0C1118');
    g1.addColorStop(1, '#090D12');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.82, h * 0.2, 20, w * 0.82, h * 0.2, w * 0.65);
    g2.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
    g2.addColorStop(1, 'rgba(12, 17, 24, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(226, 234, 244, 0.035)';
    ctx.lineWidth = 1;
    for (let x = 108; x < w; x += 108) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  }

  // Outer editorial frame
  const inset = 42;
  roundRectPath(ctx, inset, inset, w - inset * 2, h - inset * 2, 28);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawBrandMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  theme: PosterTheme,
  size = 28,
) {
  ctx.save();
  // Clean geometric square emblem
  roundRectPath(ctx, x, y - size + 4, size, size, 7);
  ctx.fillStyle = theme.accent;
  ctx.fill();

  // Inner plate arc mark
  ctx.beginPath();
  ctx.arc(x + size / 2, y - size / 2 + 4, size * 0.27, -Math.PI * 0.15, Math.PI * 1.15);
  ctx.strokeStyle = theme.isLight ? '#FFFFFF' : '#0B0D0F';
  ctx.lineWidth = Math.max(2.5, size * 0.1);
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 ${Math.round(size * 0.88)}px ${SANS_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('PlateRank', x + size + 12, y - 1);
  ctx.restore();
}

function drawCalorieRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  thickness: number,
  kcal: number,
  kcalTarget: number,
  theme: PosterTheme,
) {
  const safeTarget = Math.max(1, kcalTarget);
  const ratio = kcal / safeTarget;
  const clamped = Math.max(0, Math.min(1, ratio));
  const over = ratio > 1.02;
  const ringColor = over ? '#F87171' : theme.accent;

  ctx.save();
  // Track
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = theme.trackBg;
  ctx.lineWidth = thickness;
  ctx.stroke();

  // Progress arc
  if (clamped > 0.005) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + clamped * Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Center percentage
  const pct = Math.round(ratio * 100);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 ${Math.round(radius * 0.44)}px ${MONO_STACK}`;
  ctx.fillText(`${pct}%`, cx, cy + radius * 0.08);

  ctx.fillStyle = theme.textSecondary;
  ctx.font = `600 ${Math.round(radius * 0.16)}px ${SANS_STACK}`;
  ctx.fillText(over ? 'Over goal' : 'Of goal', cx, cy + radius * 0.34);
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawMacroSplitBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  data: PosterData,
  theme: PosterTheme,
  compact: boolean,
) {
  const pKcal = Math.max(0, data.proteinG) * 4;
  const cKcal = Math.max(0, data.carbsG) * 4;
  const fKcal = Math.max(0, data.fatG) * 9;
  const sum = pKcal + cKcal + fKcal;

  const pPct = sum > 0 ? Math.round((pKcal / sum) * 100) : 0;
  const cPct = sum > 0 ? Math.round((cKcal / sum) * 100) : 0;
  const fPct = sum > 0 ? Math.max(0, 100 - pPct - cPct) : 0;

  ctx.fillStyle = theme.textSecondary;
  ctx.font = `600 ${compact ? 19 : 21}px ${SANS_STACK}`;
  ctx.fillText('Macro energy split', x, y);

  ctx.textAlign = 'right';
  ctx.font = `500 ${compact ? 18 : 20}px ${MONO_STACK}`;
  ctx.fillStyle = theme.textMuted;
  ctx.fillText(
    sum > 0 ? `P ${pPct}% · C ${cPct}% · F ${fPct}%` : 'No macros logged yet',
    x + w,
    y,
  );
  ctx.textAlign = 'left';

  const barY = y + 14;
  const barH = compact ? 14 : 18;
  roundRectPath(ctx, x, barY, w, barH, barH / 2);
  ctx.fillStyle = theme.trackBg;
  ctx.fill();

  if (sum > 0) {
    ctx.save();
    roundRectPath(ctx, x, barY, w, barH, barH / 2);
    ctx.clip();

    const pW = (pKcal / sum) * w;
    const cW = (cKcal / sum) * w;
    const fW = Math.max(0, w - pW - cW);

    ctx.fillStyle = theme.proteinColor;
    ctx.fillRect(x, barY, pW, barH);
    ctx.fillStyle = theme.carbsColor;
    ctx.fillRect(x + pW, barY, cW, barH);
    ctx.fillStyle = theme.fatColor;
    ctx.fillRect(x + pW + cW, barY, fW, barH);
    ctx.restore();
  }

  return barY + barH;
}

export function renderNutritionPoster(
  canvas: HTMLCanvasElement,
  data: PosterData,
  options: PosterOptions,
  avatarImg: HTMLImageElement | null,
): void {
  const fmt = POSTER_FORMATS.find((f) => f.id === options.format) ?? POSTER_FORMATS[0];
  const theme = POSTER_THEMES[options.themeId] ?? POSTER_THEMES.obsidian;
  const w = fmt.width;
  const h = fmt.height;

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  drawBackdrop(ctx, w, h, theme);

  const isStory = options.format === 'story';
  const isSquare = options.format === 'square';
  const padX = isStory ? 84 : 88;
  const topY = isStory ? 132 : isSquare ? 82 : 96;
  const bottomY = isStory ? h - 126 : isSquare ? h - 82 : h - 92;
  const innerW = w - padX * 2;

  const displayName = options.displayName.trim() || 'Athlete';
  const rawHandle = options.handle.trim();
  const formattedHandle = rawHandle ? (rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`) : '';

  // 1. Header: Profile (Avatar + Name + Handle) on left, Date/Day tag on right
  let headerRightLimit = w - padX;
  if (options.showMeta) {
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.textPrimary;
    ctx.font = `600 ${isSquare ? 22 : 24}px ${SANS_STACK}`;
    ctx.fillText(formatPosterDate(data.dateLabel), w - padX, topY + 26);

    const subMetaParts = [
      data.isTrainingDay ? 'Training day' : 'Rest day',
      data.streakDays > 0 ? `${data.streakDays}d streak` : null,
    ].filter(Boolean);
    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${isSquare ? 18 : 20}px ${MONO_STACK}`;
    ctx.fillText(subMetaParts.join(' · '), w - padX, topY + 56);
    ctx.textAlign = 'left';
    headerRightLimit = w - padX - 280;
  }

  const avatarRadius = isSquare ? 36 : isStory ? 46 : 42;
  let nameX = padX;
  if (options.showAvatar) {
    drawAvatar(ctx, padX + avatarRadius, topY + avatarRadius, avatarRadius, avatarImg, displayName, theme);
    nameX = padX + avatarRadius * 2 + 22;
  }

  const nameMaxW = Math.max(200, headerRightLimit - nameX);
  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 ${isSquare ? 32 : isStory ? 40 : 36}px ${SANS_STACK}`;
  ctx.fillText(truncateToWidth(ctx, displayName, nameMaxW), nameX, topY + (formattedHandle ? 34 : avatarRadius + 10));

  if (formattedHandle) {
    ctx.fillStyle = theme.textSecondary;
    ctx.font = `500 ${isSquare ? 20 : 23}px ${MONO_STACK}`;
    ctx.fillText(truncateToWidth(ctx, formattedHandle, nameMaxW), nameX, topY + 66);
  } else if (data.goalLabel) {
    ctx.fillStyle = theme.textSecondary;
    ctx.font = `500 ${isSquare ? 20 : 22}px ${SANS_STACK}`;
    ctx.fillText(truncateToWidth(ctx, data.goalLabel, nameMaxW), nameX, topY + 65);
  }

  // Divider below header
  const div1Y = topY + avatarRadius * 2 + (isSquare ? 28 : isStory ? 46 : 36);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, div1Y);
  ctx.lineTo(w - padX, div1Y);
  ctx.stroke();

  // 2. Hero Calories + Ring
  const heroCenterY = isStory
    ? div1Y + 235
    : isSquare
      ? div1Y + 150
      : div1Y + 185;
  const ringRadius = isStory ? 132 : isSquare ? 104 : 118;
  const ringThickness = isStory ? 24 : 20;

  ctx.fillStyle = theme.textSecondary;
  ctx.font = `600 ${isSquare ? 22 : 24}px ${SANS_STACK}`;
  ctx.fillText('Daily calories', padX, heroCenterY - (isStory ? 90 : isSquare ? 68 : 78));

  const kcalRounded = Math.round(data.kcal);
  const kcalTargetRounded = Math.max(0, Math.round(data.kcalTarget));
  const delta = kcalTargetRounded - kcalRounded;

  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 ${isStory ? 142 : isSquare ? 114 : 132}px ${MONO_STACK}`;
  ctx.fillText(kcalRounded.toLocaleString('en-US'), padX - 4, heroCenterY + (isStory ? 44 : isSquare ? 36 : 42));

  const subHeroLine = options.showTargets
    ? `of ${kcalTargetRounded.toLocaleString('en-US')} kcal · ${delta >= 0 ? `${delta.toLocaleString('en-US')} left` : `${Math.abs(delta).toLocaleString('en-US')} over`}`
    : `${data.mealsCount} meal${data.mealsCount === 1 ? '' : 's'} logged`;
  ctx.fillStyle = theme.textSecondary;
  ctx.font = `500 ${isSquare ? 23 : 26}px ${MONO_STACK}`;
  ctx.fillText(subHeroLine, padX, heroCenterY + (isStory ? 94 : isSquare ? 78 : 90));

  if (options.showScore) {
    const scoreText = data.avgScore > 0 ? `Plate Score ${data.avgScore} · Grade ${data.grade}` : 'Plate Score ready';
    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${isSquare ? 22 : 24}px ${SANS_STACK}`;
    ctx.fillText(scoreText, padX, heroCenterY + (isStory ? 138 : isSquare ? 116 : 132));
  }

  drawCalorieRing(
    ctx,
    w - padX - ringRadius - 6,
    heroCenterY + (isStory ? 6 : 0),
    ringRadius,
    ringThickness,
    kcalRounded,
    kcalTargetRounded,
    theme,
  );

  // Divider below hero
  const div2Y = heroCenterY + (isStory ? 196 : isSquare ? 152 : 178);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, div2Y);
  ctx.lineTo(w - padX, div2Y);
  ctx.stroke();

  // 3. Macros Grid (Protein, Carbs, Fat, Fiber)
  const macros = [
    {
      label: 'Protein',
      value: Math.round(data.proteinG),
      target: Math.round(data.proteinTargetG),
      unit: 'g',
      color: theme.proteinColor,
    },
    {
      label: 'Carbs',
      value: Math.round(data.carbsG),
      target: Math.round(data.carbsTargetG),
      unit: 'g',
      color: theme.carbsColor,
    },
    {
      label: 'Fat',
      value: Math.round(data.fatG),
      target: Math.round(data.fatTargetG),
      unit: 'g',
      color: theme.fatColor,
    },
    {
      label: 'Fiber',
      value: Math.round(data.fiberG),
      target: Math.round(data.fiberTargetG),
      unit: 'g',
      color: theme.fiberColor,
    },
  ];

  const macrosTopY = div2Y + (isStory ? 44 : isSquare ? 28 : 36);
  const gap = isSquare ? 20 : 24;
  let afterMacrosY = macrosTopY;

  if (isStory) {
    // Tall Story format uses sleek full-width horizontal macro cards for awesome legibility
    const cardH = 148;
    const rowGap = 22;
    macros.forEach((m, idx) => {
      const cy = macrosTopY + idx * (cardH + rowGap);
      roundRectPath(ctx, padX, cy, innerW, cardH, 20);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = theme.textSecondary;
      ctx.font = `600 24px ${SANS_STACK}`;
      ctx.fillText(m.label, padX + 32, cy + 48);

      ctx.fillStyle = theme.textPrimary;
      ctx.font = `700 54px ${MONO_STACK}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${m.value}${m.unit}`, w - padX - 32, cy + 60);

      if (options.showTargets && m.target > 0) {
        const pct = Math.round((m.value / m.target) * 100);
        ctx.fillStyle = theme.textMuted;
        ctx.font = `500 21px ${MONO_STACK}`;
        ctx.fillText(`Goal ${m.target}${m.unit} · ${pct}%`, w - padX - 32, cy + 92);
      }
      ctx.textAlign = 'left';

      const pctRatio = m.target > 0 ? m.value / m.target : 0;
      drawProgressBar(ctx, padX + 32, cy + 112, innerW - 64, 12, pctRatio, theme.trackBg, m.color);
    });
    afterMacrosY = macrosTopY + macros.length * cardH + (macros.length - 1) * rowGap;
  } else {
    // Feed (4:5) & Square (1:1) use balanced 2x2 macro cards
    const cardW = (innerW - gap) / 2;
    const cardH = isSquare ? 148 : 176;
    macros.forEach((m, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = padX + col * (cardW + gap);
      const cy = macrosTopY + row * (cardH + gap);

      roundRectPath(ctx, cx, cy, cardW, cardH, 18);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = theme.textSecondary;
      ctx.font = `600 ${isSquare ? 21 : 23}px ${SANS_STACK}`;
      ctx.fillText(m.label, cx + 28, cy + (isSquare ? 42 : 48));

      ctx.fillStyle = theme.textPrimary;
      ctx.font = `700 ${isSquare ? 48 : 58}px ${MONO_STACK}`;
      ctx.fillText(`${m.value}${m.unit}`, cx + 28, cy + (isSquare ? 96 : 112));

      if (options.showTargets && m.target > 0) {
        const pct = Math.round((m.value / m.target) * 100);
        ctx.textAlign = 'right';
        ctx.fillStyle = theme.textMuted;
        ctx.font = `500 ${isSquare ? 18 : 20}px ${MONO_STACK}`;
        ctx.fillText(`/ ${m.target}${m.unit} (${pct}%)`, cx + cardW - 26, cy + (isSquare ? 42 : 48));
        ctx.textAlign = 'left';
      }

      const pctRatio = m.target > 0 ? m.value / m.target : 0;
      drawProgressBar(ctx, cx + 28, cy + cardH - 30, cardW - 56, 10, pctRatio, theme.trackBg, m.color);
    });
    afterMacrosY = macrosTopY + cardH * 2 + gap;
  }

  // 4. Macro Energy Split Bar
  const splitY = afterMacrosY + (isStory ? 56 : isSquare ? 36 : 44);
  const afterSplitY = drawMacroSplitBar(ctx, padX, splitY, innerW, data, theme, isSquare);

  // 5. Optional Caption / Note
  const caption = options.caption.trim();
  if (caption) {
    const capY = isStory
      ? afterSplitY + 72
      : isSquare
        ? Math.min(bottomY - 68, afterSplitY + 46)
        : Math.min(bottomY - 82, afterSplitY + 56);

    ctx.fillStyle = theme.textPrimary;
    ctx.font = `600 ${isStory ? 34 : isSquare ? 24 : 28}px ${SANS_STACK}`;
    ctx.fillText(truncateToWidth(ctx, `“${caption}”`, innerW), padX, capY);
  }

  // 6. Story Summary Strip (extra editorial rhythm so 9:16 feels full and balanced)
  if (isStory) {
    const stripY = bottomY - 196;
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, stripY);
    ctx.lineTo(w - padX, stripY);
    ctx.stroke();

    const metaCols = [
      { label: 'Meals logged', val: `${data.mealsCount}` },
      { label: 'Current streak', val: data.streakDays > 0 ? `${data.streakDays} days` : 'Day 1' },
      { label: 'Goal', val: data.goalLabel || 'Recomp' },
    ];
    const colW = innerW / metaCols.length;
    metaCols.forEach((mc, i) => {
      const mx = padX + i * colW;
      ctx.fillStyle = theme.textMuted;
      ctx.font = `500 21px ${SANS_STACK}`;
      ctx.fillText(mc.label, mx, stripY + 46);
      ctx.fillStyle = theme.textPrimary;
      ctx.font = `700 32px ${MONO_STACK}`;
      ctx.fillText(truncateToWidth(ctx, mc.val, colW - 20), mx, stripY + 90);
    });
  }

  // 7. Footer: PlateRank Brand Mark + Tagline
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, bottomY - 54);
  ctx.lineTo(w - padX, bottomY - 54);
  ctx.stroke();

  drawBrandMark(ctx, padX, bottomY - 6, theme, isSquare ? 26 : 28);

  ctx.textAlign = 'right';
  ctx.fillStyle = theme.textMuted;
  ctx.font = `500 ${isSquare ? 19 : 21}px ${SANS_STACK}`;
  ctx.fillText('Daily nutrition summary', w - padX, bottomY - 10);
  ctx.textAlign = 'left';
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } catch {
      resolve(null);
    }
  });
}
