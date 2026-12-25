import React, { useEffect, useRef, useState } from 'react';
import { FRAME_GEOMETRY, NEXUS_FRAME_SRC } from '../data/nexusData';
import { Locale } from '../types';

export type HardwareButton = 'back' | 'menu' | 'home' | 'search' | 'trackball';

interface NexusFrameProps {
  children: React.ReactNode;
  locale: Locale;
  hasUnreadNotification: boolean;
  screenOn: boolean;
  onHardwarePress: (btn: HardwareButton) => void;
  onHomeLongPress?: () => void;
  backlightActive?: boolean;
}

export const NexusFrame: React.FC<NexusFrameProps> = ({
  children,
  locale,
  hasUnreadNotification,
  screenOn,
  onHardwarePress,
  onHomeLongPress,
  backlightActive = true,
}) => {
  const [pressed, setPressed] = useState<HardwareButton | null>(null);
  const homeLongPressTimerRef = useRef<number | null>(null);
  const homeLongPressFiredRef = useRef(false);

  useEffect(() => {
    return () => {
      if (homeLongPressTimerRef.current !== null) {
        window.clearTimeout(homeLongPressTimerRef.current);
      }
    };
  }, []);

  const clearHomeTimer = () => {
    if (homeLongPressTimerRef.current !== null) {
      window.clearTimeout(homeLongPressTimerRef.current);
      homeLongPressTimerRef.current = null;
    }
  };

  const handlePress = (btn: HardwareButton) => {
    setPressed(btn);
    onHardwarePress(btn);
    window.setTimeout(() => setPressed(null), 160);
  };

  const labels: Record<HardwareButton, string> =
    locale === 'es'
      ? {
          back: 'Botón físico Atrás',
          menu: 'Botón físico Menú',
          home: 'Botón físico Inicio',
          search: 'Botón físico Buscar',
          trackball: 'Trackball óptico del Nexus One',
        }
      : {
          back: 'Hardware Back button',
          menu: 'Hardware Menu button',
          home: 'Hardware Home button',
          search: 'Hardware Search button',
          trackball: 'Nexus One trackball',
        };

  return (
    <div
      className="relative mx-auto select-none w-full max-w-[350px] sm:max-w-[390px] lg:w-auto lg:max-w-[420px] lg:h-[min(820px,calc(100vh-56px))]"
      style={{
        aspectRatio: `${FRAME_GEOMETRY.imageWidth} / ${FRAME_GEOMETRY.imageHeight}`,
      }}
    >
      {/* Subtle grounded shadow behind hardware chassis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-4 bottom-0 top-6 rounded-[48px] bg-black/65 blur-2xl"
      />

      {/* Uploaded Nexus One Hardware Frame */}
      <img
        src={NEXUS_FRAME_SRC}
        alt="Google Nexus One hardware frame"
        draggable={false}
        referrerPolicy="no-referrer"
        className="relative z-10 h-full w-full object-contain pointer-events-none drop-shadow-[0_24px_40px_rgba(0,0,0,0.75)]"
      />

      {/* Exact WVGA-proportioned screen cutout inside chassis */}
      <div
        data-testid="nexus-screen"
        className="absolute z-20 overflow-hidden bg-[#0a0a0c]"
        style={{
          left: `${FRAME_GEOMETRY.screen.leftPct}%`,
          top: `${FRAME_GEOMETRY.screen.topPct}%`,
          width: `${FRAME_GEOMETRY.screen.widthPct}%`,
          height: `${FRAME_GEOMETRY.screen.heightPct}%`,
          borderRadius: '2px',
          boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.9)',
        }}
      >
        <div
          className={`relative h-full w-full transition-opacity duration-300 ${
            screenOn ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {children}
        </div>
        {!screenOn && (
          <div className="absolute inset-0 bg-[#050506] flex items-center justify-center">
            <button
              type="button"
              onClick={() => onHardwarePress('home')}
              aria-label={locale === 'es' ? 'Encender pantalla' : 'Wake screen'}
              className="h-full w-full cursor-pointer"
            />
          </div>
        )}
        {/* Subtle AMOLED glass specular reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.045] via-transparent to-transparent"
        />
      </div>

      {/* Capacitive Hardware Buttons Row (Back / Menu / Home / Search) */}
      {(
        [
          { id: 'back', left: FRAME_GEOMETRY.buttons.back.centerXPct },
          { id: 'menu', left: FRAME_GEOMETRY.buttons.menu.centerXPct },
          { id: 'home', left: FRAME_GEOMETRY.buttons.home.centerXPct },
          { id: 'search', left: FRAME_GEOMETRY.buttons.search.centerXPct },
        ] as const
      ).map((btn) => {
        const isPressed = pressed === btn.id;
        const isHome = btn.id === 'home';
        return (
          <button
            key={btn.id}
            type="button"
            aria-label={labels[btn.id]}
            title={labels[btn.id]}
            onContextMenu={isHome ? (e) => e.preventDefault() : undefined}
            onPointerDown={
              isHome && onHomeLongPress
                ? () => {
                    clearHomeTimer();
                    homeLongPressFiredRef.current = false;
                    setPressed('home');
                    homeLongPressTimerRef.current = window.setTimeout(() => {
                      homeLongPressTimerRef.current = null;
                      homeLongPressFiredRef.current = true;
                      onHomeLongPress();
                    }, 520);
                  }
                : undefined
            }
            onPointerUp={
              isHome
                ? () => {
                    clearHomeTimer();
                    window.setTimeout(() => setPressed(null), 120);
                  }
                : undefined
            }
            onPointerLeave={
              isHome
                ? () => {
                    clearHomeTimer();
                    setPressed(null);
                  }
                : undefined
            }
            onPointerCancel={
              isHome
                ? () => {
                    clearHomeTimer();
                    setPressed(null);
                  }
                : undefined
            }
            onClick={() => {
              if (isHome && homeLongPressFiredRef.current) {
                homeLongPressFiredRef.current = false;
                return;
              }
              handlePress(btn.id);
            }}
            className="absolute z-30 -translate-x-1/2 rounded-full transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fb800]"
            style={{
              left: `${btn.left}%`,
              top: `${FRAME_GEOMETRY.capacitiveRowTopPct - 0.8}%`,
              width: '17%',
              height: `${FRAME_GEOMETRY.capacitiveRowHeightPct + 1.8}%`,
              background: isPressed
                ? 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 65%, transparent 100%)'
                : backlightActive && screenOn
                ? 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)'
                : 'transparent',
            }}
          />
        );
      })}

      {/* Iconic Nexus One Glowing Pearl Trackball */}
      <button
        type="button"
        aria-label={labels.trackball}
        title={labels.trackball}
        onClick={() => handlePress('trackball')}
        className={`absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-100 active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fb800] ${
          hasUnreadNotification && screenOn
            ? 'animate-trackball-green'
            : pressed === 'trackball'
            ? 'shadow-[0_0_18px_6px_rgba(255,255,255,0.95)] bg-white/40'
            : 'hover:bg-white/10'
        }`}
        style={{
          left: `${FRAME_GEOMETRY.trackball.centerXPct}%`,
          top: `${FRAME_GEOMETRY.trackball.centerYPct}%`,
          width: `${FRAME_GEOMETRY.trackball.sizePct}%`,
          aspectRatio: '1 / 1',
        }}
      />
    </div>
  );
};
