import React from 'react';
import { Bluetooth, VolumeX, Wifi } from 'lucide-react';
import { STATUS_BAR_ASSETS } from '../data/nexusData';
import { Locale } from '../types';
import { formatClockTime } from '../utils/nexusLogic';

interface StatusBarProps {
  now: Date;
  wifi: boolean;
  bluetooth: boolean;
  silentMode: boolean;
  hasUnreadMessage: boolean;
  alarmEnabled?: boolean;
  hasUsb?: boolean;
  use24Hour?: boolean;
  locale: Locale;
  onOpenShade: () => void;
}

function SpriteIcon({
  region,
  height,
  className = '',
}: {
  region: { x: number; y: number; w: number; h: number };
  height: number;
  className?: string;
}) {
  const width = (region.w / region.h) * height;
  return (
    <svg
      viewBox={`${region.x} ${region.y} ${region.w} ${region.h}`}
      width={width}
      height={height}
      aria-hidden="true"
      className={`block shrink-0 ${className}`}
    >
      <image
        href={STATUS_BAR_ASSETS.sprite}
        x={0}
        y={0}
        width={STATUS_BAR_ASSETS.width}
        height={STATUS_BAR_ASSETS.height}
      />
    </svg>
  );
}

export const StatusBar: React.FC<StatusBarProps> = ({
  now,
  wifi,
  bluetooth,
  silentMode,
  hasUnreadMessage,
  alarmEnabled = false,
  hasUsb = true,
  use24Hour = true,
  locale,
  onOpenShade,
}) => {
  const { full } = formatClockTime(now, use24Hour);

  return (
    <button
      type="button"
      onClick={onOpenShade}
      aria-label={locale === 'es' ? 'Abrir barra de notificaciones' : 'Open notification shade'}
      className="relative z-40 flex h-[22px] w-full shrink-0 items-center justify-between px-1.5 text-[11px] font-semibold tracking-tight text-white/95 cursor-pointer select-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#7fb800]"
      style={{
        background: 'linear-gradient(180deg, #f3f3f5 0%, #dcdde0 48%, #c0c2c6 52%, #a2a5aa 100%)',
        color: '#141517',
        borderBottom: '1px solid #424448',
      }}
    >
      {/* Left notification icons (authentic Eclair grey status bar style!) */}
      <div className="flex items-center gap-1.5">
        {hasUnreadMessage && (
          <span
            title={locale === 'es' ? 'Nuevo mensaje' : 'New message'}
            className="inline-flex h-[13px] w-[15px] items-center justify-center rounded-[2px] bg-[#2a2c30] text-[9px] font-bold text-white shadow-inner"
          >
            ☺
          </span>
        )}
        {hasUsb && (
          <span
            title="USB"
            className="font-mono-tech text-[9px] font-bold tracking-tighter text-[#2c2e33] border border-[#4a4d54]/60 px-0.5 leading-none rounded-[2px]"
          >
            USB
          </span>
        )}
      </div>

      {/* Right system icons using uploaded authentic Android 2.1 sprite strip */}
      <div className="flex items-center gap-1">
        {silentMode && <VolumeX className="h-[13px] w-[13px] text-[#26282c]" strokeWidth={2.4} />}
        {bluetooth && <Bluetooth className="h-[13px] w-[13px] text-[#1a5ab0]" strokeWidth={2.4} />}
        {wifi && <Wifi className="h-[13px] w-[13px] text-[#26282c]" strokeWidth={2.4} />}

        <SpriteIcon region={STATUS_BAR_ASSETS.regions.data3g} height={15} />
        <SpriteIcon region={STATUS_BAR_ASSETS.regions.signal} height={15} />
        <SpriteIcon region={STATUS_BAR_ASSETS.regions.battery} height={11.5} className="mx-[1px]" />
        {alarmEnabled && (
          <SpriteIcon region={STATUS_BAR_ASSETS.regions.alarm} height={15} />
        )}

        <span
          className="ml-0.5 text-[12px] font-bold leading-none tracking-tight text-[#0d0e10]"
          style={{
            fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
          }}
        >
          {full}
        </span>
      </div>
    </button>
  );
};
