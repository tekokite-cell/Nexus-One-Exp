import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  Disc3,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { MUSIC_ASSETS, MUSIC_TRACKS, MusicTrack } from '../../data/nexusData';
import { Locale } from '../../types';
import { soundEngine } from '../../utils/soundEngine';

export type MusicTabId = 'artists' | 'albums' | 'songs' | 'playlists';

interface MusicAppProps {
  locale: Locale;
  volume: number;
  muted: boolean;
  backHandlerRef?: React.MutableRefObject<(() => boolean) | null>;
}

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MusicApp: React.FC<MusicAppProps> = ({
  locale,
  volume,
  muted,
  backHandlerRef,
}) => {
  const es = locale === 'es';
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [activeTab, setActiveTab] = useState<MusicTabId>('artists');
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);
  const [selectedAlbum, setSelectedAlbum] = useState<string | null>(null);
  const [selectedPlaylist, setSelectedPlaylist] = useState<'recent' | null>(null);
  const [showNowPlaying, setShowNowPlaying] = useState(false);

  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  const currentTrack: MusicTrack | null = useMemo(
    () => MUSIC_TRACKS.find((t) => t.id === currentTrackId) ?? null,
    [currentTrackId]
  );

  const artists = useMemo(() => {
    const map = new Map<string, MusicTrack[]>();
    for (const t of MUSIC_TRACKS) {
      const list = map.get(t.artist) || [];
      list.push(t);
      map.set(t.artist, list);
    }
    return Array.from(map.entries()).map(([name, tracks]) => ({ name, tracks }));
  }, []);

  const albums = useMemo(() => {
    const map = new Map<string, { artist: string; tracks: MusicTrack[] }>();
    for (const t of MUSIC_TRACKS) {
      const entry = map.get(t.album) || { artist: t.artist, tracks: [] };
      entry.tracks.push(t);
      map.set(t.album, entry);
    }
    return Array.from(map.entries()).map(([name, info]) => ({
      name,
      artist: info.artist,
      tracks: info.tracks,
    }));
  }, []);

  const recentTracks = useMemo(
    () => MUSIC_TRACKS.filter((t) => t.recentlyAdded),
    []
  );

  // Sync audio element volume & mute
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.muted = muted;
  }, [volume, muted]);

  // Register hardware Back handler
  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (showNowPlaying) {
        setShowNowPlaying(false);
        return true;
      }
      if (selectedArtist) {
        setSelectedArtist(null);
        return true;
      }
      if (selectedAlbum) {
        setSelectedAlbum(null);
        return true;
      }
      if (selectedPlaylist) {
        setSelectedPlaylist(null);
        return true;
      }
      return false;
    };
    return () => {
      backHandlerRef.current = null;
    };
  });

  const playTrack = (track: MusicTrack, openPlayer = true) => {
    soundEngine.play('tick');
    setCurrentTrackId(track.id);
    setCurrentTime(0);
    setDuration(track.durationSec);
    if (openPlayer) setShowNowPlaying(true);

    const audio = audioRef.current;
    if (audio) {
      if (audio.getAttribute('data-src') !== track.src) {
        audio.src = track.src;
        audio.setAttribute('data-src', track.src);
      } else {
        audio.currentTime = 0;
      }
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      setIsPlaying(true);
    }
  };

  const togglePlayPause = () => {
    soundEngine.play('tick');
    const audio = audioRef.current;
    if (!currentTrack) {
      playTrack(MUSIC_TRACKS[0], true);
      return;
    }
    if (!audio) {
      setIsPlaying((p) => !p);
      return;
    }
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (!audio.src) {
        audio.src = currentTrack.src;
        audio.setAttribute('data-src', currentTrack.src);
      }
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const stepTrack = (dir: 1 | -1) => {
    const idx = currentTrack
      ? MUSIC_TRACKS.findIndex((t) => t.id === currentTrack.id)
      : 0;
    let nextIdx = (idx + dir + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    if (shuffle && MUSIC_TRACKS.length > 1) {
      nextIdx = (idx + 1 + ((idx + dir + 2) % (MUSIC_TRACKS.length - 1))) % MUSIC_TRACKS.length;
    }
    playTrack(MUSIC_TRACKS[nextIdx], showNowPlaying);
  };

  const handleTabChange = (tab: MusicTabId) => {
    soundEngine.play('tick');
    setActiveTab(tab);
    setSelectedArtist(null);
    setSelectedAlbum(null);
    setSelectedPlaylist(null);
    setShowNowPlaying(false);
  };

  const tabs: { id: MusicTabId; label: string; icon: string }[] = [
    { id: 'artists', label: es ? 'Artistas' : 'Artists', icon: MUSIC_ASSETS.artists },
    { id: 'albums', label: es ? 'Álbumes' : 'Albums', icon: MUSIC_ASSETS.albums },
    { id: 'songs', label: es ? 'Canciones' : 'Songs', icon: MUSIC_ASSETS.songs },
    { id: 'playlists', label: es ? 'Listas reprod' : 'Playlists', icon: MUSIC_ASSETS.playlists },
  ];

  // Shared audio element mounted across library & now playing views
  const audioElement = (
    <audio
      ref={audioRef}
      preload="metadata"
      onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
      onLoadedMetadata={(e) => {
        if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
          setDuration(e.currentTarget.duration);
        }
      }}
      onEnded={() => {
        if (repeat && currentTrack) {
          playTrack(currentTrack, showNowPlaying);
        } else {
          stepTrack(1);
        }
      }}
    />
  );

  // Full Android 2.1 Now Playing screen
  if (showNowPlaying && currentTrack) {
    const safeDur = Math.max(1, duration || currentTrack.durationSec);
    return (
      <div className="animate-app-open flex h-full w-full flex-col bg-black text-white select-none">
        {audioElement}
        {/* Metallic Eclair top header */}
        <div
          className="flex h-[26px] shrink-0 items-center justify-between border-b border-[#3a3c40] px-2"
          style={{
            background: 'linear-gradient(180deg, #b5b7ba 0%, #8a8c90 50%, #6c6e72 100%)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setShowNowPlaying(false);
            }}
            className="flex items-center gap-0.5 text-[11.5px] font-semibold text-white drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]"
            aria-label={es ? 'Volver a biblioteca' : 'Back to library'}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>{es ? 'Reproduciendo ahora' : 'Now playing'}</span>
          </button>
          <span className="text-[10.5px] font-medium text-white/90">
            {MUSIC_TRACKS.findIndex((t) => t.id === currentTrack.id) + 1}/{MUSIC_TRACKS.length}
          </span>
        </div>

        {/* Center album art area */}
        <div className="flex flex-1 flex-col items-center justify-center px-5 py-4 bg-gradient-to-b from-[#17191c] via-[#0b0c0e] to-black">
          <div
            className="relative flex h-[200px] w-[200px] items-center justify-center overflow-hidden rounded-[6px] border border-white/15 shadow-[0_14px_30px_rgba(0,0,0,0.85)]"
            style={{
              background:
                'radial-gradient(circle at 32% 24%, #3c4248 0%, #1d2024 55%, #0c0d0f 100%)',
            }}
          >
            <Disc3
              className={`h-28 w-28 text-[#9ca2a8]/70 ${isPlaying ? 'animate-spin' : ''}`}
              style={{ animationDuration: '6s' }}
              strokeWidth={1.3}
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/12 to-transparent" />
          </div>

          <div className="mt-5 w-full text-center">
            <h2 className="truncate text-[18px] font-normal text-white">
              {currentTrack.title}
            </h2>
            <p className="mt-0.5 truncate text-[13px] text-[#aeb1b6]">
              {currentTrack.artist}
            </p>
            <p className="truncate text-[11.5px] text-[#787b80]">
              {currentTrack.album}
            </p>
          </div>
        </div>

        {/* Eclair Transport Controls & Progress Bar */}
        <div
          className="border-t border-[#434549] px-3 pb-3 pt-2.5"
          style={{
            background: 'linear-gradient(180deg, #2d2f33 0%, #16171a 100%)',
          }}
        >
          {/* Mode toggles */}
          <div className="mb-2 flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setShuffle((s) => !s);
              }}
              aria-label={es ? 'Aleatorio' : 'Shuffle'}
              className={`rounded-[3px] px-2 py-1 text-[11px] font-medium flex items-center gap-1 border ${
                shuffle
                  ? 'border-[#7fb800] bg-[#7fb800]/20 text-[#9ce000]'
                  : 'border-white/15 bg-black/30 text-[#b0b3b8]'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center gap-1 text-[11px] text-[#9b9ea3]">
              <Volume2 className="h-3.5 w-3.5" />
              <span>{muted ? '0%' : `${Math.round(volume * 100)}%`}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setRepeat((r) => !r);
              }}
              aria-label={es ? 'Repetir' : 'Repeat'}
              className={`rounded-[3px] px-2 py-1 text-[11px] font-medium flex items-center gap-1 border ${
                repeat
                  ? 'border-[#7fb800] bg-[#7fb800]/20 text-[#9ce000]'
                  : 'border-white/15 bg-black/30 text-[#b0b3b8]'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Seekbar */}
          <div className="mb-2.5 flex items-center gap-2 text-[10.5px] font-mono-tech text-[#c2c4c8]">
            <span>{formatSec(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={safeDur}
              step={0.1}
              value={Math.min(currentTime, safeDur)}
              aria-label={es ? 'Progreso de reproducción' : 'Playback progress'}
              onChange={(e) => {
                const next = Number(e.target.value);
                setCurrentTime(next);
                if (audioRef.current) audioRef.current.currentTime = next;
              }}
              className="h-1.5 flex-1 cursor-pointer accent-[#ffa800]"
            />
            <span>{formatSec(safeDur)}</span>
          </div>

          {/* Silver metallic transport buttons */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => stepTrack(-1)}
              aria-label={es ? 'Pista anterior' : 'Previous track'}
              className="flex h-[42px] items-center justify-center rounded-[4px] border border-[#0b0c0d] text-[#141517] active:brightness-90"
              style={{
                background: 'linear-gradient(180deg, #f0f1f3 0%, #c8cacd 55%, #a8aaae 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85)',
              }}
            >
              <SkipBack className="h-5 w-5 fill-current" />
            </button>

            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? (es ? 'Pausar' : 'Pause') : es ? 'Reproducir' : 'Play'}
              className="flex h-[42px] items-center justify-center rounded-[4px] border border-[#0b0c0d] text-[#141517] active:brightness-90"
              style={{
                background: 'linear-gradient(180deg, #fafafa 0%, #d4d6d9 55%, #b1b3b7 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9)',
              }}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => stepTrack(1)}
              aria-label={es ? 'Siguiente pista' : 'Next track'}
              className="flex h-[42px] items-center justify-center rounded-[4px] border border-[#0b0c0d] text-[#141517] active:brightness-90"
              style={{
                background: 'linear-gradient(180deg, #f0f1f3 0%, #c8cacd 55%, #a8aaae 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85)',
              }}
            >
              <SkipForward className="h-5 w-5 fill-current" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-app-open flex h-full w-full flex-col bg-black text-white select-none">
      {audioElement}

      {/* Authentic Android 2.1 Eclair 4-Tab Bar (matching refs 090237 & 090300) */}
      <div
        role="tablist"
        aria-label={es ? 'Biblioteca de música' : 'Music library'}
        className="grid h-[64px] w-full shrink-0 grid-cols-4 border-b border-[#0d0e10] bg-[#18191b]"
      >
        {tabs.map((tab, idx) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab.id)}
              className={`relative flex h-full flex-col items-center justify-between px-0.5 pb-[5px] pt-[7px] transition-colors ${
                idx < 3 ? 'border-r border-[#0f1012]' : ''
              } focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#ffa800]`}
              style={{
                background: isActive
                  ? 'linear-gradient(180deg, #a7a9ac 0%, #929497 52%, #7f8184 53%, #8d8f92 100%)'
                  : 'linear-gradient(180deg, #4b4d50 0%, #2b2d30 52%, #151618 53%, #232528 100%)',
                boxShadow: isActive
                  ? 'inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -3px 0 #d9dbde'
                  : 'inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(255,255,255,0.16)',
              }}
            >
              <img
                src={tab.icon}
                alt=""
                aria-hidden="true"
                draggable={false}
                className={`h-[30px] w-[30px] object-contain transition-all ${
                  isActive ? 'opacity-100 brightness-100' : 'opacity-50 brightness-[0.58]'
                }`}
              />
              <span
                className={`w-full truncate text-center leading-none tracking-[-0.02em] ${
                  tab.id === 'playlists' ? 'text-[11px]' : 'text-[12px]'
                } ${isActive ? 'font-normal text-white' : 'font-normal text-[#9b9da1]'}`}
                style={{
                  textShadow: isActive ? '0 -1px 0 rgba(0,0,0,0.35)' : 'none',
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sub-navigation breadcrumb when inside an Artist, Album, or Playlist */}
      {(selectedArtist || selectedAlbum || selectedPlaylist) && (
        <div
          className="flex h-[28px] shrink-0 items-center justify-between border-b border-[#3a3c40] px-2"
          style={{
            background: 'linear-gradient(180deg, #3c3e42 0%, #242628 100%)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setSelectedArtist(null);
              setSelectedAlbum(null);
              setSelectedPlaylist(null);
            }}
            className="flex items-center gap-1 text-[12px] font-medium text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>
              {selectedArtist ||
                selectedAlbum ||
                (es ? 'Añadidas recientemente' : 'Recently added')}
            </span>
          </button>
        </div>
      )}

      {/* Black list body matching Android 2.1 Eclair Music */}
      <div className="flex-1 overflow-y-auto bg-black">
        {/* PLAYLISTS TAB — exact visual match to ref 090300 */}
        {activeTab === 'playlists' && !selectedPlaylist && (
          <div className="divide-y divide-[#2b2d30] border-b border-[#2b2d30]">
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setSelectedPlaylist('recent');
              }}
              className="flex h-[62px] w-full items-center gap-3.5 px-2.5 text-left hover:bg-white/[0.06] active:bg-[#ffa800]/30"
            >
              {/* Authentic dark grey [+list] square icon matching ref 090300 */}
              <div
                className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[1px] border border-[#2a2c2f]"
                style={{
                  background: 'linear-gradient(180deg, #3a3c3f 0%, #2e3033 100%)',
                }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 36 36" className="h-[34px] w-[34px] text-[#66686b]">
                  {/* Plus mark top-left */}
                  <rect x="3" y="7" width="8" height="2.4" fill="currentColor" />
                  <rect x="5.8" y="4.2" width="2.4" height="8" fill="currentColor" />
                  {/* Three playlist rows */}
                  <rect x="13.5" y="6.8" width="19" height="3.2" fill="currentColor" />
                  <rect x="3" y="16" width="5" height="3.2" fill="currentColor" />
                  <rect x="11" y="16" width="21.5" height="3.2" fill="currentColor" />
                  <rect x="3" y="25" width="5" height="3.2" fill="currentColor" />
                  <rect x="11" y="25" width="21.5" height="3.2" fill="currentColor" />
                </svg>
              </div>
              <span className="truncate text-[17.5px] font-normal text-white">
                {es ? 'Añadidas recientemente' : 'Recently added'}
              </span>
            </button>
          </div>
        )}

        {/* RECENTLY ADDED PLAYLIST DETAIL */}
        {activeTab === 'playlists' && selectedPlaylist === 'recent' && (
          <div className="divide-y divide-[#2b2d30] border-b border-[#2b2d30]">
            {recentTracks.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => playTrack(track, true)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-white/[0.06] active:bg-[#ffa800]/30"
              >
                <div className="min-w-0">
                  <div className="truncate text-[16px] font-normal text-white">
                    {track.title}
                  </div>
                  <div className="truncate text-[12px] text-[#9b9ea3]">
                    {track.artist}
                  </div>
                </div>
                <span className="shrink-0 font-mono-tech text-[11px] text-[#8d9095]">
                  {formatSec(track.durationSec)}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* ARTISTS TAB */}
        {activeTab === 'artists' && !selectedArtist && (
          <div className="divide-y divide-[#2b2d30] border-b border-[#2b2d30]">
            {artists.map((artist) => (
              <button
                key={artist.name}
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setSelectedArtist(artist.name);
                }}
                className="flex w-full items-center justify-between px-3 py-3 text-left hover:bg-white/[0.06] active:bg-[#ffa800]/30"
              >
                <div className="min-w-0">
                  <div className="truncate text-[17px] font-normal text-white">
                    {artist.name}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#9b9ea3]">
                    {artist.tracks.length}{' '}
                    {artist.tracks.length === 1
                      ? es
                        ? 'canción'
                        : 'song'
                      : es
                      ? 'canciones'
                      : 'songs'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ARTIST DETAIL */}
        {activeTab === 'artists' && selectedArtist && (
          <div className="divide-y divide-[#2b2d30] border-b border-[#2b2d30]">
            {MUSIC_TRACKS.filter((t) => t.artist === selectedArtist).map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => playTrack(track, true)}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-white/[0.06] active:bg-[#ffa800]/30"
              >
                <div className="min-w-0">
                  <div className="truncate text-[16px] font-normal text-white">
                    {track.title}
                  </div>
                  <div className="truncate text-[12px] text-[#9b9ea3]">
                    {track.album}
                  </div>
                </div>
                <span className="shrink-0 font-mono-tech text-[11px] text-[#8d9095]">
                  {formatSec(track.durationSec)}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* ALBUMS TAB */}
        {activeTab === 'albums' && !selectedAlbum && (
          <div className="divide-y divide-[#2b2d30] border-b border-[#2b2d30]">
            {albums.map((album) => (
              <button
                key={album.name}
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setSelectedAlbum(album.name);
                }}
                className="flex w-full items-center gap-3 px-2.5 py-2.5 text-left hover:bg-white/[0.06] active:bg-[#ffa800]/30"
              >
                <div className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[2px] border border-[#323437] bg-[#1c1e21]">
                  <Disc3 className="h-6 w-6 text-[#8e9298]" strokeWidth={1.6} />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[16.5px] font-normal text-white">
                    {album.name}
                  </div>
                  <div className="truncate text-[12px] text-[#9b9ea3]">
                    {album.artist}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ALBUM DETAIL */}
        {activeTab === 'albums' && selectedAlbum && (
          <div className="divide-y divide-[#2b2d30] border-b border-[#2b2d30]">
            {MUSIC_TRACKS.filter((t) => t.album === selectedAlbum).map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => playTrack(track, true)}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-white/[0.06] active:bg-[#ffa800]/30"
              >
                <div className="min-w-0">
                  <div className="truncate text-[16px] font-normal text-white">
                    {track.title}
                  </div>
                  <div className="truncate text-[12px] text-[#9b9ea3]">
                    {track.artist}
                  </div>
                </div>
                <span className="shrink-0 font-mono-tech text-[11px] text-[#8d9095]">
                  {formatSec(track.durationSec)}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* SONGS TAB */}
        {activeTab === 'songs' && (
          <div className="divide-y divide-[#2b2d30] border-b border-[#2b2d30]">
            {MUSIC_TRACKS.map((track) => {
              const isCurrent = currentTrackId === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => playTrack(track, true)}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-white/[0.06] active:bg-[#ffa800]/30"
                >
                  <div className="min-w-0 flex-1">
                    <div
                      className={`truncate text-[16px] font-normal ${
                        isCurrent ? 'text-[#8ee600]' : 'text-white'
                      }`}
                    >
                      {track.title}
                    </div>
                    <div className="truncate text-[12px] text-[#9b9ea3]">
                      {track.artist} · {track.album}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono-tech text-[11px] text-[#8d9095]">
                    {formatSec(track.durationSec)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Now Playing mini-bar when a song is selected */}
      {currentTrack && (
        <div className="flex h-[50px] shrink-0 items-center justify-between border-t border-[#434549] bg-[#1e2022] px-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setShowNowPlaying(true);
            }}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          >
            <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[2px] border border-white/15 bg-[#2a2d31]">
              <Disc3 className="h-5 w-5 text-[#9ca2a8]" strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-medium text-white">
                {currentTrack.title}
              </div>
              <div className="truncate text-[11px] text-[#9b9ea3]">
                {currentTrack.artist}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPlaying ? (es ? 'Pausar' : 'Pause') : es ? 'Reproducir' : 'Play'}
            className="ml-2 flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[3px] border border-black bg-gradient-to-b from-[#fafafa] to-[#c0c2c6] text-[#141517] active:brightness-90"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current ml-0.5" />
            )}
          </button>
        </div>
      )}
    </div>
  );
};
