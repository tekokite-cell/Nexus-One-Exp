import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { ALARM_TONES, CLOCK_ASSETS } from '../../data/nexusData';
import { AlarmToneId, AppId, Locale } from '../../types';
import { formatClockTime, formatSpanishDate } from '../../utils/nexusLogic';
import { soundEngine } from '../../utils/soundEngine';

interface ClockAppProps {
  now: Date;
  locale: Locale;
  alarmEnabled: boolean;
  alarmTime: string;
  alarmToneId: AlarmToneId;
  onToggleAlarm: () => void;
  onSelectAlarmTone: (id: AlarmToneId) => void;
  onUpdateAlarm?: (patch: {
    alarmEnabled?: boolean;
    alarmTime?: string;
    alarmToneId?: AlarmToneId;
  }) => void;
  onOpenApp?: (id: AppId) => void;
  onGoHome?: () => void;
}

interface AlarmEntry {
  id: string;
  time: string;
  enabled: boolean;
  repeatDays: number[]; // 0=lun .. 6=dom
  toneId: AlarmToneId | 'silent';
  vibrate: boolean;
  label: string;
}

const WEEKDAYS: Record<Locale, string[]> = {
  es: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};

const WEEKDAYS_SHORT: Record<Locale, string[]> = {
  es: ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};

const TITLE_BAR_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #9d9fa2 0%, #7d7f82 55%, #6a6c6f 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.32)',
};

const DOCK_BAR_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #4b4d50 0%, #2b2d2f 50%, #191a1c 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
};

const SILVER_BTN_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #f3f3f4 0%, #d4d6d9 55%, #b8babf 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), 0 1px 2px rgba(0,0,0,0.45)',
};

const LED_ON_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #b8f53a 0%, #8ed400 55%, #5c8c00 100%)',
  boxShadow: '0 0 6px rgba(142,212,0,0.65)',
};

const DIALOG_HEADER_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #4c4d4f 0%, #37383a 100%)',
};

const EclairCheckbox: React.FC<{ checked: boolean }> = ({ checked }) => (
  <span
    aria-hidden="true"
    style={{
      background: 'linear-gradient(180deg, #ffffff 0%, #d5d7da 55%, #b8bbc0 100%)',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), 0 1px 2px rgba(0,0,0,0.55)',
    }}
    className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[4px] border border-[#5a5c60]"
  >
    <Check
      className={`h-[17px] w-[17px] stroke-[3.3] ${
        checked ? 'text-[#2fa815]' : 'text-[#8e9196]/65'
      }`}
    />
  </span>
);

const EclairRadio: React.FC<{ selected: boolean }> = ({ selected }) => (
  <span
    aria-hidden="true"
    style={{
      background: 'linear-gradient(180deg, #f3f4f5 0%, #cccfd4 100%)',
      boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.22)',
    }}
    className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full border border-[#84878c]"
  >
    {selected ? (
      <span
        className="h-[11px] w-[11px] rounded-full border border-[#2d7a0c]"
        style={{
          background: 'radial-gradient(circle at 35% 30%, #9dff3b 0%, #34b800 65%, #1f7d00 100%)',
          boxShadow: '0 0 4px rgba(52,184,0,0.55)',
        }}
      />
    ) : (
      <span className="h-[9px] w-[9px] rounded-full bg-[#b8bac0]/60 shadow-inner" />
    )}
  </span>
);

