import React, { useEffect, useRef, useState } from 'react';
import { APPS, PHONE_ASSETS } from '../data/nexusData';
import { AppId, Locale, NotificationItem } from '../types';

interface NotificationShadeProps {
  now?: Date;
  locale: Locale;
  notifications: NotificationItem[];
  onClose: () => void;
  onClearAll: () => void;
  onSelectNotification: (item: NotificationItem) => void;
  onOpenApp?: (id: AppId) => void;
}

const SECTION_HEADER_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #9d9fa2 0%, #7d7f82 55%, #6d6f72 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.28)',
};

const ROW_REST_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #ffffff 0%, #f1f1f1 100%)',
  borderBottomColor: '#cbcbcb',
};

const ROW_PRESSED_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #ffbf00 0%, #f5a600 52%, #e08d00 100%)',
  boxShadow:
    'inset 0 2px 3px rgba(135, 75, 0, 0.25), inset 0 -1px 0 rgba(255, 234, 138, 0.45)',
  borderBottomColor: '#b57400',
};

const CLEAR_BTN_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #ffffff 0%, #e1e1e1 55%, #cbcbcb 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), 0 1px 1px rgba(0,0,0,0.18)',
};

const HANDLE_BAR_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #f3f3f3 0%, #e1e1e1 55%, #cfcfcf 100%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85)',
};

function getNotificationIcon(item: NotificationItem): string | undefined {
  if (item.appId === 'phone') return PHONE_ASSETS.callGreen;
  return APPS.find((app) => app.id === item.appId)?.iconSrc;
}

function isOngoingNotification(item: NotificationItem): boolean {
  const titleLower = item.title.toLowerCase();
  return (
    item.appId === 'phone' ||
    titleLower.includes('usb') ||
    titleLower.includes('llamada') ||
    titleLower.includes('call')
  );
}

export const NotificationShade: React.FC<NotificationShadeProps> = ({
  locale,
  notifications,
  onClose,
  onClearAll,
  onSelectNotification,
}) => {
  const [pressedId, setPressedId] = useState<string | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const ongoingItems = notifications.filter(isOngoingNotification);
  const regularItems = notifications.filter((item) => !isOngoingNotification(item));

  const handleActivate = (item: NotificationItem) => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    setPressedId(item.id);
    flashTimerRef.current = window.setTimeout(() => {
      flashTimerRef.current = null;
      setPressedId(null);
      onSelectNotification(item);
    }, 180);
  };

  const renderRow = (item: NotificationItem) => {
    const isPressed = pressedId === item.id;
    const iconSrc = getNotificationIcon(item);

    return (
      <button
        key={item.id}
        type="button"
        data-notification-row={item.id}
        data-pressed={isPressed ? 'true' : 'false'}
        onPointerDown={() => setPressedId(item.id)}
        onPointerLeave={() => {
          if (flashTimerRef.current === null) setPressedId(null);
        }}
        onPointerCancel={() => {
          if (flashTimerRef.current === null) setPressedId(null);
        }}
        onClick={() => handleActivate(item)}
        style={isPressed ? ROW_PRESSED_STYLE : ROW_REST_STYLE}
        className="w-full border-b px-2.5 py-2 text-left transition-colors duration-75 cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5a600] active:bg-[#f5a600]"
      >
        <div className="flex items-center gap-2">
          {iconSrc ? (
            <img
              src={iconSrc}
              alt=""
              aria-hidden="true"
              className="h-[22px] w-[22px] shrink-0 object-contain"
              draggable={false}
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[3px] bg-[#6aa314] text-[11px] font-bold text-white"
            >
              !
            </span>
          )}
          <span className="truncate text-[16px] font-bold leading-tight text-black">
            {item.title}
          </span>
        </div>

        <div className="mt-0.5 flex items-baseline justify-between gap-2 pl-[1px]">
          <span className="truncate text-[12.5px] font-normal leading-snug text-[#111111]">
            {item.subtitle}
          </span>
          <span className="shrink-0 text-[12px] font-normal leading-snug text-[#1a1a1a]">
            {item.time}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col bg-[#dddddd] text-black"
      role="dialog"
      aria-label={locale === 'es' ? 'Panel de notificaciones' : 'Notifications panel'}
    >
      {/* Classic Light-Grey Eclair Carrier Header */}
      <div
        className="flex h-[46px] shrink-0 items-center justify-between border-t border-[#4b4d50] px-2.5"
        style={{
          background: 'linear-gradient(180deg, #ececec 0%, #e1e1e1 100%)',
        }}
      >
        <span className="text-[20px] font-normal tracking-[-0.01em] text-[#3a3a3a]">
          T-Mobile
        </span>

        {notifications.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            style={CLEAR_BTN_STYLE}
            className="rounded-[3px] border border-[#8e9094] px-2.5 py-1 text-[11.5px] font-semibold text-[#1a1a1a] hover:brightness-105 active:brightness-90 cursor-pointer"
          >
            {locale === 'es' ? 'Borrar' : 'Clear'}
          </button>
        )}
      </div>

      {/* Light-Grey Scrollable Shade Body */}
      <div className="flex-1 overflow-y-auto bg-[#dddddd]">
        {notifications.length === 0 ? (
          <div className="px-4 py-12 text-center text-[13px] font-medium text-[#5f6165]">
            {locale === 'es' ? 'No hay notificaciones nuevas' : 'No new notifications'}
          </div>
        ) : (
          <>
            {ongoingItems.length > 0 && (
              <section aria-label={locale === 'es' ? 'Entrante' : 'Ongoing'}>
                <div
                  style={SECTION_HEADER_STYLE}
                  className="border-y border-[#5c5e61] px-2 py-[2px] text-[11px] font-bold leading-tight text-white drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]"
                >
                  {locale === 'es' ? 'Entrante' : 'Ongoing'}
                </div>
                {ongoingItems.map(renderRow)}
              </section>
            )}

            {regularItems.length > 0 && (
              <section aria-label={locale === 'es' ? 'Notificaciones' : 'Notifications'}>
                <div
                  style={SECTION_HEADER_STYLE}
                  className="border-y border-[#5c5e61] px-2 py-[2px] text-[11px] font-bold leading-tight text-white drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]"
                >
                  {locale === 'es' ? 'Notificaciones' : 'Notifications'}
                </div>
                {regularItems.map(renderRow)}
              </section>
            )}
          </>
        )}
      </div>

      {/* Authentic Light-Grey Bottom Pull Handle With Twin Dashed Grip Rows */}
      <button
        type="button"
        onClick={onClose}
        aria-label={locale === 'es' ? 'Cerrar barra de notificaciones' : 'Close notification shade'}
        style={HANDLE_BAR_STYLE}
        className="flex h-[26px] w-full shrink-0 items-center justify-center border-t border-[#bdbdbd] border-b border-b-[#989898] cursor-pointer active:brightness-95"
      >
        <div
          aria-hidden="true"
          className="flex h-full flex-col items-center justify-center gap-[3px] border-x border-[#c8c8c8]/80 px-5"
        >
          <div className="flex items-center gap-[2px]">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={`t-${i}`}
                className="h-[2px] w-[4px] bg-[#8e8f92] shadow-[0_1px_0_rgba(255,255,255,0.7)]"
              />
            ))}
          </div>
          <div className="flex items-center gap-[2px]">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={`b-${i}`}
                className="h-[2px] w-[4px] bg-[#8e8f92] shadow-[0_1px_0_rgba(255,255,255,0.7)]"
              />
            ))}
          </div>
        </div>
      </button>
    </div>
  );
};
