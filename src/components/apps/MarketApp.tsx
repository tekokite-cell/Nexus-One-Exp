import React, { useEffect, useMemo, useRef, useState } from 'react';
import { APPS, MARKET_ASSETS } from '../../data/nexusData';
import {
  MARKET_APPS,
  MARKET_CATEGORIES,
  MarketAppEntry,
  MarketCategoryId,
  buildMarketCategorySummary,
  getMarketAppsByCategory,
} from '../../data/marketData';
import { AppId, Locale } from '../../types';
import { filterMarketApps, filterMarketByDeveloper } from '../../utils/nexusLogic';
import { soundEngine } from '../../utils/soundEngine';
import { AppIcon } from '../AppIcon';

interface MarketAppProps {
  locale: Locale;
  onOpenApp: (id: AppId) => void;
  backHandlerRef?: React.MutableRefObject<(() => boolean) | null>;
}

type MarketView =
  | { kind: 'home' }
  | { kind: 'apps' }
  | { kind: 'games' }
  | { kind: 'downloads' }
  | { kind: 'category'; categoryId: MarketCategoryId }
  | { kind: 'developer'; developer: string }
  | { kind: 'search' }
  | { kind: 'detail'; appId: AppId };

const MarketStars: React.FC<{ rating: number; size?: number }> = ({ rating, size = 12 }) => {
  return (
    <div
      className="flex items-center gap-[1px]"
      aria-label={`${rating} / 5`}
    >
      {[1, 2, 3, 4, 5].map((idx) => {
        const filled = idx <= rating;
        return (
          <svg
            key={idx}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M12 2.2l2.9 6.08 6.7.92-4.88 4.68 1.2 6.66L12 17.34l-5.92 3.2 1.2-6.66L2.4 9.2l6.7-.92L12 2.2z"
              fill={filled ? '#86c619' : '#d2d5d8'}
              stroke={filled ? '#365807' : '#6c7074'}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {filled && (
              <path
                d="M12 3.8l2.02 4.24 4.65.64-1.66 1.59c-1.7-.42-3.4-.63-5.01-.63s-3.31.21-5.01.63L5.33 8.68l4.65-.64L12 3.8z"
                fill="#c7ef5d"
                fillOpacity="0.65"
              />
            )}
          </svg>
        );
      })}
    </div>
  );
};

function resolveAppDef(id: AppId) {
  return APPS.find((a) => a.id === id);
}

