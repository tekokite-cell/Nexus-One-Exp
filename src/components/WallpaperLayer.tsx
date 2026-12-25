import React, { useEffect, useMemo, useRef } from 'react';
import { WallpaperConfig } from '../types';
import { calculateParallaxOffset, TOTAL_HOME_SCREENS } from '../utils/nexusLogic';

interface WallpaperLayerProps {
  wallpaper: WallpaperConfig;
  screenOffset: number; // Fractional index 0..4 during drag, integer when settled
  isDragging: boolean;
  liveEnabled: boolean;
  audioPulse: number; // 0..1 audio reaction pulse
  containerWidth: number;
  containerHeight: number;
  dimmed?: boolean;
}

const NEXUS_TRAILS = [
  { top: '18%', color: 'rgba(235,66,52,0.55)', dur: '5.5s', delay: '0s', dir: 'h' as const },
  { top: '42%', color: 'rgba(66,133,244,0.55)', dur: '6.8s', delay: '1.3s', dir: 'h' as const },
  { top: '67%', color: 'rgba(52,199,89,0.5)', dur: '5.9s', delay: '2.6s', dir: 'h' as const },
  { top: '82%', color: 'rgba(251,188,5,0.55)', dur: '7.2s', delay: '0.7s', dir: 'h' as const },
  { left: '26%', color: 'rgba(52,199,89,0.45)', dur: '6.4s', delay: '1.8s', dir: 'v' as const },
  { left: '61%', color: 'rgba(251,188,5,0.45)', dur: '7.6s', delay: '0.3s', dir: 'v' as const },
  { left: '78%', color: 'rgba(66,133,244,0.45)', dur: '6.1s', delay: '3.1s', dir: 'v' as const },
];

const FIREFLIES = [
  { left: '14%', top: '68%', dur: '4.4s', delay: '0s' },
  { left: '29%', top: '54%', dur: '5.2s', delay: '1.1s' },
  { left: '44%', top: '72%', dur: '4.8s', delay: '2.2s' },
  { left: '58%', top: '60%', dur: '5.8s', delay: '0.5s' },
  { left: '73%', top: '66%', dur: '4.1s', delay: '1.7s' },
  { left: '84%', top: '52%', dur: '5.5s', delay: '2.9s' },
];

export const WallpaperLayer: React.FC<WallpaperLayerProps> = ({
  wallpaper,
  screenOffset,
  isDragging,
  liveEnabled,
  audioPulse,
  containerWidth,
  containerHeight,
  dimmed = false,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  const parallax = useMemo(
    () =>
      calculateParallaxOffset(
        screenOffset,
        TOTAL_HOME_SCREENS,
        containerWidth,
        containerHeight,
        wallpaper.naturalWidth,
        wallpaper.naturalHeight,
        wallpaper.zoom ?? 1
      ),
    [screenOffset, containerWidth, containerHeight, wallpaper]
  );

  // Respect the "Animación de fondo en vivo" toggle smoothly for video wallpapers
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !wallpaper.videoSrc) return;
    if (liveEnabled) {
      vid.play().catch(() => {
        // Ignore autoplay restrictions gracefully
      });
    } else {
      vid.pause();
    }
  }, [liveEnabled, wallpaper.videoSrc]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0b0c10]"
      data-testid="wallpaper-layer"
      data-wallpaper-id={wallpaper.id}
      data-translate-x={parallax.translateX}
      data-translate-y={parallax.translateY}
    >
      {/* Moving horizontal wallpaper strip (zoomed when wallpaper.zoom > 1 for full parallax travel) */}
      <div
        className="absolute top-0 left-0 will-change-transform"
        style={{
          width: `${parallax.renderedWidth}px`,
          height: `${parallax.renderedHeight}px`,
          transform: `translate3d(${parallax.translateX}px, ${parallax.translateY}px, 0)`,
          transition: isDragging ? 'none' : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {wallpaper.videoSrc ? (
          <video
            ref={videoRef}
            src={wallpaper.videoSrc}
            poster={wallpaper.src}
            autoPlay={liveEnabled}
            loop
            muted
            playsInline
            preload="auto"
            aria-label={wallpaper.name.es}
            className="h-full w-full object-cover select-none"
          />
        ) : (
          <img
            src={wallpaper.src}
            alt={wallpaper.name.es}
            draggable={false}
            referrerPolicy="no-referrer"
            className="h-full w-full object-fill select-none"
          />
        )}

        {/* Fallback synthetic live trails only if no real videoSrc is attached */}
        {liveEnabled && wallpaper.liveEffect === 'nexus' && !wallpaper.videoSrc && (
          <div className="absolute inset-0 overflow-hidden mix-blend-screen">
            {NEXUS_TRAILS.map((t, i) =>
              t.dir === 'h' ? (
                <div
                  key={i}
                  className="absolute h-[3px] w-24 rounded-full blur-[1px]"
                  style={{
                    top: t.top,
                    left: 0,
                    background: `linear-gradient(90deg, transparent, ${t.color}, #fff)`,
                    animation: `liveTrailMove ${t.dur} linear ${t.delay} infinite`,
                  }}
                />
              ) : (
                <div
                  key={i}
                  className="absolute w-[3px] h-24 rounded-full blur-[1px]"
                  style={{
                    left: t.left,
                    top: 0,
                    background: `linear-gradient(180deg, transparent, ${t.color}, #fff)`,
                    animation: `liveTrailVert ${t.dur} linear ${t.delay} infinite`,
                  }}
                />
              )
            )}
          </div>
        )}

        {liveEnabled && wallpaper.liveEffect === 'grass' && (
          <div className="absolute inset-0 overflow-hidden">
            {FIREFLIES.map((f, i) => (
              <span
                key={i}
                className="absolute h-1.5 w-1.5 rounded-full bg-[#dfff96] shadow-[0_0_8px_2px_rgba(200,255,100,0.65)]"
                style={{
                  left: f.left,
                  top: f.top,
                  animation: `fireflyFloat ${f.dur} ease-in-out ${f.delay} infinite`,
                }}
              />
            ))}
          </div>
        )}

        {liveEnabled && wallpaper.liveEffect === 'vumeter' && (
          <div className="absolute inset-0 overflow-hidden">
            {/* Green bottom tube glow reacts to audio engine events */}
            <div
              className="absolute left-[40%] bottom-[13%] h-[11%] w-[28%] rounded-full bg-[#4dff88]/40 blur-xl transition-opacity duration-150"
              style={{ opacity: 0.25 + audioPulse * 0.75 }}
            />
            {/* Red PEAK LED indicator lights up on loud chimes */}
            <div
              className="absolute right-[18.3%] top-[41.2%] h-[3.2%] w-[2.6%] rounded-full bg-[#ff3b30] blur-[2px] transition-opacity duration-100"
              style={{ opacity: audioPulse > 0.55 ? 0.95 : 0.08 }}
            />
          </div>
        )}
      </div>

      {/* Subtle darkening when app drawer or modal overlays are open */}
      <div
        className={`absolute inset-0 bg-black transition-opacity duration-200 ${
          dimmed ? 'opacity-60' : 'opacity-0'
        }`}
      />
    </div>
  );
};
