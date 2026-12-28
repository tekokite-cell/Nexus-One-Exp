import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Info, Pause, Play, Sparkles } from 'lucide-react';
import {
  GalleryAlbum,
  GalleryAlbumId,
  buildGalleryAlbums,
} from '../../data/galleryData';
import { Locale, WallpaperId } from '../../types';
import { stepGalleryIndex } from '../../utils/nexusLogic';
import { soundEngine } from '../../utils/soundEngine';

interface GalleryAppProps {
  locale: Locale;
  activeWallpaperId: WallpaperId;
  onSelectWallpaper: (id: WallpaperId) => void;
  onDone: () => void;
  backHandlerRef?: React.MutableRefObject<(() => boolean) | null>;
}

type ViewMode = 'stack' | 'grid';

const PhotoIconSvg: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="1.5" />
    <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
    <path d="M4 17l5-5 4 4 3-3 4 4" strokeLinejoin="round" />
  </svg>
);

const CameraIconSvg: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M9 4L7.4 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.4L15 4H9zm3 5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
  </svg>
);

const GridIconSvg: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
    {[2, 7, 12, 16].map((y) =>
      [2, 7, 12, 16].map((x) => (
        <rect key={`${x}-${y}`} x={x - 1} y={y - 1} width="2.5" height="2.5" rx="0.4" />
      ))
    )}
  </svg>
);

const StacksIconSvg: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
    <rect x="4" y="6" width="11" height="10" rx="1" transform="rotate(-10 9.5 11)" fill="currentColor" fillOpacity="0.35" />
    <rect x="9" y="8" width="11" height="10" rx="1" transform="rotate(8 14.5 13)" fill="currentColor" />
  </svg>
);

const AlbumStackCard: React.FC<{
  album: GalleryAlbum;
  locale: Locale;
  activeWallpaperId: WallpaperId;
  onOpen: () => void;
}> = ({ album, locale, activeWallpaperId, onOpen }) => {
  const cover = album.photos[0];
  const backLeft = album.photos[1] || cover;
  const backRight = album.photos[2] || backLeft;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex flex-col items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fb800]"
    >
      <div className="relative flex h-[110px] w-[142px] items-center justify-center">
        {/* Back left tilted photo */}
        <div className="absolute h-[84px] w-[108px] -translate-x-2.5 translate-y-1 -rotate-[12deg] overflow-hidden border-[2px] border-white/85 bg-[#1a1c1f] shadow-[0_8px_20px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:-translate-x-4 group-hover:-rotate-[16deg]">
          <img
            src={backLeft.src}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover opacity-85"
          />
        </div>
        {/* Back right tilted photo */}
        <div className="absolute h-[84px] w-[108px] translate-x-2.5 translate-y-0.5 rotate-[9deg] overflow-hidden border-[2px] border-white/90 bg-[#1a1c1f] shadow-[0_8px_20px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:translate-x-4 group-hover:rotate-[13deg]">
          <img
            src={backRight.src}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover opacity-90"
          />
        </div>
        {/* Front hero cover photo with thick white Cooliris border */}
        <div className="relative z-10 h-[90px] w-[114px] overflow-hidden border-[3.5px] border-white bg-[#121417] shadow-[0_12px_26px_rgba(0,0,0,0.75)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
          <img
            src={cover.src}
            alt={album.title[locale]}
            className="h-full w-full object-cover object-top"
          />
          {/* Subtle bottom-left album badge matching ref 030825 */}
          <span className="absolute bottom-1 left-1 flex h-[18px] w-[20px] items-center justify-center rounded-[2px] bg-black/65 text-white shadow">
            {album.badgeKind === 'camera' ? (
              <CameraIconSvg className="h-3 w-3" />
            ) : (
              <Sparkles className="h-3 w-3 text-[#b8f04a]" />
            )}
          </span>
          {album.id === 'wallpapers' && (
            <span className="sr-only">{activeWallpaperId}</span>
          )}
        </div>
      </div>

      {/* Crisp white Cooliris album label with count */}
      <span
        className="text-[18px] font-bold tracking-tight text-white"
        style={{ textShadow: '0 2px 6px rgba(0,0,0,0.92), 0 0 2px rgba(0,0,0,0.85)' }}
      >
        {album.title[locale]} ({album.photos.length})
      </span>
    </button>
  );
};

