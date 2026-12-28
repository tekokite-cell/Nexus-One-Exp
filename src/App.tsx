import React, { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_CALL_LOG,
  INITIAL_CONTACTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_THREADS,
  WALLPAPERS,
} from './data/nexusData';
import {
  AppId,
  CallLogEntry,
  DeviceStateSettings,
  MessageThread,
  NotificationItem,
  PersistedState,
  WallpaperId,
} from './types';
import { clampScreenIndex, DEFAULT_HOME_SCREEN } from './utils/nexusLogic';
import { soundEngine } from './utils/soundEngine';
import { HardwareButton, NexusFrame } from './components/NexusFrame';
import { WallpaperLayer } from './components/WallpaperLayer';
import { StatusBar } from './components/StatusBar';
import { LockScreen } from './components/LockScreen';
import { HomeScreen } from './components/HomeScreen';
import { AppDrawer } from './components/AppDrawer';
import { NotificationShade } from './components/NotificationShade';
import { ContextMenu } from './components/ContextMenu';
import { RecentAppsDialog } from './components/RecentAppsDialog';
import { BootAnimation } from './components/BootAnimation';
import { StudioPanel } from './components/StudioPanel';
import { PhoneApp } from './components/apps/PhoneApp';
import { MessagingApp } from './components/apps/MessagingApp';
import { BrowserApp } from './components/apps/BrowserApp';
import { SearchApp } from './components/apps/SearchApp';
import { SettingsApp } from './components/apps/SettingsApp';
import { ClockApp } from './components/apps/ClockApp';
import { GalleryApp } from './components/apps/GalleryApp';
import { MusicApp } from './components/apps/MusicApp';
import { MarketApp } from './components/apps/MarketApp';
import { MailApp } from './components/apps/MailApp';
import { SimpleStockApps } from './components/apps/SimpleStockApps';

const STORAGE_KEY = 'nexus-one-eclair-state-v1';

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        wallpaperId:
          parsed.wallpaperId && WALLPAPERS.some((w) => w.id === parsed.wallpaperId)
            ? parsed.wallpaperId
            : 'nexus',
        homeScreenIndex: clampScreenIndex(parsed.homeScreenIndex ?? DEFAULT_HOME_SCREEN),
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        threads: Array.isArray(parsed.threads) && parsed.threads.length > 0 ? parsed.threads : INITIAL_THREADS,
        callLog: Array.isArray(parsed.callLog) ? parsed.callLog : INITIAL_CALL_LOG,
      };
    }
  } catch {
    // Fallback to clean stock defaults
  }
  return {
    wallpaperId: 'nexus',
    homeScreenIndex: DEFAULT_HOME_SCREEN,
    settings: DEFAULT_SETTINGS,
    threads: INITIAL_THREADS,
    callLog: INITIAL_CALL_LOG,
  };
}

