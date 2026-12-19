import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, ImagePlus, RotateCcw, Share2 } from 'lucide-react';
import { useToast } from '../contexts/ToastContext.tsx';
import {
  POSTER_FORMATS,
  POSTER_THEMES,
  canvasToPngBlob,
  getInitials,
  loadPosterAvatar,
  renderNutritionPoster,
  waitForPosterFonts,
  type PosterFormat,
  type PosterThemeId,
} from '../lib/posterRenderer.ts';
import { BottomSheet, Button, Input } from './ui/Primitives.tsx';

interface Props {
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
  displayName: string;
  photoUrl?: string | null;
}

const PREFS_KEY = 'pr_poster_prefs_v1';

interface SavedPosterPrefs {
  format?: PosterFormat;
  themeId?: PosterThemeId;
  handle?: string;
}

function loadSavedPrefs(): SavedPosterPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const obj = parsed as Record<string, unknown>;
    const format =
      obj.format === 'feed' || obj.format === 'story' || obj.format === 'square'
        ? obj.format
        : undefined;
    const themeId =
      obj.themeId === 'obsidian' ||
      obj.themeId === 'chalk' ||
      obj.themeId === 'trackside' ||
      obj.themeId === 'carbon'
        ? obj.themeId
        : undefined;
    const handle = typeof obj.handle === 'string' ? obj.handle.slice(0, 40) : undefined;
    return { format, themeId, handle };
  } catch {
    return {};
  }
}