export const GalleryApp: React.FC<GalleryAppProps> = ({
  locale,
  activeWallpaperId,
  onSelectWallpaper,
  onDone,
  backHandlerRef,
}) => {
  const albums = useMemo(() => buildGalleryAlbums(), []);
  const [selectedAlbumId, setSelectedAlbumId] = useState<GalleryAlbumId | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('stack');
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [showHud, setShowHud] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const [slideshowPlaying, setSlideshowPlaying] = useState(false);
  const [appliedToast, setAppliedToast] = useState<string | null>(null);

  const selectedAlbum = selectedAlbumId
    ? albums.find((a) => a.id === selectedAlbumId) || null
    : null;

  const activePhoto =
    selectedAlbum && selectedAlbum.photos[activePhotoIndex]
      ? selectedAlbum.photos[activePhotoIndex]
      : null;

  const backdropSrc = selectedAlbum
    ? selectedAlbum.photos[0]?.src
    : albums[0].photos[0]?.src;

  // Hardware Back navigation: viewer -> album -> albums home -> exit
  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (showInfo) {
        setShowInfo(false);
        return true;
      }
      if (viewerOpen) {
        setSlideshowPlaying(false);
        setViewerOpen(false);
        return true;
      }
      if (selectedAlbumId) {
        setSelectedAlbumId(null);
        setActivePhotoIndex(0);
        return true;
      }
      return false;
    };
    return () => {
      backHandlerRef.current = null;
    };
  }, [backHandlerRef, showInfo, viewerOpen, selectedAlbumId]);

  // Auto-advance slideshow
  useEffect(() => {
    if (!slideshowPlaying || !viewerOpen || !selectedAlbum) return;
    const id = window.setInterval(() => {
      setActivePhotoIndex((i) => stepGalleryIndex(i, 1, selectedAlbum.photos.length));
    }, 3000);
    return () => window.clearInterval(id);
  }, [slideshowPlaying, viewerOpen, selectedAlbum]);

  // Left/right arrow keys inside full-screen photo viewer
  useEffect(() => {
    if (!viewerOpen || !selectedAlbum) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        soundEngine.play('tick');
        setActivePhotoIndex((i) => stepGalleryIndex(i, -1, selectedAlbum.photos.length));
      } else if (e.key === 'ArrowRight') {
        soundEngine.play('tick');
        setActivePhotoIndex((i) => stepGalleryIndex(i, 1, selectedAlbum.photos.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewerOpen, selectedAlbum]);

  const showToast = (msg: string) => {
    setAppliedToast(msg);
    window.setTimeout(() => setAppliedToast(null), 1800);
  };

  const handleApplyWallpaper = (wpId: WallpaperId) => {
    soundEngine.play('tick');
    onSelectWallpaper(wpId);
    showToast(
      locale === 'es' ? 'Fondo aplicado al inicio' : 'Wallpaper applied to home'
    );
  };

  // Full-Screen Photo Viewer
  if (viewerOpen && selectedAlbum && activePhoto) {
    const isCurrentWallpaper = activePhoto.wallpaperId === activeWallpaperId;
    return (
      <div className="animate-app-open relative flex h-full w-full flex-col overflow-hidden bg-black text-white select-none">
        {/* Main Photo Canvas */}
        <button
          type="button"
          onClick={() => setShowHud((v) => !v)}
          aria-label={locale === 'es' ? 'Mostrar u ocultar controles' : 'Toggle controls'}
          className="relative flex h-full w-full items-center justify-center bg-black focus:outline-none"
        >
          <img
            key={activePhoto.id}
            src={activePhoto.src}
            alt={activePhoto.title[locale]}
            className="max-h-full max-w-full object-contain transition-opacity duration-300"
          />
        </button>

        {/* Top translucent Cooliris bar */}
        {showHud && (
          <header className="absolute inset-x-0 top-0 z-20 flex items-center gap-2 border-b border-white/15 bg-gradient-to-b from-[#1e3a52]/90 to-[#111921]/85 px-2.5 py-2 backdrop-blur-[4px]">
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setSlideshowPlaying(false);
                setShowInfo(false);
                setViewerOpen(false);
              }}
              aria-label={locale === 'es' ? 'Volver al álbum' : 'Back to album'}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border border-white/20 bg-white/10 hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[13.5px] font-bold leading-tight text-white">
                {activePhoto.title[locale]}
              </h1>
              <p className="truncate text-[10.5px] text-white/75">
                {selectedAlbum.title[locale]} · {activePhoto.date[locale]} ·{' '}
                {activePhotoIndex + 1}/{selectedAlbum.photos.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setShowInfo((v) => !v);
              }}
              aria-label={locale === 'es' ? 'Información de la foto' : 'Photo info'}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border ${
                showInfo
                  ? 'border-[#96c81d] bg-[#6f9d12]/70 text-white'
                  : 'border-white/20 bg-white/10 text-white/90 hover:bg-white/20'
              }`}
            >
              <Info className="h-3.5 w-3.5" />
            </button>
          </header>
        )}

        {/* Translucent Metadata Overlay */}
        {showInfo && (
          <div className="absolute inset-x-3 top-14 z-30 rounded-[6px] border border-white/25 bg-[#121c26]/92 p-3 text-[12px] shadow-2xl backdrop-blur-md">
            <div className="font-bold text-white">{activePhoto.title[locale]}</div>
            <div className="mt-1 text-white/75">{activePhoto.subtitle[locale]}</div>
            <div className="mt-2 grid grid-cols-2 gap-y-1 border-t border-white/15 pt-2 text-[11px] text-white/70">
              <span>{locale === 'es' ? 'Álbum' : 'Album'}</span>
              <span className="text-right text-white">{selectedAlbum.title[locale]}</span>
              <span>{locale === 'es' ? 'Fecha' : 'Date'}</span>
              <span className="text-right text-white">{activePhoto.date[locale]}</span>
              <span>{locale === 'es' ? 'Resolución' : 'Resolution'}</span>
              <span className="text-right font-mono-tech text-white">{activePhoto.resolution}</span>
            </div>
          </div>
        )}

        {/* Toast feedback */}
        {appliedToast && (
          <div className="pointer-events-none absolute inset-x-6 bottom-16 z-30 rounded-[4px] border border-white/25 bg-black/85 px-3 py-1.5 text-center text-[11.5px] font-medium text-[#c2f250] shadow-xl">
            {appliedToast}
          </div>
        )}

        {/* Bottom translucent Cooliris controls */}
        {showHud && (
          <footer className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-1.5 border-t border-white/15 bg-gradient-to-t from-[#0b1015]/95 to-[#1b2c3b]/85 px-2.5 py-2 backdrop-blur-[4px]">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setActivePhotoIndex((i) =>
                    stepGalleryIndex(i, -1, selectedAlbum.photos.length)
                  );
                }}
                aria-label={locale === 'es' ? 'Foto anterior' : 'Previous photo'}
                className="flex h-8 w-9 items-center justify-center rounded-[4px] border border-white/25 bg-white/10 hover:bg-white/20 active:bg-[#7fb800]/60"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setSlideshowPlaying((p) => !p);
                }}
                className={`flex h-8 items-center gap-1 rounded-[4px] border px-2.5 text-[11.5px] font-medium ${
                  slideshowPlaying
                    ? 'border-[#96c81d] bg-[#648e0e]/75 text-white'
                    : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {slideshowPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>{locale === 'es' ? 'Pausar' : 'Pause'}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>{locale === 'es' ? 'Presentación' : 'Slideshow'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setActivePhotoIndex((i) =>
                    stepGalleryIndex(i, 1, selectedAlbum.photos.length)
                  );
                }}
                aria-label={locale === 'es' ? 'Foto siguiente' : 'Next photo'}
                className="flex h-8 w-9 items-center justify-center rounded-[4px] border border-white/25 bg-white/10 hover:bg-white/20 active:bg-[#7fb800]/60"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {activePhoto.wallpaperId && (
              <button
                type="button"
                onClick={() => handleApplyWallpaper(activePhoto.wallpaperId!)}
                className={`flex h-8 items-center gap-1 rounded-[4px] border px-2.5 text-[11.5px] font-semibold ${
                  isCurrentWallpaper
                    ? 'border-[#a4d82e] bg-[#5f8d0e]/85 text-white'
                    : 'border-white/30 bg-gradient-to-b from-[#98cc22] to-[#6f9d0d] text-white'
                }`}
              >
                {isCurrentWallpaper && <Check className="h-3.5 w-3.5" />}
                <span>
                  {isCurrentWallpaper
                    ? locale === 'es'
                      ? 'Activo'
                      : 'Active'
                    : locale === 'es'
                      ? 'Usar fondo'
                      : 'Set'}
                </span>
              </button>
            )}
          </footer>
        )}
      </div>
    );
  }

  return (
    <div className="animate-app-open relative flex h-full w-full flex-col overflow-hidden bg-[#0c1218] text-white select-none">
      {/* Atmospheric blurred Cooliris background matching refs 030825 & 030844 */}
      <img
        src={backdropSrc}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-[22px] brightness-[0.68]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a4c6e]/55 via-[#252c31]/35 to-[#08090b]/95"
      />

      {/* Albums Home View matching ref 030825 */}
      {!selectedAlbum && (
        <>
          <header className="relative z-10 flex shrink-0 items-start justify-between pr-0">
            {/* Top-left frosted steel-blue pill */}
            <div className="mt-1 flex items-center gap-2 rounded-r-[10px] border border-l-0 border-white/25 bg-gradient-to-b from-[#557d9d]/80 to-[#2b4d68]/80 px-3 py-1.5 shadow-[0_3px_10px_rgba(0,0,0,0.45)] backdrop-blur-[4px]">
              <PhotoIconSvg className="h-3.5 w-3.5 text-white/95" />
              <span className="text-[19px] font-normal leading-none tracking-tight text-white">
                {locale === 'es' ? 'Galería' : 'Gallery'}
              </span>
            </div>

            {/* Top-right quarter-circle frosted Camera shortcut matching ref 030825 */}
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setSelectedAlbumId('camera');
                setActivePhotoIndex(0);
              }}
              aria-label={locale === 'es' ? 'Abrir álbum Cámara' : 'Open Camera album'}
              className="flex h-[58px] w-[62px] items-start justify-end rounded-bl-[58px] border-b border-l border-white/30 bg-gradient-to-bl from-[#b8c4ce]/60 via-[#6b7d8c]/55 to-[#2d4558]/50 pr-3.5 pt-2.5 shadow-[0_4px_12px_rgba(0,0,0,0.45)] backdrop-blur-[4px] hover:brightness-110 active:brightness-95"
            >
              <CameraIconSvg className="h-6 w-6 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" />
            </button>
          </header>

          {/* Centered 3D-tilted stacked album decks */}
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-10 pb-8">
            {albums.map((album) => (
              <AlbumStackCard
                key={album.id}
                album={album}
                locale={locale}
                activeWallpaperId={activeWallpaperId}
                onOpen={() => {
                  soundEngine.play('tick');
                  setSelectedAlbumId(album.id);
                  setActivePhotoIndex(0);
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* Album View matching ref 030844 */}
      {selectedAlbum && (
        <>
          <header className="relative z-10 flex h-[40px] shrink-0 items-center justify-between pr-2 pt-1">
            {/* Connected chevron breadcrumb pill: Galería > Cámara */}
            <div className="flex items-center overflow-hidden rounded-r-[8px] border border-l-0 border-white/25 bg-gradient-to-b from-[#557d9d]/85 to-[#2b4d68]/85 shadow-[0_3px_10px_rgba(0,0,0,0.45)] backdrop-blur-[4px]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setSelectedAlbumId(null);
                  setActivePhotoIndex(0);
                }}
                aria-label={locale === 'es' ? 'Volver a Galería' : 'Back to Gallery'}
                className="flex items-center gap-1 border-r border-white/25 px-2.5 py-1.5 text-white/90 hover:bg-white/15"
              >
                <PhotoIconSvg className="h-3.5 w-3.5" />
                <span className="text-[11px] text-white/70">›</span>
              </button>
              <div className="flex items-center gap-1.5 px-2.5 py-1">
                {selectedAlbum.badgeKind === 'camera' ? (
                  <CameraIconSvg className="h-3.5 w-3.5 text-white/90" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#c2f250]" />
                )}
                <span className="text-[17px] font-normal leading-none tracking-tight text-white">
                  {selectedAlbum.title[locale]}
                </span>
              </div>
            </div>

            {/* Right view-mode toggle switch matching ref 030844 */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setViewMode('grid');
                }}
                aria-label={locale === 'es' ? 'Vista cuadrícula' : 'Grid view'}
                className={`p-0.5 transition-opacity ${
                  viewMode === 'grid' ? 'text-white opacity-100' : 'text-white/60 opacity-75'
                }`}
              >
                <GridIconSvg className="h-4 w-4" />
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={viewMode === 'stack'}
                aria-label={locale === 'es' ? 'Cambiar vista de fotos' : 'Toggle photo view'}
                onClick={() => {
                  soundEngine.play('tick');
                  setViewMode((m) => (m === 'stack' ? 'grid' : 'stack'));
                }}
                className="relative flex h-[22px] w-[42px] items-center rounded-full border border-white/45 bg-gradient-to-b from-[#2f4b61]/80 to-[#182936]/90 p-[2px] shadow-inner"
              >
                <span
                  className={`h-[16px] w-[16px] rounded-full border border-white/80 bg-gradient-to-b from-[#f4f6f8] to-[#9aa2aa] shadow transition-transform ${
                    viewMode === 'stack' ? 'translate-x-[19px]' : 'translate-x-0'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setViewMode('stack');
                }}
                aria-label={locale === 'es' ? 'Vista pila' : 'Stack view'}
                className={`p-0.5 transition-opacity ${
                  viewMode === 'stack' ? 'text-white opacity-100' : 'text-white/60 opacity-75'
                }`}
              >
                <StacksIconSvg className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Photos Area */}
          <div className="relative z-10 flex-1 overflow-y-auto px-3 py-4 no-scrollbar">
            {viewMode === 'stack' ? (
              <div className="flex flex-col items-center gap-4 pb-2">
                {selectedAlbum.photos.map((photo, idx) => {
                  const isActive = idx === activePhotoIndex;
                  const isWallpaperActive = photo.wallpaperId === activeWallpaperId;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        setActivePhotoIndex(idx);
                        setShowHud(true);
                        setShowInfo(false);
                        setViewerOpen(true);
                      }}
                      className="group flex flex-col items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fb800]"
                    >
                      <div
                        className={`relative h-[126px] w-[156px] overflow-hidden border-[2px] bg-[#14171a] shadow-[0_8px_22px_rgba(0,0,0,0.65)] transition-transform duration-150 group-hover:scale-[1.03] group-active:scale-95 ${
                          isActive ? 'border-white' : 'border-white/80'
                        }`}
                      >
                        <img
                          src={photo.src}
                          alt={photo.title[locale]}
                          className="h-full w-full object-cover object-top"
                        />
                        {isWallpaperActive && (
                          <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#7fb800] text-white shadow">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span
                        className="max-w-[240px] truncate text-[12.5px] font-semibold text-white"
                        style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
                      >
                        {photo.title[locale]}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pb-2">
                {selectedAlbum.photos.map((photo, idx) => {
                  const isWallpaperActive = photo.wallpaperId === activeWallpaperId;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        setActivePhotoIndex(idx);
                        setShowHud(true);
                        setShowInfo(false);
                        setViewerOpen(true);
                      }}
                      className="group flex flex-col items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fb800]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden border-[2px] border-white/90 bg-[#14171a] shadow-[0_6px_16px_rgba(0,0,0,0.6)] transition-transform group-hover:scale-[1.03]">
                        <img
                          src={photo.src}
                          alt={photo.title[locale]}
                          className="h-full w-full object-cover object-top"
                        />
                        {isWallpaperActive && (
                          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#7fb800] text-white shadow">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </div>
                      <span
                        className="line-clamp-2 w-full text-center text-[11px] font-semibold leading-tight text-white"
                        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
                      >
                        {photo.title[locale]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom frosted Cooliris scrubber pill matching ref 030844 */}
          <footer className="relative z-10 flex shrink-0 items-center justify-center pb-3 pt-1">
            <div className="flex h-[24px] items-center gap-2 rounded-[5px] border border-white/35 bg-gradient-to-b from-[#d2d7dc]/65 to-[#8e959c]/55 px-2 shadow-[0_3px_10px_rgba(0,0,0,0.5)] backdrop-blur-[3px]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setActivePhotoIndex((i) =>
                    stepGalleryIndex(i, -1, selectedAlbum.photos.length)
                  );
                }}
                aria-label={locale === 'es' ? 'Anterior' : 'Previous'}
                className="flex h-full items-center px-1 text-[10px] text-white/95 hover:text-[#c9ff4f]"
              >
                ◀
              </button>
              <div className="flex items-center gap-1.5 px-2">
                {selectedAlbum.photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    aria-label={photo.title[locale]}
                    onClick={() => {
                      soundEngine.play('tick');
                      setActivePhotoIndex(idx);
                    }}
                    className={`h-[5px] rounded-full transition-all ${
                      idx === activePhotoIndex
                        ? 'w-[8px] bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]'
                        : 'w-[4px] bg-[#2a3137]/65'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setActivePhotoIndex((i) =>
                    stepGalleryIndex(i, 1, selectedAlbum.photos.length)
                  );
                }}
                aria-label={locale === 'es' ? 'Siguiente' : 'Next'}
                className="flex h-full items-center px-1 text-[10px] text-white/95 hover:text-[#c9ff4f]"
              >
                ▶
              </button>
            </div>
          </footer>
        </>
      )}
    </div>
  );
};
