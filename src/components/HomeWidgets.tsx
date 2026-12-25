import React from 'react';
import { DeviceStateSettings, Locale } from '../types';

interface PowerControlWidgetProps {
  settings: DeviceStateSettings;
  locale: Locale;
  onToggleSetting: (key: 'wifi' | 'bluetooth' | 'gps' | 'sync') => void;
  onCycleBrightness: () => void;
}

/**
 * Custom-drawn Android 2.1 Eclair Power Control Widget.
 * Modeled after the Nexus One graphite 5-segment toggle bar with bottom lime LED strips.
 */
export const PowerControlWidget: React.FC<PowerControlWidgetProps> = ({
  settings,
  locale,
  onToggleSetting,
  onCycleBrightness,
}) => {
  const items: {
    id: 'wifi' | 'bt' | 'gps' | 'sync' | 'brightness';
    label: string;
    state: 'on' | 'mid' | 'off';
    onClick: () => void;
    icon: (color: string) => React.ReactNode;
  }[] = [
    {
      id: 'wifi',
      label: 'Wi-Fi',
      state: settings.wifi ? 'on' : 'off',
      onClick: () => onToggleSetting('wifi'),
      icon: (color) => (
        <svg viewBox="0 0 36 36" className="h-[30px] w-[30px]" aria-hidden="true">
          <path
            d="M5.5 14.5 C12.5 8 23.5 8 30.5 14.5"
            fill="none"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="butt"
          />
          <path
            d="M9.5 19.2 C14.5 14.5 21.5 14.5 26.5 19.2"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="butt"
          />
          <path
            d="M13.5 23.6 C16.2 21 19.8 21 22.5 23.6"
            fill="none"
            stroke={color}
            strokeWidth="2.8"
            strokeLinecap="butt"
          />
          <circle cx="18" cy="27.8" r="3" fill={color} />
        </svg>
      ),
    },
    {
      id: 'bt',
      label: 'BT',
      state: settings.bluetooth ? 'on' : 'off',
      onClick: () => onToggleSetting('bluetooth'),
      icon: (color) => (
        <svg viewBox="0 0 36 36" className="h-[30px] w-[30px]" aria-hidden="true">
          <defs>
            <mask id="n1-bt-cutout">
              <rect x="0" y="0" width="36" height="36" fill="#fff" />
              <path
                d="M17.2 8.2 L17.2 27.8 L23.5 22.6 L12.5 13.6 M12.5 22.4 L23.5 13.4 L17.2 8.2"
                fill="none"
                stroke="#000"
                strokeWidth="2.1"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </mask>
          </defs>
          <rect
            x="9.5"
            y="5.5"
            width="17"
            height="25"
            rx="8.5"
            fill={color}
            mask="url(#n1-bt-cutout)"
          />
        </svg>
      ),
    },
    {
      id: 'gps',
      label: 'GPS',
      state: settings.gps ? 'on' : 'off',
      onClick: () => onToggleSetting('gps'),
      icon: (color) => (
        <svg viewBox="0 0 36 36" className="h-[30px] w-[30px]" aria-hidden="true">
          {/* Dish cup tilted toward upper-right */}
          <path
            d="M8.5 12.2 C6.2 17 7.8 23.2 12.4 26.8 C16.2 29.8 21.3 29.8 25.1 26.8 Z"
            fill={color}
          />
          {/* Feed needle & tip */}
          <line x1="16.2" y1="19.8" x2="21.2" y2="14.6" stroke={color} strokeWidth="2.1" />
          <circle cx="21.4" cy="14.4" r="1.4" fill={color} />
          {/* Two broadcast signal arcs */}
          <path
            d="M21 10.6 C24.6 10.6 27 13 27 16.6"
            fill="none"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M21 6.2 C27.2 6.2 31.2 10.2 31.2 16.6"
            fill="none"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      id: 'sync',
      label: 'Sync',
      state: settings.sync ? 'on' : 'off',
      onClick: () => onToggleSetting('sync'),
      icon: (color) => (
        <svg viewBox="0 0 36 36" className="h-[30px] w-[30px]" aria-hidden="true">
          <defs>
            <mask id="n1-sync-cutout">
              <rect x="0" y="0" width="36" height="36" fill="#fff" />
              {/* Upper-right rotating arrow cutout */}
              <path
                d="M11.6 17.4 A6.8 6.8 0 0 1 22.8 12.8"
                fill="none"
                stroke="#000"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <polygon points="24.9,14.8 19.6,14.5 23.6,9.8" fill="#000" />
              {/* Lower-left rotating arrow cutout */}
              <path
                d="M24.4 18.6 A6.8 6.8 0 0 1 13.2 23.2"
                fill="none"
                stroke="#000"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <polygon points="11.1,21.2 16.4,21.5 12.4,26.2" fill="#000" />
            </mask>
          </defs>
          <circle cx="18" cy="18" r="12.2" fill={color} mask="url(#n1-sync-cutout)" />
        </svg>
      ),
    },
    {
      id: 'brightness',
      label: locale === 'es' ? 'Luz' : 'Dim',
      state: settings.brightness === 2 ? 'on' : settings.brightness === 1 ? 'mid' : 'off',
      onClick: onCycleBrightness,
      icon: (color) => (
        <svg viewBox="0 0 36 36" className="h-[30px] w-[30px]" aria-hidden="true">
          {/* 12 sunburst rays */}
          {Array.from({ length: 12 }).map((_, i) => (
            <rect
              key={i}
              x="16.9"
              y="3.8"
              width="2.2"
              height="4.4"
              rx="1.1"
              fill={color}
              transform={`rotate(${i * 30} 18 18)`}
            />
          ))}
          {/* Outer circle ring */}
          <circle cx="18" cy="18" r="6.8" fill="none" stroke={color} strokeWidth="2.1" />
          {/* Right half-filled contrast disc */}
          <path d="M18 11.2 A6.8 6.8 0 0 1 18 24.8 Z" fill={color} />
        </svg>
      ),
    },
  ];

  return (
    <div
      className="relative overflow-hidden rounded-[7px] border border-black/80"
      style={{
        background:
          'radial-gradient(ellipse 95% 120% at 50% 8%, #5a5d60 0%, #36383a 48%, #1e1f21 88%, #141517 100%)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.85), 0 4px 12px rgba(0,0,0,0.72)',
      }}
    >
      <div className="grid grid-cols-5">
        {items.map((item, idx) => {
          const iconColor =
            item.state === 'on'
              ? '#f7f8f8'
              : item.state === 'mid'
              ? '#b4b7b9'
              : '#7c7e81';

          const isFirst = idx === 0;
          const isLast = idx === items.length - 1;

          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-label={`${item.label} ${
                item.state === 'on'
                  ? 'activo'
                  : item.state === 'mid'
                  ? 'medio'
                  : 'inactivo'
              }`}
              className="group relative flex h-[74px] flex-col items-center justify-between pt-3 transition-colors hover:bg-white/[0.06] active:bg-white/[0.1]"
            >
              {/* Subtle vertical bevel divider matching Android 2.1 hardware sheen */}
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-[10px] left-0 w-px"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.06) 55%, rgba(0,0,0,0.35) 100%)',
                  }}
                />
              )}

              {/* Icon slot */}
              <span className="flex flex-1 items-center justify-center transition-transform group-active:scale-92">
                {item.icon(iconColor)}
              </span>

              {/* Bottom lime LED status bar */}
              <span
                className={`relative block h-[9px] w-full overflow-hidden border-t border-black/55 ${
                  isFirst ? 'rounded-bl-[6px]' : isLast ? 'rounded-br-[6px]' : ''
                }`}
              >
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-10 w-px bg-black/70"
                  />
                )}
                {item.state === 'on' && (
                  <span
                    className="block h-full w-full"
                    style={{
                      background:
                        'linear-gradient(180deg, #98cc1a 0%, #86be11 45%, #5c8a08 100%)',
                      boxShadow:
                        'inset 0 1px 0 rgba(235,255,155,0.65), 0 -2px 8px rgba(154,218,22,0.55)',
                    }}
                  />
                )}
                {item.state === 'mid' && (
                  <span
                    className="block h-full w-full"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(138,186,24,0.62) 0%, rgba(86,120,10,0.42) 100%)',
                      boxShadow: 'inset 0 1px 0 rgba(200,235,120,0.25)',
                    }}
                  />
                )}
                {item.state === 'off' && (
                  <span
                    className="block h-full w-full"
                    style={{
                      background:
                        'linear-gradient(180deg, #434547 0%, #313335 65%, #232527 100%)',
                    }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface AnalogClockWidgetProps {
  angles: { hourDeg: number; minuteDeg: number };
  locale: Locale;
  onOpenClock: () => void;
}

/**
 * Custom-drawn Android 2.1 Eclair Nexus One Analog Clock Widget.
 * Matte dark graphite dial, 12 raised dot markers, and overlapping lime-green flat bar hands.
 */
export const AnalogClockWidget: React.FC<AnalogClockWidgetProps> = ({
  angles,
  locale,
  onOpenClock,
}) => {
  return (
    <button
      type="button"
      onClick={onOpenClock}
      aria-label={locale === 'es' ? 'Abrir Reloj' : 'Open Clock'}
      className="relative h-[138px] w-[138px] rounded-full transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#9ad420]"
      style={{
        filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.72))',
      }}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
        <defs>
          {/* Matte graphite radial dial gradient lit from top-center */}
          <radialGradient id="n1-clock-face" cx="48%" cy="22%" r="78%">
            <stop offset="0%" stopColor="#4f5154" />
            <stop offset="42%" stopColor="#2c2e30" />
            <stop offset="86%" stopColor="#1c1d1f" />
            <stop offset="100%" stopColor="#131416" />
          </radialGradient>

          {/* Subtle concave/convex sheen for hour marker dots */}
          <radialGradient id="n1-clock-dot" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#727477" />
            <stop offset="65%" stopColor="#4d4f52" />
            <stop offset="100%" stopColor="#2f3133" />
          </radialGradient>

          {/* Crisp lime-green hand fill */}
          <linearGradient id="n1-hand-green" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8ec213" />
            <stop offset="35%" stopColor="#a7de22" />
            <stop offset="100%" stopColor="#84b810" />
          </linearGradient>

          <filter id="n1-hand-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1.4" stdDeviation="1.4" floodColor="#000" floodOpacity="0.65" />
          </filter>

          <filter id="n1-dot-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1.1" stdDeviation="0.8" floodColor="#000" floodOpacity="0.85" />
          </filter>
        </defs>

        {/* Outer matte charcoal dial disc (no bright metal bezel) */}
        <circle cx="60" cy="60" r="56" fill="url(#n1-clock-face)" />
        {/* Very subtle top edge light catch */}
        <circle
          cx="60"
          cy="60"
          r="55.3"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="0.9"
        />

        {/* 12 raised circular hour dots */}
        <g filter="url(#n1-dot-shadow)">
          {Array.from({ length: 12 }).map((_, i) => {
            const rad = ((i * 30 - 90) * Math.PI) / 180;
            const cx = 60 + Math.cos(rad) * 44.5;
            const cy = 60 + Math.sin(rad) * 44.5;
            return <circle key={i} cx={cx} cy={cy} r="2.75" fill="url(#n1-clock-dot)" />;
          })}
        </g>

        {/* Hour hand: wider flat rectangle with counterweight tail */}
        <g transform={`rotate(${angles.hourDeg} 60 60)`} filter="url(#n1-hand-shadow)">
          <rect
            x="56.9"
            y="29"
            width="6.2"
            height="40"
            rx="0.6"
            fill="url(#n1-hand-green)"
            stroke="#597d06"
            strokeWidth="0.45"
          />
        </g>

        {/* Minute hand: longer, slightly slimmer flat rectangle layered above */}
        <g transform={`rotate(${angles.minuteDeg} 60 60)`} filter="url(#n1-hand-shadow)">
          <rect
            x="57.4"
            y="14"
            width="5.2"
            height="56"
            rx="0.6"
            fill="url(#n1-hand-green)"
            stroke="#597d06"
            strokeWidth="0.45"
          />
        </g>
      </svg>
    </button>
  );
};

interface GoogleSearchWidgetProps {
  locale: Locale;
  onOpenSearch: () => void;
}

/**
 * Custom-drawn Android 2.1 Eclair Google Search Widget.
 * Metallic white rounded frame, recessed search box with serif grey "Google" wordmark
 * and magnifying glass, plus a separate glossy silver Voice Search mic button.
 */
export const GoogleSearchWidget: React.FC<GoogleSearchWidgetProps> = ({
  locale,
  onOpenSearch,
}) => {
  return (
    <div
      className="flex h-[54px] w-full items-stretch gap-[4px] rounded-[7px] p-[4px]"
      style={{
        background: 'linear-gradient(180deg, #fcfcfd 0%, #eff0f2 52%, #dcdedf 100%)',
        border: '1px solid #aeb1b5',
        boxShadow:
          'inset 0 1px 0 #ffffff, inset 0 -1px 0 rgba(0,0,0,0.08), 0 3px 9px rgba(0,0,0,0.62)',
      }}
    >
      {/* Left recessed search input box */}
      <button
        type="button"
        onClick={onOpenSearch}
        aria-label={locale === 'es' ? 'Buscar con Google' : 'Search with Google'}
        className="flex flex-1 items-center justify-between rounded-[5px] px-2.5 text-left transition-colors hover:brightness-[0.98] active:brightness-95"
        style={{
          background:
            'linear-gradient(180deg, #e1e2e4 0%, #f5f6f7 22%, #fbfcfc 75%, #f0f1f2 100%)',
          border: '1px solid #96999d',
          boxShadow:
            'inset 0 2px 3px rgba(0,0,0,0.28), inset 1px 0 2px rgba(0,0,0,0.12), inset -1px 0 2px rgba(0,0,0,0.1)',
        }}
      >
        <span
          className="text-[21px] font-normal leading-none tracking-[-0.02em] text-[#8d8f92]"
          style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
        >
          Google
        </span>

        {/* Grey magnifying glass icon */}
        <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] shrink-0" aria-hidden="true">
          <circle
            cx="10.2"
            cy="10.2"
            r="6.2"
            fill="none"
            stroke="#b5b7ba"
            strokeWidth="2.8"
          />
          <line
            x1="14.9"
            y1="14.9"
            x2="20.4"
            y2="20.4"
            stroke="#b5b7ba"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Right glossy silver voice search microphone button */}
      <button
        type="button"
        onClick={onOpenSearch}
        aria-label={locale === 'es' ? 'Búsqueda por voz' : 'Voice search'}
        className="flex w-[48px] shrink-0 items-center justify-center rounded-[5px] transition-transform active:scale-[0.96] active:brightness-95"
        style={{
          background: 'linear-gradient(180deg, #ffffff 0%, #f4f5f6 52%, #dfe1e3 100%)',
          border: '1px solid #bfc2c6',
          boxShadow:
            'inset 0 1px 0 #ffffff, inset 0 -1px 0 rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.15)',
        }}
      >
        <svg viewBox="0 0 28 28" className="h-[26px] w-[26px]" aria-hidden="true">
          <defs>
            <linearGradient id="n1-mic-body" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6c6e71" />
              <stop offset="45%" stopColor="#9c9fa2" />
              <stop offset="100%" stopColor="#636568" />
            </linearGradient>
          </defs>
          {/* Capsule mic head */}
          <rect x="10.2" y="3.8" width="7.6" height="12.6" rx="3.8" fill="url(#n1-mic-body)" />
          {/* U cradle */}
          <path
            d="M7.6 12.6 C7.6 17 10.4 19.6 14 19.6 C17.6 19.6 20.4 17 20.4 12.6"
            fill="none"
            stroke="#737578"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Stem & base */}
          <line x1="14" y1="19.6" x2="14" y2="23.2" stroke="#6f7174" strokeWidth="2.2" />
          <line
            x1="10.2"
            y1="23.2"
            x2="17.8"
            y2="23.2"
            stroke="#6f7174"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
};
