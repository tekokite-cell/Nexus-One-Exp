import React from 'react';
import { Bell, Image, Lock, Search, Settings } from 'lucide-react';
import { Locale } from '../types';

interface ContextMenuProps {
  locale: Locale;
  onWallpapers: () => void;
  onSearch: () => void;
  onNotifications: () => void;
  onSettings: () => void;
  onLock: () => void;
  onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  locale,
  onWallpapers,
  onSearch,
  onNotifications,
  onSettings,
  onLock,
  onClose,
}) => {
  const items = [
    {
      label: locale === 'es' ? 'Fondo' : 'Wallpaper',
      icon: <Image className="h-5 w-5" />,
      action: onWallpapers,
    },
    {
      label: locale === 'es' ? 'Buscar' : 'Search',
      icon: <Search className="h-5 w-5" />,
      action: onSearch,
    },
    {
      label: locale === 'es' ? 'Avisos' : 'Alerts',
      icon: <Bell className="h-5 w-5" />,
      action: onNotifications,
    },
    {
      label: locale === 'es' ? 'Ajustes' : 'Settings',
      icon: <Settings className="h-5 w-5" />,
      action: onSettings,
    },
    {
      label: locale === 'es' ? 'Bloquear' : 'Lock',
      icon: <Lock className="h-5 w-5" />,
      action: onLock,
    },
  ];

  return (
    <div
      className="absolute inset-0 z-40 flex items-end bg-black/45"
      onClick={onClose}
      role="dialog"
      aria-label={locale === 'es' ? 'Menú de Android' : 'Android Menu'}
    >
      <div
        className="grid w-full grid-cols-3 border-t border-white/25 bg-[#1b1c1e] text-white shadow-[0_-8px_24px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              item.action();
              onClose();
            }}
            className="flex flex-col items-center justify-center gap-1.5 border border-white/10 py-3.5 text-[11px] font-medium text-white/90 transition-colors hover:bg-[#7fb800]/25 active:bg-[#7fb800]/45"
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={onClose}
          className="flex flex-col items-center justify-center gap-1 border border-white/10 py-3.5 text-[11px] font-medium text-white/60 hover:bg-white/10"
        >
          <span>{locale === 'es' ? 'Cerrar' : 'Close'}</span>
        </button>
      </div>
    </div>
  );
};
