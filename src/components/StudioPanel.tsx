import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  Play,
  Power,
  RotateCcw,
  Square,
  Unlock,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ALARM_TONES, WALLPAPERS } from '../data/nexusData';
import { AlarmToneId, DeviceStateSettings, Locale, SoundKey, WallpaperId } from '../types';
import { calculateParallaxOffset, TOTAL_HOME_SCREENS } from '../utils/nexusLogic';
import { soundEngine } from '../utils/soundEngine';

interface StudioPanelProps {
  wallpaperId: WallpaperId;
  screenIndex: number;
  screenOffset: number;
  containerSize: { width: number; height: number };
  settings: DeviceStateSettings;
  isLocked: boolean;
  screenOn: boolean;
  onSelectWallpaper: (id: WallpaperId) => void;
  onChangeScreen: (index: number) => void;
  onUpdateSettings: (patch: Partial<DeviceStateSettings>) => void;
  onToggleLock: () => void;
  onTogglePower: () => void;
  onPlayBoot: () => void;
  onSimulateNotification: () => void;
}

const SOUND_BUTTONS: { key: SoundKey; label: Record<Locale, string>; isOriginal?: boolean }[] = [
  { key: 'unlock', label: { es: 'Desbloquear', en: 'Unlock' }, isOriginal: true },
  { key: 'lock', label: { es: 'Bloquear', en: 'Lock' }, isOriginal: true },
  { key: 'notification', label: { es: 'Adara (Aviso)', en: 'Adara (Alert)' }, isOriginal: true },
  { key: 'ring', label: { es: 'Tono 2008', en: 'Tune 2008' }, isOriginal: true },
  { key: 'alarm', label: { es: 'Alarma', en: 'Alarm' }, isOriginal: true },
  { key: 'camera', label: { es: 'Cámara', en: 'Shutter' } },
];

const HEADER_BAR_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #9d9fa2 0%, #7d7f82 55%, #6a6c6f 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.38), 0 1px 2px rgba(0,0,0,0.65)',
};

const SECTION_BAR_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #35373a 0%, #242628 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
};

const TACTILE_BTN_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #545659 0%, #313336 52%, #1d1e20 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(0,0,0,0.75)',
};

const TACTILE_BTN_ACTIVE_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #63676b 0%, #3c403c 52%, #242823 100%)',
  boxShadow:
    'inset 0 1px 0 rgba(255,255,255,0.26), inset 0 -1px 0 rgba(142,212,0,0.35), 0 1px 2px rgba(0,0,0,0.75)',
};

const SILVER_CONTROL_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #e8eaec 0%, #cdcfd2 55%, #b3b6ba 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), 0 1px 2px rgba(0,0,0,0.6)',
};

const LED_BAR_STYLE: React.CSSProperties = {
  background: 'linear-gradient(90deg, #74b800 0%, #9ee60c 50%, #74b800 100%)',
  boxShadow: '0 0 6px rgba(142,212,0,0.75)',
};

const LED_AMBER_STYLE: React.CSSProperties = {
  background: 'linear-gradient(90deg, #b87a00 0%, #f0b429 50%, #b87a00 100%)',
  boxShadow: '0 0 6px rgba(240,180,41,0.65)',
};