const MarketAppListRow: React.FC<{
  entry: MarketAppEntry;
  locale: Locale;
  onSelect: (id: AppId) => void;
}> = ({ entry, locale, onSelect }) => {
  const appDef = resolveAppDef(entry.id);
  return (
    <button
      type="button"
      onClick={() => onSelect(entry.id)}
      className="group flex w-full items-center gap-3 border-b border-[#d4d6d8] bg-white px-2.5 py-2.5 text-left transition-colors active:bg-gradient-to-b active:from-[#f8b225] active:to-[#e08205]"
    >
      <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center">
        {appDef && <AppIcon app={appDef} size={38} />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[16px] font-bold leading-tight text-[#111] group-active:text-white">
          {entry.name[locale]}
        </div>
        <div className="mt-0.5 truncate text-[12px] text-[#666a6e] group-active:text-[#fff6dc]">
          {entry.developer}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-[11.5px] font-bold tracking-tight text-[#111] group-active:text-white">
          {locale === 'es' ? 'Instalada' : 'Installed'}
        </span>
        <MarketStars rating={entry.rating} size={11.5} />
      </div>
    </button>
  );
};

export const MarketApp: React.FC<MarketAppProps> = ({
  locale,
  onOpenApp,
  backHandlerRef,
}) => {
  const [stack, setStack] = useState<MarketView[]>([{ kind: 'home' }]);
  const [searchQuery, setSearchQuery] = useState('');
  const [infoNotice, setInfoNotice] = useState<{ title: string; body: string; openMail?: boolean } | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentView = stack[stack.length - 1];

  const pushView = (next: MarketView) => {
    soundEngine.play('tick');
    setInfoNotice(null);
    setStack((prev) => [...prev, next]);
  };

  const popView = () => {
    setInfoNotice(null);
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  useEffect(() => {
    if (currentView.kind === 'search') {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
  }, [currentView.kind]);

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (infoNotice) {
        setInfoNotice(null);
        return true;
      }
      if (stack.length > 1) {
        popView();
        return true;
      }
      return false;
    };
    return () => {
      backHandlerRef.current = null;
    };
  }, [backHandlerRef, stack.length, infoNotice]);

  const featuredBannerApps = useMemo(
    () =>
      ['browser', 'music', 'maps']
        .map((id) => MARKET_APPS.find((entry) => entry.id === id))
        .filter((item): item is MarketAppEntry => Boolean(item)),
    []
  );

  const highlightedMusicApp = useMemo(
    () => MARKET_APPS.find((entry) => entry.id === 'music') || MARKET_APPS[0],
    []
  );

  const orderedHomeApps = useMemo(() => {
    const featured = MARKET_APPS.filter((a) => a.featured);
    const others = MARKET_APPS.filter((a) => !a.featured);
    return [...featured, ...others];
  }, []);

  const searchResults = useMemo(
    () => filterMarketApps(MARKET_APPS, searchQuery, locale),
    [searchQuery, locale]
  );

  const activeDetailApp =
    currentView.kind === 'detail'
      ? MARKET_APPS.find((a) => a.id === currentView.appId) || null
      : null;

  const activeCategory =
    currentView.kind === 'category'
      ? MARKET_CATEGORIES.find((c) => c.id === currentView.categoryId) || null
      : null;

  const handleOpenSearch = () => {
    if (currentView.kind === 'search') {
      searchInputRef.current?.focus();
      return;
    }
    setSearchQuery('');
    pushView({ kind: 'search' });
  };

  const renderHeaderTitle = () => {
    if (currentView.kind === 'home') {
      return (
        <div className="flex flex-col leading-none">
          <span className="text-[11px] font-bold lowercase tracking-[0.12em] text-[#1c1d1f]">
            android
          </span>
          <span className="-mt-[2px] text-[28px] font-normal lowercase tracking-[-0.02em] text-white">
            market
          </span>
        </div>
      );
    }

    if (currentView.kind === 'search') {
      return (
        <div className="flex flex-1 items-center gap-1.5 rounded-[3px] border border-[#3e4042] bg-white px-2 py-1 shadow-inner">
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={locale === 'es' ? 'Buscar en Market...' : 'Search Market...'}
            aria-label={locale === 'es' ? 'Buscar en Android Market' : 'Search Android Market'}
            className="min-w-0 flex-1 bg-transparent text-[13px] text-[#111] placeholder:text-[#7c7f82] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={locale === 'es' ? 'Limpiar búsqueda' : 'Clear search'}
              className="px-1 text-[13px] font-bold text-[#666] hover:text-[#111]"
            >
              ×
            </button>
          )}
        </div>
      );
    }

    let label = '';
    if (currentView.kind === 'apps') label = locale === 'es' ? 'aplicaciones' : 'applications';
    else if (currentView.kind === 'games') label = locale === 'es' ? 'juegos' : 'games';
    else if (currentView.kind === 'downloads') label = locale === 'es' ? 'descargas' : 'downloads';
    else if (currentView.kind === 'category' && activeCategory) {
      label = activeCategory.label[locale].toLowerCase();
    } else if (currentView.kind === 'developer') {
      label = currentView.developer;
    }

    return (
      <span
        className={`truncate font-normal tracking-[-0.02em] text-white ${
          currentView.kind === 'developer' ? 'text-[18px]' : 'text-[26px] lowercase'
        }`}
      >
        {label}
      </span>
    );
  };

  if (currentView.kind === 'detail' && activeDetailApp) {
    const appDef = resolveAppDef(activeDetailApp.id);
    return (
      <div className="animate-app-open relative flex h-full w-full flex-col bg-white text-[#111]">
        {/* Dark grey metallic App Detail Header matching ref 010342 */}
        <header className="relative flex shrink-0 items-center gap-2.5 border-b border-[#3a3c3f] bg-gradient-to-b from-[#888a8e] via-[#74767a] to-[#636569] px-2.5 py-2.5">
          <div className="flex h-[44px] w-[44px] shrink-0 items-center justify-center">
            {appDef && <AppIcon app={appDef} size={42} />}
          </div>
          <div className="min-w-0 flex-1 pr-1">
            <h1 className="truncate text-[17px] font-bold leading-tight text-white">
              {activeDetailApp.name[locale]}
            </h1>
            <p className="mt-0.5 truncate text-[12px] text-[#e1e3e6]">
              {activeDetailApp.developer}
            </p>
          </div>
          <div className="shrink-0 self-start pt-0.5">
            <MarketStars rating={activeDetailApp.rating} size={11.5} />
          </div>
        </header>

        {/* Scrollable white body */}
        <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
          <div className="px-3 py-3">
            <p className="text-[14px] leading-snug text-[#18191b]">
              {activeDetailApp.description[locale]}
            </p>
            <div className="mt-2.5 text-[12px] text-[#7a7d81]">
              {locale === 'es' ? 'Versión' : 'Version'} {activeDetailApp.version}{' '}
              {activeDetailApp.sizeMb}
            </div>
          </div>

          {/* Lime-green stats bar */}
          <div className="bg-gradient-to-b from-[#98cc22] to-[#7fb30d] px-2.5 py-1 text-[11.5px] font-medium text-white shadow-inner">
            {activeDetailApp.downloads}{' '}
            {locale === 'es' ? 'descargas' : 'downloads'}{' '}
            {activeDetailApp.ratingsCount}{' '}
            {locale === 'es' ? 'puntuaciones' : 'ratings'}
          </div>

          {/* Comments section */}
          <div className="mt-[2px] bg-gradient-to-b from-[#98cc22] to-[#7fb30d] px-2.5 py-1 text-[12px] font-bold text-white">
            {locale === 'es' ? 'Comentarios' : 'Comments'}
          </div>
          <div className="border-b border-[#e1e3e6] px-3 py-5 text-[15px] text-[#18191b]">
            {locale === 'es' ? 'Sin comentarios' : 'No comments'}
          </div>

          {/* Developer Info section */}
          <div className="bg-gradient-to-b from-[#98cc22] to-[#7fb30d] px-2.5 py-1 text-[12px] font-bold text-white">
            {locale === 'es' ? 'Información del desarrollador' : 'Developer info'}
          </div>
          <div className="divide-y divide-[#d4d6d8] bg-white">
            <button
              type="button"
              onClick={() =>
                pushView({ kind: 'developer', developer: activeDetailApp.developer })
              }
              className="w-full px-3 py-3.5 text-left text-[15px] text-[#18191b] active:bg-gradient-to-b active:from-[#f8b225] active:to-[#e08205] active:text-white"
            >
              {locale === 'es' ? 'Ver más aplicaciones' : 'View more applications'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setInfoNotice({
                  title:
                    locale === 'es'
                      ? 'Página web del desarrollador'
                      : 'Developer website',
                  body: activeDetailApp.developerWebsite,
                });
              }}
              className="w-full px-3 py-3.5 text-left text-[15px] leading-snug text-[#18191b] active:bg-gradient-to-b active:from-[#f8b225] active:to-[#e08205] active:text-white"
            >
              {locale === 'es'
                ? 'Visitar la página web del desarrollador'
                : "Visit developer's website"}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setInfoNotice({
                  title:
                    locale === 'es'
                      ? 'Enviar correo electrónico'
                      : 'Send email',
                  body: `${activeDetailApp.developer}\n${activeDetailApp.developerEmail}`,
                  openMail: true,
                });
              }}
              className="w-full px-3 py-3.5 text-left text-[15px] leading-snug text-[#18191b] active:bg-gradient-to-b active:from-[#f8b225] active:to-[#e08205] active:text-white"
            >
              {locale === 'es'
                ? 'Enviar correo electrónico al desarrollador'
                : 'Send email to developer'}
            </button>
          </div>
        </div>

        {/* Bottom light-grey metallic dock with full-width silver "Abrir" button */}
        <footer className="shrink-0 border-t border-[#8b8e92] bg-gradient-to-b from-[#d8dade] to-[#b8bbbf] px-2 py-1.5">
          <button
            type="button"
            onClick={() => onOpenApp(activeDetailApp.id)}
            className="w-full rounded-[4px] border border-[#6e7175] bg-gradient-to-b from-[#f6f7f8] via-[#e2e4e7] to-[#c4c7cb] py-2 text-[14px] font-medium text-[#111] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] active:border-[#a86200] active:from-[#f8b225] active:to-[#e08205] active:text-white"
          >
            {locale === 'es' ? 'Abrir' : 'Open'}
          </button>
        </footer>

        {/* Authentic Eclair dark dialog for developer website / email */}
        {infoNotice && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 px-4">
            <div
              role="dialog"
              aria-label={infoNotice.title}
              className="w-full max-w-[270px] overflow-hidden rounded-[4px] border border-[#5d6065] bg-[#1f2124] text-white shadow-2xl"
            >
              <div className="border-b border-[#404347] bg-gradient-to-b from-[#45484c] to-[#2e3033] px-3 py-2 text-[13.5px] font-bold">
                {infoNotice.title}
              </div>
              <div className="whitespace-pre-line break-all px-3 py-3 text-[12.5px] leading-snug text-[#eceef0]">
                {infoNotice.body}
              </div>
              <div className="flex gap-1.5 border-t border-[#3b3d41] bg-[#d0d3d6] p-1.5">
                {infoNotice.openMail && (
                  <button
                    type="button"
                    onClick={() => {
                      setInfoNotice(null);
                      onOpenApp('mail');
                    }}
                    className="flex-1 rounded-[3px] border border-[#6d7074] bg-gradient-to-b from-[#f4f5f6] to-[#c8cbcf] py-1.5 text-[12px] font-medium text-[#111]"
                  >
                    {locale === 'es' ? 'Abrir Correo' : 'Open Email'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInfoNotice(null)}
                  className="flex-1 rounded-[3px] border border-[#6d7074] bg-gradient-to-b from-[#f4f5f6] to-[#c8cbcf] py-1.5 text-[12px] font-medium text-[#111]"
                >
                  {locale === 'es' ? 'Aceptar' : 'OK'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="animate-app-open flex h-full w-full flex-col bg-white text-[#111]">
      {/* Metallic grey Android Market header matching refs 010008 & 010118 */}
      <header className="relative z-10 flex h-[56px] shrink-0 items-center gap-2 border-b border-[#343638] bg-gradient-to-b from-[#85878b] via-[#737579] to-[#616367] px-2">
        <button
          type="button"
          onClick={() => {
            if (stack.length > 1) {
              soundEngine.play('tick');
              setStack([{ kind: 'home' }]);
            }
          }}
          aria-label={locale === 'es' ? 'Inicio de Android Market' : 'Android Market home'}
          className="flex h-[44px] w-[44px] shrink-0 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#96c81d]"
        >
          <img
            src={MARKET_ASSETS.bagIcon}
            alt="Android Market"
            draggable={false}
            className="h-[40px] w-[40px] rounded-[2px] object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] select-none"
          />
        </button>

        <div className="flex min-w-0 flex-1 items-center">{renderHeaderTitle()}</div>

        {/* Square metallic button with the user's uploaded magnifying glass icon */}
        <button
          type="button"
          onClick={handleOpenSearch}
          aria-label={locale === 'es' ? 'Buscar' : 'Search'}
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[4px] border border-[#3f4144] bg-gradient-to-b from-[#eaeced] via-[#d2d4d7] to-[#afb2b6] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] active:from-[#f8b225] active:to-[#e08205]"
        >
          <img
            src={MARKET_ASSETS.searchIcon}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-[20px] w-[20px] object-contain select-none pointer-events-none"
          />
        </button>
      </header>

      {/* Main scrollable content area */}
      {currentView.kind === 'home' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* 3-Tab silver strip: Aplicaciones | Juegos | Descargas */}
          <nav
            aria-label={locale === 'es' ? 'Secciones de Market' : 'Market sections'}
            className="flex h-[40px] shrink-0 items-stretch divide-x divide-[#8f9296] border-b border-[#3a3c3f] bg-gradient-to-b from-[#f0f1f2] via-[#e2e4e6] to-[#c4c6ca]"
          >
            <button
              type="button"
              onClick={() => pushView({ kind: 'apps' })}
              className="flex-1 truncate px-1 text-[12.5px] font-bold text-[#1d1f21] active:bg-gradient-to-b active:from-[#f8b225] active:to-[#e08205] active:text-white"
            >
              {locale === 'es' ? 'Aplicaciones' : 'Apps'}
            </button>
            <button
              type="button"
              onClick={() => pushView({ kind: 'games' })}
              className="flex-1 truncate px-1 text-[12.5px] font-bold text-[#1d1f21] active:bg-gradient-to-b active:from-[#f8b225] active:to-[#e08205] active:text-white"
            >
              {locale === 'es' ? 'Juegos' : 'Games'}
            </button>
            <button
              type="button"
              onClick={() => pushView({ kind: 'downloads' })}
              className="flex-1 truncate px-1 text-[12.5px] font-bold text-[#1d1f21] active:bg-gradient-to-b active:from-[#f8b225] active:to-[#e08205] active:text-white"
            >
              {locale === 'es' ? 'Descargas' : 'Downloads'}
            </button>
          </nav>

          <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
            {/* Lime-green featured hero banner featuring ONLY preinstalled apps */}
            <div className="relative bg-gradient-to-b from-[#6fb500] via-[#88ca0e] to-[#f4faea] px-4 pb-5 pt-6">
              <span className="absolute right-2.5 top-1 text-[13px] font-normal text-white/90">
                {locale === 'es' ? 'Aplicaciones' : 'Apps'}
              </span>
              <div className="relative grid grid-cols-3 divide-x divide-[#547b0e]/45 border border-[#547b0e]/45 bg-[#eef8d8]/28">
                {featuredBannerApps.map((item) => {
                  const appDef = resolveAppDef(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => pushView({ kind: 'detail', appId: item.id })}
                      aria-label={item.name[locale]}
                      className="flex h-[82px] items-center justify-center pb-3 transition-colors hover:bg-white/20 active:bg-[#f8b225]/45"
                    >
                      {appDef && <AppIcon app={appDef} size={44} />}
                    </button>
                  );
                })}
                <span className="pointer-events-none absolute -bottom-[11px] inset-x-0 text-center text-[12.5px] font-medium text-[#1b2210]">
                  {locale === 'es' ? 'Preinstaladas' : 'Preinstalled'}
                </span>
              </div>
            </div>

            {/* Lime-green Destacados bar */}
            <div className="bg-gradient-to-b from-[#98cc22] to-[#7fb30d] px-2.5 py-1 text-[12px] font-bold text-white">
              {locale === 'es' ? 'Destacados' : 'Featured'}
            </div>

            {/* Preinstalled apps list */}
            <div>
              {orderedHomeApps.map((entry) => (
                <MarketAppListRow
                  key={entry.id}
                  entry={entry}
                  locale={locale}
                  onSelect={(id) => pushView({ kind: 'detail', appId: id })}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {currentView.kind === 'apps' && (
        <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
          {/* Featured banner echoing ref 010118 (Music app) */}
          <button
            type="button"
            onClick={() => pushView({ kind: 'detail', appId: highlightedMusicApp.id })}
            className="flex w-full items-start gap-3.5 bg-gradient-to-b from-[#6ab000] via-[#83c40d] to-[#e7f4cd] px-3 py-3 text-left"
          >
            <div className="flex h-[62px] w-[78px] shrink-0 items-center justify-center border border-[#547b0e]/45 bg-[#eaf6cf]/40">
              {resolveAppDef(highlightedMusicApp.id) && (
                <AppIcon app={resolveAppDef(highlightedMusicApp.id)!} size={44} />
              )}
            </div>
            <span className="pt-1 text-[13px] font-medium leading-snug text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]">
              {highlightedMusicApp.tagline[locale]}
            </span>
          </button>

          {/* Categories list matching ref 010118 */}
          <div className="divide-y divide-[#d9dbde] bg-white">
            {MARKET_CATEGORIES.map((category) => {
              const summary = buildMarketCategorySummary(MARKET_APPS, category.id, locale);
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => pushView({ kind: 'category', categoryId: category.id })}
                  className="group flex w-full flex-col justify-center px-3 py-3.5 text-left active:bg-gradient-to-b active:from-[#f8b225] active:to-[#e08205]"
                >
                  <span className="text-[16px] font-bold leading-tight text-[#111] group-active:text-white">
                    {category.label[locale]}
                  </span>
                  {summary && (
                    <span className="mt-1 truncate text-[12px] text-[#55595d] group-active:text-[#fff6dc]">
                      {summary}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {currentView.kind === 'games' && (
        <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
          <div className="bg-gradient-to-b from-[#77be00] via-[#92d315] to-[#eef7dc] px-3 py-5 text-center">
            <div className="text-[15px] font-bold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]">
              {locale === 'es' ? 'Sin juegos preinstalados' : 'No preinstalled games'}
            </div>
          </div>
          <div className="bg-gradient-to-b from-[#98cc22] to-[#7fb30d] px-2.5 py-1 text-[12px] font-bold text-white">
            {locale === 'es' ? 'Instalados' : 'Installed'}
          </div>
          <div className="px-4 py-8 text-center text-[13.5px] leading-relaxed text-[#55595d]">
            {locale === 'es'
              ? 'No hay juegos instalados en este dispositivo.'
              : 'No games are installed on this device.'}
          </div>
        </div>
      )}

      {currentView.kind === 'downloads' && (
        <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
          <div className="bg-gradient-to-b from-[#98cc22] to-[#7fb30d] px-2.5 py-1 text-[12px] font-bold text-white">
            {locale === 'es'
              ? `Instaladas (${MARKET_APPS.length})`
              : `Installed (${MARKET_APPS.length})`}
          </div>
          {MARKET_APPS.map((entry) => (
            <MarketAppListRow
              key={entry.id}
              entry={entry}
              locale={locale}
              onSelect={(id) => pushView({ kind: 'detail', appId: id })}
            />
          ))}
        </div>
      )}

      {currentView.kind === 'category' && activeCategory && (
        <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
          <div className="bg-gradient-to-b from-[#98cc22] to-[#7fb30d] px-2.5 py-1 text-[12px] font-bold text-white">
            {activeCategory.label[locale]}
          </div>
          {(() => {
            const categoryApps = getMarketAppsByCategory(MARKET_APPS, activeCategory.id);
            if (categoryApps.length === 0) {
              return (
                <div className="px-4 py-8 text-center text-[13.5px] leading-relaxed text-[#55595d]">
                  {locale === 'es'
                    ? 'No hay aplicaciones preinstaladas en esta categoría.'
                    : 'No preinstalled applications in this category.'}
                </div>
              );
            }
            return categoryApps.map((entry) => (
              <MarketAppListRow
                key={entry.id}
                entry={entry}
                locale={locale}
                onSelect={(id) => pushView({ kind: 'detail', appId: id })}
              />
            ));
          })()}
        </div>
      )}

      {currentView.kind === 'developer' && (
        <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
          <div className="bg-gradient-to-b from-[#98cc22] to-[#7fb30d] px-2.5 py-1 text-[12px] font-bold text-white">
            {locale === 'es' ? 'Aplicaciones del desarrollador' : 'Developer applications'}
          </div>
          {filterMarketByDeveloper(MARKET_APPS, currentView.developer).map((entry) => (
            <MarketAppListRow
              key={entry.id}
              entry={entry}
              locale={locale}
              onSelect={(id) => pushView({ kind: 'detail', appId: id })}
            />
          ))}
        </div>
      )}

      {currentView.kind === 'search' && (
        <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
          <div className="bg-gradient-to-b from-[#98cc22] to-[#7fb30d] px-2.5 py-1 text-[12px] font-bold text-white">
            {locale === 'es'
              ? `Resultados (${searchResults.length})`
              : `Results (${searchResults.length})`}
          </div>
          {searchResults.length === 0 ? (
            <div className="px-4 py-8 text-center text-[13.5px] text-[#55595d]">
              {locale === 'es'
                ? 'No se encontraron aplicaciones preinstaladas.'
                : 'No preinstalled applications matched your search.'}
            </div>
          ) : (
            searchResults.map((entry) => (
              <MarketAppListRow
                key={entry.id}
                entry={entry}
                locale={locale}
                onSelect={(id) => pushView({ kind: 'detail', appId: id })}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};