function savePrefs(prefs: SavedPosterPrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function ShareFlexCard(props: Props) {
  const { showToast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const initialPrefs = useMemo(() => loadSavedPrefs(), []);

  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<PosterFormat>(initialPrefs.format ?? 'feed');
  const [themeId, setThemeId] = useState<PosterThemeId>(initialPrefs.themeId ?? 'obsidian');
  const [displayName, setDisplayName] = useState(props.displayName || 'Athlete');
  const [handle, setHandle] = useState(initialPrefs.handle ?? '');
  const [caption, setCaption] = useState('');
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string | null>(null);
  const [loadedAvatar, setLoadedAvatar] = useState<HTMLImageElement | null>(null);
  const [remoteAvatarBlocked, setRemoteAvatarBlocked] = useState(false);

  const [showAvatar, setShowAvatar] = useState(true);
  const [showScore, setShowScore] = useState(true);
  const [showTargets, setShowTargets] = useState(true);
  const [showMeta, setShowMeta] = useState(true);

  const [fontsReady, setFontsReady] = useState(false);
  const [busyAction, setBusyAction] = useState<'share' | 'download' | 'copy' | null>(null);

  // Keep display name synced when profile updates unless user typed something custom while open
  useEffect(() => {
    if (!open && props.displayName) {
      setDisplayName(props.displayName);
    }
  }, [open, props.displayName]);

  // Persist lightweight style prefs
  useEffect(() => {
    savePrefs({ format, themeId, handle });
  }, [format, themeId, handle]);

  // Ensure web fonts are ready when studio opens
  useEffect(() => {
    if (!open || fontsReady) return;
    let active = true;
    void waitForPosterFonts().then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
    };
  }, [open, fontsReady]);

  const effectiveAvatarSrc = customAvatarUrl ?? props.photoUrl ?? null;

  // Load avatar safely with CORS guard so canvas PNG export never fails
  useEffect(() => {
    if (!open) return;
    let active = true;
    setRemoteAvatarBlocked(false);

    if (!effectiveAvatarSrc || !showAvatar) {
      setLoadedAvatar(null);
      return;
    }

    void loadPosterAvatar(effectiveAvatarSrc).then((img) => {
      if (!active) return;
      setLoadedAvatar(img);
      if (!img && !customAvatarUrl && props.photoUrl) {
        setRemoteAvatarBlocked(true);
      }
    });

    return () => {
      active = false;
    };
  }, [open, effectiveAvatarSrc, showAvatar, customAvatarUrl, props.photoUrl]);

  const posterData = useMemo(
    () => ({
      dateLabel: props.dateLabel,
      kcal: props.kcal,
      kcalTarget: props.kcalTarget,
      proteinG: props.proteinG,
      proteinTargetG: props.proteinTargetG,
      carbsG: props.carbsG,
      carbsTargetG: props.carbsTargetG,
      fatG: props.fatG,
      fatTargetG: props.fatTargetG,
      fiberG: props.fiberG,
      fiberTargetG: props.fiberTargetG,
      avgScore: props.avgScore,
      grade: props.grade,
      streakDays: props.streakDays,
      mealsCount: props.mealsCount,
      isTrainingDay: props.isTrainingDay,
      goalLabel: props.goalLabel,
    }),
    [
      props.dateLabel,
      props.kcal,
      props.kcalTarget,
      props.proteinG,
      props.proteinTargetG,
      props.carbsG,
      props.carbsTargetG,
      props.fatG,
      props.fatTargetG,
      props.fiberG,
      props.fiberTargetG,
      props.avgScore,
      props.grade,
      props.streakDays,
      props.mealsCount,
      props.isTrainingDay,
      props.goalLabel,
    ],
  );

  // Redraw live poster canvas whenever any setting changes
  useEffect(() => {
    if (!open || !canvasRef.current) return;
    renderNutritionPoster(
      canvasRef.current,
      posterData,
      {
        format,
        themeId,
        displayName,
        handle,
        caption,
        avatarSrc: effectiveAvatarSrc,
        showAvatar,
        showScore,
        showTargets,
        showMeta,
      },
      loadedAvatar,
    );
  }, [
    open,
    posterData,
    format,
    themeId,
    displayName,
    handle,
    caption,
    effectiveAvatarSrc,
    showAvatar,
    showScore,
    showTargets,
    showMeta,
    loadedAvatar,
    fontsReady,
  ]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image file for your avatar.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('Avatar image must be under 10 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomAvatarUrl(reader.result);
        setShowAvatar(true);
        setRemoteAvatarBlocked(false);
      }
    };
    reader.onerror = () => {
      showToast('Could not read the selected image.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const getExportBlob = useCallback(async (): Promise<Blob> => {
    await waitForPosterFonts();
    const canvas = canvasRef.current;
    if (!canvas) throw new Error('Poster preview is not ready.');
    renderNutritionPoster(
      canvas,
      posterData,
      {
        format,
        themeId,
        displayName,
        handle,
        caption,
        avatarSrc: effectiveAvatarSrc,
        showAvatar,
        showScore,
        showTargets,
        showMeta,
      },
      loadedAvatar,
    );
    const blob = await canvasToPngBlob(canvas);
    if (!blob) throw new Error('Could not export poster image.');
    return blob;
  }, [
    posterData,
    format,
    themeId,
    displayName,
    handle,
    caption,
    effectiveAvatarSrc,
    showAvatar,
    showScore,
    showTargets,
    showMeta,
    loadedAvatar,
  ]);

  const triggerDownload = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `platerank-${format}-${props.dateLabel}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownload = async () => {
    setBusyAction('download');
    try {
      const blob = await getExportBlob();
      triggerDownload(blob);
      showToast('Poster saved as PNG.', 'success');
    } catch {
      showToast('Could not download poster.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleShare = async () => {
    setBusyAction('share');
    try {
      const blob = await getExportBlob();
      const file = new File([blob], `platerank-${format}-${props.dateLabel}.png`, {
        type: 'image/png',
      });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.share && nav.canShare?.({ files: [file] })) {
        await nav.share({
          files: [file],
          title: `${displayName || 'PlateRank'} · Daily Nutrition`,
          text: `${Math.round(props.kcal)} kcal · ${Math.round(props.proteinG)}g protein`,
        });
        showToast('Poster shared.', 'success');
        return;
      }
      triggerDownload(blob);
      showToast('Direct sharing is unavailable here — poster downloaded instead.', 'info');
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        showToast('Could not share poster.', 'error');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopy = async () => {
    setBusyAction('copy');
    try {
      const blob = await getExportBlob();
      if (
        typeof ClipboardItem !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.write === 'function'
      ) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast('Poster copied to clipboard.', 'success');
      } else {
        triggerDownload(blob);
        showToast('Clipboard copy unavailable — poster downloaded instead.', 'info');
      }
    } catch {
      showToast('Could not copy image. Try Download PNG instead.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const activeFormatMeta = POSTER_FORMATS.find((f) => f.id === format) ?? POSTER_FORMATS[0];
  const aspectStyle =
    format === 'story' ? 'aspect-[9/16]' : format === 'square' ? 'aspect-square' : 'aspect-[4/5]';
  const canNativeShare = typeof navigator !== 'undefined' && 'share' in navigator;

  const toggles: Array<{
    key: string;
    label: string;
    checked: boolean;
    onToggle: () => void;
  }> = [
    { key: 'avatar', label: 'Avatar', checked: showAvatar, onToggle: () => setShowAvatar((v) => !v) },
    { key: 'score', label: 'Plate Score', checked: showScore, onToggle: () => setShowScore((v) => !v) },
    { key: 'targets', label: 'Targets', checked: showTargets, onToggle: () => setShowTargets((v) => !v) },
    { key: 'meta', label: 'Date & streak', checked: showMeta, onToggle: () => setShowMeta((v) => !v) },
  ];

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setOpen(true)}
        title="Design and share nutrition poster"
      >
        <Share2 className="h-3.5 w-3.5" />
        Share
      </Button>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Share poster"
        maxWidthClass="sm:max-w-4xl"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <p className="hidden sm:block text-xs text-ink-muted font-mono tabular-nums">
              {activeFormatMeta.width} × {activeFormatMeta.height} px · PNG
            </p>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <Button
                size="sm"
                variant="secondary"
                loading={busyAction === 'copy'}
                disabled={busyAction !== null && busyAction !== 'copy'}
                onClick={() => void handleCopy()}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </Button>
              <Button
                size="sm"
                variant="secondary"
                loading={busyAction === 'download'}
                disabled={busyAction !== null && busyAction !== 'download'}
                onClick={() => void handleDownload()}
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
              <Button
                size="sm"
                variant="primary"
                loading={busyAction === 'share'}
                disabled={busyAction !== null && busyAction !== 'share'}
                onClick={() => void handleShare()}
              >
                <Share2 className="h-3.5 w-3.5" />
                {canNativeShare ? 'Share poster' : 'Save poster'}
              </Button>
            </div>
          </div>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Poster Preview */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-card bg-bg border border-border-subtle p-4">
            <div
              className={`w-full ${
                format === 'story' ? 'max-w-[270px]' : format === 'square' ? 'max-w-[360px]' : 'max-w-[340px]'
              } ${aspectStyle} overflow-hidden rounded-lg shadow-2xl shadow-black/50`}
            >
              <canvas
                ref={canvasRef}
                className="w-full h-full block"
                aria-label="Live nutrition share poster preview"
              />
            </div>
            <p className="mt-3 text-[11px] text-ink-muted">
              {activeFormatMeta.label} format · {activeFormatMeta.ratio}
            </p>
          </div>

          {/* Customization Controls */}
          <div className="lg:col-span-6 space-y-5">
            {/* Format selector */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-secondary">Format</p>
              <div className="grid grid-cols-3 gap-2">
                {POSTER_FORMATS.map((fmt) => {
                  const active = format === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setFormat(fmt.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-control border text-left transition-colors whitespace-nowrap ${
                        active
                          ? 'border-accent-lime bg-accent-lime/10 text-ink-primary'
                          : 'border-border-subtle bg-bg text-ink-secondary hover:bg-bg-elevated hover:text-ink-primary'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{fmt.label}</span>
                      <span className="block text-[11px] font-mono text-ink-muted">{fmt.ratio}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme selector */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-secondary">Design theme</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(POSTER_THEMES).map((t) => {
                  const active = themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-control border transition-colors whitespace-nowrap ${
                        active
                          ? 'border-accent-lime bg-accent-lime/10 text-ink-primary'
                          : 'border-border-subtle bg-bg text-ink-secondary hover:bg-bg-elevated hover:text-ink-primary'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-5 w-5 rounded-full border border-white/15 shrink-0 flex items-center justify-center overflow-hidden"
                          style={{ background: t.swatch[0] }}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ background: t.swatch[1] }}
                          />
                        </span>
                        <span className="text-xs font-medium truncate">{t.name}</span>
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-accent-lime shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Avatar & Identity */}
            <div className="space-y-3 pt-1 border-t border-border-subtle">
              <p className="text-xs font-medium text-ink-secondary pt-3">Avatar &amp; name</p>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full border border-accent-lime/60 bg-bg-elevated overflow-hidden flex items-center justify-center shrink-0">
                  {effectiveAvatarSrc && !remoteAvatarBlocked ? (
                    <img
                      src={effectiveAvatarSrc}
                      alt={displayName || 'Profile avatar'}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-accent-lime">
                      {getInitials(displayName)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Upload photo
                  </Button>
                  {customAvatarUrl && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setCustomAvatarUrl(null)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </Button>
                  )}
                </div>
              </div>
              {remoteAvatarBlocked && (
                <p className="text-[11px] text-ink-muted">
                  Your account photo cannot be embedded directly into the exported image. Upload a local photo or keep the monogram avatar.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Display name"
                  value={displayName}
                  maxLength={40}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                />
                <Input
                  label="Handle (optional)"
                  value={handle}
                  maxLength={32}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="@yourhandle"
                />
              </div>

              <Input
                label="Poster note (optional)"
                value={caption}
                maxLength={64}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Push day fuel · hitting my protein goal"
              />
            </div>

            {/* Visibility toggles */}
            <div className="space-y-2 pt-1 border-t border-border-subtle">
              <p className="text-xs font-medium text-ink-secondary pt-3">Show on poster</p>
              <div className="grid grid-cols-2 gap-2">
                {toggles.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={item.checked}
                    onClick={item.onToggle}
                    className={`min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 rounded-control border text-xs font-medium transition-colors whitespace-nowrap ${
                      item.checked
                        ? 'border-border-strong bg-bg-elevated text-ink-primary'
                        : 'border-border-subtle bg-bg text-ink-muted hover:text-ink-secondary'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span
                      className={`h-4 w-4 rounded flex items-center justify-center shrink-0 border ${
                        item.checked
                          ? 'bg-accent-lime border-accent-lime text-bg'
                          : 'border-border-strong bg-transparent'
                      }`}
                    >
                      {item.checked && <Check className="h-3 w-3 stroke-[2.75]" />}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