export const StudioPanel: React.FC<StudioPanelProps> = ({
  wallpaperId,
  screenIndex,
  screenOffset,
  containerSize,
  settings,
  isLocked,
  screenOn,
  onSelectWallpaper,
  onChangeScreen,
  onUpdateSettings,
  onToggleLock,
  onTogglePower,
  onPlayBoot,
  onSimulateNotification,
}) => {
  const locale = settings.locale;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<SoundKey>('notification');
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);
  const [customLoaded, setCustomLoaded] = useState<Partial<Record<SoundKey, boolean>>>({});
  const [activePlaybackId, setActivePlaybackId] = useState<string | null>(() =>
    soundEngine.getActivePlaybackId()
  );

  useEffect(() => {
    const unsub = soundEngine.subscribePlayback(setActivePlaybackId);
    return () => {
      unsub();
    };
  }, []);

  const activeWp = WALLPAPERS.find((w) => w.id === wallpaperId) || WALLPAPERS[0];
  const parallax = calculateParallaxOffset(
    screenOffset,
    TOTAL_HOME_SCREENS,
    containerSize.width,
    containerSize.height,
    activeWp.naturalWidth,
    activeWp.naturalHeight,
    activeWp.zoom ?? 1
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = await soundEngine.loadCustomFile(uploadTarget, file);
    if (ok) {
      setCustomLoaded((prev) => ({ ...prev, [uploadTarget]: true }));
      setUploadFeedback(
        locale === 'es'
          ? `Audio cargado para "${SOUND_BUTTONS.find((s) => s.key === uploadTarget)?.label.es}"`
          : `Loaded audio for "${uploadTarget}"`
      );
      soundEngine.play(uploadTarget);
    } else {
      setUploadFeedback(
        locale === 'es' ? 'Formato no compatible. Usa MP3, WAV u OGG.' : 'Unsupported audio format.'
      );
    }
    e.target.value = '';
  };

  const isPlayingAlarm = activePlaybackId === `alarm:${settings.alarmToneId}`;
  const effectiveVolume = settings.muted ? 0 : settings.volume;
  const volumePct = Math.round(effectiveVolume * 100);

  return (
    <aside
      aria-label={locale === 'es' ? 'Panel de control Nexus One' : 'Nexus One Control Panel'}
      className="w-full max-w-[440px] lg:max-w-[408px] rounded-[4px] border border-[#56585c] bg-[#08090a] text-[#eef0f2] shadow-[0_16px_40px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] overflow-hidden select-none"
    >
      {/* Brushed Metallic Grey Title Bar (Android 2.1 Eclair Window Header) */}
      <header
        style={HEADER_BAR_STYLE}
        className="flex items-center justify-between gap-3 border-b border-[#1b1c1e] px-3 py-2"
      >
        <div className="min-w-0">
          <h1 className="text-[20px] font-bold tracking-[-0.01em] leading-tight text-white drop-shadow-[0_-1px_0_rgba(0,0,0,0.65)]">
            Nexus One
          </h1>
          <p className="text-[11px] font-medium leading-tight text-[#1e2022] drop-shadow-[0_1px_0_rgba(255,255,255,0.3)]">
            Android 2.1 Eclair <span aria-hidden="true">·</span> ERE27{' '}
            <span aria-hidden="true">·</span> 2010
          </p>
        </div>

        {/* Classic Eclair Square Tab Switcher */}
        <div className="flex shrink-0 overflow-hidden rounded-[3px] border border-[#222426] bg-[#1a1b1d] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
          {(['es', 'en'] as const).map((lang, idx) => {
            const active = locale === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => onUpdateSettings({ locale: lang })}
                style={active ? TACTILE_BTN_ACTIVE_STYLE : undefined}
                className={`relative px-2.5 py-1.5 text-[11px] font-bold tracking-wide transition-colors ${
                  idx > 0 ? 'border-l border-[#0e0f10]' : ''
                } ${active ? 'text-white' : 'text-[#8e9196] hover:text-[#d8dade]'}`}
              >
                {lang.toUpperCase()}
                {active && (
                  <span
                    aria-hidden="true"
                    style={LED_BAR_STYLE}
                    className="absolute inset-x-0 bottom-0 h-[3px]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Brief Eclair Info Strip */}
      <div className="border-b border-[#26282b] bg-[#121315] px-3 py-1.5 text-[11.5px] leading-snug text-[#bcbec4]">
        {locale === 'es'
          ? 'Desliza las 5 pantallas para ver el parallax real o usa los botones del chasis.'
          : 'Swipe across all 5 home screens for real parallax or use the chassis buttons.'}
      </div>

      {/* Panoramic Wallpapers Section */}
      <section>
        <div
          style={SECTION_BAR_STYLE}
          className="flex items-center justify-between border-y border-[#46484b] px-3 py-1"
        >
          <h2 className="text-[11.5px] font-bold tracking-[0.01em] text-[#eceef0] drop-shadow-[0_-1px_0_rgba(0,0,0,0.75)]">
            {locale === 'es' ? 'Fondos panorámicos' : 'Panoramic wallpapers'}
          </h2>
          <span className="font-mono-tech text-[10.5px] font-medium text-[#b5e63e]">
            X {Math.round(parallax.translateX)} px
          </span>
        </div>

        <div className="bg-[#090a0b] p-2.5 pb-2">
          <div className="grid grid-cols-3 gap-2">
            {WALLPAPERS.map((wp) => {
              const isSelected = wp.id === wallpaperId;
              const wpParallax = calculateParallaxOffset(
                screenOffset,
                TOTAL_HOME_SCREENS,
                containerSize.width,
                containerSize.height,
                wp.naturalWidth,
                wp.naturalHeight,
                wp.zoom ?? 1
              );
              const sliceLeftPct =
                (1 - wpParallax.viewportFraction) * wpParallax.progress * 100;
              const sliceWidthPct = wpParallax.viewportFraction * 100;

              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => onSelectWallpaper(wp.id)}
                  className={`group relative overflow-hidden rounded-[3px] border text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8ed400] ${
                    isSelected
                      ? 'border-[#8ed400] bg-[#1a1f16] shadow-[0_0_8px_rgba(142,212,0,0.28)]'
                      : 'border-[#3d3f43] bg-[#151618] hover:border-[#686b70]'
                  }`}
                >
                  <div className="relative h-12 w-full overflow-hidden bg-black">
                    <img
                      src={wp.src}
                      alt={wp.name[locale]}
                      className={`h-full w-full object-cover transition-opacity ${
                        isSelected ? 'opacity-100' : 'opacity-65 group-hover:opacity-90'
                      }`}
                    />
                    {/* Live sliding viewport indicator showing active parallax window */}
                    {isSelected && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 border-2 border-[#a8eb2c] bg-white/10 transition-all duration-150"
                        style={{
                          left: `${sliceLeftPct}%`,
                          width: `${sliceWidthPct}%`,
                        }}
                      />
                    )}
                  </div>
                  <div
                    className={`relative border-t px-2 py-1 text-[11px] font-medium truncate ${
                      isSelected
                        ? 'border-[#3c4d19] bg-[#1f2419] text-[#ecffbd]'
                        : 'border-[#2d2f33] bg-[#1c1d20] text-[#cfd1d6]'
                    }`}
                  >
                    {wp.name[locale]}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        style={LED_BAR_STYLE}
                        className="absolute inset-x-0 bottom-0 h-[2px]"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Classic Eclair Settings List Row: Live Wallpaper Checkbox */}
        <label className="flex cursor-pointer items-center justify-between border-t border-[#26282b] bg-[#0e0f11] px-3 py-1.5 hover:bg-[#16181a]">
          <span className="text-[12px] font-medium text-[#e4e6ea]">
            {locale === 'es' ? 'Animación de fondo en vivo' : 'Live wallpaper effects'}
          </span>
          <span className="relative flex h-[20px] w-[20px] items-center justify-center rounded-[2px] border border-[#0b0c0d] bg-[#1d1f22] shadow-[inset_0_1px_2px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.14)]">
            <input
              type="checkbox"
              checked={settings.liveWallpaper}
              onChange={(e) => onUpdateSettings({ liveWallpaper: e.target.checked })}
              className="peer sr-only"
            />
            <span
              className={`flex h-full w-full items-center justify-center rounded-[1px] transition-colors ${
                settings.liveWallpaper
                  ? 'bg-gradient-to-b from-[#496117] to-[#28380b]'
                  : 'bg-transparent'
              }`}
            >
              {settings.liveWallpaper && (
                <Check className="h-3.5 w-3.5 stroke-[3.2] text-[#b2ff26] drop-shadow-[0_0_4px_rgba(142,212,0,0.75)]" />
              )}
            </span>
          </span>
        </label>
      </section>

      {/* 5-Screen Home Pager */}
      <section>
        <div
          style={SECTION_BAR_STYLE}
          className="flex items-center justify-between border-y border-[#46484b] px-3 py-1"
        >
          <h2 className="text-[11.5px] font-bold tracking-[0.01em] text-[#eceef0] drop-shadow-[0_-1px_0_rgba(0,0,0,0.75)]">
            {locale === 'es' ? 'Pantallas de inicio' : 'Home screens'}
          </h2>
          <span className="font-mono-tech text-[10.5px] font-medium text-[#b5e63e]">
            {screenIndex + 1} / {TOTAL_HOME_SCREENS}
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-[#090a0b] p-2.5">
          <button
            type="button"
            disabled={screenIndex === 0}
            onClick={() => onChangeScreen(screenIndex - 1)}
            aria-label={locale === 'es' ? 'Pantalla anterior' : 'Previous screen'}
            style={TACTILE_BTN_STYLE}
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[3px] border border-[#0b0c0d] text-white transition-transform active:translate-y-px hover:brightness-110 disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="grid flex-1 grid-cols-5 overflow-hidden rounded-[3px] border border-[#0b0c0d] bg-[#161719]">
            {Array.from({ length: TOTAL_HOME_SCREENS }).map((_, idx) => {
              const active = screenIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onChangeScreen(idx)}
                  style={active ? TACTILE_BTN_ACTIVE_STYLE : TACTILE_BTN_STYLE}
                  className={`relative h-[34px] font-mono-tech text-[12px] font-bold transition-all active:brightness-95 hover:brightness-110 ${
                    idx > 0 ? 'border-l border-[#0e0f10]' : ''
                  } ${active ? 'text-[#e3ff99]' : 'text-[#c2c5ca]'}`}
                >
                  {idx + 1}
                  {active && (
                    <span
                      aria-hidden="true"
                      style={LED_BAR_STYLE}
                      className="absolute inset-x-0 bottom-0 h-[3px]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={screenIndex === TOTAL_HOME_SCREENS - 1}
            onClick={() => onChangeScreen(screenIndex + 1)}
            aria-label={locale === 'es' ? 'Pantalla siguiente' : 'Next screen'}
            style={TACTILE_BTN_STYLE}
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[3px] border border-[#0b0c0d] text-white transition-transform active:translate-y-px hover:brightness-110 disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Sound Effects Tester (all 11 real uploaded MP3s wired) */}
      <section>
        <div
          style={SECTION_BAR_STYLE}
          className="flex items-center justify-between gap-2 border-y border-[#46484b] px-3 py-1"
        >
          <h2 className="text-[11.5px] font-bold tracking-[0.01em] text-[#eceef0] drop-shadow-[0_-1px_0_rgba(0,0,0,0.75)]">
            {locale === 'es' ? 'Sonidos originales' : 'Original sounds'}
          </h2>
          <button
            type="button"
            onClick={() => onUpdateSettings({ muted: !settings.muted })}
            className="flex items-center gap-1.5 rounded-[2px] border border-[#181a1c] bg-[#1e2022] px-2 py-0.5 text-[10.5px] font-bold text-[#dfe2e6] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] hover:brightness-110"
          >
            {settings.muted ? (
              <VolumeX className="h-3 w-3 text-[#ef5350]" />
            ) : (
              <Volume2 className="h-3 w-3 text-[#9ee60c]" />
            )}
            <span className="font-mono-tech">
              {settings.muted
                ? locale === 'es'
                  ? 'Silenciado'
                  : 'Muted'
                : `${volumePct}%`}
            </span>
          </button>
        </div>

        <div className="space-y-2 bg-[#090a0b] p-2.5">
          {/* Recessed Eclair Volume Slider Trough */}
          <div className="relative flex h-[22px] items-center">
            <div className="relative h-[8px] w-full overflow-hidden rounded-[2px] border border-[#3a3c40] bg-[#131416] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]">
              <div
                aria-hidden="true"
                className="h-full transition-[width] duration-75"
                style={{
                  width: `${volumePct}%`,
                  background: settings.muted
                    ? '#4a4c50'
                    : 'linear-gradient(180deg, #b9f536 0%, #8ed400 55%, #5f8f00 100%)',
                }}
              />
            </div>
            {/* Beveled rectangular Eclair slider thumb */}
            <div
              aria-hidden="true"
              style={{
                ...SILVER_CONTROL_STYLE,
                left: `calc(${volumePct}% + ${(50 - volumePct) * 0.1}px)`,
              }}
              className="pointer-events-none absolute top-1/2 h-[16px] w-[10px] -translate-x-1/2 -translate-y-1/2 rounded-[2px] border border-[#1a1b1d]"
            />
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={effectiveVolume}
              onChange={(e) => {
                const v = Number(e.target.value);
                onUpdateSettings({ volume: v, muted: v === 0 });
              }}
              aria-label={locale === 'es' ? 'Volumen del sistema' : 'System volume'}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>

          {/* 6 Original Sound Pads */}
          <div className="grid grid-cols-3 gap-1.5">
            {SOUND_BUTTONS.map((sb) => {
              const isPlayingThis =
                (sb.key === 'ring' && activePlaybackId === 'ring') ||
                (sb.key === 'alarm' && isPlayingAlarm);
              const isCustom = Boolean(customLoaded[sb.key]);
              const showLed = isPlayingThis || isCustom;

              return (
                <button
                  key={sb.key}
                  type="button"
                  onClick={() => soundEngine.play(sb.key)}
                  style={showLed ? TACTILE_BTN_ACTIVE_STYLE : TACTILE_BTN_STYLE}
                  className={`relative h-[34px] overflow-hidden rounded-[3px] border border-[#0b0c0d] px-1.5 text-[11px] font-semibold transition-all whitespace-nowrap truncate hover:brightness-110 active:translate-y-px ${
                    isPlayingThis
                      ? 'text-[#e3ff99]'
                      : isCustom
                      ? 'text-[#d4f584]'
                      : sb.isOriginal
                      ? 'text-[#f2f3f5]'
                      : 'text-[#aeb1b8]'
                  }`}
                >
                  {isPlayingThis ? (locale === 'es' ? 'Detener' : 'Stop') : sb.label[locale]}
                  {showLed && (
                    <span
                      aria-hidden="true"
                      style={LED_BAR_STYLE}
                      className="absolute inset-x-0 bottom-0 h-[3px]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Alarm Selector Row (Glossy Silver Eclair Controls) */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <div className="relative flex-1 min-w-0">
              <select
                value={settings.alarmToneId}
                onChange={(e) => {
                  const id = e.target.value as AlarmToneId;
                  onUpdateSettings({ alarmToneId: id });
                  soundEngine.setAlarmTone(id);
                  soundEngine.playAlarm(id);
                }}
                aria-label={locale === 'es' ? 'Seleccionar alarma' : 'Select alarm tone'}
                style={SILVER_CONTROL_STYLE}
                className="w-full appearance-none rounded-[3px] border border-[#1b1c1e] py-1.5 pl-2.5 pr-7 text-[11.5px] font-semibold text-[#18191b] focus:border-[#8ed400] focus:outline-none cursor-pointer"
              >
                {ALARM_TONES.map((tone) => (
                  <option key={tone.id} value={tone.id} className="bg-[#e8eaec] text-[#111]">
                    {locale === 'es' ? `Alarma · ${tone.label}` : `Alarm · ${tone.label}`}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#323438]"
              />
            </div>

            <button
              type="button"
              onClick={() => soundEngine.playAlarm(settings.alarmToneId)}
              aria-label={
                isPlayingAlarm
                  ? locale === 'es'
                    ? 'Detener alarma'
                    : 'Stop alarm'
                  : locale === 'es'
                  ? 'Reproducir alarma'
                  : 'Play alarm'
              }
              style={isPlayingAlarm ? TACTILE_BTN_ACTIVE_STYLE : SILVER_CONTROL_STYLE}
              className={`relative inline-flex h-[31px] shrink-0 items-center gap-1.5 overflow-hidden rounded-[3px] border border-[#1b1c1e] px-3 text-[11.5px] font-bold transition-all whitespace-nowrap hover:brightness-105 active:translate-y-px ${
                isPlayingAlarm ? 'text-[#e3ff99]' : 'text-[#18191b]'
              }`}
            >
              {isPlayingAlarm ? (
                <Square className="h-3 w-3 fill-current" />
              ) : (
                <Play className="h-3 w-3 fill-current" />
              )}
              <span>
                {isPlayingAlarm
                  ? locale === 'es'
                    ? 'Detener'
                    : 'Stop'
                  : locale === 'es'
                  ? 'Probar'
                  : 'Play'}
              </span>
              {isPlayingAlarm && (
                <span
                  aria-hidden="true"
                  style={LED_BAR_STYLE}
                  className="absolute inset-x-0 bottom-0 h-[3px]"
                />
              )}
            </button>
          </div>

          {/* Optional Uploader Row (Subtle Charcoal Beveled Controls) */}
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 min-w-0">
              <select
                value={uploadTarget}
                onChange={(e) => setUploadTarget(e.target.value as SoundKey)}
                aria-label={locale === 'es' ? 'Seleccionar sonido a reemplazar' : 'Select sound slot'}
                style={TACTILE_BTN_STYLE}
                className="w-full appearance-none rounded-[3px] border border-[#0b0c0d] py-1.5 pl-2.5 pr-7 text-[11px] font-medium text-[#d5d7dc] focus:border-[#8ed400] focus:outline-none cursor-pointer"
              >
                {SOUND_BUTTONS.map((sb) => (
                  <option key={sb.key} value={sb.key} className="bg-[#232528] text-white">
                    {sb.label[locale]}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#b8bbc2]"
              />
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={TACTILE_BTN_STYLE}
              className="inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-[3px] border border-[#0b0c0d] px-2.5 text-[11px] font-semibold text-[#e6e8ec] transition-all whitespace-nowrap hover:brightness-110 active:translate-y-px"
            >
              <Upload className="h-3 w-3 text-[#b7bcc4]" />
              <span>{locale === 'es' ? 'Reemplazar' : 'Replace'}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,.ogg,.wav,.mp3"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
          {uploadFeedback && (
            <p className="text-[11px] font-medium text-[#a8eb2c]">{uploadFeedback}</p>
          )}
        </div>
      </section>

      {/* Hardware Actions Section */}
      <section>
        <div
          style={SECTION_BAR_STYLE}
          className="flex items-center justify-between border-y border-[#46484b] px-3 py-1"
        >
          <h2 className="text-[11.5px] font-bold tracking-[0.01em] text-[#eceef0] drop-shadow-[0_-1px_0_rgba(0,0,0,0.75)]">
            {locale === 'es' ? 'Control del dispositivo' : 'Device controls'}
          </h2>
          <span className="font-mono-tech text-[10.5px] text-[#a7abb2]">
            {!screenOn
              ? locale === 'es'
                ? 'En espera'
                : 'Sleep'
              : isLocked
              ? locale === 'es'
                ? 'Bloqueado'
                : 'Locked'
              : locale === 'es'
              ? 'Activo'
              : 'Awake'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 bg-[#090a0b] p-2.5">
          <button
            type="button"
            onClick={onToggleLock}
            style={isLocked ? TACTILE_BTN_ACTIVE_STYLE : TACTILE_BTN_STYLE}
            className="relative inline-flex h-[36px] items-center justify-center gap-2 overflow-hidden rounded-[3px] border border-[#0b0c0d] px-2.5 text-[11.5px] font-semibold text-[#f1f2f4] transition-all whitespace-nowrap hover:brightness-110 active:translate-y-px"
          >
            {isLocked ? (
              <Unlock className="h-3.5 w-3.5 text-[#a8eb2c]" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-[#d5d8de]" />
            )}
            <span>
              {isLocked
                ? locale === 'es'
                  ? 'Desbloquear'
                  : 'Unlock'
                : locale === 'es'
                ? 'Bloquear'
                : 'Lock'}
            </span>
            {isLocked && (
              <span
                aria-hidden="true"
                style={LED_AMBER_STYLE}
                className="absolute inset-x-0 bottom-0 h-[3px]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onSimulateNotification}
            style={TACTILE_BTN_STYLE}
            className="relative inline-flex h-[36px] items-center justify-center gap-2 rounded-[3px] border border-[#0b0c0d] px-2.5 text-[11.5px] font-semibold text-[#f1f2f4] transition-all whitespace-nowrap hover:brightness-110 active:translate-y-px"
          >
            <Bell className="h-3.5 w-3.5 text-[#d5d8de]" />
            <span>{locale === 'es' ? 'Probar aviso' : 'Test alert'}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePower}
            style={!screenOn ? TACTILE_BTN_ACTIVE_STYLE : TACTILE_BTN_STYLE}
            className="relative inline-flex h-[36px] items-center justify-center gap-2 overflow-hidden rounded-[3px] border border-[#0b0c0d] px-2.5 text-[11.5px] font-semibold text-[#f1f2f4] transition-all whitespace-nowrap hover:brightness-110 active:translate-y-px"
          >
            <Power className={`h-3.5 w-3.5 ${!screenOn ? 'text-[#9ee60c]' : 'text-[#d5d8de]'}`} />
            <span>
              {screenOn
                ? locale === 'es'
                  ? 'Apagar pantalla'
                  : 'Sleep screen'
                : locale === 'es'
                ? 'Encender'
                : 'Wake'}
            </span>
            {!screenOn && (
              <span
                aria-hidden="true"
                style={LED_AMBER_STYLE}
                className="absolute inset-x-0 bottom-0 h-[3px]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onPlayBoot}
            style={TACTILE_BTN_STYLE}
            className="relative inline-flex h-[36px] items-center justify-center gap-2 rounded-[3px] border border-[#0b0c0d] px-2.5 text-[11.5px] font-semibold text-[#f1f2f4] transition-all whitespace-nowrap hover:brightness-110 active:translate-y-px"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#d5d8de]" />
            <span>{locale === 'es' ? 'Animación boot' : 'Boot anim'}</span>
          </button>
        </div>
      </section>

      {/* Quiet Eclair Hardware Specs Bar */}
      <footer className="border-t border-[#2d2f33] bg-[#141517] px-3 py-2 text-[10.5px] font-mono-tech text-[#8f9296]">
        HTC Passion · Snapdragon 1 GHz · 3.7" AMOLED 480×800
      </footer>
    </aside>
  );
};
