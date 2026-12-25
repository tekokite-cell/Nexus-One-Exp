import React, { useEffect, useRef, useState } from 'react';
import { AlarmClock, Lock } from 'lucide-react';
import { LOCK_ASSETS } from '../data/nexusData';
import { Locale } from '../types';
import { formatClockTime, patternsMatch } from '../utils/nexusLogic';
import { soundEngine } from '../utils/soundEngine';
import { PatternGrid, PatternStatus } from './PatternGrid';

interface LockScreenProps {
  now: Date;
  silentMode: boolean;
  alarmEnabled: boolean;
  alarmTime: string;
  use24Hour?: boolean;
  patternEnabled?: boolean;
  unlockPattern?: number[];
  patternVisible?: boolean;
  locale: Locale;
  onUnlock: () => void;
  onToggleSilent: () => void;
  onEmergencyCall?: () => void;
}

const WEEKDAYS_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const WEEKDAYS_SHORT_ES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatLockDate(date: Date, locale: Locale): string {
  if (locale === 'es') {
    return `${WEEKDAYS_ES[date.getDay()]} ${date.getDate()} de ${MONTHS_ES[date.getMonth()]}`;
  }
  return `${WEEKDAYS_EN[date.getDay()]}, ${MONTHS_EN[date.getMonth()]} ${date.getDate()}`;
}

function getNextAlarmLabel(now: Date, alarmTime: string, locale: Locale): string {
  const [ah, am] = alarmTime.split(':').map((n) => parseInt(n, 10) || 0);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const alarmMinutes = ah * 60 + am;
  const dayIdx = alarmMinutes > nowMinutes ? now.getDay() : (now.getDay() + 1) % 7;
  const dayShort = locale === 'es' ? WEEKDAYS_SHORT_ES[dayIdx] : WEEKDAYS_SHORT_EN[dayIdx];
  return `${dayShort} ${String(ah).padStart(2, '0')}:${String(am).padStart(2, '0')}`;
}

/**
 * Faithful Android 2.1 Eclair Nexus One Lock Screen.
 * Supports both stock Dual Sliding Tabs mode and Pattern Unlock mode.
 */
