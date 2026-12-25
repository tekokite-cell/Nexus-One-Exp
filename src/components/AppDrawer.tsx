import React, { useEffect, useRef, useState } from 'react';
import { APPS, LAUNCHER_ASSETS } from '../data/nexusData';
import { AppId, Locale } from '../types';
import { AppIcon } from './AppIcon';

interface AppDrawerProps {
  locale: Locale;
  onOpenApp: (id: AppId) => void;
  onClose: () => void;
}

export const AppDrawer: React.FC<AppDrawerProps> = ({ locale, onOpenApp, onClose }) => {
  const drawerApps = APPS.filter((a) => a.showInDrawer);
  const [homePressed, setHomePressed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCloseClick = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setHomePressed(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setHomePressed(false);
      onClose();
    }, 120);
  };

  return (
    <div
      className="animate-drawer-in absolute inset-0 z-30 flex flex-col justify-between bg-black/82 backdrop-blur-[2px]"
      role="dialog"
      aria-label={locale === 'es' ? 'Cajón de aplicaciones' : 'App drawer'}
    >
      {/* Top 3D curve fade */}
      <div className="h-4 w-full bg-gradient-to-b from-black/90 to-transparent shrink-0" />

      {/* 4-column Eclair Launcher2 App Grid */}
      <div className="flex-1 overflow-y-auto px-3 py-2 no-scrollbar">
        <div className="grid grid-cols-4 gap-y-5 gap-x-1">
          {drawerApps.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => onOpenApp(app.id)}
              className="group flex flex-col items-center gap-1.5 rounded-md py-1.5 transition-transform active:scale-90 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fb800]"
            >
              <AppIcon app={app} size={46} className="transition-transform group-hover:scale-105" />
              <span className="max-w-[66px] truncate text-[10.5px] font-medium text-white/95">
                {app.label[locale]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom iconic Android 2.1 Home return icon (idle grey / pressed amber glow) */}
      <div className="flex h-[62px] w-full shrink-0 items-center justify-center bg-gradient-to-t from-black via-black/90 to-transparent pb-1">
        <button
          type="button"
          onPointerDown={() => setHomePressed(true)}
          onPointerUp={() => {
            if (timerRef.current === null) setHomePressed(false);
          }}
          onPointerLeave={() => {
            if (timerRef.current === null) setHomePressed(false);
          }}
          onPointerCancel={() => {
            if (timerRef.current === null) setHomePressed(false);
          }}
          onClick={handleCloseClick}
          data-home-trigger="true"
          data-pressed={homePressed ? 'true' : 'false'}
          aria-label={locale === 'es' ? 'Volver a inicio' : 'Return to home'}
          className="flex h-12 w-16 items-center justify-center rounded-md cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fb800]"
        >
          <img
            src={homePressed ? LAUNCHER_ASSETS.homePressed : LAUNCHER_ASSETS.homeIdle}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`object-contain select-none pointer-events-none ${
              homePressed ? 'h-[40px] w-[52px]' : 'h-[36px] w-[44px]'
            }`}
          />
        </button>
      </div>
    </div>
  );
};
