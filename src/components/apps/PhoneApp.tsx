import React, { useEffect, useMemo, useState } from 'react';
import { PHONE_ASSETS } from '../../data/nexusData';
import { CallLogEntry, Contact, Locale } from '../../types';
import { parseDialInput } from '../../utils/nexusLogic';
import { soundEngine } from '../../utils/soundEngine';

export type PhoneTab = 'dial' | 'log' | 'contacts' | 'favorites';

interface ActiveCallState {
  name: string;
  number: string;
  label?: string;
}

interface PhoneAppProps {
  locale: Locale;
  callLog: CallLogEntry[];
  contacts: Contact[];
  bluetoothEnabled: boolean;
  onToggleBluetooth: () => void;
  onAddCallLog: (entry: CallLogEntry) => void;
  initialNumber?: string;
  initialTab?: PhoneTab;
}

const KEYS = [
  { k: '1', sub: '' },
  { k: '2', sub: 'ABC' },
  { k: '3', sub: 'DEF' },
  { k: '4', sub: 'GHI' },
  { k: '5', sub: 'JKL' },
  { k: '6', sub: 'MNO' },
  { k: '7', sub: 'PQRS' },
  { k: '8', sub: 'TUV' },
  { k: '9', sub: 'WXYZ' },
  { k: '*', sub: '' },
  { k: '0', sub: '+' },
  { k: '#', sub: '' },
];