export const LockScreen: React.FC<LockScreenProps> = ({
  now,
  silentMode,
  alarmEnabled,
  alarmTime,
  use24Hour = true,
  patternEnabled = false,
  unlockPattern = [],
  patternVisible = true,
  locale,
  onUnlock,
  onToggleSilent,
  onEmergencyCall,
}) => {
  const { hours, minutes, period } = formatClockTime(now, use24Hour);
  const dateLabel = formatLockDate(now, locale);
  const alarmLabel = getNextAlarmLabel(now, alarmTime, locale);

  // Slide unlock state
  const [dragUnlockX, setDragUnlockX] = useState(0);
  const [dragSoundX, setDragSoundX] = useState(0);
  const [activeDrag, setActiveDrag] = useState<'unlock' | 'sound' | null>(null);
  const startXRef = useRef<number>(0);

  // Pattern lock state
  const [attemptPattern, setAttemptPattern] = useState<number[]>([]);
  const [patternStatus, setPatternStatus] = useState<PatternStatus>('idle');
  const [wrongMessage, setWrongMessage] = useState(false);
  const errorTimerRef = useRef<number | null>(null);

  const isPatternMode = Boolean(patternEnabled && unlockPattern && unlockPattern.length >= 4);

  useEffect(() => {
    return () => {
      if (errorTimerRef.current !== null) {
        window.clearTimeout(errorTimerRef.current);
      }
    };
  }, []);

  const handlePointerDown = (type: 'unlock' | 'sound', e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startXRef.current = e.clientX;
    setActiveDrag(type);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!activeDrag) return;
    const dx = e.clientX - startXRef.current;
    if (activeDrag === 'unlock') {
      setDragUnlockX(Math.max(0, Math.min(180, dx)));
    } else {
      setDragSoundX(Math.min(0, Math.max(-180, dx)));
    }
  };

  const handlePointerUp = () => {
    if (!activeDrag) return;
    if (activeDrag === 'unlock' && dragUnlockX > 82) {
      onUnlock();
    } else if (activeDrag === 'sound' && dragSoundX < -82) {
      onToggleSilent();
    }
    setActiveDrag(null);
    setDragUnlockX(0);
    setDragSoundX(0);
  };

  if (isPatternMode) {
    return (
      <div
        className="relative flex h-full w-full flex-col justify-between overflow-hidden pb-3 pt-1 text-white select-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.24) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.34) 100%)',
        }}
      >
        {/* Top-right carrier + left-aligned clock/date/alarm */}
        <div className="px-5 pt-0.5">
          <div className="flex justify-end -mr-2.5">
            <span
              className="text-[13.5px] font-normal tracking-tight text-white/95"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
            >
              T-Mobile
            </span>
          </div>

          <div className="flex items-baseline gap-1.5 -mt-1">
            <span
              className="text-[64px] font-light leading-[0.95] tracking-[-0.02em] text-white"
              style={{
                fontFamily:
                  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                textShadow: '0 2px 6px rgba(0,0,0,0.85)',
              }}
            >
              {hours}:{minutes}
            </span>
            {period && (
              <span
                className="text-[16px] font-normal text-white/90"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
              >
                {period}
              </span>
            )}
          </div>

          <p
            className="mt-2.5 text-[15px] font-normal text-white/95"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
          >
            {dateLabel}
          </p>

          <div className="mt-1 flex h-[22px] items-center gap-1.5 text-[14px] font-normal">
            {wrongMessage ? (
              <span
                className="flex items-center gap-1.5 font-normal text-white/95"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
              >
                <Lock className="h-[15px] w-[15px] text-white" strokeWidth={2.2} />
                <span>{locale === 'es' ? 'Inténtalo de nuevo' : 'Try again'}</span>
              </span>
            ) : alarmEnabled ? (
              <span
                className="flex items-center gap-1.5 text-white/95"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
              >
                <AlarmClock className="h-[16px] w-[16px] text-white/90" strokeWidth={2} />
                <span>{alarmLabel}</span>
              </span>
            ) : null}
          </div>
        </div>

        {/* Centered 3x3 Android 2.1 Pattern Grid */}
        <div className="flex flex-1 items-center justify-center">
          <PatternGrid
            pattern={attemptPattern}
            status={patternStatus}
            visible={patternVisible}
            size={264}
            darkBackgroundDots={true}
            onChange={(next) => {
              if (errorTimerRef.current !== null) {
                window.clearTimeout(errorTimerRef.current);
                errorTimerRef.current = null;
              }
              setWrongMessage(false);
              setAttemptPattern(next);
              setPatternStatus('drawing');
            }}
            onComplete={(finalPattern) => {
              if (patternsMatch(finalPattern, unlockPattern)) {
                setAttemptPattern([]);
                setPatternStatus('idle');
                onUnlock();
              } else {
                soundEngine.play('tick');
                setAttemptPattern(finalPattern);
                setPatternStatus('error');
                setWrongMessage(true);
                errorTimerRef.current = window.setTimeout(() => {
                  setAttemptPattern([]);
                  setPatternStatus('idle');
                }, 950);
              }
            }}
          />
        </div>

        {/* Bottom dark glass Emergency Call button matching ref 211536 */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              onEmergencyCall?.();
            }}
            className="flex h-[38px] items-center gap-2.5 rounded-[4px] border border-[#8e9094]/65 px-3.5 text-[14px] font-normal text-white shadow-[0_2px_10px_rgba(0,0,0,0.6)] active:brightness-90"
            style={{
              background:
                'linear-gradient(180deg, rgba(132,135,140,0.72) 0%, rgba(82,84,88,0.78) 55%, rgba(62,64,68,0.82) 100%)',
              backdropFilter: 'blur(3px)',
            }}
          >
            <img
              src={LOCK_ASSETS.emergencyCross}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[22px] w-[22px] object-contain"
            />
            <span>
              {locale === 'es' ? 'Llamada de emergencia' : 'Emergency call'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden pb-[74px] pt-2 text-white select-none"
      style={{
        background:
          'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.06) 50%, rgba(0,0,0,0.34) 100%)',
      }}
    >
      {/* Top-right carrier name */}
      <div className="flex justify-end px-2.5 pt-0.5">
        <span
          className="text-[13.5px] font-normal tracking-tight text-white/95"
          style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
        >
          T-Mobile
        </span>
      </div>

      {/* Left-aligned authentic Android 2.1 Clock, Date, and Next Alarm */}
      <div className="mb-auto mt-14 px-6">
        <div className="flex items-baseline gap-1.5">
          <div
            className="text-[70px] font-light leading-[0.95] tracking-[-0.02em] text-white"
            style={{
              fontFamily:
                'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
              textShadow: '0 2px 6px rgba(0,0,0,0.8)',
            }}
          >
            {hours}:{minutes}
          </div>
          {period && (
            <span
              className="text-[17px] font-normal text-white/90"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
            >
              {period}
            </span>
          )}
        </div>
        <p
          className="mt-4 text-[15px] font-normal text-white/95"
          style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
        >
          {dateLabel}
        </p>
        {alarmEnabled && (
          <div
            className="mt-1.5 flex items-center gap-1.5 text-[14px] font-normal text-white/95"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
          >
            <AlarmClock className="h-[17px] w-[17px] text-white/90" strokeWidth={2} />
            <span>{alarmLabel}</span>
          </div>
        )}
      </div>

      {/* Drag feedback label shown softly while sliding */}
      {activeDrag && (
        <div className="pointer-events-none mb-6 text-center">
          <span
            className="text-[12px] font-medium tracking-wide text-white/90"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
          >
            {activeDrag === 'unlock'
              ? locale === 'es'
                ? 'Desliza para desbloquear →'
                : 'Slide right to unlock →'
              : silentMode
              ? locale === 'es'
                ? '← Activar sonido'
                : '← Turn sound on'
              : locale === 'es'
              ? '← Activar silencio'
              : '← Turn silent on'}
          </span>
        </div>
      )}

      {/* Iconic Android 2.1 Side-by-Side Sliding Tabs */}
      <div className="relative flex h-[84px] w-full items-center justify-between">
        {/* Left Tab: Unlock (slides right) */}
        <div
          className="relative flex h-[82px] items-center rounded-r-full border border-l-0 border-white/30 pl-4 pr-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.6)]"
          style={{
            background:
              'linear-gradient(180deg, rgba(112,115,118,0.64) 0%, rgba(72,74,77,0.68) 55%, rgba(92,95,98,0.62) 100%)',
            backdropFilter: 'blur(3px)',
            transform: `translate3d(${dragUnlockX}px, 0, 0)`,
            transition: activeDrag === 'unlock' ? 'none' : 'transform 220ms cubic-bezier(0.22,1,0.36,1)',
            opacity: activeDrag === 'sound' ? 0.3 : 1,
          }}
        >
          <button
            type="button"
            aria-label={locale === 'es' ? 'Desbloquear teléfono' : 'Unlock phone'}
            onPointerDown={(e) => handlePointerDown('unlock', e)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={() => {
              if (dragUnlockX < 8) onUnlock();
            }}
            className="flex h-[60px] w-[60px] cursor-grab items-center justify-center rounded-full border-[3px] border-[#323437] p-[2px] shadow-[0_2px_8px_rgba(0,0,0,0.75)] active:cursor-grabbing active:scale-96 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            style={{
              background: 'linear-gradient(180deg, #b8ed3e 0%, #98d420 55%, #79af0c 100%)',
              boxShadow:
                '0 0 0 1px rgba(255,255,255,0.22), inset 0 1px 0 rgba(255,255,255,0.6), 0 3px 8px rgba(0,0,0,0.65)',
            }}
          >
            <img
              src={LOCK_ASSETS.unlock}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[30px] w-[24px] object-contain"
            />
          </button>
          <svg
            viewBox="0 0 10 14"
            className="ml-2 h-3.5 w-2.5 text-white/55"
            aria-hidden="true"
          >
            <polygon points="1,1 9,7 1,13" fill="currentColor" />
          </svg>
        </div>

        {/* Right Tab: Sound / Silent toggle (slides left) */}
        <div
          className="relative flex h-[82px] items-center rounded-l-full border border-r-0 border-white/30 pl-2.5 pr-4 shadow-[0_4px_16px_rgba(0,0,0,0.6)]"
          style={{
            background:
              'linear-gradient(180deg, rgba(112,115,118,0.64) 0%, rgba(72,74,77,0.68) 55%, rgba(92,95,98,0.62) 100%)',
            backdropFilter: 'blur(3px)',
            transform: `translate3d(${dragSoundX}px, 0, 0)`,
            transition: activeDrag === 'sound' ? 'none' : 'transform 220ms cubic-bezier(0.22,1,0.36,1)',
            opacity: activeDrag === 'unlock' ? 0.3 : 1,
          }}
        >
          <svg
            viewBox="0 0 10 14"
            className="mr-2 h-3.5 w-2.5 text-white/55"
            aria-hidden="true"
          >
            <polygon points="9,1 1,7 9,13" fill="currentColor" />
          </svg>
          <button
            type="button"
            aria-label={
              silentMode
                ? locale === 'es'
                  ? 'Activar sonido'
                  : 'Turn sound on'
                : locale === 'es'
                ? 'Alternar modo silencio'
                : 'Toggle silent mode'
            }
            onPointerDown={(e) => handlePointerDown('sound', e)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={() => {
              if (Math.abs(dragSoundX) < 8) onToggleSilent();
            }}
            className="relative flex h-[60px] w-[60px] cursor-grab items-center justify-center rounded-full border-[3px] border-[#323437] p-[2px] shadow-[0_2px_8px_rgba(0,0,0,0.75)] active:cursor-grabbing active:scale-96 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            style={{
              background: silentMode
                ? 'linear-gradient(180deg, #b5b7ba 0%, #85888c 60%, #66696d 100%)'
                : 'linear-gradient(180deg, #e7e8ea 0%, #c8cacd 55%, #9fa2a6 100%)',
              boxShadow:
                '0 0 0 1px rgba(255,255,255,0.28), inset 0 1px 0 rgba(255,255,255,0.75), 0 3px 8px rgba(0,0,0,0.65)',
            }}
          >
            <img
              src={LOCK_ASSETS.sound}
              alt=""
              aria-hidden="true"
              draggable={false}
              className={`h-[24px] w-[32px] object-contain transition-opacity ${
                silentMode ? 'opacity-45' : 'opacity-100'
              }`}
            />
            {silentMode && (
              <svg
                viewBox="0 0 40 40"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <line
                  x1="10"
                  y1="30"
                  x2="30"
                  y2="10"
                  stroke="#c9302c"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
