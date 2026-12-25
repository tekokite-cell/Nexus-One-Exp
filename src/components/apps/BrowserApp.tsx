import React, { useEffect, useRef, useState } from 'react';
import { Locale } from '../../types';
import { soundEngine } from '../../utils/soundEngine';

interface BrowserAppProps {
  locale: Locale;
}

type SiteId = 'google' | 'android' | 'wiki' | 'technews' | 'web2010';

const SITE_META: Record<
  SiteId,
  { title: string; url: string }
> = {
  google: {
    title: 'Google',
    url: 'http://www.google.com/m',
  },
  android: {
    title: 'Android.com - Android 2.1, Eclair',
    url: 'http://www.android.com/eclair',
  },
  wiki: {
    title: 'Android (operating system) - Wikipedia',
    url: 'http://en.m.wikipedia.org/wiki/Android_(operating_system)',
  },
  technews: {
    title: 'Tech News',
    url: 'http://technews.2010.local',
  },
  web2010: {
    title: 'The 2010 Web',
    url: 'http://web2010.local',
  },
};

function GlobeFavicon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#f7f7f7" stroke="#6f7173" strokeWidth="1.6" />
      <path
        d="M7.2 7.5 C8.5 6.8, 10.5 7.2, 11.2 8.8 C11.8 10.1, 10.4 11.6, 11.4 12.9 C12.4 14.1, 14.8 13.8, 15.2 15.5 C15.6 17.1, 14 18.8, 12.2 19.3 C10.4 18.4, 9.6 16.5, 9.2 14.8 C8.8 13, 7 12.2, 6.2 10.6 C5.8 9.4, 6.4 8.2, 7.2 7.5 Z"
        fill="#7f8184"
      />
      <path
        d="M14.2 5.2 C16.4 5.8, 18.6 7.8, 19.3 10.2 C18.2 11, 16.8 10.5, 16.1 9.3 C15.4 8.1, 14.6 6.8, 14.2 5.2 Z"
        fill="#8c8e91"
      />
    </svg>
  );
}

function BookmarkRibbonIcon() {
  return (
    <svg viewBox="0 0 22 24" className="h-[20px] w-[18px]" aria-hidden="true">
      <path
        d="M3 2 H19 V22 L11 16.8 L3 22 Z"
        fill="#8c8e90"
        stroke="#6d6f72"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <polygon
        points="11,5.2 12.5,8.5 16.1,8.8 13.4,11.1 14.2,14.6 11,12.7 7.8,14.6 8.6,11.1 5.9,8.8 9.5,8.5"
        fill="#e9eaec"
      />
    </svg>
  );
}

function CancelLoadIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" aria-hidden="true">
      <line x1="4" y1="4" x2="16" y2="16" stroke="#7f8184" strokeWidth="3.2" strokeLinecap="butt" />
      <line x1="16" y1="4" x2="4" y2="16" stroke="#7f8184" strokeWidth="3.2" strokeLinecap="butt" />
    </svg>
  );
}

