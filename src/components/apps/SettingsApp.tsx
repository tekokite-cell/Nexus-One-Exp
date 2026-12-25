import React, { useEffect, useState } from 'react';
import { AppId, DeviceStateSettings, Locale } from '../../types';
import { isValidUnlockPattern, patternsMatch } from '../../utils/nexusLogic';
import { soundEngine } from '../../utils/soundEngine';
import { PatternGrid, PatternStatus } from '../PatternGrid';

export type SettingsSectionId =
  | 'main'
  | 'wireless'
  | 'wifi_networks'
  | 'call'
  | 'sound'
  | 'security'
  | 'pattern_setup'
  | 'apps'
  | 'manage_apps'
  | 'accounts'
  | 'privacy'
  | 'storage'
  | 'search'
  | 'language'
  | 'dock'
  | 'accessibility'
  | 'tts'
  | 'datetime'
  | 'about';

interface SettingsAppProps {
  settings: DeviceStateSettings;
  locale: Locale;
  onUpdateSettings: (patch: Partial<DeviceStateSettings>) => void;
  onResetDefaults?: () => void;
  onOpenApp: (id: AppId) => void;
  backHandlerRef?: React.MutableRefObject<(() => boolean) | null>;
}

const ICON_SVG_PROPS = {
  viewBox: '0 0 24 24',
  className: 'h-[24px] w-[24px] shrink-0 text-[#c9cbce]',
  'aria-hidden': true as const,
};