export default function App() {
  const initial = loadInitialState();
  const skipLockOnStart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [now, setNow] = useState<Date>(() => new Date());
  const [wallpaperId, setWallpaperId] = useState<WallpaperId>(initial.wallpaperId);
  const [homeScreenIndex, setHomeScreenIndex] = useState<number>(initial.homeScreenIndex);
  const [dragOffset, setDragOffset] = useState<number>(initial.homeScreenIndex);
  const [isDragging, setIsDragging] = useState(false);

  const [settings, setSettings] = useState<DeviceStateSettings>(initial.settings);
  const [threads, setThreads] = useState<MessageThread[]>(initial.threads);
  const [callLog, setCallLog] = useState<CallLogEntry[]>(initial.callLog);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [screenOn, setScreenOn] = useState(true);
  const [isLocked, setIsLocked] = useState(!skipLockOnStart);
  const [isBooting, setIsBooting] = useState(false);
  const bootTimerRef = useRef<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const [recentApps, setRecentApps] = useState<AppId[]>(['contacts']);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [dialPrefill, setDialPrefill] = useState('');
  const [audioPulse, setAudioPulse] = useState(0);

  const settingsBackHandlerRef = useRef<(() => boolean) | null>(null);
  const musicBackHandlerRef = useRef<(() => boolean) | null>(null);
  const marketBackHandlerRef = useRef<(() => boolean) | null>(null);
  const mailBackHandlerRef = useRef<(() => boolean) | null>(null);
  const galleryBackHandlerRef = useRef<(() => boolean) | null>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const [screenSize, setScreenSize] = useState({ width: 342, height: 568 });

  // Live clock tick
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Measure actual rendered WVGA viewport inside frame for exact parallax pixel math
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const measure = () => {
      setScreenSize({
        width: el.clientWidth || 342,
        height: el.clientHeight || 568,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keep sound engine in sync with settings + audio pulse for VU Meter live wallpaper
  useEffect(() => {
    soundEngine.setVolume(settings.volume);
    soundEngine.setMuted(settings.muted || settings.silentMode);
    soundEngine.setAlarmTone(settings.alarmToneId || 'argon');
  }, [settings.volume, settings.muted, settings.silentMode, settings.alarmToneId]);

  useEffect(() => {
    let decayTimer: number | undefined;
    const unsub = soundEngine.subscribe((_key, intensity) => {
      setAudioPulse(intensity);
      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => setAudioPulse(0), 320);
    });
    return () => {
      unsub();
      window.clearTimeout(decayTimer);
    };
  }, []);

  // Persist user preferences & SMS threads to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        wallpaperId,
        homeScreenIndex,
        settings,
        threads,
        callLog,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [wallpaperId, homeScreenIndex, settings, threads, callLog]);

  // Keyboard navigation shortcuts (ArrowLeft/Right for home parallax screens, Escape for Back)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!isLocked && screenOn && !activeApp && !drawerOpen) {
        if (e.key === 'ArrowLeft') {
          setHomeScreenIndex((i) => {
            const next = clampScreenIndex(i - 1);
            setDragOffset(next);
            return next;
          });
          soundEngine.play('tick');
        } else if (e.key === 'ArrowRight') {
          setHomeScreenIndex((i) => {
            const next = clampScreenIndex(i + 1);
            setDragOffset(next);
            return next;
          });
          soundEngine.play('tick');
        }
      }
      if (e.key === 'Escape') {
        handleHardwarePress('back');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const activeWallpaper = WALLPAPERS.find((w) => w.id === wallpaperId) || WALLPAPERS[0];
  const unreadThreadCount = threads.filter((t) => t.unread).length;
  const hasUnreadNotification =
    unreadThreadCount > 0 || notifications.some((n) => n.unread);

  const updateSettings = (patch: Partial<DeviceStateSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const changeHomeScreen = (index: number) => {
    const clamped = clampScreenIndex(index);
    soundEngine.play('tick');
    setHomeScreenIndex(clamped);
    setDragOffset(clamped);
    if (isLocked) {
      setIsLocked(false);
    }
    setActiveApp(null);
    setDrawerOpen(false);
    setShadeOpen(false);
    setRecentOpen(false);
  };

  const handleOpenApp = (id: AppId) => {
    soundEngine.play('tick');
    setShadeOpen(false);
    setDrawerOpen(false);
    setMenuOpen(false);
    setRecentOpen(false);
    setIsLocked(false);
    if (id === 'messaging') {
      setNotifications((prev) =>
        prev.map((n) => (n.appId === 'messaging' ? { ...n, unread: false } : n))
      );
    }
    setRecentApps((prev) => [id, ...prev.filter((appId) => appId !== id)].slice(0, 6));
    setActiveApp(id);
  };

  const handleHomeLongPress = () => {
    if (!screenOn || isLocked || isBooting) return;
    soundEngine.play('tick');
    setShadeOpen(false);
    setMenuOpen(false);
    setRecentOpen(true);
  };

  const handleHardwarePress = (btn: HardwareButton) => {
    if (!screenOn) {
      setScreenOn(true);
      soundEngine.play('tick');
      return;
    }

    if (btn === 'home') {
      soundEngine.play('tick');
      if (isLocked) {
        return;
      }
      if (recentOpen || shadeOpen || menuOpen || drawerOpen || activeApp) {
        setRecentOpen(false);
        setShadeOpen(false);
        setMenuOpen(false);
        setDrawerOpen(false);
        setActiveApp(null);
      } else {
        setHomeScreenIndex(DEFAULT_HOME_SCREEN);
        setDragOffset(DEFAULT_HOME_SCREEN);
      }
      return;
    }

    if (btn === 'back') {
      soundEngine.play('tick');
      if (recentOpen) setRecentOpen(false);
      else if (shadeOpen) setShadeOpen(false);
      else if (menuOpen) setMenuOpen(false);
      else if (activeApp === 'settings' && settingsBackHandlerRef.current?.()) return;
      else if (activeApp === 'music' && musicBackHandlerRef.current?.()) return;
      else if (activeApp === 'market' && marketBackHandlerRef.current?.()) return;
      else if (activeApp === 'mail' && mailBackHandlerRef.current?.()) return;
      else if (activeApp === 'gallery' && galleryBackHandlerRef.current?.()) return;
      else if (activeApp === 'messaging' && activeThreadId) setActiveThreadId(null);
      else if (activeApp) setActiveApp(null);
      else if (drawerOpen) setDrawerOpen(false);
      return;
    }

    if (btn === 'menu') {
      soundEngine.play('tick');
      if (!isLocked) {
        setRecentOpen(false);
        setShadeOpen(false);
        setMenuOpen((m) => !m);
      }
      return;
    }

    if (btn === 'search') {
      handleOpenApp('search');
      return;
    }

    if (btn === 'trackball') {
      soundEngine.play('tick');
      if (isLocked) {
        if (!settings.patternEnabled || !(settings.unlockPattern && settings.unlockPattern.length >= 4)) {
          setIsLocked(false);
          soundEngine.play('unlock');
        }
      } else if (hasUnreadNotification) {
        setShadeOpen(true);
      } else if (!activeApp && !drawerOpen) {
        setDrawerOpen(true);
      }
    }
  };

  const handleUnlock = () => {
    soundEngine.play('unlock');
    setIsLocked(false);
  };

  const handleToggleLock = () => {
    if (!screenOn) {
      setScreenOn(true);
      setIsLocked(true);
      soundEngine.play('tick');
      return;
    }
    if (isLocked) {
      handleUnlock();
    } else {
      soundEngine.stopActive();
      soundEngine.play('lock');
      setShadeOpen(false);
      setMenuOpen(false);
      setDrawerOpen(false);
      setRecentOpen(false);
      setActiveApp(null);
      setIsLocked(true);
    }
  };

  const handleTogglePower = () => {
    if (screenOn) {
      soundEngine.stopActive();
      soundEngine.play('lock');
      setScreenOn(false);
    } else {
      soundEngine.play('tick');
      setScreenOn(true);
      setIsLocked(true);
    }
  };

  const finishBoot = () => {
    if (bootTimerRef.current !== null) {
      window.clearTimeout(bootTimerRef.current);
      bootTimerRef.current = null;
    }
    setIsBooting(false);
    setIsLocked(true);
  };

  const handlePlayBoot = () => {
    if (bootTimerRef.current !== null) {
      window.clearTimeout(bootTimerRef.current);
    }
    setScreenOn(true);
    setActiveApp(null);
    setDrawerOpen(false);
    setShadeOpen(false);
    setMenuOpen(false);
    setRecentOpen(false);
    setIsBooting(true);
    soundEngine.play('boot');
    // Safety fallback in case video playback stalls
    bootTimerRef.current = window.setTimeout(finishBoot, 7000);
  };

  const handleSimulateNotification = () => {
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const note: NotificationItem = {
      id: `n-${Date.now()}`,
      appId: 'messaging',
      title: 'Elena Vargas',
      subtitle:
        settings.locale === 'es'
          ? '¡Mira cómo brilla el trackball con cada aviso nuevo!'
          : 'Watch the trackball glow on every new alert!',
      time: timeStr,
      unread: true,
    };
    setNotifications((prev) => [note, ...prev]);
    soundEngine.play('notification');
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    soundEngine.play('tick');
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: false,
              messages: [
                ...t.messages,
                { id: `m-${Date.now()}`, from: 'me', text, time: timeStr },
              ],
            }
          : t
      )
    );

    // Friendly instant retro reply after a short beat
    window.setTimeout(() => {
      soundEngine.play('sms');
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                unread: activeApp !== 'messaging' || activeThreadId !== threadId,
                messages: [
                  ...t.messages,
                  {
                    id: `m-rep-${Date.now()}`,
                    from: 'them',
                    text:
                      settings.locale === 'es'
                        ? 'Recibido en Android 2.1 Eclair.'
                        : 'Received on Android 2.1 Eclair.',
                    time: timeStr,
                  },
                ],
              }
            : t
        )
      );
    }, 1100);
  };

  const brightnessFilter =
    settings.brightness === 0 ? 'brightness(0.62)' : settings.brightness === 1 ? 'brightness(0.84)' : 'brightness(1)';

  return (
    <main
      className="relative min-h-screen w-full overflow-x-hidden flex items-center justify-center px-5 py-6 lg:px-12 lg:py-8"
      style={{
        background:
          'radial-gradient(circle at 38% 48%, #1d2027 0%, #111317 48%, #0a0b0d 100%)',
      }}
    >
      <div className="mx-auto flex w-full max-w-[1040px] flex-col items-center justify-center gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-14">
        {/* Focal Anchor: Google Nexus One Hardware Device */}
        <section
          aria-label="Google Nexus One simulator"
          className="flex w-full shrink-0 items-center justify-center lg:w-auto"
        >
          <NexusFrame
            locale={settings.locale}
            hasUnreadNotification={hasUnreadNotification}
            screenOn={screenOn}
            onHardwarePress={handleHardwarePress}
            onHomeLongPress={handleHomeLongPress}
          >
            <div
              ref={screenRef}
              className="relative flex h-full w-full flex-col overflow-hidden bg-black font-eclair"
              style={{ filter: brightnessFilter }}
            >
              {/* True horizontal parallax wallpaper layer spanning beneath lockscreen, launcher & drawer */}
              <WallpaperLayer
                wallpaper={activeWallpaper}
                screenOffset={dragOffset}
                isDragging={isDragging}
                liveEnabled={settings.liveWallpaper}
                audioPulse={audioPulse}
                containerWidth={screenSize.width}
                containerHeight={screenSize.height}
                dimmed={drawerOpen}
              />

              {/* Android 2.1 Top Status Bar */}
              {!isBooting && (
                <StatusBar
                  now={now}
                  wifi={settings.wifi && !settings.airplaneMode}
                  bluetooth={settings.bluetooth && !settings.airplaneMode}
                  silentMode={settings.silentMode || settings.muted}
                  hasUnreadMessage={unreadThreadCount > 0}
                  alarmEnabled={settings.alarmEnabled}
                  use24Hour={settings.use24Hour ?? true}
                  locale={settings.locale}
                  onOpenShade={() => {
                    soundEngine.play('tick');
                    setShadeOpen((v) => !v);
                  }}
                />
              )}

              {/* Active OS Screen Layer */}
              <div className="relative flex-1 overflow-hidden">
                {isBooting ? (
                  <BootAnimation onComplete={finishBoot} />
                ) : isLocked ? (
                  <LockScreen
                    now={now}
                    silentMode={settings.silentMode}
                    alarmEnabled={settings.alarmEnabled}
                    alarmTime={settings.alarmTime}
                    use24Hour={settings.use24Hour ?? true}
                    patternEnabled={settings.patternEnabled}
                    unlockPattern={settings.unlockPattern}
                    patternVisible={settings.patternVisible ?? true}
                    locale={settings.locale}
                    onUnlock={handleUnlock}
                    onToggleSilent={() => {
                      soundEngine.play('tick');
                      updateSettings({ silentMode: !settings.silentMode });
                    }}
                    onEmergencyCall={() => {
                      soundEngine.play('tick');
                      setDialPrefill('911');
                      setIsLocked(false);
                      handleOpenApp('phone');
                    }}
                  />
                ) : activeApp ? (
                  <div className="relative h-full w-full">
                    {(activeApp === 'phone' || activeApp === 'contacts') && (
                      <PhoneApp
                        key={activeApp}
                        locale={settings.locale}
                        callLog={callLog}
                        contacts={INITIAL_CONTACTS}
                        bluetoothEnabled={settings.bluetooth}
                        onToggleBluetooth={() => updateSettings({ bluetooth: !settings.bluetooth })}
                        initialNumber={activeApp === 'phone' ? dialPrefill : ''}
                        initialTab={activeApp === 'contacts' ? 'contacts' : 'dial'}
                        onAddCallLog={(entry) => setCallLog((prev) => [entry, ...prev])}
                      />
                    )}
                    {activeApp === 'messaging' && (
                      <MessagingApp
                        locale={settings.locale}
                        threads={threads}
                        activeThreadId={activeThreadId}
                        onSelectThread={(id) => {
                          setActiveThreadId(id);
                          if (id) {
                            setThreads((prev) =>
                              prev.map((t) => (t.id === id ? { ...t, unread: false } : t))
                            );
                          }
                        }}
                        onSendMessage={handleSendMessage}
                        onCreateThread={(recipient, text) => {
                          const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(
                            now.getMinutes()
                          ).padStart(2, '0')}`;
                          const newThread: MessageThread = {
                            id: `t-${Date.now()}`,
                            contactId: `custom-${Date.now()}`,
                            contactName: recipient,
                            phone: recipient,
                            unread: false,
                            messages: [
                              {
                                id: `m-${Date.now()}`,
                                from: 'me',
                                text,
                                time: nowTime,
                              },
                            ],
                          };
                          soundEngine.play('tick');
                          setThreads((prev) => [newThread, ...prev]);
                          setActiveThreadId(newThread.id);
                        }}
                        onDeleteThread={(threadId) => {
                          setThreads((prev) => prev.filter((t) => t.id !== threadId));
                          if (activeThreadId === threadId) {
                            setActiveThreadId(null);
                          }
                        }}
                      />
                    )}
                    {activeApp === 'browser' && <BrowserApp locale={settings.locale} />}
                    {activeApp === 'search' && (
                      <SearchApp
                        locale={settings.locale}
                        contacts={INITIAL_CONTACTS}
                        onOpenApp={handleOpenApp}
                        onCall={(phone) => {
                          setDialPrefill(phone);
                          handleOpenApp('phone');
                        }}
                      />
                    )}
                    {activeApp === 'settings' && (
                      <SettingsApp
                        settings={settings}
                        locale={settings.locale}
                        onUpdateSettings={updateSettings}
                        onResetDefaults={() => setSettings(DEFAULT_SETTINGS)}
                        onOpenApp={handleOpenApp}
                        backHandlerRef={settingsBackHandlerRef}
                      />
                    )}
                    {activeApp === 'clock' && (
                      <ClockApp
                        now={now}
                        locale={settings.locale}
                        alarmEnabled={settings.alarmEnabled}
                        alarmTime={settings.alarmTime}
                        alarmToneId={settings.alarmToneId || 'argon'}
                        onToggleAlarm={() =>
                          updateSettings({ alarmEnabled: !settings.alarmEnabled })
                        }
                        onSelectAlarmTone={(id) => {
                          updateSettings({ alarmToneId: id });
                          soundEngine.setAlarmTone(id);
                        }}
                        onUpdateAlarm={(patch) => {
                          updateSettings(patch);
                          if (patch.alarmToneId) {
                            soundEngine.setAlarmTone(patch.alarmToneId);
                          }
                        }}
                        onOpenApp={handleOpenApp}
                        onGoHome={() => setActiveApp(null)}
                      />
                    )}
                    {activeApp === 'gallery' && (
                      <GalleryApp
                        locale={settings.locale}
                        activeWallpaperId={wallpaperId}
                        onSelectWallpaper={(id) => setWallpaperId(id)}
                        onDone={() => setActiveApp(null)}
                        backHandlerRef={galleryBackHandlerRef}
                      />
                    )}
                    {activeApp === 'music' && (
                      <MusicApp
                        locale={settings.locale}
                        volume={settings.volume}
                        muted={settings.muted || settings.silentMode}
                        backHandlerRef={musicBackHandlerRef}
                      />
                    )}
                    {activeApp === 'market' && (
                      <MarketApp
                        locale={settings.locale}
                        onOpenApp={handleOpenApp}
                        backHandlerRef={marketBackHandlerRef}
                      />
                    )}
                    {activeApp === 'mail' && (
                      <MailApp
                        locale={settings.locale}
                        backHandlerRef={mailBackHandlerRef}
                      />
                    )}
                    {activeApp === 'maps' && (
                      <SimpleStockApps id="maps" locale={settings.locale} />
                    )}
                  </div>
                ) : (
                  <HomeScreen
                    now={now}
                    screenIndex={homeScreenIndex}
                    settings={settings}
                    locale={settings.locale}
                    unreadCount={unreadThreadCount}
                    onChangeScreen={changeHomeScreen}
                    onDragOffsetChange={(offset, dragging) => {
                      setDragOffset(offset);
                      setIsDragging(dragging);
                    }}
                    onOpenApp={handleOpenApp}
                    onOpenDrawer={() => {
                      soundEngine.play('tick');
                      setDrawerOpen(true);
                    }}
                    onToggleSetting={(key) => {
                      soundEngine.play('tick');
                      updateSettings({ [key]: !settings[key] });
                    }}
                    onCycleBrightness={() => {
                      soundEngine.play('tick');
                      updateSettings({ brightness: (settings.brightness + 1) % 3 });
                    }}
                  />
                )}

                {/* Translucent 3D-feel App Drawer Overlay */}
                {drawerOpen && !isLocked && !activeApp && (
                  <AppDrawer
                    locale={settings.locale}
                    onOpenApp={handleOpenApp}
                    onClose={() => {
                      soundEngine.play('tick');
                      setDrawerOpen(false);
                    }}
                  />
                )}

                {/* Hardware Menu Context Sheet */}
                {menuOpen && !isLocked && (
                  <ContextMenu
                    locale={settings.locale}
                    onWallpapers={() => handleOpenApp('gallery')}
                    onSearch={() => handleOpenApp('search')}
                    onNotifications={() => setShadeOpen(true)}
                    onSettings={() => handleOpenApp('settings')}
                    onLock={handleToggleLock}
                    onClose={() => setMenuOpen(false)}
                  />
                )}
                {/* Pull-down Light-Grey Android 2.1 Notification Shade (below StatusBar) */}
                {shadeOpen && (
                  <NotificationShade
                    now={now}
                    locale={settings.locale}
                    notifications={notifications}
                    onClose={() => {
                      soundEngine.play('tick');
                      setShadeOpen(false);
                    }}
                    onClearAll={() => {
                      soundEngine.play('tick');
                      setNotifications([]);
                    }}
                    onSelectNotification={(item) => {
                      setNotifications((prev) =>
                        prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
                      );
                      handleOpenApp(item.appId);
                    }}
                    onOpenApp={handleOpenApp}
                  />
                )}
              </div>

              {/* Long-press Home Recent Apps Dialog (blurs entire screen incl. StatusBar) */}
              {recentOpen && !isLocked && !isBooting && (
                <RecentAppsDialog
                  recentAppIds={recentApps}
                  locale={settings.locale}
                  onSelectApp={handleOpenApp}
                  onClose={() => {
                    soundEngine.play('tick');
                    setRecentOpen(false);
                  }}
                />
              )}
            </div>
          </NexusFrame>
        </section>

        {/* Right Companion Studio Controls */}
        <StudioPanel
          wallpaperId={wallpaperId}
          screenIndex={homeScreenIndex}
          screenOffset={dragOffset}
          containerSize={screenSize}
          settings={settings}
          isLocked={isLocked}
          screenOn={screenOn}
          onSelectWallpaper={(id) => {
            soundEngine.play('tick');
            setWallpaperId(id);
          }}
          onChangeScreen={changeHomeScreen}
          onUpdateSettings={updateSettings}
          onToggleLock={handleToggleLock}
          onTogglePower={handleTogglePower}
          onPlayBoot={handlePlayBoot}
          onSimulateNotification={handleSimulateNotification}
        />
      </div>
    </main>
  );
}