export const ClockApp: React.FC<ClockAppProps> = ({
  now,
  locale,
  alarmEnabled,
  alarmTime,
  alarmToneId,
  onToggleAlarm,
  onSelectAlarmTone,
  onUpdateAlarm,
  onOpenApp,
  onGoHome,
}) => {
  const [view, setView] = useState<'desk' | 'alarms' | 'edit'>('desk');
  const [nightMode, setNightMode] = useState(false);

  const [alarms, setAlarms] = useState<AlarmEntry[]>(() => [
    {
      id: 'a1',
      time: alarmTime || '07:30',
      enabled: alarmEnabled,
      repeatDays: [],
      toneId: alarmToneId || 'argon',
      vibrate: true,
      label: locale === 'es' ? 'Despertador' : 'Morning alarm',
    },
    {
      id: 'a2',
      time: '17:35',
      enabled: false,
      repeatDays: [],
      toneId: 'buzzer',
      vibrate: true,
      label: '',
    },
  ]);

  // Keep primary alarm synced if altered from StudioPanel / LockScreen
  useEffect(() => {
    setAlarms((prev) =>
      prev.map((a, idx) =>
        idx === 0
          ? {
              ...a,
              time: alarmTime || a.time,
              enabled: alarmEnabled,
              toneId: alarmToneId || a.toneId,
            }
          : a
      )
    );
  }, [alarmEnabled, alarmTime, alarmToneId]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AlarmEntry | null>(null);
  const [originalSnapshot, setOriginalSnapshot] = useState<AlarmEntry | null>(null);
  const [subDialog, setSubDialog] = useState<'time' | 'repeat' | 'tone' | 'label' | null>(null);

  // Temporary pickers state inside modal dialogs
  const [tempHour, setTempHour] = useState(7);
  const [tempMinute, setTempMinute] = useState(30);
  const [tempRepeatDays, setTempRepeatDays] = useState<number[]>([]);
  const [tempToneId, setTempToneId] = useState<AlarmToneId | 'silent'>('argon');
  const [tempLabel, setTempLabel] = useState('');

  useEffect(() => {
    return () => {
      soundEngine.stopActive();
    };
  }, []);

  const syncPrimaryDeviceAlarm = (nextList: AlarmEntry[]) => {
    const active = nextList.find((a) => a.enabled);
    if (active) {
      if (onUpdateAlarm) {
        onUpdateAlarm({
          alarmEnabled: true,
          alarmTime: active.time,
          alarmToneId: active.toneId === 'silent' ? alarmToneId : active.toneId,
        });
      } else {
        if (!alarmEnabled) onToggleAlarm();
        if (active.toneId !== 'silent') onSelectAlarmTone(active.toneId);
      }
    } else {
      if (onUpdateAlarm) {
        onUpdateAlarm({ alarmEnabled: false });
      } else if (alarmEnabled) {
        onToggleAlarm();
      }
    }
  };

  const { full } = formatClockTime(now, true);
  const dateStr = formatSpanishDate(now, locale);
  const nextActiveAlarm = alarms.find((a) => a.enabled);

  const formatRepeatSummary = (days: number[]) => {
    if (days.length === 0) return locale === 'es' ? 'Nunca' : 'Never';
    if (days.length === 7) return locale === 'es' ? 'Todos los días' : 'Every day';
    return days
      .slice()
      .sort((a, b) => a - b)
      .map((d) => WEEKDAYS_SHORT[locale][d])
      .join(', ');
  };

  const getToneLabel = (toneId: AlarmToneId | 'silent') => {
    if (toneId === 'silent') return locale === 'es' ? 'Silencio' : 'Silent';
    return ALARM_TONES.find((t) => t.id === toneId)?.label || 'Argon';
  };

  const handleToggleEntry = (id: string) => {
    soundEngine.play('tick');
    const next = alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a));
    setAlarms(next);
    syncPrimaryDeviceAlarm(next);
  };

  const openEditor = (entry: AlarmEntry | 'new') => {
    soundEngine.play('tick');
    if (entry === 'new') {
      const fresh: AlarmEntry = {
        id: `a-${Date.now()}`,
        time: '00:00',
        enabled: false,
        repeatDays: [],
        toneId: alarmToneId || 'argon',
        vibrate: true,
        label: '',
      };
      setEditingId('new');
      setDraft({ ...fresh });
      setOriginalSnapshot({ ...fresh });
    } else {
      setEditingId(entry.id);
      setDraft({ ...entry, repeatDays: [...entry.repeatDays] });
      setOriginalSnapshot({ ...entry, repeatDays: [...entry.repeatDays] });
    }
    setSubDialog(null);
    setView('edit');
  };

  const handleSaveDraft = () => {
    if (!draft) return;
    soundEngine.play('tick');
    let next: AlarmEntry[];
    if (editingId === 'new') {
      next = [{ ...draft, enabled: true }, ...alarms];
    } else {
      next = alarms.map((a) => (a.id === draft.id ? draft : a));
    }
    setAlarms(next);
    syncPrimaryDeviceAlarm(next);
    setView('alarms');
  };

  const handleRevertDraft = () => {
    if (!originalSnapshot) return;
    soundEngine.play('tick');
    setDraft({ ...originalSnapshot, repeatDays: [...originalSnapshot.repeatDays] });
  };

  const handleDeleteDraft = () => {
    soundEngine.play('tick');
    if (editingId !== 'new' && draft) {
      const next = alarms.filter((a) => a.id !== draft.id);
      setAlarms(next);
      syncPrimaryDeviceAlarm(next);
    }
    setView('alarms');
  };

  // =========================================================================
  // VIEW 1: DESK CLOCK (Android 2.1 Eclair DeskClock over live wallpaper)
  // =========================================================================
  if (view === 'desk') {
    const jsDayToMonIdx = (now.getDay() + 6) % 7;
    const nextAlarmDayLabel = nextActiveAlarm
      ? nextActiveAlarm.repeatDays.length > 0
        ? WEEKDAYS_SHORT[locale][nextActiveAlarm.repeatDays.slice().sort((a, b) => a - b)[0]]
        : WEEKDAYS_SHORT[locale][(jsDayToMonIdx + 1) % 7]
      : '';

    return (
      <div
        className={`animate-app-open relative flex h-full w-full flex-col justify-between transition-colors duration-300 select-none ${
          nightMode ? 'bg-black/90' : 'bg-black/15'
        }`}
      >
        {/* Top bar: Next Alarm badge (left) + Dim / Night Mode circular toggle (right) */}
        <div className="flex items-center justify-between px-4 pt-3.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setView('alarms');
            }}
            className={`flex items-center gap-1.5 rounded px-1 py-0.5 text-left transition-opacity hover:opacity-100 cursor-pointer ${
              nightMode ? 'text-[#55d428]/70' : 'text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
            }`}
          >
            {nextActiveAlarm ? (
              <>
                <img
                  src={CLOCK_ASSETS.alarm}
                  alt=""
                  aria-hidden="true"
                  className={`h-[17px] w-[19px] object-contain ${
                    nightMode ? 'opacity-65' : 'opacity-95'
                  }`}
                />
                <span className="text-[14px] font-normal">
                  {nextAlarmDayLabel} {nextActiveAlarm.time}
                </span>
              </>
            ) : (
              <span className="h-[18px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setNightMode((n) => !n);
            }}
            aria-label={locale === 'es' ? 'Modo nocturno' : 'Night mode'}
            aria-pressed={nightMode}
            className={`flex h-[40px] w-[40px] items-center justify-center rounded-full border transition-all cursor-pointer active:scale-95 ${
              nightMode
                ? 'border-[#55d428]/45 bg-[#121c10]/85 shadow-[0_0_8px_rgba(85,212,40,0.28)]'
                : 'border-white/25 bg-black/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_6px_rgba(0,0,0,0.55)] hover:bg-black/55'
            }`}
          >
            <img
              src={CLOCK_ASSETS.dim}
              alt=""
              aria-hidden="true"
              draggable={false}
              className={`h-[22px] w-[20px] object-contain ${nightMode ? 'opacity-75' : 'opacity-95'}`}
            />
          </button>
        </div>

        {/* Center-Left Large Digital Clock + Spanish Date */}
        <div className="px-5 pb-7">
          <div
            className={`text-[84px] font-normal leading-none tracking-[-0.025em] ${
              nightMode
                ? 'text-[#52d128]'
                : 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]'
            }`}
          >
            {full}
          </div>
          <p
            className={`mt-2.5 pl-0.5 text-[16px] font-normal ${
              nightMode
                ? 'text-[#4eb52a]/80'
                : 'text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]'
            }`}
          >
            {dateStr}
          </p>
        </div>

        {/* Bottom 4-Button Android 2.1 Desk Clock Dock */}
        <div
          style={DOCK_BAR_STYLE}
          className="grid h-[62px] w-full shrink-0 grid-cols-4 border-t border-[#6b6d70]"
        >
          {/* 1. Alarms Menu (NOT a shortcut — opens Alarmas UI) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setView('alarms');
            }}
            aria-label={locale === 'es' ? 'Alarmas' : 'Alarms'}
            className="flex items-center justify-center border-r border-[#1a1b1d] shadow-[inset_-1px_0_0_rgba(255,255,255,0.08)] transition-colors hover:bg-white/10 active:bg-[#f5a600]/35 cursor-pointer"
          >
            <img
              src={CLOCK_ASSETS.alarm}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[31px] w-[35px] object-contain"
            />
          </button>

          {/* 2. Gallery / Slideshow Shortcut */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              onOpenApp?.('gallery');
            }}
            aria-label={locale === 'es' ? 'Galería' : 'Gallery'}
            className="flex items-center justify-center border-r border-[#1a1b1d] shadow-[inset_-1px_0_0_rgba(255,255,255,0.08)] transition-colors hover:bg-white/10 active:bg-[#f5a600]/35 cursor-pointer"
          >
            <img
              src={CLOCK_ASSETS.gallery}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[31px] w-[38px] object-contain"
            />
          </button>

          {/* 3. Music Shortcut */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              onOpenApp?.('music');
            }}
            aria-label={locale === 'es' ? 'Música' : 'Music'}
            className="flex items-center justify-center border-r border-[#1a1b1d] shadow-[inset_-1px_0_0_rgba(255,255,255,0.08)] transition-colors hover:bg-white/10 active:bg-[#f5a600]/35 cursor-pointer"
          >
            <img
              src={CLOCK_ASSETS.music}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[31px] w-[36px] object-contain"
            />
          </button>

          {/* 4. Home Shortcut */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              onGoHome?.();
            }}
            aria-label={locale === 'es' ? 'Inicio' : 'Home'}
            className="flex items-center justify-center transition-colors hover:bg-white/10 active:bg-[#f5a600]/35 cursor-pointer"
          >
            <img
              src={CLOCK_ASSETS.home}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[31px] w-[35px] object-contain"
            />
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ALARMAS LIST (matches reference 204954_dceb14bd.png)
  // =========================================================================
  if (view === 'alarms') {
    return (
      <div className="animate-app-open flex h-full w-full flex-col bg-black text-white select-none">
        {/* Thin Metallic Title Header */}
        <header
          style={TITLE_BAR_STYLE}
          className="flex h-[24px] shrink-0 items-center border-b border-[#3f4144] px-2.5"
        >
          <h1 className="text-[12.5px] font-bold text-white drop-shadow-[0_-1px_0_rgba(0,0,0,0.6)]">
            {locale === 'es' ? 'Alarmas' : 'Alarms'}
          </h1>
        </header>

        {/* Scrollable Alarm List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#2a2b2d]">
          {/* Fixed "Añadir alarma" Row */}
          <button
            type="button"
            onClick={() => openEditor('new')}
            className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-white/[0.06] active:bg-[#f5a600]/30 cursor-pointer"
          >
            <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-[#b9bcbf] text-black shadow-sm">
              <Plus className="h-[18px] w-[18px] stroke-[3]" />
            </span>
            <span className="text-[17px] font-normal text-white">
              {locale === 'es' ? 'Añadir alarma' : 'Add alarm'}
            </span>
          </button>

          {alarms.map((alarm) => (
            <div key={alarm.id} className="flex min-h-[64px] items-stretch">
              {/* Left Toggle Switch with Clock Glyph + Green/Grey LED Bar */}
              <button
                type="button"
                onClick={() => handleToggleEntry(alarm.id)}
                aria-label={`${alarm.time} ${
                  alarm.enabled
                    ? locale === 'es'
                      ? 'Desactivar alarma'
                      : 'Disable alarm'
                    : locale === 'es'
                    ? 'Activar alarma'
                    : 'Enable alarm'
                }`}
                className="flex w-[70px] shrink-0 flex-col items-center justify-center gap-1.5 border-r border-[#2a2b2d] px-2 py-2.5 hover:bg-white/[0.06] active:bg-[#f5a600]/25 cursor-pointer"
              >
                <img
                  src={CLOCK_ASSETS.alarm}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className={`h-[21px] w-[23px] object-contain ${
                    alarm.enabled ? 'opacity-100' : 'opacity-65'
                  }`}
                />
                <span
                  aria-hidden="true"
                  style={alarm.enabled ? LED_ON_STYLE : undefined}
                  className={`h-[6px] w-[40px] rounded-[3px] border border-[#1a1b1d] ${
                    alarm.enabled ? '' : 'bg-[#5c5e61]'
                  }`}
                />
              </button>

              {/* Right Details Row -> opens Establecer alarma */}
              <button
                type="button"
                onClick={() => openEditor(alarm)}
                className="flex flex-1 items-center justify-between gap-2 px-4 py-2.5 text-left hover:bg-white/[0.06] active:bg-[#f5a600]/25 cursor-pointer"
              >
                <span
                  className={`text-[27px] font-normal leading-none tracking-[-0.01em] ${
                    alarm.enabled ? 'text-white' : 'text-[#dcdedf]'
                  }`}
                >
                  {alarm.time}
                </span>
                <span className="max-w-[115px] truncate text-right text-[12px] text-[#8f9296]">
                  {alarm.label || formatRepeatSummary(alarm.repeatDays)}
                </span>
              </button>
            </div>
          ))}
        </div>

        {/* Bottom Dock: Desk Clock Return Button (left) + Live Clock Readout (right) */}
        <div
          style={DOCK_BAR_STYLE}
          className="flex h-[56px] shrink-0 items-stretch border-t border-[#6b6d70]"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setView('desk');
            }}
            aria-label={locale === 'es' ? 'Volver al reloj' : 'Back to Desk Clock'}
            className="flex w-[72px] shrink-0 items-center justify-center border-r border-[#1a1b1d] shadow-[inset_-1px_0_0_rgba(255,255,255,0.08)] hover:bg-white/10 active:bg-[#f5a600]/35 cursor-pointer"
          >
            {/* Simple circular clock glyph matching 204954 bottom-left */}
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
              <circle
                cx="16"
                cy="16"
                r="12"
                fill="none"
                stroke="#d6d8db"
                strokeWidth="2.4"
              />
              <path
                d="M16 9.5V16.5L20.5 19"
                fill="none"
                stroke="#d6d8db"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="flex flex-1 items-center justify-center">
            <span className="text-[31px] font-light tracking-[-0.01em] text-white leading-none">
              {full}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: ESTABLECER ALARMA (matches 205230 + modals 205254, 205221, 205246)
  // =========================================================================
  return (
    <div className="animate-app-open relative flex h-full w-full flex-col bg-black text-white select-none">
      {/* Thin Metallic Title Header */}
      <header
        style={TITLE_BAR_STYLE}
        className="flex h-[24px] shrink-0 items-center border-b border-[#3f4144] px-2.5"
      >
        <h1 className="text-[12.5px] font-bold text-white drop-shadow-[0_-1px_0_rgba(0,0,0,0.6)]">
          {locale === 'es' ? 'Establecer alarma' : 'Set alarm'}
        </h1>
      </header>

      {/* Scrollable 6-Row Alarm Editor */}
      {draft && (
        <div className="flex-1 overflow-y-auto divide-y divide-[#2a2b2d]">
          {/* 1. Activar alarma */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setDraft({ ...draft, enabled: !draft.enabled });
            }}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-white/[0.06] cursor-pointer"
          >
            <span className="text-[17px] font-normal text-white">
              {locale === 'es' ? 'Activar alarma' : 'Turn alarm on'}
            </span>
            <EclairCheckbox checked={draft.enabled} />
          </button>

          {/* 2. Hora */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              const [hh, mm] = draft.time.split(':').map(Number);
              setTempHour(Number.isFinite(hh) ? hh : 7);
              setTempMinute(Number.isFinite(mm) ? mm : 30);
              setSubDialog('time');
            }}
            className="w-full px-4 py-3 text-left hover:bg-white/[0.06] active:bg-[#f5a600]/25 cursor-pointer"
          >
            <div className="text-[17px] font-normal leading-tight text-white">
              {locale === 'es' ? 'Hora' : 'Time'}
            </div>
            <div className="mt-0.5 text-[12.5px] text-[#b4b7bc]">{draft.time}</div>
          </button>

          {/* 3. Repetir */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setTempRepeatDays([...draft.repeatDays]);
              setSubDialog('repeat');
            }}
            className="w-full px-4 py-3 text-left hover:bg-white/[0.06] active:bg-[#f5a600]/25 cursor-pointer"
          >
            <div className="text-[17px] font-normal leading-tight text-white">
              {locale === 'es' ? 'Repetir' : 'Repeat'}
            </div>
            <div className="mt-0.5 text-[12.5px] text-[#b4b7bc]">
              {formatRepeatSummary(draft.repeatDays)}
            </div>
          </button>

          {/* 4. Tono */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setTempToneId(draft.toneId);
              setSubDialog('tone');
            }}
            className="w-full px-4 py-3 text-left hover:bg-white/[0.06] active:bg-[#f5a600]/25 cursor-pointer"
          >
            <div className="text-[17px] font-normal leading-tight text-white">
              {locale === 'es' ? 'Tono' : 'Ringtone'}
            </div>
            <div className="mt-0.5 text-[12.5px] text-[#b4b7bc]">
              {getToneLabel(draft.toneId)}
            </div>
          </button>

          {/* 5. Vibración */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setDraft({ ...draft, vibrate: !draft.vibrate });
            }}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-white/[0.06] cursor-pointer"
          >
            <span className="text-[17px] font-normal text-white">
              {locale === 'es' ? 'Vibración' : 'Vibrate'}
            </span>
            <EclairCheckbox checked={draft.vibrate} />
          </button>

          {/* 6. Etiqueta */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setTempLabel(draft.label);
              setSubDialog('label');
            }}
            className="w-full px-4 py-3 text-left hover:bg-white/[0.06] active:bg-[#f5a600]/25 cursor-pointer"
          >
            <div className="text-[17px] font-normal leading-tight text-white">
              {locale === 'es' ? 'Etiqueta' : 'Label'}
            </div>
            {draft.label && (
              <div className="mt-0.5 text-[12.5px] text-[#b4b7bc] truncate">{draft.label}</div>
            )}
          </button>
        </div>
      )}

      {/* Bottom 3-Button Metallic Footer: Hecho | Revertir | Eliminar */}
      <div className="grid h-[54px] shrink-0 grid-cols-3 gap-1.5 border-t border-[#b8babc] bg-[#8e9094] p-1.5">
        <button
          type="button"
          onClick={handleSaveDraft}
          style={SILVER_BTN_STYLE}
          className="rounded-[3px] border border-[#5f6165] text-[14px] font-medium text-[#161719] active:brightness-90 cursor-pointer"
        >
          {locale === 'es' ? 'Hecho' : 'Done'}
        </button>
        <button
          type="button"
          onClick={handleRevertDraft}
          style={SILVER_BTN_STYLE}
          className="rounded-[3px] border border-[#5f6165] text-[14px] font-medium text-[#161719] active:brightness-90 cursor-pointer"
        >
          {locale === 'es' ? 'Revertir' : 'Revert'}
        </button>
        <button
          type="button"
          onClick={handleDeleteDraft}
          style={SILVER_BTN_STYLE}
          className="rounded-[3px] border border-[#5f6165] text-[14px] font-medium text-[#161719] active:brightness-90 cursor-pointer"
        >
          {locale === 'es' ? 'Eliminar' : 'Delete'}
        </button>
      </div>

      {/* ================================================================= */}
      {/* MODAL SUB-DIALOGS (Tono, Repetir, Etiqueta, Hora)                 */}
      {/* ================================================================= */}
      {subDialog && draft && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => {
            soundEngine.stopActive();
            setSubDialog(null);
          }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/72 p-3"
        >
          {/* 1. TONO RADIO DIALOG (matches 205221_2b380a17.png) */}
          {subDialog === 'tone' && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92%] w-full flex-col overflow-hidden rounded-[4px] border border-white/85 bg-white text-black shadow-2xl"
            >
              <div
                style={DIALOG_HEADER_STYLE}
                className="shrink-0 border-b border-[#2c2d2f] px-3.5 py-2.5 text-[18px] font-normal text-white"
              >
                {locale === 'es' ? 'Tono' : 'Ringtone'}
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-[#d4d6d9]">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.stopActive();
                    soundEngine.play('tick');
                    setTempToneId('silent');
                  }}
                  className="flex w-full items-center justify-between px-3.5 py-3 text-left hover:bg-[#f0f1f2] active:bg-[#f5a600]/30 cursor-pointer"
                >
                  <span className="text-[16px] text-[#111]">
                    {locale === 'es' ? 'Silencio' : 'Silent'}
                  </span>
                  <EclairRadio selected={tempToneId === 'silent'} />
                </button>

                {ALARM_TONES.map((tone) => (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => {
                      setTempToneId(tone.id);
                      soundEngine.playAlarm(tone.id);
                    }}
                    className="flex w-full items-center justify-between px-3.5 py-3 text-left hover:bg-[#f0f1f2] active:bg-[#f5a600]/30 cursor-pointer"
                  >
                    <span className="text-[16px] text-[#111] truncate pr-2">{tone.label}</span>
                    <EclairRadio selected={tempToneId === tone.id} />
                  </button>
                ))}
              </div>

              <div className="grid h-[48px] shrink-0 grid-cols-2 gap-1.5 border-t border-[#b8babc] bg-[#b8babc] p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.stopActive();
                    soundEngine.play('tick');
                    setDraft({ ...draft, toneId: tempToneId });
                    setSubDialog(null);
                  }}
                  style={SILVER_BTN_STYLE}
                  className="rounded-[3px] border border-[#6c6e72] text-[13.5px] font-medium text-[#111] cursor-pointer"
                >
                  {locale === 'es' ? 'Aceptar' : 'OK'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.stopActive();
                    soundEngine.play('tick');
                    setSubDialog(null);
                  }}
                  style={SILVER_BTN_STYLE}
                  className="rounded-[3px] border border-[#6c6e72] text-[13.5px] font-medium text-[#111] cursor-pointer"
                >
                  {locale === 'es' ? 'Cancelar' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {/* 2. REPETIR MULTI-CHECK DIALOG (matches 205254_1919f270.png) */}
          {subDialog === 'repeat' && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92%] w-full flex-col overflow-hidden rounded-[4px] border border-white/85 bg-white text-black shadow-2xl"
            >
              <div
                style={DIALOG_HEADER_STYLE}
                className="shrink-0 border-b border-[#2c2d2f] px-3.5 py-2.5 text-[18px] font-normal text-white"
              >
                {locale === 'es' ? 'Repetir' : 'Repeat'}
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-[#d4d6d9]">
                {WEEKDAYS[locale].map((dayName, idx) => {
                  const checked = tempRepeatDays.includes(idx);
                  return (
                    <button
                      key={dayName}
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        setTempRepeatDays((prev) =>
                          prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx]
                        );
                      }}
                      className="flex w-full items-center justify-between px-3.5 py-3 text-left hover:bg-[#f0f1f2] active:bg-[#f5a600]/30 cursor-pointer"
                    >
                      <span className="text-[16px] text-[#111]">{dayName}</span>
                      <EclairCheckbox checked={checked} />
                    </button>
                  );
                })}
              </div>

              <div className="grid h-[48px] shrink-0 grid-cols-2 gap-1.5 border-t border-[#b8babc] bg-[#b8babc] p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tick');
                    setDraft({ ...draft, repeatDays: tempRepeatDays });
                    setSubDialog(null);
                  }}
                  style={SILVER_BTN_STYLE}
                  className="rounded-[3px] border border-[#6c6e72] text-[13.5px] font-medium text-[#111] cursor-pointer"
                >
                  {locale === 'es' ? 'Aceptar' : 'OK'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tick');
                    setSubDialog(null);
                  }}
                  style={SILVER_BTN_STYLE}
                  className="rounded-[3px] border border-[#6c6e72] text-[13.5px] font-medium text-[#111] cursor-pointer"
                >
                  {locale === 'es' ? 'Cancelar' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {/* 3. ETIQUETA DARK TEXT DIALOG (matches 205246_37e160d6.png) */}
          {subDialog === 'label' && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'linear-gradient(180deg, #4b4c4e 0%, #3d3e40 100%)',
              }}
              className="flex w-full flex-col overflow-hidden rounded-[4px] border-[1.5px] border-white/90 text-white shadow-2xl"
            >
              <div className="px-4 pt-3 pb-2 text-[18px] font-normal text-white">
                {locale === 'es' ? 'Etiqueta' : 'Label'}
              </div>
              <div className="px-3 pb-3">
                <input
                  type="text"
                  autoFocus
                  value={tempLabel}
                  onChange={(e) => setTempLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      soundEngine.play('tick');
                      setDraft({ ...draft, label: tempLabel.trim() });
                      setSubDialog(null);
                    }
                  }}
                  placeholder={locale === 'es' ? 'Nombre de la alarma' : 'Alarm label'}
                  className="w-full rounded-[4px] border border-[#8e9094] bg-white px-3 py-2 text-[15px] text-[#111] shadow-[inset_0_2px_3px_rgba(0,0,0,0.22)] focus:border-[#f5a600] focus:outline-none"
                />
              </div>
              <div className="grid h-[48px] grid-cols-2 gap-1.5 border-t border-[#9fa1a5] bg-[#b8babc] p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tick');
                    setDraft({ ...draft, label: tempLabel.trim() });
                    setSubDialog(null);
                  }}
                  style={SILVER_BTN_STYLE}
                  className="rounded-[3px] border border-[#6c6e72] text-[13.5px] font-medium text-[#111] cursor-pointer"
                >
                  {locale === 'es' ? 'Aceptar' : 'OK'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tick');
                    setSubDialog(null);
                  }}
                  style={SILVER_BTN_STYLE}
                  className="rounded-[3px] border border-[#6c6e72] text-[13.5px] font-medium text-[#111] cursor-pointer"
                >
                  {locale === 'es' ? 'Cancelar' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {/* 4. HORA TIME PICKER DIALOG (classic Eclair +/- drum picker) */}
          {subDialog === 'time' && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'linear-gradient(180deg, #4b4c4e 0%, #3d3e40 100%)',
              }}
              className="flex w-full flex-col overflow-hidden rounded-[4px] border-[1.5px] border-white/90 text-white shadow-2xl"
            >
              <div className="border-b border-white/15 px-4 py-2.5 text-[18px] font-normal text-white">
                {locale === 'es' ? 'Establecer hora' : 'Set time'}
              </div>

              <div className="flex items-center justify-center gap-4 px-4 py-5">
                {/* Hours */}
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    aria-label={locale === 'es' ? 'Subir hora' : 'Increment hour'}
                    onClick={() => {
                      soundEngine.play('tick');
                      setTempHour((h) => (h + 1) % 24);
                    }}
                    style={SILVER_BTN_STYLE}
                    className="flex h-[32px] w-[62px] items-center justify-center rounded-t-[4px] border border-[#5f6165] text-[#18191b] cursor-pointer"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <div className="flex h-[46px] w-[62px] items-center justify-center border-x border-[#5f6165] bg-white text-[26px] font-semibold text-[#111]">
                    {String(tempHour).padStart(2, '0')}
                  </div>
                  <button
                    type="button"
                    aria-label={locale === 'es' ? 'Bajar hora' : 'Decrement hour'}
                    onClick={() => {
                      soundEngine.play('tick');
                      setTempHour((h) => (h + 23) % 24);
                    }}
                    style={SILVER_BTN_STYLE}
                    className="flex h-[32px] w-[62px] items-center justify-center rounded-b-[4px] border border-[#5f6165] text-[#18191b] cursor-pointer"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>

                <span className="text-[28px] font-bold text-white">:</span>

                {/* Minutes */}
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    aria-label={locale === 'es' ? 'Subir minuto' : 'Increment minute'}
                    onClick={() => {
                      soundEngine.play('tick');
                      setTempMinute((m) => (m + 5) % 60);
                    }}
                    style={SILVER_BTN_STYLE}
                    className="flex h-[32px] w-[62px] items-center justify-center rounded-t-[4px] border border-[#5f6165] text-[#18191b] cursor-pointer"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <div className="flex h-[46px] w-[62px] items-center justify-center border-x border-[#5f6165] bg-white text-[26px] font-semibold text-[#111]">
                    {String(tempMinute).padStart(2, '0')}
                  </div>
                  <button
                    type="button"
                    aria-label={locale === 'es' ? 'Bajar minuto' : 'Decrement minute'}
                    onClick={() => {
                      soundEngine.play('tick');
                      setTempMinute((m) => (m + 55) % 60);
                    }}
                    style={SILVER_BTN_STYLE}
                    className="flex h-[32px] w-[62px] items-center justify-center rounded-b-[4px] border border-[#5f6165] text-[#18191b] cursor-pointer"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid h-[48px] grid-cols-2 gap-1.5 border-t border-[#9fa1a5] bg-[#b8babc] p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tick');
                    const hh = String(tempHour).padStart(2, '0');
                    const mm = String(tempMinute).padStart(2, '0');
                    setDraft({ ...draft, time: `${hh}:${mm}` });
                    setSubDialog(null);
                  }}
                  style={SILVER_BTN_STYLE}
                  className="rounded-[3px] border border-[#6c6e72] text-[13.5px] font-medium text-[#111] cursor-pointer"
                >
                  {locale === 'es' ? 'Aceptar' : 'OK'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tick');
                    setSubDialog(null);
                  }}
                  style={SILVER_BTN_STYLE}
                  className="rounded-[3px] border border-[#6c6e72] text-[13.5px] font-medium text-[#111] cursor-pointer"
                >
                  {locale === 'es' ? 'Cancelar' : 'Cancel'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
