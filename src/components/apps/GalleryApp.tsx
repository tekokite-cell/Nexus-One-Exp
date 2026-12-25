import React from 'react';
import { Check } from 'lucide-react';
import { WALLPAPERS } from '../../data/nexusData';
import { Locale, WallpaperId } from '../../types';
import { soundEngine } from '../../utils/soundEngine';

interface GalleryAppProps {
  locale: Locale;
  activeWallpaperId: WallpaperId;
  onSelectWallpaper: (id: WallpaperId) => void;
  onDone: () => void;
}

export const GalleryApp: React.FC<GalleryAppProps> = ({
  locale,
  activeWallpaperId,
  onSelectWallpaper,
  onDone,
}) => {
  return (
    <div className="animate-app-open flex h-full w-full flex-col bg-[#121316] text-white">
      <div className="flex items-center justify-between border-b border-black bg-gradient-to-b from-[#3d4047] to-[#23252a] px-3 py-2.5">
        <span className="text-[13px] font-semibold">
          {locale === 'es' ? 'Fondos de pantalla' : 'Wallpapers'}
        </span>
        <button
          type="button"
          onClick={() => {
            soundEngine.play('tick');
            onDone();
          }}
          className="text-[11px] font-semibold text-[#b8f04a]"
        >
          {locale === 'es' ? 'Aplicar' : 'Apply'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <p className="text-[11px] text-white/60 leading-snug">
          {locale === 'es'
            ? 'Todos los fondos son panorámicos y se desplazan al cambiar entre las 5 pantallas.'
            : 'All wallpapers are horizontal and pan smoothly across all 5 home screens.'}
        </p>

        {WALLPAPERS.map((wp) => {
          const active = wp.id === activeWallpaperId;
          return (
            <button
              key={wp.id}
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                onSelectWallpaper(wp.id);
              }}
              className={`block w-full overflow-hidden rounded-[6px] border text-left transition-all ${
                active
                  ? 'border-[#8ed400] shadow-[0_0_0_1px_#8ed400]'
                  : 'border-white/15 hover:border-white/35'
              }`}
            >
              <div className="relative h-28 w-full bg-black overflow-hidden">
                <img
                  src={wp.src}
                  alt={wp.name[locale]}
                  className="h-full w-full object-cover"
                />
                {active && (
                  <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#7fb800] text-white shadow">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between bg-[#1b1d21] px-3 py-2">
                <div>
                  <div className="text-[12.5px] font-semibold text-white">{wp.name[locale]}</div>
                  <div className="text-[10px] text-white/55">{wp.subtitle[locale]}</div>
                </div>
                <span className="font-mono-tech text-[9.5px] text-white/45">
                  {wp.naturalWidth}×{wp.naturalHeight}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