export const BrowserApp: React.FC<BrowserAppProps> = ({ locale }) => {
  const [site, setSite] = useState<SiteId>('google');
  const [history, setHistory] = useState<SiteId[]>(['google']);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [editingUrl, setEditingUrl] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');

  const timerRef = useRef<number[]>([]);

  const clearTimers = () => {
    timerRef.current.forEach((id) => window.clearTimeout(id));
    timerRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const navigateTo = (target: SiteId, skipHistory = false) => {
    soundEngine.play('tick');
    clearTimers();
    setBookmarksOpen(false);
    setEditingUrl(false);
    setSubmittedQuery('');
    setLoading(true);
    setProgress(22);

    const t1 = window.setTimeout(() => setProgress(62), 140);
    const t2 = window.setTimeout(() => setProgress(92), 290);
    const t3 = window.setTimeout(() => {
      setSite(target);
      if (!skipHistory) {
        setHistory((prev) =>
          prev[prev.length - 1] === target ? prev : [...prev.slice(-9), target]
        );
      }
      setLoading(false);
      setProgress(0);
    }, 420);

    timerRef.current = [t1, t2, t3];
  };

  const cancelLoad = () => {
    soundEngine.play('tick');
    clearTimers();
    setLoading(false);
    setProgress(0);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = urlDraft.trim().toLowerCase();
    setEditingUrl(false);
    if (!q) return;
    if (q.includes('android')) navigateTo('android');
    else if (q.includes('wiki')) navigateTo('wiki');
    else if (q.includes('tech') || q.includes('news') || q.includes('nexus')) navigateTo('technews');
    else if (q.includes('2010') || q.includes('web')) navigateTo('web2010');
    else {
      setSearchTerm(urlDraft.trim());
      setSubmittedQuery(urlDraft.trim());
      navigateTo('google');
    }
  };

  const handleGoogleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    soundEngine.play('tick');
    setSubmittedQuery(q);
  };

  const meta = SITE_META[site];

  return (
    <div className="animate-app-open relative flex h-full w-full flex-col bg-white text-[#111]">
      {/* Thin Authentic Amber Loading Progress Bar (Reference 191159) */}
      {loading && (
        <div className="h-[5px] w-full shrink-0 bg-[#8d8f92]">
          <div
            className="h-full transition-all duration-150 ease-out"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(180deg, #ffda44 0%, #f0a800 100%)',
              boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.2)',
            }}
          />
        </div>
      )}

      {/* Classic Android 2.1 Metallic Grey Browser Address Bar */}
      <div
        className="flex h-[54px] shrink-0 items-center gap-2 border-b border-[#b2b4b7] px-2"
        style={{
          background: 'linear-gradient(180deg, #ececed 0%, #d8d9db 100%)',
        }}
      >
        {editingUrl ? (
          <form onSubmit={handleUrlSubmit} className="flex flex-1 items-center">
            <input
              type="text"
              autoFocus
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              onBlur={() => setEditingUrl(false)}
              placeholder="http://"
              className="h-[40px] w-full rounded-[5px] border border-[#7c7e81] bg-white px-2.5 text-[15px] text-[#111] shadow-[inset_0_2px_3px_rgba(0,0,0,0.25)] focus:border-[#7fb800] focus:outline-none"
            />
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (!loading) {
                setUrlDraft(meta.url);
                setEditingUrl(true);
              }
            }}
            aria-label={locale === 'es' ? 'Barra de direcciones' : 'Address bar'}
            className="flex h-[40px] min-w-0 flex-1 items-center gap-2.5 rounded-[5px] border border-[#9d9fa2] px-2 text-left"
            style={{
              background:
                'linear-gradient(180deg, #d7d8da 0%, #f2f2f3 28%, #f8f8f9 78%, #eaebec 100%)',
              boxShadow:
                'inset 0 2px 3px rgba(0,0,0,0.28), inset 1px 0 2px rgba(0,0,0,0.12)',
            }}
          >
            <GlobeFavicon />
            <span className="truncate text-[16px] font-normal text-[#1c1e21]">
              {loading ? (locale === 'es' ? 'Cargando...' : 'Loading...') : meta.title}
            </span>
          </button>
        )}

        {/* Right Bookmark Ribbon or Cancel Load (X) Button */}
        <button
          type="button"
          onClick={() => {
            if (loading) {
              cancelLoad();
            } else {
              soundEngine.play('tick');
              setBookmarksOpen(true);
            }
          }}
          aria-label={
            loading
              ? locale === 'es'
                ? 'Cancelar carga'
                : 'Stop loading'
              : locale === 'es'
              ? 'Marcadores'
              : 'Bookmarks'
          }
          className="flex h-[40px] w-[42px] shrink-0 items-center justify-center rounded-[5px] border border-[#b4b6b9] active:brightness-92"
          style={{
            background: 'linear-gradient(180deg, #f3f3f4 0%, #d4d5d7 100%)',
            boxShadow: 'inset 0 1px 0 #ffffff',
          }}
        >
          {loading ? <CancelLoadIcon /> : <BookmarkRibbonIcon />}
        </button>
      </div>

      {/* Main White Page Viewport */}
      <div className="flex-1 overflow-y-auto bg-white">
        {loading ? (
          <div className="h-full w-full bg-white" aria-busy="true" />
        ) : (
          <>
            {/* ── Reference 1: Google Mobile Homepage ──────────────────────── */}
            {site === 'google' && (
              <div className="px-2 pt-4 pb-6">
                <div
                  className="text-center text-[48px] font-bold leading-none tracking-[-0.03em] select-none"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  <span className="text-[#1858d6]">G</span>
                  <span className="text-[#d93626]">o</span>
                  <span className="text-[#f2bc00]">o</span>
                  <span className="text-[#1858d6]">g</span>
                  <span className="text-[#239b38]">l</span>
                  <span className="text-[#d93626]">e</span>
                </div>

                <form onSubmit={handleGoogleSearch} className="mt-4 flex items-center gap-1.5">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label={locale === 'es' ? 'Buscar en Google' : 'Search Google'}
                    className="h-[34px] flex-1 rounded-[1px] border border-[#9b9d9f] bg-white px-2 text-[14px] text-[#111] focus:border-[#1858d6] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-[34px] shrink-0 rounded-[2px] border border-[#a9abae] px-3 text-[14px] font-normal text-[#111]"
                    style={{
                      background: 'linear-gradient(180deg, #f7f7f7 0%, #dededf 100%)',
                    }}
                  >
                    {locale === 'es' ? 'Search' : 'Search'}
                  </button>
                </form>

                {/* Classic Web · Images · Local · News · more » bar */}
                <div className="mt-2.5 text-center text-[13px] leading-tight">
                  <span className="font-bold text-[#111]">Web</span>
                  <span className="mx-1 text-[#777]">·</span>
                  <button
                    type="button"
                    onClick={() => navigateTo('android')}
                    className="text-[#0000ee] hover:underline"
                  >
                    Images
                  </button>
                  <span className="mx-1 text-[#777]">·</span>
                  <button
                    type="button"
                    onClick={() => navigateTo('wiki')}
                    className="text-[#0000ee] hover:underline"
                  >
                    Local
                  </button>
                  <span className="mx-1 text-[#777]">·</span>
                  <button
                    type="button"
                    onClick={() => navigateTo('technews')}
                    className="text-[#0000ee] hover:underline"
                  >
                    News
                  </button>
                  <span className="mx-1 text-[#777]">·</span>
                  <button
                    type="button"
                    onClick={() => navigateTo('web2010')}
                    className="text-[#0000ee] hover:underline"
                  >
                    more »
                  </button>
                </div>

                {/* Search Results inline if submitted */}
                {submittedQuery && (
                  <div className="mt-4 space-y-2.5 border-t border-[#d8dadc] pt-3 px-1">
                    <p className="text-[11.5px] text-[#666]">
                      {locale === 'es' ? 'Resultados para' : 'Results for'}{' '}
                      <strong>{submittedQuery}</strong>
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateTo('android')}
                      className="block w-full text-left"
                    >
                      <div className="text-[14px] text-[#0000ee] underline">
                        Android.com - Android 2.1, Eclair
                      </div>
                      <div className="text-[11px] text-[#006621]">www.android.com/eclair</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('wiki')}
                      className="block w-full text-left"
                    >
                      <div className="text-[14px] text-[#0000ee] underline">
                        Android (operating system) - Wikipedia
                      </div>
                      <div className="text-[11px] text-[#006621]">
                        en.m.wikipedia.org/wiki/Android
                      </div>
                    </button>
                  </div>
                )}

                {/* 2x2 Offline Demo Shortcut Cards */}
                <div className="mt-6 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'android', label: 'Android' },
                      { id: 'wiki', label: 'Wikipedia' },
                      { id: 'technews', label: 'Tech News' },
                      { id: 'web2010', label: 'The 2010 Web' },
                    ] as { id: SiteId; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className="flex h-[54px] items-center justify-center border border-[#cdd3df] bg-[#f8f9fc] px-2 text-[16px] font-normal text-[#0000ee] transition-colors hover:bg-[#edf1fa] active:bg-[#dce4f5]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <p className="mt-5 text-center text-[11.5px] text-[#777]">
                  Offline demo pages · 2010
                </p>
              </div>
            )}

            {/* ── Reference 2: Android.com - Android 2.1, Eclair ──────────── */}
            {site === 'android' && (
              <div className="px-2.5 pt-2.5 pb-6 text-[#111]">
                <div className="text-[36px] font-bold leading-none tracking-tight text-[#9ac62e]">
                  android
                </div>
                <h1 className="mt-1.5 text-[21px] font-bold leading-tight text-black">
                  Android 2.1, Eclair
                </h1>
                <p className="mt-3 text-[15px] leading-[1.35] text-[#111]">
                  The newest version of Android: Quick Contact for all your contacts, voice input
                  in every text field, live wallpapers that move under your home screen and a new
                  photo gallery in 3D.
                </p>
                <div className="mt-4 flex h-[112px] w-full items-center justify-center bg-[#202a2d]">
                  <span className="text-[34px] font-normal tracking-wide text-[#9cc62e]">
                    Eclair
                  </span>
                </div>
                <h2 className="mt-4 text-[17.5px] font-bold text-black">
                  Google Maps Navigation (Beta)
                </h2>
                <p className="mt-2 text-[15px] leading-[1.35] text-[#111]">
                  Turn-by-turn, voice-guided directions, free on your phone.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('wiki')}
                  className="mt-3 block text-[15px] text-[#0000ee] underline"
                >
                  Learn about Android
                </button>
              </div>
            )}

            {/* ── Reference 3: Wikipedia ──────────────────────────────────── */}
            {site === 'wiki' && (
              <div
                className="px-2.5 pt-3 pb-6 text-[#111]"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                <div className="border-b border-[#b2b4b7] pb-1 text-[20px] tracking-[0.06em] text-[#111]">
                  <span className="text-[24px]">W</span>IKIPEDIA
                </div>
                <h1 className="mt-2.5 text-[22px] font-normal leading-tight text-black">
                  Android (operating system)
                </h1>
                <p className="mt-2 text-[11.5px] text-[#666]">
                  From Wikipedia, the free encyclopedia
                </p>
                <p
                  className="mt-3 text-[14.5px] leading-[1.38] text-[#111]"
                  style={{ fontFamily: 'system-ui, sans-serif' }}
                >
                  <strong>Android</strong> is a mobile operating system based on a modified version
                  of the Linux kernel. It was first developed by Android Inc., bought by Google in
                  2005, and later by the Open Handset Alliance.
                </p>
                <h2 className="mt-4 border-b border-[#b2b4b7] pb-0.5 text-[18px] font-normal text-black">
                  Versions
                </h2>
                <ul
                  className="mt-2.5 list-disc space-y-0.5 pl-6 text-[14.5px] text-[#111]"
                  style={{ fontFamily: 'system-ui, sans-serif' }}
                >
                  <li>1.5 Cupcake</li>
                  <li>1.6 Donut</li>
                  <li>2.0 / 2.1 Eclair</li>
                </ul>
                <p
                  className="mt-3 text-[14.5px] leading-[1.38] text-[#111]"
                  style={{ fontFamily: 'system-ui, sans-serif' }}
                >
                  Android 2.1 brought live wallpapers, a 3D photo gallery and voice input wherever
                  there is a keyboard.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('android')}
                  className="mt-3 block text-[15px] text-[#0000ee] underline"
                  style={{ fontFamily: 'system-ui, sans-serif' }}
                >
                  Official website
                </button>
              </div>
            )}

            {/* ── Reference 4: Tech News ──────────────────────────────────── */}
            {site === 'technews' && (
              <div className="px-2.5 pt-3.5 pb-6 text-[#111]">
                <h1 className="text-[22px] font-bold leading-tight text-black">Tech News</h1>
                <p className="mt-2 border-b border-[#333] pb-2 text-[12px] text-[#777]">
                  Tuesday, February 2, 2010
                </p>

                <button
                  type="button"
                  onClick={() => navigateTo('android')}
                  className="mt-3 block text-left text-[17px] font-bold leading-snug text-[#0000ee] underline"
                >
                  A month with the Nexus One
                </button>
                <p className="mt-2 text-[14.5px] leading-[1.35] text-[#111]">
                  Living with Android 2.1: live wallpapers, voice input and the 3D gallery.
                </p>

                <h2 className="mt-4 text-[17px] font-bold text-black">Maps you can star</h2>
                <p className="mt-1.5 text-[14.5px] leading-[1.35] text-[#111]">
                  Starred places now follow you from your computer to your phone.
                </p>

                <h2 className="mt-4 text-[17px] font-bold text-black">Apps in your pocket</h2>
                <p className="mt-1.5 text-[14.5px] leading-[1.35] text-[#111]">
                  The Market passes twenty thousand apps; here are ten worth a try.
                </p>

                <button
                  type="button"
                  onClick={() => navigateTo('web2010')}
                  className="mt-4 block text-[15px] text-[#0000ee] underline"
                >
                  Visit the 2010 Web
                </button>
              </div>
            )}

            {/* ── Reference 5: The 2010 Web ───────────────────────────────── */}
            {site === 'web2010' && (
              <div className="px-2.5 pt-4 pb-6 text-[#111]">
                <h1 className="text-[22px] font-bold leading-tight text-black">
                  Welcome to the 2010 Web
                </h1>
                <p className="mt-3 text-[15px] leading-[1.35] text-[#111]">
                  A little time capsule from the early smartphone era.
                </p>
                <ul className="mt-3.5 list-disc space-y-0.5 pl-6 text-[15px] text-[#111]">
                  <li>Share photos</li>
                  <li>Check your email</li>
                  <li>Customize your phone</li>
                </ul>
                <button
                  type="button"
                  onClick={() => navigateTo('technews')}
                  className="mt-4 block text-[15px] text-[#0000ee] underline"
                >
                  Read Tech News
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('google')}
                  className="mt-4 block text-[15px] text-[#0000ee] underline"
                >
                  Back to Google
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Authentic Android 2.1 Bookmarks & History Dialog */}
      {bookmarksOpen && (
        <div
          role="dialog"
          aria-label={locale === 'es' ? 'Marcadores' : 'Bookmarks'}
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/65 px-3"
          onClick={() => setBookmarksOpen(false)}
        >
          <div
            className="w-full overflow-hidden rounded-[4px] border border-[#222] bg-white shadow-[0_12px_30px_rgba(0,0,0,0.8)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#4a4b4d] px-3.5 py-2.5 text-[17px] text-white">
              <span>{locale === 'es' ? 'Marcadores' : 'Bookmarks'}</span>
              {history.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const prev = history[history.length - 2];
                    setHistory((h) => h.slice(0, -1));
                    navigateTo(prev, true);
                  }}
                  className="rounded border border-white/25 px-2 py-0.5 text-[11px] text-white/90 hover:bg-white/10"
                >
                  {locale === 'es' ? 'Atrás' : 'Back'}
                </button>
              )}
            </div>
            <div className="divide-y divide-[#d4d4d4]">
              {(Object.keys(SITE_META) as SiteId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigateTo(id)}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-3 text-left hover:bg-[#f2f2f2] active:bg-[#9cd419]/30 ${
                    site === id ? 'bg-[#f4f8e8]' : 'bg-white'
                  }`}
                >
                  <GlobeFavicon />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] text-[#111]">{SITE_META[id].title}</div>
                    <div className="truncate text-[11px] text-[#666]">{SITE_META[id].url}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