function CallArrow({ type }: { type: CallLogEntry['type'] }) {
  if (type === 'outgoing') {
    return (
      <svg viewBox="0 0 18 18" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M4 14 L13 5 M7 5 L13 5 L13 11" fill="none" stroke="#a6e22e" strokeWidth="2.6" strokeLinecap="square" />
      </svg>
    );
  }
  if (type === 'incoming') {
    return (
      <svg viewBox="0 0 18 18" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M14 4 L5 13 M11 13 L5 13 L5 7" fill="none" stroke="#5bd4e5" strokeWidth="2.6" strokeLinecap="square" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 18" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        d="M2.5 5.5 L7.5 11.5 L12.5 6.5 L16.5 11.5 M16.5 6.5 L16.5 11.5 L11.5 11.5"
        fill="none"
        stroke="#ff2b5e"
        strokeWidth="2.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export const PhoneApp: React.FC<PhoneAppProps> = ({
  locale,
  callLog,
  contacts,
  bluetoothEnabled,
  onToggleBluetooth,
  onAddCallLog,
  initialNumber = '',
  initialTab = 'dial',
}) => {
  const [tab, setTab] = useState<PhoneTab>(initialTab);
  const [number, setNumber] = useState(initialNumber);
  const [inCall, setInCall] = useState<ActiveCallState | null>(null);
  const [callSec, setCallSec] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [showInCallPad, setShowInCallPad] = useState(false);
  const [inCallDtmf, setInCallDtmf] = useState('');
  const [voicemailHint, setVoicemailHint] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!inCall) return;
    setCallSec(0);
    setMuted(false);
    setSpeaker(false);
    setShowInCallPad(false);
    setInCallDtmf('');
    const id = window.setInterval(() => setCallSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [inCall]);

  const handleKey = (key: string) => {
    soundEngine.playDtmf(key);
    setNumber((prev) => parseDialInput(prev, key));
  };

  const handleInCallKey = (key: string) => {
    soundEngine.playDtmf(key);
    setInCallDtmf((prev) => parseDialInput(prev, key));
  };

  const startCall = (targetNumber: string, name?: string, label?: string) => {
    const clean = targetNumber.trim();
    if (!clean) return;
    const matched = contacts.find(
      (c) => c.phone.replace(/\D/g, '') === clean.replace(/\D/g, '')
    );
    soundEngine.play('ring');
    setInCall({
      name: name || matched?.name || clean,
      number: clean,
      label: label || matched?.label,
    });
  };

  const endCall = () => {
    if (inCall) {
      const mm = String(Math.floor(callSec / 60)).padStart(2, '0');
      const ss = String(callSec % 60).padStart(2, '0');
      onAddCallLog({
        id: `cl-${Date.now()}`,
        name: inCall.name,
        number: inCall.number,
        label: inCall.label,
        type: 'outgoing',
        time: locale === 'es' ? 'Ahora' : 'Just now',
        duration: `${mm}:${ss}`,
      });
    }
    soundEngine.stopActive();
    soundEngine.play('lock');
    setInCall(null);
  };

  const groupedContacts = useMemo(() => {
    const sorted = [...contacts].sort((a, b) => a.name.localeCompare(b.name));
    const groups: { letter: string; items: Contact[] }[] = [];
    for (const c of sorted) {
      const letter = c.name.charAt(0).toUpperCase();
      let g = groups.find((x) => x.letter === letter);
      if (!g) {
        g = { letter, items: [] };
        groups.push(g);
      }
      g.items.push(c);
    }
    return groups;
  }, [contacts]);

  const starredContacts = useMemo(() => contacts.filter((c) => c.favorite), [contacts]);
  const frequentContacts = useMemo(() => {
    const usedNumbers = new Set(callLog.map((l) => l.number));
    const freq = contacts.filter((c) => usedNumbers.has(c.phone) && !c.favorite);
    return freq.length > 0 ? freq : contacts.slice(0, 3);
  }, [contacts, callLog]);

  // ── Reference 5: Active Call Screen ("Llamada actual") ──────────────────
  if (inCall) {
    const mm = Math.floor(callSec / 60);
    const ss = String(callSec % 60).padStart(2, '0');

    return (
      <div
        className="animate-app-open relative flex h-full w-full flex-col justify-between px-2.5 pb-3 pt-4 text-white"
        style={{
          background:
            'linear-gradient(180deg, #5d7800 0%, #485e00 22%, #1d2600 42%, #000000 54%, #000000 100%)',
        }}
      >
        {/* Top title */}
        <div className="text-center">
          <h2 className="text-[22px] font-normal tracking-tight text-white">
            {locale === 'es' ? 'Llamada actual' : 'Current call'}
          </h2>
        </div>

        {/* Center green Android avatar + timer or in-call mini DTMF keypad */}
        {showInCallPad ? (
          <div className="my-2 flex-1 flex flex-col justify-center">
            <div className="mb-2 h-9 rounded-[4px] border border-white/15 bg-black/80 px-2.5 flex items-center justify-between">
              <span className="font-mono-tech text-[17px] text-white truncate">
                {inCallDtmf || inCall.name}
              </span>
              <span className="font-mono-tech text-[12px] text-[#a8e22e]">
                {mm}:{ss}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {KEYS.map(({ k, sub }) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleInCallKey(k)}
                  className="flex h-10 items-baseline justify-center gap-1 rounded-[4px] border border-[#18191b] text-white active:brightness-125"
                  style={{
                    background: 'linear-gradient(180deg, #525457 0%, #2d2e31 55%, #1d1e20 100%)',
                  }}
                >
                  <span className="font-mono-tech text-[17px] font-semibold">{k}</span>
                  {sub && <span className="text-[8px] text-white/60">{sub}</span>}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="my-auto flex flex-col items-center">
            <div className="relative">
              <div className="h-[132px] w-[132px] overflow-hidden border border-[#d6d9d2] bg-black shadow-[0_6px_22px_rgba(0,0,0,0.8)]">
                <img
                  src={PHONE_ASSETS.activeAvatar}
                  alt={inCall.name}
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="font-mono-tech absolute bottom-0 -right-12 text-[15px] font-bold leading-none text-white">
                {mm}:{ss}
              </span>
            </div>

            <div className="mt-1.5 text-center">
              <div className="max-w-[280px] truncate text-[25px] font-normal leading-tight text-white">
                {inCall.name}
              </div>
              <div className="mt-0.5 text-[14.5px] text-[#aeb3b8]">
                {inCall.label ? `${inCall.label} ` : ''}
                {inCall.number}
              </div>
            </div>
          </div>
        )}

        {/* Authentic 2-row tactile button grid */}
        <div className="space-y-2.5">
          {/* Row 1: Add call / End / Dialpad */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setShowInCallPad(false);
              }}
              className="flex h-[82px] flex-col items-center justify-between rounded-[5px] border border-[#4c4f54] px-1 pt-2.5 pb-2 text-white shadow active:brightness-125"
              style={{
                background: 'linear-gradient(180deg, #4b4d50 0%, #2b2d30 50%, #1c1d1f 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
              }}
            >
              <span className="flex h-[42px] items-center justify-center">
                <img
                  src={PHONE_ASSETS.addCall}
                  alt=""
                  aria-hidden="true"
                  className="h-9 w-9 object-contain"
                />
              </span>
              <span className="max-w-full truncate text-[11.5px] font-normal leading-none">
                {locale === 'es' ? 'Añadir lla...' : 'Add call'}
              </span>
            </button>

            <button
              type="button"
              onClick={endCall}
              className="flex h-[82px] flex-col items-center justify-between rounded-[5px] border border-[#4c4f54] px-1 pt-2.5 pb-2 shadow active:brightness-125"
              style={{
                background: 'linear-gradient(180deg, #4b4d50 0%, #2b2d30 50%, #1c1d1f 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
              }}
            >
              <span className="flex h-[42px] items-center justify-center">
                <img
                  src={PHONE_ASSETS.endCall}
                  alt=""
                  aria-hidden="true"
                  className="h-9 w-[58px] object-contain"
                />
              </span>
              <span className="text-[11.5px] font-normal leading-none text-[#ff4b72]">
                {locale === 'es' ? 'Finalizar' : 'End call'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setShowInCallPad((p) => !p);
              }}
              className={`flex h-[82px] flex-col items-center justify-between rounded-[5px] border px-1 pt-2.5 pb-2 text-white shadow active:brightness-125 ${
                showInCallPad ? 'border-[#8ed400]' : 'border-[#4c4f54]'
              }`}
              style={{
                background: 'linear-gradient(180deg, #4b4d50 0%, #2b2d30 50%, #1c1d1f 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
              }}
            >
              <span className="flex h-[42px] items-center justify-center">
                <img
                  src={PHONE_ASSETS.keypad}
                  alt=""
                  aria-hidden="true"
                  className="h-9 w-9 object-contain"
                />
              </span>
              <span className="text-[11.5px] font-normal leading-none">
                {locale === 'es' ? 'Teclado' : 'Dialpad'}
              </span>
            </button>
          </div>

          {/* Row 2: Bluetooth / Mute / Speaker with bottom LED bar */}
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                label: 'Bluetooth',
                active: bluetoothEnabled,
                dimWhenOff: true,
                onClick: () => {
                  soundEngine.play('tick');
                  onToggleBluetooth();
                },
              },
              {
                label: locale === 'es' ? 'Silenciar' : 'Mute',
                active: muted,
                dimWhenOff: false,
                onClick: () => {
                  soundEngine.play('tick');
                  setMuted((m) => !m);
                },
              },
              {
                label: locale === 'es' ? 'Altavoz' : 'Speaker',
                active: speaker,
                dimWhenOff: false,
                onClick: () => {
                  soundEngine.play('tick');
                  setSpeaker((s) => !s);
                },
              },
            ].map((toggle) => (
              <button
                key={toggle.label}
                type="button"
                onClick={toggle.onClick}
                className="flex h-[48px] flex-col items-center justify-between rounded-[5px] border border-[#4a4d52] pt-2 pb-1.5 shadow active:brightness-125"
                style={{
                  background: 'linear-gradient(180deg, #434548 0%, #26272a 55%, #17181a 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
                }}
              >
                <span
                  className={`text-[12px] font-normal ${
                    toggle.active || !toggle.dimWhenOff ? 'text-white' : 'text-white/45'
                  }`}
                >
                  {toggle.label}
                </span>
                <span
                  className={`h-[4px] w-[76%] rounded-[1px] transition-colors ${
                    toggle.active
                      ? 'bg-[#8ed400] shadow-[0_0_6px_rgba(142,212,0,0.85)]'
                      : 'border border-white/10 bg-[#191a1c]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Shared 4-Tab Bar (References 1–4) ───────────────────────────────────
  const tabs: { id: PhoneTab; label: string; icon: string }[] = [
    { id: 'dial', label: locale === 'es' ? 'Teléfono' : 'Phone', icon: PHONE_ASSETS.tabPhone },
    { id: 'log', label: locale === 'es' ? 'Registro' : 'Call log', icon: PHONE_ASSETS.tabLog },
    { id: 'contacts', label: locale === 'es' ? 'Contactos' : 'Contacts', icon: PHONE_ASSETS.tabContacts },
    { id: 'favorites', label: locale === 'es' ? 'Favoritos' : 'Favorites', icon: PHONE_ASSETS.tabFavorites },
  ];

  return (
    <div className="animate-app-open flex h-full w-full flex-col bg-black text-white">
      {/* Authentic 4-Tab Android 2.1 Metallic Header */}
      <div className="grid shrink-0 grid-cols-4 border-b-2 border-[#8c8e91] bg-black">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setVoicemailHint(false);
                setTab(t.id);
              }}
              className={`relative flex h-[54px] flex-col items-center justify-center gap-0.5 border-r border-black/80 last:border-r-0 transition-colors ${
                active ? 'text-white' : 'text-[#8c8e92] hover:text-white/80'
              }`}
              style={{
                background: active
                  ? 'linear-gradient(180deg, #a6a7a9 0%, #86888a 55%, #737578 100%)'
                  : 'linear-gradient(180deg, #3a3b3d 0%, #232426 55%, #161719 100%)',
                boxShadow: active
                  ? 'inset 0 1px 0 rgba(255,255,255,0.45)'
                  : 'inset 0 1px 0 rgba(255,255,255,0.08)',
              }}
            >
              <img
                src={t.icon}
                alt=""
                aria-hidden="true"
                draggable={false}
                className={`h-[26px] w-[30px] object-contain transition-opacity ${
                  active ? 'opacity-100' : 'opacity-45'
                }`}
              />
              <span className="text-[10.5px] font-medium leading-none tracking-tight">
                {t.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Tab 1: Dialer ("Teléfono" — Reference 1) ─────────────────────── */}
      {tab === 'dial' && (
        <div className="flex flex-1 flex-col justify-between bg-black">
          {/* Glossy curved dark display strip */}
          <div
            className="flex h-[68px] shrink-0 items-center justify-center px-3 border-b border-[#0d0e10]"
            style={{
              background:
                'linear-gradient(180deg, #525457 0%, #313336 45%, #1f2023 55%, #2a2b2e 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
            }}
          >
            {voicemailHint ? (
              <span className="text-[12px] text-white/80">
                {locale === 'es' ? 'Mantén o llama a *86 (Buzón de voz)' : 'Dial *86 for Voicemail'}
              </span>
            ) : (
              <span className="font-mono-tech text-[28px] font-normal tracking-wider text-white truncate">
                {number}
              </span>
            )}
          </div>

          {/* 3x4 Beveled Tactile Keypad */}
          <div className="grid flex-1 grid-cols-3 gap-x-2.5 gap-y-2.5 px-4 pt-5 pb-4">
            {KEYS.map(({ k, sub }) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setVoicemailHint(false);
                  handleKey(k);
                }}
                className="flex items-baseline justify-center gap-1.5 rounded-[5px] border border-[#0b0c0d] px-2 text-white shadow-[0_2px_4px_rgba(0,0,0,0.8)] transition-transform active:scale-[0.97] active:brightness-125"
                style={{
                  background:
                    'linear-gradient(180deg, #5f6164 0%, #38393c 48%, #222325 100%)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(0,0,0,0.65)',
                }}
              >
                <span className="self-center font-sans text-[28px] font-semibold leading-none tracking-tight">
                  {k}
                </span>
                {sub && (
                  <span className="self-center text-[11px] font-normal tracking-wider text-[#cfd2d6]">
                    {sub}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Bottom Unified Pill Action Bar: Voicemail | Green Call | Backspace */}
          <div className="px-6 pb-4 pt-1">
            <div className="grid h-[50px] grid-cols-[1fr_1.35fr_1fr] overflow-hidden rounded-full border border-[#141517] bg-[#2a2b2d] shadow-[0_3px_10px_rgba(0,0,0,0.9)]">
              {/* Voicemail oo */}
              <button
                type="button"
                aria-label={locale === 'es' ? 'Buzón de voz' : 'Voicemail'}
                onClick={() => {
                  soundEngine.play('tick');
                  setVoicemailHint(true);
                  setNumber('*86');
                }}
                className="flex items-center justify-center border-r border-black/75 active:brightness-125"
                style={{
                  background: 'linear-gradient(180deg, #55575a 0%, #2c2d30 55%, #1d1e20 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
                }}
              >
                <svg viewBox="0 0 36 18" className="h-5 w-8" aria-hidden="true">
                  <circle cx="9" cy="9" r="5" fill="none" stroke="#e4e6e8" strokeWidth="2.4" />
                  <circle cx="27" cy="9" r="5" fill="none" stroke="#e4e6e8" strokeWidth="2.4" />
                  <line x1="9" y1="14" x2="27" y2="14" stroke="#e4e6e8" strokeWidth="2.4" />
                </svg>
              </button>

              {/* Center Green Call Handset */}
              <button
                type="button"
                aria-label={locale === 'es' ? 'Llamar' : 'Call'}
                onClick={() => {
                  if (number.trim()) {
                    startCall(number);
                  } else if (callLog.length > 0) {
                    setNumber(callLog[0].number);
                    soundEngine.play('tick');
                  }
                }}
                className="flex items-center justify-center border-r border-black/75 active:brightness-125"
                style={{
                  background: 'linear-gradient(180deg, #55575a 0%, #2c2d30 55%, #1d1e20 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
                }}
              >
                <img
                  src={PHONE_ASSETS.callGreen}
                  alt=""
                  aria-hidden="true"
                  className="h-7 w-7 object-contain"
                />
              </button>

              {/* Backspace [x] */}
              <button
                type="button"
                aria-label={locale === 'es' ? 'Borrar dígito' : 'Delete digit'}
                onClick={() => {
                  setVoicemailHint(false);
                  handleKey('BACKSPACE');
                }}
                className="flex items-center justify-center active:brightness-125"
                style={{
                  background: 'linear-gradient(180deg, #55575a 0%, #2c2d30 55%, #1d1e20 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
                }}
              >
                <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
                  <path
                    d="M9 2 H26 V18 H9 L2 10 Z"
                    fill="none"
                    stroke="#8e9296"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                  />
                  <path d="M14 7 L20 13 M20 7 L14 13" stroke="#8e9296" strokeWidth="2.1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 2: Call Log ("Registro" — Reference 2) ───────────────────── */}
      {tab === 'log' && (
        <div className="flex-1 overflow-y-auto divide-y divide-[#2c2e30] bg-black">
          {callLog.length === 0 ? (
            <div className="p-8 text-center text-[12px] text-white/50">
              {locale === 'es' ? 'Sin llamadas recientes' : 'No recent calls'}
            </div>
          ) : (
            callLog.map((entry) => (
              <div
                key={entry.id}
                className="flex items-stretch justify-between bg-black hover:bg-white/[0.06] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => startCall(entry.number, entry.name, entry.label)}
                  className="flex flex-1 items-center justify-between gap-2 px-2.5 py-2.5 text-left min-w-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[18px] font-normal leading-tight text-white">
                      {entry.name}
                    </div>
                    <div className="mt-0.5 truncate text-[12.5px] text-white/90">
                      {entry.label ? (
                        <>
                          <strong className="font-semibold">{entry.label}</strong>{' '}
                          <span className="font-mono-tech text-[12px]">{entry.number}</span>
                        </>
                      ) : (
                        <span className="font-mono-tech text-[12px] text-white/70">
                          &nbsp;
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-center gap-1 shrink-0 pl-1">
                    <CallArrow type={entry.type} />
                    <span className="text-[11px] text-[#cfd2d6] whitespace-nowrap">
                      {entry.time}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  aria-label={`${locale === 'es' ? 'Llamar a' : 'Call'} ${entry.name}`}
                  onClick={() => startCall(entry.number, entry.name, entry.label)}
                  className="flex w-[48px] shrink-0 items-center justify-center border-l border-[#2c2e30] hover:bg-white/10 active:bg-[#7fb800]/25"
                >
                  <img
                    src={PHONE_ASSETS.callGreen}
                    alt=""
                    aria-hidden="true"
                    className="h-6 w-6 object-contain"
                  />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── Tab 3: Contacts ("Contactos" — Reference 3) ──────────────────── */}
      {tab === 'contacts' && (
        <div className="flex-1 overflow-y-auto bg-black">
          {groupedContacts.map((group) => (
            <div key={group.letter}>
              <div className="border-y border-[#3b3d40] bg-[#2a2b2d] px-2.5 py-0.5 text-[12px] font-bold text-[#e5e7ea]">
                {group.letter}
              </div>
              <div className="divide-y divide-[#252729]">
                {group.items.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => startCall(c.phone, c.name, c.label)}
                    className="flex w-full items-center gap-3 px-1.5 py-1.5 text-left hover:bg-[#7fb800]/20 transition-colors"
                  >
                    <img
                      src={PHONE_ASSETS.contactAvatar}
                      alt=""
                      aria-hidden="true"
                      className="h-[46px] w-[46px] shrink-0 object-cover border border-[#444]"
                    />
                    <span className="truncate text-[18px] font-normal text-white">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Tab 4: Favorites ("Favoritos" — Reference 4) ─────────────────── */}
      {tab === 'favorites' && (
        <div className="flex-1 overflow-y-auto bg-black">
          <div className="border-y border-[#3b3d40] bg-[#2a2b2d] px-2.5 py-0.5 text-[12px] font-bold text-[#e5e7ea]">
            {locale === 'es' ? 'Destacados' : 'Starred'}
          </div>
          <div className="divide-y divide-[#252729]">
            {starredContacts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => startCall(c.phone, c.name, c.label)}
                className="flex w-full items-center gap-3 px-1.5 py-1.5 text-left hover:bg-[#7fb800]/20 transition-colors"
              >
                <img
                  src={PHONE_ASSETS.contactAvatar}
                  alt=""
                  aria-hidden="true"
                  className="h-[46px] w-[46px] shrink-0 object-cover border border-[#444]"
                />
                <span className="truncate text-[18px] font-normal text-white">{c.name}</span>
              </button>
            ))}
          </div>

          <div className="border-y border-[#3b3d40] bg-[#2a2b2d] px-2.5 py-0.5 text-[12px] font-bold text-[#e5e7ea]">
            {locale === 'es' ? 'Frecuentes' : 'Frequently contacted'}
          </div>
          <div className="divide-y divide-[#252729]">
            {frequentContacts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => startCall(c.phone, c.name, c.label)}
                className="flex w-full items-center gap-3 px-1.5 py-1.5 text-left hover:bg-[#7fb800]/20 transition-colors"
              >
                <img
                  src={PHONE_ASSETS.contactAvatar}
                  alt=""
                  aria-hidden="true"
                  className="h-[46px] w-[46px] shrink-0 object-cover border border-[#444]"
                />
                <span className="truncate text-[18px] font-normal text-white">{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
