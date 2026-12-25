import React, { useEffect, useRef, useState } from 'react';
import { APPS, LAUNCHER_ASSETS, NEXUS_DRAWER_ICON_SRC } from '../data/nexusData';
import { AppId, DeviceStateSettings, Locale } from '../types';
import {
  formatAnalogAngles,
  formatClockTime,
  formatSpanishDate,
  resolveSwipeTarget,
  TOTAL_HOME_SCREENS,
} from '../utils/nexusLogic';
import { AppIcon } from './AppIcon';
import {
  AnalogClockWidget,
  GoogleSearchWidget,
  PowerControlWidget,
} from './HomeWidgets';

interface HomeScreenProps {
  now: Date;
  screenIndex: number;
  settings: DeviceStateSettings;
  locale: Locale;
  unreadCount: number;
  onChangeScreen: (index: number) => void;
  onDragOffsetChange: (offset: number, dragging: boolean) => void;
  onOpenApp: (id: AppId) => void;
  onOpenDrawer: () => void;
  onToggleSetting: (key: 'wifi' | 'bluetooth' | 'gps' | 'sync') => void;
  onCycleBrightness: () => void;
}

const getApp = (id: AppId) => APPS.find((a) => a.id === id)!;

export const HomeScreen: React.FC<HomeScreenProps> = ({
  now,
  screenIndex,
  settings,
  locale,
  unreadCount,
  onChangeScreen,
  onDragOffsetChange,
  onOpenApp,
  onOpenDrawer,
  onToggleSetting,
  onCycleBrightness,
}) => {
  const dragStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const [dragDeltaPx, setDragDeltaPx] = useState(0);
  const [drawerPressed, setDrawerPressed] = useState(false);
  const drawerTimerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (drawerTimerRef.current !== null) {
        window.clearTimeout(drawerTimerRef.current);
      }
    };
  }, []);

  const handleOpenDrawerClick = () => {
    if (drawerTimerRef.current !== null) {
      window.clearTimeout(drawerTimerRef.current);
    }
    setDrawerPressed(true);
    drawerTimerRef.current = window.setTimeout(() => {
      drawerTimerRef.current = null;
      setDrawerPressed(false);
      onOpenDrawer();
    }, 120);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, active: true };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current?.active || !containerRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const width = containerRef.current.clientWidth || 300;
    setDragDeltaPx(dx);
    const fractional = Math.max(0, Math.min(TOTAL_HOME_SCREENS - 1, screenIndex - dx / width));
    onDragOffsetChange(fractional, true);
  };

  const handlePointerUp = () => {
    if (!dragStartRef.current?.active) return;
    const target = resolveSwipeTarget(screenIndex, dragDeltaPx, 42, TOTAL_HOME_SCREENS);
    dragStartRef.current = null;
    setDragDeltaPx(0);
    onDragOffsetChange(target, false);
    if (target !== screenIndex) {
      onChangeScreen(target);
    }
  };

  const { hours, minutes, period } = formatClockTime(now, false);
  const dateStr = formatSpanishDate(now, locale);
  const angles = formatAnalogAngles(now);

  const renderShortcut = (id: AppId, badge?: number) => {
    const app = getApp(id);
    return (
      <button
        key={id}
        type="button"
        onClick={() => onOpenApp(id)}
        aria-label={app.label[locale]}
        className="group relative flex flex-col items-center gap-1 rounded-md p-1 transition-transform duration-100 active:scale-92 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fb800]"
      >
        <div className="relative">
          <AppIcon app={app} size={44} className="transition-transform group-hover:scale-105" />
          {badge && badge > 0 ? (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#c9342b] px-1 font-mono-tech text-[9px] font-bold text-white shadow">
              {badge}
            </span>
          ) : null}
        </div>
        <span
          className="max-w-[66px] truncate rounded-[3px] px-1 text-[10.5px] font-medium leading-tight text-white"
          style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)' }}
        >
          {app.label[locale]}
        </span>
      </button>
    );
  };

  const trackTranslatePct = -(screenIndex * 100) / TOTAL_HOME_SCREENS;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative flex h-full w-full flex-col overflow-hidden touch-pan-y select-none"
    >
      {/* 5-Pane Android 2.1 Horizontal Launcher Track */}
      <div className="relative flex-1 overflow-hidden">
        <div
          className="flex h-full will-change-transform"
          style={{
            width: `${TOTAL_HOME_SCREENS * 100}%`,
            transform: `translate3d(calc(${trackTranslatePct}% + ${dragDeltaPx}px), 0, 0)`,
            transition: dragStartRef.current?.active
              ? 'none'
              : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Screen 0: Power Control Widget + System Shortcuts */}
          <div className="flex h-full w-1/5 flex-col justify-between px-3 py-4">
            <div className="space-y-3 pt-2">
              <PowerControlWidget
                settings={settings}
                locale={locale}
                onToggleSetting={onToggleSetting}
                onCycleBrightness={onCycleBrightness}
              />
              <p
                className="text-center text-[10px] font-medium text-white/75"
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.9)' }}
              >
                {locale === 'es' ? 'Control de energía' : 'Power Control'}
              </p>
            </div>
            <div className="grid grid-cols-4 gap-1 pb-2">
              {renderShortcut('settings')}
              {renderShortcut('gallery')}
              {renderShortcut('clock')}
              {renderShortcut('music')}
            </div>
          </div>

          {/* Screen 1: Analog Clock Widget + Media */}
          <div className="flex h-full w-1/5 flex-col justify-between px-3 py-4">
            <div className="flex flex-col items-center pt-5">
              <AnalogClockWidget
                angles={angles}
                locale={locale}
                onOpenClock={() => onOpenApp('clock')}
              />
              <span
                className="mt-2.5 text-[11px] font-medium text-white/90"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
              >
                {dateStr}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1 pb-2">
              {renderShortcut('gallery')}
              {renderShortcut('music')}
              {renderShortcut('mail')}
              {renderShortcut('settings')}
            </div>
          </div>

          {/* Screen 2 (CENTER DEFAULT): Google Search Bar + Clock + Uploaded Core Icons */}
          <div className="flex h-full w-1/5 flex-col justify-between px-2.5 pt-3.5 pb-2">
            <div className="space-y-4">
              <GoogleSearchWidget
                locale={locale}
                onOpenSearch={() => onOpenApp('search')}
              />

              {/* Clean Digital Time + Weather Strip */}
              <button
                type="button"
                onClick={() => onOpenApp('clock')}
                className="flex w-full items-baseline justify-between px-1.5 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
              >
                <div className="flex items-baseline gap-1">
                  <span className="font-mono-tech text-[42px] font-normal leading-none tracking-tight">
                    {hours}:{minutes}
                  </span>
                  <span className="text-[13px] font-semibold text-white/85">{period}</span>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-semibold text-white/95">21° · Mountain View</div>
                  <div className="text-[10px] text-white/75">{dateStr}</div>
                </div>
              </button>
            </div>

            {/* Bottom Icon Row using the user's exact uploaded Android 2.1 icons */}
            <div className="grid grid-cols-4 gap-1 pb-2">
              {renderShortcut('contacts')}
              {renderShortcut('messaging', unreadCount)}
              {renderShortcut('search')}
              {renderShortcut('gallery')}
            </div>
          </div>

          {/* Screen 3: Google Services & Android Market */}
          <div className="flex h-full w-1/5 flex-col justify-between px-3 py-5">
            <div className="rounded-[6px] border border-white/15 bg-black/55 p-3 text-white backdrop-blur-[2px] shadow-lg">
              <div className="flex items-center justify-between border-b border-white/15 pb-1.5">
                <span className="text-[11px] font-semibold text-[#b8e044]">Android 2.1 Eclair</span>
                <span className="font-mono-tech text-[10px] text-white/70">ERE27</span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-white/85">
                {locale === 'es'
                  ? 'Desliza entre las 5 pantallas para apreciar el desplazamiento horizontal del fondo.'
                  : 'Swipe across all 5 home screens to experience horizontal wallpaper parallax.'}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-1 pb-2">
              {renderShortcut('market')}
              {renderShortcut('maps')}
              {renderShortcut('mail')}
              {renderShortcut('browser')}
            </div>
          </div>

          {/* Screen 4: Utilities & Uploaded Icon Shortcut */}
          <div className="flex h-full w-1/5 flex-col justify-between px-3 py-5">
            <div className="grid grid-cols-4 gap-1 pt-2">
              {renderShortcut('phone')}
              {renderShortcut('contacts')}
              {renderShortcut('messaging', unreadCount)}
              {renderShortcut('browser')}
            </div>
            <div className="grid grid-cols-4 gap-1 pb-2">
              {renderShortcut('clock')}
              {renderShortcut('gallery')}
              {renderShortcut('settings')}
              <button
                type="button"
                onClick={onOpenDrawer}
                aria-label={locale === 'es' ? 'Abrir todas las aplicaciones' : 'Open all apps'}
                className="group flex flex-col items-center gap-1 rounded-md p-1 transition-transform active:scale-92"
              >
                <img
                  src={NEXUS_DRAWER_ICON_SRC}
                  alt="Apps"
                  width={44}
                  height={44}
                  draggable={false}
                  className="h-[44px] w-[44px] object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)] transition-transform group-hover:scale-105"
                />
                <span
                  className="text-[10.5px] font-medium text-white"
                  style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
                >
                  {locale === 'es' ? 'Apps' : 'Apps'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Authentic Android 2.1 Eclair Bottom Launcher Bar (no app dock shortcuts) */}
      <div className="relative z-20 flex h-[62px] w-full shrink-0 items-center justify-between px-4 pb-1">
        {/* Left screen indicator dots (for screens 0, 1) */}
        <div className="flex w-10 items-center justify-start gap-1.5">
          {[0, 1].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChangeScreen(idx)}
              aria-label={`${locale === 'es' ? 'Ir a pantalla' : 'Go to screen'} ${idx + 1}`}
              className={`h-2 w-2 rounded-full transition-all cursor-pointer ${
                screenIndex === idx
                  ? 'bg-white shadow-[0_0_6px_rgba(255,255,255,0.95)] scale-110'
                  : 'bg-white/35 hover:bg-white/70'
              }`}
            />
          ))}
        </div>

        {/* Center iconic Android 2.1 4x4 App Drawer button (idle grey / pressed amber glow) */}
        <button
          type="button"
          onPointerDown={() => setDrawerPressed(true)}
          onPointerUp={() => {
            if (drawerTimerRef.current === null) setDrawerPressed(false);
          }}
          onPointerLeave={() => {
            if (drawerTimerRef.current === null) setDrawerPressed(false);
          }}
          onPointerCancel={() => {
            if (drawerTimerRef.current === null) setDrawerPressed(false);
          }}
          onClick={handleOpenDrawerClick}
          data-drawer-trigger="true"
          data-pressed={drawerPressed ? 'true' : 'false'}
          aria-label={locale === 'es' ? 'Abrir cajón de aplicaciones' : 'Open app drawer'}
          className="relative flex h-12 w-14 items-center justify-center rounded-md cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fb800]"
        >
          <img
            src={drawerPressed ? LAUNCHER_ASSETS.drawerPressed : LAUNCHER_ASSETS.drawerIdle}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`object-contain select-none pointer-events-none ${
              drawerPressed ? 'h-[36px] w-[40px]' : 'h-[34px] w-[38px]'
            }`}
          />
        </button>

        {/* Right screen indicator dots (for screens 3, 4) */}
        <div className="flex w-10 items-center justify-end gap-1.5">
          {[3, 4].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChangeScreen(idx)}
              aria-label={`${locale === 'es' ? 'Ir a pantalla' : 'Go to screen'} ${idx + 1}`}
              className={`h-2 w-2 rounded-full transition-all cursor-pointer ${
                screenIndex === idx
                  ? 'bg-white shadow-[0_0_6px_rgba(255,255,255,0.95)] scale-110'
                  : 'bg-white/35 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Subtle center home dot indicator */}
      {screenIndex === 2 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white/90 shadow-[0_0_5px_rgba(255,255,255,0.85)]"
        />
      )}
    </div>
  );
};