function CategoryIcon({ id }: { id: SettingsSectionId }) {
  switch (id) {
    case 'wireless':
      return (
        <svg {...ICON_SVG_PROPS} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M5 12.5a9.8 9.8 0 0 1 14 0" />
          <path d="M8.2 15.5a5.6 5.6 0 0 1 7.6 0" />
          <circle cx="12" cy="18.5" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'call':
      return (
        <svg {...ICON_SVG_PROPS} fill="currentColor">
          <path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.24.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.22 2.21z" />
        </svg>
      );
    case 'sound':
      return (
        <svg {...ICON_SVG_PROPS} fill="currentColor">
          <path d="M3 9v6h4l5 5V4L7 9H3z" />
          <path
            d="M15.5 8.5a4.5 4.5 0 0 1 0 7M18 6a8 8 0 0 1 0 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'security':
      return (
        <svg {...ICON_SVG_PROPS} fill="currentColor">
          <path d="M5 5h14L5 19h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          {[5, 12, 19].map((y) =>
            [5, 12, 19].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.9" />)
          )}
        </svg>
      );
    case 'apps':
      return (
        <svg {...ICON_SVG_PROPS} fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="3" y="4" width="18" height="16" rx="1.5" />
          <path d="M9 17.5a5.5 5.5 0 0 1 8.5-5.5" fill="currentColor" stroke="none" />
          <line x1="10.5" y1="9.5" x2="9.3" y2="7.7" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="15.2" y1="9.5" x2="16.4" y2="7.7" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="11.5" cy="13.5" r="0.8" fill="#000" stroke="none" />
          <circle cx="14.5" cy="13.5" r="0.8" fill="#000" stroke="none" />
        </svg>
      );
    case 'accounts':
      return (
        <svg {...ICON_SVG_PROPS} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M18.5 9A7 7 0 0 0 6.2 7.5" />
          <polygon points="5.5,4.2 5.2,9 9.6,8" fill="currentColor" stroke="none" />
          <path d="M5.5 15a7 7 0 0 0 12.3 1.5" />
          <polygon points="18.5,19.8 18.8,15 14.4,16" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'privacy':
      return (
        <svg {...ICON_SVG_PROPS} fill="currentColor">
          <rect x="3" y="9" width="18" height="2" />
          <rect x="3" y="15" width="18" height="2" />
          {[5, 10, 15, 19].map((x) => (
            <path key={x} d={`M${x - 1.2} 6.5 L${x} 4.5 L${x + 1.2} 6.5 V19.5 H${x - 1.2} Z`} />
          ))}
        </svg>
      );
    case 'storage':
      return (
        <svg {...ICON_SVG_PROPS} fill="currentColor">
          <path d="M7 3h10a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 17 21H6.5A1.5 1.5 0 0 1 5 19.5V10l2-2V3z" />
          <rect x="8.5" y="4.2" width="1.2" height="3.2" fill="#18191b" />
          <rect x="11" y="4.2" width="1.2" height="3.2" fill="#18191b" />
          <rect x="13.5" y="4.2" width="1.2" height="3.2" fill="#18191b" />
          <rect x="16" y="4.2" width="1.2" height="3.2" fill="#18191b" />
        </svg>
      );
    case 'search':
      return (
        <svg {...ICON_SVG_PROPS} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="5.5" />
          <line x1="14.7" y1="14.7" x2="20" y2="20" />
        </svg>
      );
    case 'language':
      return (
        <svg {...ICON_SVG_PROPS} fill="currentColor">
          <rect x="4" y="4" width="16" height="16" rx="2.5" />
          <text x="12" y="14.5" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#000">
            A
          </text>
          <circle cx="8" cy="17.5" r="0.8" fill="#000" />
          <circle cx="12" cy="17.5" r="0.8" fill="#000" />
          <circle cx="16" cy="17.5" r="0.8" fill="#000" />
        </svg>
      );
    case 'dock':
      return (
        <svg {...ICON_SVG_PROPS} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="8.5" y="3.5" width="7" height="12" rx="1.2" />
          <path d="M5.5 16.5H18.5L17 20H7L5.5 16.5Z" fill="currentColor" />
        </svg>
      );
    case 'accessibility':
      return (
        <svg {...ICON_SVG_PROPS} fill="currentColor">
          <path d="M12 3a1 1 0 0 1 1 1v6.2h1V5a1 1 0 1 1 2 0v5.8h.8V7a1 1 0 1 1 2 0v7.5a5.8 5.8 0 0 1-5.8 5.8h-.5a5.2 5.2 0 0 1-4.8-3.3l-2.3-4.6a1 1 0 0 1 1.7-.9l1.9 2.4V5.8a1 1 0 1 1 2 0v4.4h1V4a1 1 0 0 1 1-1z" />
        </svg>
      );
    case 'tts':
      return (
        <svg {...ICON_SVG_PROPS} fill="currentColor">
          <path d="M5 4h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3.2V14a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
          <rect x="4" y="18.5" width="16" height="1.5" rx="0.7" />
        </svg>
      );
    case 'datetime':
      return (
        <svg {...ICON_SVG_PROPS} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="8.2" />
          <polyline points="12,7 12,12 15.5,14" />
        </svg>
      );
    case 'about':
    default:
      return (
        <svg {...ICON_SVG_PROPS} fill="currentColor">
          <circle cx="12" cy="12" r="8.5" />
          <rect x="11.1" y="7.2" width="1.8" height="1.8" rx="0.4" fill="#000" />
          <rect x="11.1" y="10.4" width="1.8" height="6.4" rx="0.4" fill="#000" />
        </svg>
      );
  }
}

function EclairCheckbox({ checked, disabled = false }: { checked: boolean; disabled?: boolean }) {
  return (
    <span
      className={`flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[4px] border ${
        disabled ? 'border-[#5a5c60] opacity-70' : 'border-[#7c7f84]'
      }`}
      style={{
        background: 'linear-gradient(180deg, #f3f4f5 0%, #dcdedf 52%, #b5b7bb 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85), 0 1px 2px rgba(0,0,0,0.55)',
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 20 20" className="h-[20px] w-[20px]">
        <polyline
          points="4,10.5 8.5,15 16.5,5.5"
          fill="none"
          stroke={checked ? '#24ba0a' : '#a7aaae'}
          strokeWidth="3.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div
      className="border-y border-[#4a4c50] px-2.5 py-[2px] text-[12.5px] font-bold tracking-tight text-[#d6d8db]"
      style={{ background: 'linear-gradient(180deg, #3c3e42 0%, #2b2d30 100%)' }}
    >
      {label}
    </div>
  );
}

interface SettingRowProps {
  title: string;
  subtitle?: string;
  checked?: boolean;
  hasCheckbox?: boolean;
  disabled?: boolean;
  rightBadge?: React.ReactNode;
  leftSlot?: React.ReactNode;
  onClick?: () => void;
}

function SettingRow({
  title,
  subtitle,
  checked,
  hasCheckbox,
  disabled,
  rightBadge,
  leftSlot,
  onClick,
}: SettingRowProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        soundEngine.play('tick');
        onClick?.();
      }}
      className={`flex w-full items-center justify-between gap-2.5 px-3 py-2.5 text-left transition-colors ${
        disabled
          ? 'cursor-default opacity-50'
          : 'cursor-pointer hover:bg-white/[0.06] active:bg-[#ffa800]/30'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {leftSlot}
        <div className="min-w-0 flex-1">
          <div className="truncate text-[16.5px] font-normal leading-tight text-white">
            {title}
          </div>
          {subtitle && (
            <div className="mt-0.5 text-[12.5px] leading-[1.25] text-[#b4b6ba]">
              {subtitle}
            </div>
          )}
        </div>
      </div>
      {hasCheckbox && <EclairCheckbox checked={Boolean(checked)} disabled={disabled} />}
      {rightBadge}
    </button>
  );
}

export const SettingsApp: React.FC<SettingsAppProps> = ({
  settings,
  locale,
  onUpdateSettings,
  onResetDefaults,
  onOpenApp,
  backHandlerRef,
}) => {
  const [section, setSection] = useState<SettingsSectionId>('main');
  const [modal, setModal] = useState<
    | null
    | 'ringtone'
    | 'notif_tone'
    | 'ring_volume'
    | 'media_volume'
    | 'brightness'
    | 'timeout'
    | 'locale'
    | 'date_format'
    | 'factory_reset'
    | 'voicemail'
    | 'help_pattern'
    | 'add_account'
  >(null);

  // Additional local UI states for authentic stock switches
  const [useWirelessNet, setUseWirelessNet] = useState(false);
  const [unknownSources, setUnknownSources] = useState(false);
  const [usbDebug, setUsbDebug] = useState(true);
  const [backgroundData, setBackgroundData] = useState(true);
  const [backupData, setBackupData] = useState(false);
  const [privacyLocation, setPrivacyLocation] = useState(false);
  const [accessibilityOn, setAccessibilityOn] = useState(false);
  const [androidKeyboardOn, setAndroidKeyboardOn] = useState(true);
  const [sdMounted, setSdMounted] = useState(true);
  const [autoDateTime, setAutoDateTime] = useState(true);
  const [dateFormat, setDateFormat] = useState<'dd/mm/yy' | 'mm/dd/yy' | 'yyyy-mm-dd'>('dd/mm/yy');
  const [screenTimeout, setScreenTimeout] = useState('1 min');
  const [wifiSsid, setWifiSsid] = useState('Nexus-Lab');
  const [ringtoneName, setRingtoneName] = useState('Digital Phone');
  const [notifToneName, setNotifToneName] = useState('Adara');
  const [mediaVolume, setMediaVolume] = useState(0.8);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Pattern setup state machine
  const [patternPhase, setPatternPhase] = useState<'draw' | 'confirm'>('draw');
  const [firstPattern, setFirstPattern] = useState<number[]>([]);
  const [confirmPattern, setConfirmPattern] = useState<number[]>([]);
  const [patternGridStatus, setPatternGridStatus] = useState<PatternStatus>('idle');
  const [patternPrompt, setPatternPrompt] = useState<string>('');
  const [pendingEnableAfterSetup, setPendingEnableAfterSetup] = useState(false);

  const es = locale === 'es';
  const use24Hour = settings.use24Hour ?? true;
  const patternVisible = settings.patternVisible ?? true;
  const patternTactile = settings.patternTactile ?? false;
  const airplaneMode = settings.airplaneMode ?? false;
  const vibrateOnRing = settings.vibrateOnRing ?? false;

  const showToast = (msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast(null), 2100);
  };

  const startPatternSetup = (enableImmediately = false) => {
    setPendingEnableAfterSetup(enableImmediately);
    setPatternPhase('draw');
    setFirstPattern([]);
    setConfirmPattern([]);
    setPatternGridStatus('idle');
    setPatternPrompt(
      es ? 'Crear un patrón de desbloqueo' : 'Draw an unlock pattern'
    );
    setSection('pattern_setup');
  };

  const handleBack = (): boolean => {
    if (modal) {
      setModal(null);
      return true;
    }
    if (section === 'pattern_setup') {
      setSection('security');
      return true;
    }
    if (section === 'wifi_networks') {
      setSection('wireless');
      return true;
    }
    if (section === 'manage_apps') {
      setSection('apps');
      return true;
    }
    if (section !== 'main') {
      setSection('main');
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = handleBack;
    return () => {
      backHandlerRef.current = null;
    };
  });

  const titles: Record<SettingsSectionId, string> = {
    main: es ? 'Configuración de red' : 'Settings',
    wireless: es ? 'Configuración de red e inalámbrica' : 'Wireless & networks',
    wifi_networks: es ? 'Configuración de Wi-Fi' : 'Wi-Fi settings',
    call: es ? 'Ajustes de llamadas' : 'Call settings',
    sound: es ? 'Configuración de sonido y de pantalla' : 'Sound & display settings',
    security: es ? 'Configuración de seguridad y de ubicación' : 'Location & security settings',
    pattern_setup: es ? 'Cambiar patrón de desbloqueo' : 'Change unlock pattern',
    apps: es ? 'Configuración de aplicaciones' : 'Application settings',
    manage_apps: es ? 'Administrar aplicaciones' : 'Manage applications',
    accounts: es ? 'Configuración de sincronización y de cuentas' : 'Accounts & sync settings',
    privacy: es ? 'Configuración de privacidad' : 'Privacy settings',
    storage: es ? 'Configuración de almacenamiento en teléfono' : 'SD card & phone storage',
    search: es ? 'Configuración de búsqueda' : 'Search settings',
    language: es ? 'Configuración de teclado y de idioma' : 'Language & keyboard settings',
    dock: es ? 'Configuración del conector' : 'Dock settings',
    accessibility: es ? 'Configuración de accesibilidad' : 'Accessibility settings',
    tts: es ? 'Síntesis de voz' : 'Text-to-speech',
    datetime: es ? 'Configuración de fecha y hora' : 'Date & time settings',
    about: es ? 'Estado del teléfono' : 'About phone',
  };

  const mainCategories: { id: SettingsSectionId; label: string }[] = [
    { id: 'wireless', label: es ? 'Conexiones inalámbricas y redes' : 'Wireless & networks' },
    { id: 'call', label: es ? 'Ajustes de llamadas' : 'Call settings' },
    { id: 'sound', label: es ? 'Sonido y pantalla' : 'Sound & display' },
    { id: 'security', label: es ? 'Ubicación y seguridad' : 'Location & security' },
    { id: 'apps', label: es ? 'Aplicaciones' : 'Applications' },
    { id: 'accounts', label: es ? 'Cuentas y sincronización' : 'Accounts & sync' },
    { id: 'privacy', label: es ? 'Privacidad' : 'Privacy' },
    { id: 'storage', label: es ? 'Almacenamiento en teléfono' : 'SD card & phone storage' },
    { id: 'search', label: es ? 'Búsqueda' : 'Search' },
    { id: 'language', label: es ? 'Idioma y teclado' : 'Language & keyboard' },
    { id: 'dock', label: es ? 'Conector' : 'Dock' },
    { id: 'accessibility', label: es ? 'Accesibilidad' : 'Accessibility' },
    { id: 'tts', label: es ? 'Síntesis de voz' : 'Text-to-speech' },
    { id: 'datetime', label: es ? 'Fecha y hora' : 'Date & time' },
    { id: 'about', label: es ? 'Acerca del teléfono' : 'About phone' },
  ];

  // Pattern setup step logic
  const isPatternConfirmed =
    patternPhase === 'confirm' &&
    isValidUnlockPattern(confirmPattern) &&
    patternsMatch(confirmPattern, firstPattern);

  const canProceedPattern =
    patternPhase === 'draw'
      ? isValidUnlockPattern(firstPattern)
      : isPatternConfirmed;

  return (
    <div className="animate-app-open relative flex h-full w-full flex-col bg-black text-white select-none">
      {/* Authentic Android 2.1 metallic sub-bar header */}
      <div
        className="flex h-[24px] shrink-0 items-center justify-between border-b border-[#3a3c40] px-2"
        style={{
          background: 'linear-gradient(180deg, #abadaf 0%, #87898c 48%, #6c6e71 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45)',
        }}
      >
        <span
          className="truncate text-[12.5px] font-bold tracking-tight text-white"
          style={{ textShadow: '0 -1px 0 rgba(0,0,0,0.45)' }}
        >
          {titles[section]}
        </span>
        {section !== 'main' && section !== 'pattern_setup' && (
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              handleBack();
            }}
            aria-label={es ? 'Volver atrás' : 'Go back'}
            className="ml-2 shrink-0 rounded-[2px] border border-black/35 bg-black/20 px-1.5 py-[1px] text-[10px] font-semibold text-white hover:bg-black/35"
          >
            ← {es ? 'Atrás' : 'Back'}
          </button>
        )}
      </div>

      {/* Main Settings body */}
      {section === 'pattern_setup' ? (
        <div className="flex flex-1 flex-col justify-between bg-black">
          {/* Instruction banner */}
          <div className="flex h-[54px] shrink-0 items-center justify-center border-b border-[#3a3c40] px-4 text-center">
            <span
              className={`text-[15.5px] font-normal ${
                patternGridStatus === 'error' ? 'text-[#ff4d6d]' : 'text-white'
              }`}
            >
              {patternPrompt}
            </span>
          </div>

          {/* 3x3 Pattern Grid */}
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-1">
            <PatternGrid
              pattern={patternPhase === 'draw' ? firstPattern : confirmPattern}
              status={patternGridStatus}
              visible={true}
              size={252}
              darkBackgroundDots={true}
              onChange={(next) => {
                if (patternPhase === 'draw') {
                  setFirstPattern(next);
                  setPatternGridStatus('drawing');
                  setPatternPrompt(
                    es ? 'Crear un patrón de desbloqueo' : 'Draw an unlock pattern'
                  );
                } else {
                  setConfirmPattern(next);
                  setPatternGridStatus('drawing');
                  setPatternPrompt(
                    es ? 'Dibuja el patrón de nuevo para confirmarlo' : 'Draw pattern again to confirm'
                  );
                }
              }}
              onComplete={(finalPat) => {
                soundEngine.play('tick');
                if (patternPhase === 'draw') {
                  if (isValidUnlockPattern(finalPat)) {
                    setFirstPattern(finalPat);
                    setPatternGridStatus('recorded');
                    setPatternPrompt(es ? 'Patrón grabado' : 'Pattern recorded');
                  } else {
                    setFirstPattern([]);
                    setPatternGridStatus('error');
                    setPatternPrompt(
                      es
                        ? 'Conecta al menos 4 puntos. Inténtalo de nuevo.'
                        : 'Connect at least 4 dots. Try again.'
                    );
                    window.setTimeout(() => setPatternGridStatus('idle'), 850);
                  }
                } else {
                  if (patternsMatch(finalPat, firstPattern)) {
                    setConfirmPattern(finalPat);
                    setPatternGridStatus('recorded');
                    setPatternPrompt(
                      es ? 'Tu nuevo patrón de desbloqueo' : 'Your new unlock pattern'
                    );
                  } else {
                    setConfirmPattern(finalPat);
                    setPatternGridStatus('error');
                    setPatternPrompt(es ? 'Vuelve a intentarlo' : 'Try again');
                    window.setTimeout(() => {
                      setConfirmPattern([]);
                      setPatternGridStatus('idle');
                      setPatternPrompt(
                        es ? 'Dibuja el patrón de nuevo para confirmarlo' : 'Draw pattern again to confirm'
                      );
                    }, 900);
                  }
                }
              }}
            />

            {/* Help prompt shown on initial draw step */}
            <div className="mt-1 h-[20px] text-center">
              {patternPhase === 'draw' && firstPattern.length === 0 && (
                <button
                  type="button"
                  onClick={() => setModal('help_pattern')}
                  className="text-[13px] text-white/90 hover:underline"
                >
                  {es
                    ? 'Pulsa la tecla de menú para obtener ayuda.'
                    : 'Press Menu for help.'}
                </button>
              )}
            </div>
          </div>

          {/* Android 2.1 silver dual-button bottom bar */}
          <div className="grid grid-cols-2 gap-1.5 border-t border-[#7a7c80] bg-[#babcc0] px-1.5 py-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                if (patternPhase === 'draw' && firstPattern.length > 0) {
                  setFirstPattern([]);
                  setPatternGridStatus('idle');
                  setPatternPrompt(
                    es ? 'Crear un patrón de desbloqueo' : 'Draw an unlock pattern'
                  );
                } else {
                  setSection('security');
                }
              }}
              className="h-[38px] rounded-[4px] border border-[#56585c] text-[14px] font-medium text-[#161718] active:brightness-90"
              style={{
                background: 'linear-gradient(180deg, #fafafa 0%, #dedfe1 60%, #c1c3c7 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85)',
              }}
            >
              {patternPhase === 'draw' && firstPattern.length > 0
                ? es
                  ? 'Reintentar'
                  : 'Retry'
                : es
                ? 'Cancelar'
                : 'Cancel'}
            </button>

            <button
              type="button"
              disabled={!canProceedPattern}
              onClick={() => {
                soundEngine.play('tick');
                if (patternPhase === 'draw' && isValidUnlockPattern(firstPattern)) {
                  setPatternPhase('confirm');
                  setConfirmPattern([]);
                  setPatternGridStatus('idle');
                  setPatternPrompt(
                    es ? 'Dibuja el patrón de nuevo para confirmarlo' : 'Draw pattern again to confirm'
                  );
                } else if (patternPhase === 'confirm' && isPatternConfirmed) {
                  onUpdateSettings({
                    unlockPattern: firstPattern,
                    patternEnabled:
                      pendingEnableAfterSetup || (settings.patternEnabled ?? true),
                  });
                  setSection('security');
                  showToast(
                    es ? 'Patrón de desbloqueo guardado' : 'Unlock pattern saved'
                  );
                }
              }}
              className={`flex h-[38px] items-center justify-center gap-1.5 rounded-[4px] border border-[#56585c] text-[14px] font-medium ${
                canProceedPattern
                  ? 'text-[#161718] active:brightness-90'
                  : 'cursor-not-allowed text-[#787a7e]'
              }`}
              style={{
                background: canProceedPattern
                  ? 'linear-gradient(180deg, #fafafa 0%, #dedfe1 60%, #c1c3c7 100%)'
                  : 'linear-gradient(180deg, #ebebed 0%, #d4d6d9 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8)',
              }}
            >
              <span>
                {patternPhase === 'draw'
                  ? es
                    ? 'Seguir'
                    : 'Continue'
                  : es
                  ? 'Confirmar'
                  : 'Confirm'}
              </span>
              {patternPhase === 'draw' && (
                <span
                  className={`inline-flex h-[17px] w-[17px] items-center justify-center rounded-[2px] ${
                    canProceedPattern ? 'bg-[#6dc216]' : 'bg-[#a4cf6f]'
                  }`}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 12 12" className="h-3 w-3 text-white">
                    <polygon points="3,2 10,6 3,10" fill="currentColor" />
                  </svg>
                </span>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col overflow-y-auto bg-black divide-y divide-[#2b2d30]">
          {section === 'main' &&
            mainCategories.map((cat) => (
              <SettingRow
                key={cat.id}
                title={cat.label}
                leftSlot={<CategoryIcon id={cat.id} />}
                onClick={() => setSection(cat.id)}
              />
            ))}

          {section === 'wireless' && (
            <>
              <SettingRow
                title={es ? 'Modo avión' : 'Airplane mode'}
                subtitle={
                  es
                    ? 'Inhabilitar todas las conexiones inalámbricas'
                    : 'Disable all wireless connections'
                }
                hasCheckbox
                checked={airplaneMode}
                onClick={() => {
                  const next = !airplaneMode;
                  onUpdateSettings({
                    airplaneMode: next,
                    wifi: next ? false : settings.wifi,
                    bluetooth: next ? false : settings.bluetooth,
                  });
                }}
              />
              <SettingRow
                title="Wi-Fi"
                subtitle={
                  airplaneMode
                    ? es
                      ? 'Inhabilitado en modo avión'
                      : 'Disabled in airplane mode'
                    : settings.wifi
                    ? es
                      ? `Conectado a ${wifiSsid}`
                      : `Connected to ${wifiSsid}`
                    : es
                    ? 'Buscando...'
                    : 'Turned off'
                }
                disabled={airplaneMode}
                hasCheckbox
                checked={settings.wifi && !airplaneMode}
                onClick={() => onUpdateSettings({ wifi: !settings.wifi })}
              />
              <SettingRow
                title={es ? 'Configuración de Wi-Fi' : 'Wi-Fi settings'}
                subtitle={
                  es
                    ? 'Configurar y administrar puntos de acceso inalámbricos'
                    : 'Set up & manage wireless access points'
                }
                disabled={airplaneMode}
                onClick={() => setSection('wifi_networks')}
              />
              <SettingRow
                title="Bluetooth"
                subtitle={es ? 'Activar Bluetooth' : 'Turn on Bluetooth'}
                disabled={airplaneMode}
                hasCheckbox
                checked={settings.bluetooth && !airplaneMode}
                onClick={() => onUpdateSettings({ bluetooth: !settings.bluetooth })}
              />
              <SettingRow
                title={es ? 'Ajustes de Bluetooth' : 'Bluetooth settings'}
                subtitle={
                  es
                    ? 'Administrar conexiones, establecer el nombre del dispositivo y la visibilidad'
                    : 'Manage connections, set device name & discoverability'
                }
                onClick={() => showToast('Nexus One · Bluetooth 2.1 + EDR')}
              />
              <SettingRow
                title={es ? 'Configuración de red VPN' : 'VPN settings'}
                subtitle={
                  es
                    ? 'Configurar y administrar redes privadas virtuales (VPN)'
                    : 'Set up & manage Virtual Private Networks (VPNs)'
                }
                onClick={() => showToast(es ? 'No hay perfiles VPN configurados' : 'No VPN profiles configured')}
              />
              <SettingRow
                title={es ? 'Redes móviles' : 'Mobile networks'}
                subtitle={es ? 'T-Mobile · UMTS / 3G' : 'T-Mobile · UMTS / 3G'}
                onClick={() => showToast('T-Mobile 3G (HSPDA)')}
              />
            </>
          )}

          {section === 'wifi_networks' && (
            <>
              <SettingRow
                title="Wi-Fi"
                hasCheckbox
                checked={settings.wifi}
                onClick={() => onUpdateSettings({ wifi: !settings.wifi })}
              />
              <SectionDivider label={es ? 'Redes Wi-Fi' : 'Wi-Fi networks'} />
              {['Nexus-Lab', 'GoogleGuest', 'Android-Eclair-2.4G'].map((net) => (
                <SettingRow
                  key={net}
                  title={net}
                  subtitle={
                    settings.wifi && wifiSsid === net
                      ? es
                        ? 'Conectado'
                        : 'Connected'
                      : es
                      ? 'Protegido con WPA/WPA2 PSK'
                      : 'Secured with WPA/WPA2 PSK'
                  }
                  onClick={() => {
                    setWifiSsid(net);
                    onUpdateSettings({ wifi: true });
                    showToast(`${es ? 'Conectado a' : 'Connected to'} ${net}`);
                  }}
                />
              ))}
            </>
          )}

          {section === 'call' && (
            <>
              <SettingRow
                title={es ? 'Marcación fija' : 'Fixed Dialing Numbers'}
                subtitle={
                  es
                    ? 'Administrar números de marcación fija'
                    : 'Manage fixed dialing numbers'
                }
                onClick={() => showToast(es ? 'Marcación fija desactivada' : 'FDN disabled')}
              />
              <SectionDivider label={es ? 'Buzón de voz' : 'Voicemail'} />
              <SettingRow
                title={es ? 'Servicio de buzón de voz' : 'Voicemail service'}
                subtitle={es ? 'Mi operador' : 'My carrier'}
                onClick={() => showToast('T-Mobile Voicemail')}
              />
              <SettingRow
                title={es ? 'Configuración de buzón de voz' : 'Voicemail settings'}
                subtitle="*86"
                onClick={() => setModal('voicemail')}
              />
              <SectionDivider label={es ? 'Otras opciones de llamada' : 'Other call settings'} />
              <SettingRow
                title={es ? 'Configuración de llamadas GSM' : 'GSM call settings'}
                subtitle={
                  es
                    ? 'Configuración adicional de llamadas solo GSM'
                    : 'Additional GSM only call settings'
                }
                onClick={() => showToast(es ? 'Desvío e identificador de llamada activos' : 'Caller ID & Call forwarding active')}
              />
            </>
          )}

          {section === 'sound' && (
            <>
              <SectionDivider label={es ? 'Configuración de sonido' : 'Sound settings'} />
              <SettingRow
                title={es ? 'Modo silencio' : 'Silent mode'}
                subtitle={
                  es
                    ? 'Silencio de todos los sonidos (excepto los multimedia y las alarmas)'
                    : 'Silence all sounds except media & alarms'
                }
                hasCheckbox
                checked={settings.silentMode}
                onClick={() => onUpdateSettings({ silentMode: !settings.silentMode })}
              />
              <SettingRow
                title={es ? 'Volumen del timbre' : 'Ringer volume'}
                subtitle={
                  es
                    ? 'Establecer volumen para llamadas entrantes y notificaciones'
                    : 'Set volume for incoming calls and notifications'
                }
                onClick={() => setModal('ring_volume')}
              />
              <SettingRow
                title={es ? 'Volumen multimedia' : 'Media volume'}
                subtitle={
                  es
                    ? 'Establecer volumen para música y vídeos'
                    : 'Set volume for music and videos'
                }
                onClick={() => setModal('media_volume')}
              />
              <SettingRow
                title={es ? 'Tono del teléfono' : 'Phone ringtone'}
                subtitle={ringtoneName}
                onClick={() => setModal('ringtone')}
              />
              <SettingRow
                title={es ? 'Teléfono en vibración' : 'Phone vibrate'}
                subtitle={
                  es
                    ? 'Teléfono en vibración para llamadas entrantes'
                    : 'Vibrate phone for incoming calls'
                }
                hasCheckbox
                checked={vibrateOnRing}
                onClick={() => onUpdateSettings({ vibrateOnRing: !vibrateOnRing })}
              />
              <SettingRow
                title={es ? 'Tono de notificación' : 'Notification ringtone'}
                subtitle={notifToneName}
                onClick={() => setModal('notif_tone')}
              />
              <SectionDivider label={es ? 'Configuración de pantalla' : 'Display settings'} />
              <SettingRow
                title={es ? 'Brillo' : 'Brightness'}
                subtitle={
                  settings.brightness === 0
                    ? es
                      ? 'Bajo'
                      : 'Low'
                    : settings.brightness === 1
                    ? es
                      ? 'Medio'
                      : 'Medium'
                    : es
                    ? 'Alto'
                    : 'High'
                }
                onClick={() => setModal('brightness')}
              />
              <SettingRow
                title={es ? 'Tiempo de espera' : 'Screen timeout'}
                subtitle={screenTimeout}
                onClick={() => setModal('timeout')}
              />
              <SettingRow
                title={es ? 'Animación' : 'Animation'}
                subtitle={
                  settings.liveWallpaper
                    ? es
                      ? 'Fondos animados y transiciones activos'
                      : 'Live wallpapers & transitions enabled'
                    : es
                    ? 'Sin animaciones'
                    : 'No animations'
                }
                hasCheckbox
                checked={settings.liveWallpaper}
                onClick={() => onUpdateSettings({ liveWallpaper: !settings.liveWallpaper })}
              />
            </>
          )}

          {section === 'security' && (
            <>
              <SectionDivider label={es ? 'Mi ubicación' : 'My Location'} />
              <SettingRow
                title={es ? 'Usar redes inalámbricas' : 'Use wireless networks'}
                subtitle={
                  es
                    ? 'Para ver una ubicación en aplicaciones (por ejemplo, Google Maps)'
                    : 'See location in applications (such as Maps) using wireless networks'
                }
                hasCheckbox
                checked={useWirelessNet}
                onClick={() => setUseWirelessNet((v) => !v)}
              />
              <SettingRow
                title={es ? 'Utilizar satélites GPS' : 'Use GPS satellites'}
                subtitle={
                  es
                    ? 'Durante la localización, preciso en el nivel de calle (desactivar para ahorrar batería)'
                    : 'When locating, accurate to street level (uncheck to conserve battery)'
                }
                hasCheckbox
                checked={settings.gps}
                onClick={() => onUpdateSettings({ gps: !settings.gps })}
              />
              <SectionDivider
                label={es ? 'Patrón de desbloqueo de pantalla' : 'Screen unlock pattern'}
              />
              <SettingRow
                title={es ? 'Patrón obligatorio' : 'Require pattern'}
                subtitle={
                  settings.patternEnabled && isValidUnlockPattern(settings.unlockPattern || [])
                    ? es
                      ? 'Patrón activo al desbloquear la pantalla.'
                      : 'Pattern is required to unlock screen.'
                    : es
                    ? 'Se debe crear un patrón para desbloquear la pantalla.'
                    : 'Require pattern to unlock screen.'
                }
                hasCheckbox
                checked={Boolean(settings.patternEnabled)}
                onClick={() => {
                  const hasSaved = isValidUnlockPattern(settings.unlockPattern || []);
                  if (!settings.patternEnabled && !hasSaved) {
                    startPatternSetup(true);
                  } else {
                    onUpdateSettings({ patternEnabled: !settings.patternEnabled });
                  }
                }}
              />
              <SettingRow
                title={es ? 'Utilizar patrón visible' : 'Use visible pattern'}
                hasCheckbox
                checked={patternVisible}
                onClick={() => onUpdateSettings({ patternVisible: !patternVisible })}
              />
              <SettingRow
                title={es ? 'Comentarios al crear patrón' : 'Use tactile feedback'}
                hasCheckbox
                checked={patternTactile}
                onClick={() => onUpdateSettings({ patternTactile: !patternTactile })}
              />
              <SettingRow
                title={es ? 'Cambiar patrón de desbloqueo' : 'Change unlock pattern'}
                onClick={() => startPatternSetup(true)}
              />
            </>
          )}

          {section === 'apps' && (
            <>
              <SettingRow
                title={es ? 'Orígenes desconocidos' : 'Unknown sources'}
                subtitle={
                  es
                    ? 'Permitir la instalación de aplicaciones distintas de Market'
                    : 'Allow installation of non-Market applications'
                }
                hasCheckbox
                checked={unknownSources}
                onClick={() => setUnknownSources((v) => !v)}
              />
              <SettingRow
                title={es ? 'Inicio rápido' : 'Quick launch'}
                subtitle={
                  es
                    ? 'Establecer accesos rápidos del teclado para ejecutar aplicaciones'
                    : 'Set keyboard shortcuts to launch applications'
                }
                onClick={() => showToast(es ? 'Accesos rápidos listos' : 'Quick launch shortcuts ready')}
              />
              <SettingRow
                title={es ? 'Administrar aplicaciones' : 'Manage applications'}
                subtitle={
                  es
                    ? 'Administrar y eliminar aplicaciones instaladas'
                    : 'Manage and remove installed applications'
                }
                onClick={() => setSection('manage_apps')}
              />
              <SettingRow
                title={es ? 'Servicios en ejecución' : 'Running services'}
                subtitle={
                  es
                    ? 'Ver y controlar los servicios en ejecución'
                    : 'View and control currently running services'
                }
                onClick={() => showToast('GoogleServices · Android Keyboard')}
              />
              <SettingRow
                title={es ? 'Desarrollo' : 'Development'}
                subtitle={
                  es
                    ? 'Depuración USB activada'
                    : 'USB debugging enabled'
                }
                hasCheckbox
                checked={usbDebug}
                onClick={() => setUsbDebug((v) => !v)}
              />
            </>
          )}

          {section === 'manage_apps' && (
            <>
              {[
                { name: 'Navegador', size: '4.28 MB', id: 'browser' as AppId },
                { name: 'Mensajes', size: '1.84 MB', id: 'messaging' as AppId },
                { name: 'Contactos', size: '2.10 MB', id: 'contacts' as AppId },
                { name: 'Reloj', size: '1.12 MB', id: 'clock' as AppId },
                { name: 'Maps', size: '6.40 MB', id: 'maps' as AppId },
                { name: 'Android Market', size: '3.15 MB', id: 'market' as AppId },
              ].map((app) => (
                <SettingRow
                  key={app.id}
                  title={app.name}
                  subtitle={app.size}
                  onClick={() => onOpenApp(app.id)}
                />
              ))}
            </>
          )}

          {section === 'accounts' && (
            <div className="flex flex-1 flex-col justify-between">
              <div className="divide-y divide-[#2b2d30]">
                <SectionDivider
                  label={
                    es
                      ? 'Configuración de sincronización general'
                      : 'General sync settings'
                  }
                />
                <SettingRow
                  title={es ? 'Datos de referencia' : 'Background data'}
                  subtitle={
                    es
                      ? 'Las aplicaciones pueden sincronizar datos, enviarlos y recibirlos en segundo plano.'
                      : 'Applications can sync, send, and receive data at any time.'
                  }
                  hasCheckbox
                  checked={backgroundData}
                  onClick={() => setBackgroundData((v) => !v)}
                />
                <SettingRow
                  title={es ? 'Sincronización automática' : 'Auto-sync'}
                  subtitle={
                    es
                      ? 'Las aplicaciones sincronizan los datos de forma automática.'
                      : 'Applications sync data automatically.'
                  }
                  hasCheckbox
                  checked={settings.sync}
                  onClick={() => onUpdateSettings({ sync: !settings.sync })}
                />
                <SectionDivider label={es ? 'Administrar cuentas' : 'Manage accounts'} />
                <SettingRow
                  title="eclair.demo@gmail.com"
                  subtitle={
                    settings.sync
                      ? es
                        ? 'La sincronización está activada.'
                        : 'Sync is ON'
                      : es
                      ? 'La sincronización está desactivada.'
                      : 'Sync is OFF'
                  }
                  leftSlot={
                    <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[5px] border border-[#9fa2a6] bg-[#161719] font-serif text-[23px] font-bold text-white">
                      g
                    </span>
                  }
                  rightBadge={
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        settings.sync ? 'text-[#7ae800]' : 'text-[#6c6e72]'
                      }`}
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                        <path d="M18.5 9A7 7 0 0 0 6.2 7.5" />
                        <polygon points="5.5,4.2 5.2,9 9.6,8" fill="currentColor" stroke="none" />
                        <path d="M5.5 15a7 7 0 0 0 12.3 1.5" />
                        <polygon points="18.5,19.8 18.8,15 14.4,16" fill="currentColor" stroke="none" />
                      </svg>
                    </span>
                  }
                  onClick={() => onUpdateSettings({ sync: !settings.sync })}
                />
              </div>

              {/* Bottom Add Account bar matching ref 211122 */}
              <div className="flex justify-center border-t border-[#7a7c80] bg-[#babcc0] py-1.5">
                <button
                  type="button"
                  onClick={() => setModal('add_account')}
                  className="h-[36px] min-w-[164px] rounded-[4px] border border-[#585a5e] px-5 text-[14px] font-medium text-[#161718] active:brightness-90"
                  style={{
                    background: 'linear-gradient(180deg, #fafafa 0%, #dedfe1 60%, #c1c3c7 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85)',
                  }}
                >
                  {es ? 'Añadir cuenta' : 'Add account'}
                </button>
              </div>
            </div>
          )}

          {section === 'privacy' && (
            <>
              <SectionDivider label={es ? 'Ubicación' : 'Location'} />
              <SettingRow
                title={es ? 'Utilizar Mi ubicación' : 'Use My Location'}
                subtitle={
                  es
                    ? 'Utilizar Mi ubicación para los resultados de búsqueda de Google y otros servicios'
                    : 'Use My Location for Google search results and other Google services'
                }
                hasCheckbox
                checked={privacyLocation}
                onClick={() => setPrivacyLocation((v) => !v)}
              />
              <SectionDivider label={es ? 'Configuración' : 'Settings'} />
              <SettingRow
                title={es ? 'Realizar copia de seguridad' : 'Back up my data'}
                hasCheckbox
                checked={backupData}
                onClick={() => setBackupData((v) => !v)}
              />
              <SectionDivider label={es ? 'Datos personales' : 'Personal data'} />
              <SettingRow
                title={es ? 'Restablecer datos de fábrica' : 'Factory data reset'}
                subtitle={
                  es
                    ? 'Borrar todos los datos del teléfono'
                    : 'Erases all data on phone'
                }
                onClick={() => setModal('factory_reset')}
              />
            </>
          )}

          {section === 'storage' && (
            <>
              <SectionDivider label={es ? 'Tarjeta SD' : 'SD card'} />
              <SettingRow
                title={es ? 'Espacio total' : 'Total space'}
                subtitle={sdMounted ? '3,69 GB' : es ? 'No disponible' : 'Unavailable'}
              />
              <SettingRow
                title={es ? 'Espacio disponible' : 'Available space'}
                subtitle={sdMounted ? '2,98 GB' : es ? 'No disponible' : 'Unavailable'}
              />
              <SettingRow
                title={
                  sdMounted
                    ? es
                      ? 'Desactivar tarjeta SD'
                      : 'Unmount SD card'
                    : es
                    ? 'Activar tarjeta SD'
                    : 'Mount SD card'
                }
                subtitle={
                  sdMounted
                    ? es
                      ? 'Desactiva la tarjeta SD antes de extraerla para evitar la pérdida de datos.'
                      : 'Unmount the SD card for safe removal.'
                    : es
                    ? 'Insertar y preparar tarjeta SD.'
                    : 'Mount SD card.'
                }
                onClick={() => setSdMounted((v) => !v)}
              />
              <SettingRow
                title={es ? 'Formatear tarjeta SD' : 'Format SD card'}
                subtitle={
                  es
                    ? 'Formatear (borrar) la tarjeta SD'
                    : 'Format (erase) the SD card'
                }
                disabled={!sdMounted}
                onClick={() => showToast(es ? 'Tarjeta SD comprobada sin errores' : 'SD card verified')}
              />
              <SectionDivider
                label={
                  es ? 'Almacenamiento interno del teléfono' : 'Internal phone storage'
                }
              />
              <SettingRow
                title={es ? 'Espacio disponible' : 'Available space'}
                subtitle="153 MB"
              />
            </>
          )}

          {section === 'search' && (
            <>
              <SectionDivider label={es ? 'Búsqueda web' : 'Web search'} />
              <SettingRow
                title={
                  es
                    ? 'Configuración del motor de búsqueda'
                    : 'Google search settings'
                }
                subtitle={es ? 'Configuración de Google' : 'Google search'}
                onClick={() => onOpenApp('search')}
              />
              <SectionDivider label={es ? 'Cuadro de búsqueda rápida' : 'Quick Search Box'} />
              <SettingRow
                title={es ? 'Elementos que se pueden buscar' : 'Searchable items'}
                subtitle={
                  es
                    ? 'Elegir lo que se quiere buscar en el teléfono'
                    : 'Choose what to search on the phone'
                }
                onClick={() => showToast(es ? 'Contactos, Web, Música, Aplicaciones' : 'Contacts, Web, Music, Apps')}
              />
              <SettingRow
                title={es ? 'Borrar accesos directos de búsqueda' : 'Clear shortcuts'}
                subtitle={
                  es
                    ? 'Borrar los accesos directos a los resultados de búsqueda seleccionados recientemente'
                    : 'Clear shortcuts to recently chosen search results'
                }
                onClick={() => showToast(es ? 'Accesos directos borrados' : 'Search shortcuts cleared')}
              />
            </>
          )}

          {section === 'language' && (
            <>
              <SectionDivider label={es ? 'Configuración local' : 'Locale'} />
              <SettingRow
                title={es ? 'Configuración local' : 'Select language'}
                subtitle={
                  locale === 'es'
                    ? 'Seleccionar idioma y región (Español)'
                    : 'Select language and region (English)'
                }
                onClick={() => setModal('locale')}
              />
              <SectionDivider label={es ? 'Configuración de texto' : 'Text settings'} />
              <SettingRow
                title={es ? 'Teclado de Android' : 'Android keyboard'}
                hasCheckbox
                checked={androidKeyboardOn}
                onClick={() => setAndroidKeyboardOn((v) => !v)}
              />
              <SettingRow
                title={
                  es ? 'Configuración de Teclado de Android' : 'Android keyboard settings'
                }
                subtitle={
                  es
                    ? 'Vibración y sonido al pulsar teclas'
                    : 'Vibrate and sound on keypress'
                }
                onClick={() => showToast(es ? 'Corrección automática activada' : 'Auto-correction enabled')}
              />
              <SettingRow
                title={es ? 'Diccionario del usuario' : 'User dictionary'}
                subtitle={
                  es
                    ? 'Añadir y eliminar palabras del diccionario del usuario'
                    : 'Add and remove words from the user dictionary'
                }
                onClick={() => showToast('Nexus, Eclair, HTC')}
              />
            </>
          )}

          {section === 'dock' && (
            <SettingRow
              title="Audio"
              subtitle={es ? 'Teléfono sin conectar' : 'Phone not docked'}
              onClick={() => showToast(es ? 'Sin base multimedia conectada' : 'No desktop dock connected')}
            />
          )}

          {section === 'accessibility' && (
            <>
              <SettingRow
                title={es ? 'Accesibilidad' : 'Accessibility'}
                hasCheckbox
                checked={accessibilityOn}
                onClick={() => setAccessibilityOn((v) => !v)}
              />
              <SectionDivider
                label={es ? 'Servicios de accesibilidad' : 'Accessibility services'}
              />
            </>
          )}

          {section === 'tts' && (
            <>
              <SettingRow
                title={es ? 'Escuchar un ejemplo' : 'Listen to an example'}
                subtitle={
                  es
                    ? 'Reproducir una breve demostración de síntesis de voz'
                    : 'Play a short demonstration of speech synthesis'
                }
                onClick={() => {
                  soundEngine.play('notification');
                  showToast(
                    es
                      ? 'Ejemplo de voz Pico TTS reproducido'
                      : 'Pico TTS voice sample played'
                  );
                }}
              />
              <SettingRow
                title={es ? 'Instalar archivos de datos de voz' : 'Install voice data'}
                subtitle={
                  es
                    ? 'Instalar los archivos de datos de voz necesarios para la síntesis de voz'
                    : 'Install the voice data required for speech synthesis'
                }
                onClick={() => showToast(es ? 'Datos Pico TTS ya instalados' : 'Pico TTS data already installed')}
              />
              <SettingRow
                title={es ? 'Utilizar siempre mi configuración' : 'Always use my settings'}
                subtitle={
                  es
                    ? 'La configuración predeterminada anula la de la aplicación.'
                    : 'Default settings override application settings'
                }
                hasCheckbox
                checked={false}
              />
              <SectionDivider label={es ? 'Configuración predeterminada' : 'Default settings'} />
              <SettingRow
                title={es ? 'Velocidad de voz' : 'Speech rate'}
                subtitle={
                  es ? 'Velocidad a la que se lee el texto' : 'Speed at which the text is spoken'
                }
                onClick={() => showToast(es ? 'Velocidad: Normal' : 'Speech rate: Normal')}
              />
              <SettingRow
                title={es ? 'Idioma' : 'Language'}
                subtitle={
                  es
                    ? 'Establece la voz del idioma específico para el texto hablado.'
                    : 'Sets the language-specific voice for the spoken text'
                }
                onClick={() => setModal('locale')}
              />
            </>
          )}

          {section === 'datetime' && (
            <>
              <SettingRow
                title={es ? 'Automático' : 'Automatic'}
                subtitle={
                  es
                    ? 'Utilizar valores proporcionados por la red'
                    : 'Use network-provided values'
                }
                hasCheckbox
                checked={autoDateTime}
                onClick={() => setAutoDateTime((v) => !v)}
              />
              <SettingRow
                title={es ? 'Establecer fecha' : 'Set date'}
                subtitle="23/12/26"
                disabled={autoDateTime}
              />
              <SettingRow
                title={es ? 'Seleccionar zona horaria' : 'Select time zone'}
                subtitle={
                  es
                    ? 'GMT-06:00, hora estándar central'
                    : 'GMT-06:00, Central Standard Time'
                }
                disabled={autoDateTime}
              />
              <SettingRow
                title={es ? 'Establecer hora' : 'Set time'}
                subtitle={use24Hour ? '21:12' : '9:12 PM'}
                disabled={autoDateTime}
              />
              <SettingRow
                title={es ? 'Formato de 24 horas' : 'Use 24-hour format'}
                subtitle={use24Hour ? '13:00' : '1:00 PM'}
                hasCheckbox
                checked={use24Hour}
                onClick={() => onUpdateSettings({ use24Hour: !use24Hour })}
              />
              <SettingRow
                title={es ? 'Formato de fecha' : 'Select date format'}
                subtitle={
                  dateFormat === 'dd/mm/yy'
                    ? '31/12/26'
                    : dateFormat === 'mm/dd/yy'
                    ? '12/31/26'
                    : '2026-12-31'
                }
                onClick={() => setModal('date_format')}
              />
            </>
          )}

          {section === 'about' && (
            <>
              <SettingRow
                title={es ? 'Información legal' : 'Legal information'}
                onClick={() => showToast('Android Open Source Project · Apache 2.0')}
              />
              <SettingRow
                title={es ? 'Tutorial del sistema' : 'System tutorial'}
                subtitle={
                  es
                    ? 'Aprende a utilizar tu teléfono'
                    : 'Learn how to use your phone'
                }
                onClick={() => showToast('Android 2.1 Eclair · Nexus One')}
              />
              <SettingRow
                title={es ? 'Número de modelo' : 'Model number'}
                subtitle="Nexus One"
              />
              <SettingRow
                title={es ? 'Versión del firmware' : 'Firmware version'}
                subtitle="2.1-update1"
              />
              <SettingRow
                title={es ? 'Versión de banda base' : 'Baseband version'}
                subtitle="32.24.00.22U_4.03.00.21_2"
              />
              <SettingRow
                title={es ? 'Versión de kernel' : 'Kernel version'}
                subtitle="2.6.29-01117-g4bc62c2 android-build@apa26 #1"
              />
              <SettingRow
                title={es ? 'Número de compilación' : 'Build number'}
                subtitle="ERE27"
              />
            </>
          )}
        </div>
      )}

      {/* Subtle Eclair Toast */}
      {statusToast && (
        <div className="pointer-events-none absolute inset-x-4 bottom-12 z-40 flex justify-center">
          <div className="rounded-[4px] border border-white/25 bg-[#1c1d20]/95 px-3 py-1.5 text-center text-[12px] text-white shadow-lg">
            {statusToast}
          </div>
        </div>
      )}

      {/* Authentic Android 2.1 Modal Dialogs */}
      {modal && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[300px] overflow-hidden rounded-[6px] border border-[#7c8085] bg-[#1e2022] text-white shadow-2xl"
          >
            {/* Ringtone / Notification Tone Dialog */}
            {(modal === 'ringtone' || modal === 'notif_tone') && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {modal === 'ringtone'
                    ? es
                      ? 'Tono del teléfono'
                      : 'Phone ringtone'
                    : es
                    ? 'Tono de notificación'
                    : 'Notification ringtone'}
                </div>
                <div className="max-h-[240px] divide-y divide-white/10 overflow-y-auto bg-white text-[#141517]">
                  {(modal === 'ringtone'
                    ? ['Digital Phone', 'Classic Ring', 'Pyxis', 'Caribbean Ice']
                    : ['Adara', 'pixiedust', 'Cobalt', 'Tethys']
                  ).map((tone) => {
                    const active =
                      modal === 'ringtone' ? ringtoneName === tone : notifToneName === tone;
                    return (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => {
                          if (modal === 'ringtone') {
                            setRingtoneName(tone);
                            soundEngine.play('ring');
                          } else {
                            setNotifToneName(tone);
                            soundEngine.play('notification');
                          }
                        }}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-[14px] hover:bg-[#ffa800]/20"
                      >
                        <span>{tone}</span>
                        <span
                          className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                            active ? 'border-[#5eb200]' : 'border-[#8a8d91]'
                          }`}
                        >
                          {active && <span className="h-2 w-2 rounded-full bg-[#68c700]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="border-t border-[#7c8085] bg-[#babcc0] p-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="h-[34px] w-full rounded-[3px] border border-[#5a5c60] bg-gradient-to-b from-[#fafafa] to-[#c7c9cd] text-[13.5px] font-medium text-[#161718]"
                  >
                    {es ? 'Aceptar' : 'OK'}
                  </button>
                </div>
              </>
            )}

            {/* Volume Dialog */}
            {(modal === 'ring_volume' || modal === 'media_volume') && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {modal === 'ring_volume'
                    ? es
                      ? 'Volumen del timbre'
                      : 'Ringer volume'
                    : es
                    ? 'Volumen multimedia'
                    : 'Media volume'}
                </div>
                <div className="px-4 py-5">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round((modal === 'ring_volume' ? settings.volume : mediaVolume) * 100)}
                    onChange={(e) => {
                      const val = Number(e.target.value) / 100;
                      if (modal === 'ring_volume') {
                        onUpdateSettings({ volume: val, muted: val === 0 });
                      } else {
                        setMediaVolume(val);
                      }
                    }}
                    className="w-full accent-[#7ae800]"
                  />
                  <div className="mt-2 text-center text-[12px] text-white/75">
                    {Math.round((modal === 'ring_volume' ? settings.volume : mediaVolume) * 100)}%
                  </div>
                </div>
                <div className="border-t border-[#7c8085] bg-[#babcc0] p-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('tick');
                      setModal(null);
                    }}
                    className="h-[34px] w-full rounded-[3px] border border-[#5a5c60] bg-gradient-to-b from-[#fafafa] to-[#c7c9cd] text-[13.5px] font-medium text-[#161718]"
                  >
                    {es ? 'Aceptar' : 'OK'}
                  </button>
                </div>
              </>
            )}

            {/* Brightness Dialog */}
            {modal === 'brightness' && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {es ? 'Brillo' : 'Brightness'}
                </div>
                <div className="grid grid-cols-3 gap-2 p-4">
                  {[
                    { v: 0, label: es ? 'Bajo' : 'Low' },
                    { v: 1, label: es ? 'Medio' : 'Medium' },
                    { v: 2, label: es ? 'Alto' : 'High' },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        onUpdateSettings({ brightness: opt.v });
                        setModal(null);
                      }}
                      className={`rounded-[4px] border py-2 text-[13px] font-medium ${
                        settings.brightness === opt.v
                          ? 'border-[#7ae800] bg-[#7ae800]/20 text-white'
                          : 'border-white/25 bg-white/5 text-white/80'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Screen Timeout Dialog */}
            {modal === 'timeout' && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {es ? 'Tiempo de espera' : 'Screen timeout'}
                </div>
                <div className="divide-y divide-white/10 bg-white text-[#141517]">
                  {['15 s', '30 s', '1 min', '2 min', '10 min'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        setScreenTimeout(t);
                        setModal(null);
                      }}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left text-[14px]"
                    >
                      <span>{t}</span>
                      {screenTimeout === t && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#68c700]" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Locale Picker Dialog */}
            {modal === 'locale' && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {es ? 'Seleccionar idioma' : 'Select language'}
                </div>
                <div className="divide-y divide-white/10 bg-white text-[#141517]">
                  {[
                    { code: 'es' as Locale, label: 'Español (España)' },
                    { code: 'en' as Locale, label: 'English (United States)' },
                  ].map((loc) => (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        onUpdateSettings({ locale: loc.code });
                        setModal(null);
                      }}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-[14px]"
                    >
                      <span>{loc.label}</span>
                      {locale === loc.code && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#68c700]" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Date Format Picker */}
            {modal === 'date_format' && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {es ? 'Formato de fecha' : 'Date format'}
                </div>
                <div className="divide-y divide-white/10 bg-white text-[#141517]">
                  {[
                    { id: 'dd/mm/yy' as const, label: '31/12/26' },
                    { id: 'mm/dd/yy' as const, label: '12/31/26' },
                    { id: 'yyyy-mm-dd' as const, label: '2026-12-31' },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        setDateFormat(fmt.id);
                        setModal(null);
                      }}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left text-[14px]"
                    >
                      <span>{fmt.label}</span>
                      {dateFormat === fmt.id && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#68c700]" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Voicemail Dialog */}
            {modal === 'voicemail' && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {es ? 'Número del buzón de voz' : 'Voicemail number'}
                </div>
                <div className="px-4 py-4 text-[13.5px] text-white/85">*86</div>
                <div className="border-t border-[#7c8085] bg-[#babcc0] p-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="h-[34px] w-full rounded-[3px] border border-[#5a5c60] bg-gradient-to-b from-[#fafafa] to-[#c7c9cd] text-[13.5px] font-medium text-[#161718]"
                  >
                    {es ? 'Aceptar' : 'OK'}
                  </button>
                </div>
              </>
            )}

            {/* Help Pattern Dialog */}
            {modal === 'help_pattern' && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {es ? 'Patrón de desbloqueo' : 'Unlock pattern'}
                </div>
                <div className="px-4 py-3 text-[13px] leading-relaxed text-white/85">
                  {es
                    ? 'Conecta al menos cuatro puntos arrastrando el dedo sin soltarlo. Deberás dibujar exactamente el mismo patrón para desbloquear tu Nexus One.'
                    : 'Connect at least four dots by dragging your finger continuously. You will need to draw this exact pattern to unlock your Nexus One.'}
                </div>
                <div className="border-t border-[#7c8085] bg-[#babcc0] p-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="h-[34px] w-full rounded-[3px] border border-[#5a5c60] bg-gradient-to-b from-[#fafafa] to-[#c7c9cd] text-[13.5px] font-medium text-[#161718]"
                  >
                    {es ? 'Aceptar' : 'OK'}
                  </button>
                </div>
              </>
            )}

            {/* Factory Reset Confirm Dialog */}
            {modal === 'factory_reset' && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {es ? 'Restablecer datos de fábrica' : 'Factory data reset'}
                </div>
                <div className="px-4 py-3 text-[13px] leading-relaxed text-white/85">
                  {es
                    ? '¿Quieres restablecer los ajustes predeterminados de Android 2.1 y eliminar el patrón de desbloqueo?'
                    : 'Reset Android 2.1 settings back to factory defaults and remove unlock pattern?'}
                </div>
                <div className="grid grid-cols-2 gap-1.5 border-t border-[#7c8085] bg-[#babcc0] p-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="h-[34px] rounded-[3px] border border-[#5a5c60] bg-gradient-to-b from-[#fafafa] to-[#c7c9cd] text-[13px] font-medium text-[#161718]"
                  >
                    {es ? 'Cancelar' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('tick');
                      onResetDefaults?.();
                      setModal(null);
                      setSection('main');
                      showToast(es ? 'Ajustes restablecidos' : 'Defaults restored');
                    }}
                    className="h-[34px] rounded-[3px] border border-[#5a5c60] bg-gradient-to-b from-[#fafafa] to-[#c7c9cd] text-[13px] font-semibold text-[#9a1717]"
                  >
                    {es ? 'Restablecer' : 'Reset'}
                  </button>
                </div>
              </>
            )}

            {/* Add Account Dialog */}
            {modal === 'add_account' && (
              <>
                <div className="border-b border-white/15 px-4 py-3 text-[15.5px] font-semibold">
                  {es ? 'Añadir una cuenta' : 'Add an account'}
                </div>
                <div className="divide-y divide-white/10 bg-white text-[#141517]">
                  {['Google', 'Exchange ActiveSync', 'Facebook'].map((provider) => (
                    <button
                      key={provider}
                      type="button"
                      onClick={() => {
                        setModal(null);
                        showToast(`${provider}: ${es ? 'ya configurada o sin conexión' : 'already added or offline'}`);
                      }}
                      className="block w-full px-4 py-3 text-left text-[14px] hover:bg-[#ffa800]/20"
                    >
                      {provider}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
