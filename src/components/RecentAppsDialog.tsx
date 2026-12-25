import React, { useEffect, useRef, useState } from 'react';
import { APPS } from '../data/nexusData';
import { AppId, Locale } from '../types';
import { AppIcon } from './AppIcon';

interface RecentAppsDialogProps {
  recentAppIds: AppId[];
  locale: Locale;
  onSelectApp: (id: AppId) => void;
  onClose: () => void;
}

const DIALOG_PANEL_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #4b4c4e 0%, #3d3e40 100%)',
  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
};

const PRESSED_TILE_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #ffbf00 0%, #f5a600 55%, #de8e00 100%)',
  boxShadow: 'inset 0 1px 2px rgba(130, 72, 0, 0.35)',
};

export const RecentAppsDialog: React.FC<RecentAppsDialogProps> = ({
  recentAppIds,
  locale,
  onSelectApp,
  onClose,
}) => {
  const [pressedId, setPressedId] = useState<AppId | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const apps = recentAppIds
    .map((id) => APPS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))
    .slice(0, 6);

  const handleSelect = (id: AppId) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setPressedId(id);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setPressedId(null);
      onSelectApp(id);
    }, 150);
  };

  const gridColsClass =
    apps.length <= 1 ? 'grid-cols-1' : apps.length === 2 ? 'grid-cols-2' : 'grid-cols-3';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'es' ? 'Aplicaciones recientes' : 'Recent apps'}
      onClick={onClose}
      className="absolute inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-[3.5px] p-4 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={DIALOG_PANEL_STYLE}
        className="rounded-[4px] border-[1.5px] border-white/95 p-2"
      >
        {apps.length === 0 ? (
          <div className="px-4 py-5 text-center text-[12px] font-medium text-white/90">
            {locale === 'es' ? 'No hay aplicaciones recientes' : 'No recent apps'}
          </div>
        ) : (
          <div className={`grid ${gridColsClass} gap-1.5`}>
            {apps.map((app) => {
              const isPressed = pressedId === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  data-recent-app={app.id}
                  onPointerDown={() => setPressedId(app.id)}
                  onPointerLeave={() => {
                    if (timerRef.current === null) setPressedId(null);
                  }}
                  onPointerCancel={() => {
                    if (timerRef.current === null) setPressedId(null);
                  }}
                  onClick={() => handleSelect(app.id)}
                  style={isPressed ? PRESSED_TILE_STYLE : undefined}
                  className="flex w-[88px] flex-col items-center justify-center gap-1.5 rounded-[3px] px-2 py-2.5 transition-colors cursor-pointer hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5a600]"
                >
                  <AppIcon app={app} size={46} />
                  <span
                    className={`w-full truncate text-center text-[12.5px] font-medium leading-tight ${
                      isPressed
                        ? 'text-black'
                        : 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]'
                    }`}
                  >
                    {app.label[locale]}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
