import React, { useEffect, useRef, useState } from 'react';
import { PHONE_ASSETS } from '../../data/nexusData';
import { Locale, MessageThread } from '../../types';
import { soundEngine } from '../../utils/soundEngine';

interface MessagingAppProps {
  locale: Locale;
  threads: MessageThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string | null) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onCreateThread: (recipient: string, text: string) => void;
  onDeleteThread: (threadId: string) => void;
}

/**
 * Formats "19:42" into Android 2.1 Spanish-style "7:42p.m." or English "7:42pm".
 */
function formatEclairMsgTime(raw: string | undefined, locale: Locale): string {
  if (!raw) return '';
  if (raw.includes('m.')) return raw;
  const match = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return raw;
  let h = parseInt(match[1], 10);
  const m = match[2];
  const isPm = h >= 12;
  h = h % 12 || 12;
  if (locale === 'es') {
    return `${h}:${m}${isPm ? 'p.m.' : 'a.m.'}`;
  }
  return `${h}:${m}${isPm ? 'pm' : 'am'}`;
}

function EclairMsgAvatar({ size = 50 }: { size?: number }) {
  return (
    <div
      className="shrink-0 overflow-hidden rounded-[2px] border border-[#5d5f62] bg-[#c8cacd]"
      style={{ width: size, height: size }}
    >
      <img
        src={PHONE_ASSETS.contactAvatar}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="h-full w-full object-cover brightness-[1.7] contrast-[0.82]"
      />
    </div>
  );
}

export const MessagingApp: React.FC<MessagingAppProps> = ({
  locale,
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
  onCreateThread,
  onDeleteThread,
}) => {
  const [draft, setDraft] = useState('');
  const [composingNew, setComposingNew] = useState(false);
  const [newRecipient, setNewRecipient] = useState('');
  const [contextThread, setContextThread] = useState<MessageThread | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const pressTimerRef = useRef<number | null>(null);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const longPressedRef = useRef(false);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const clearPressTimer = () => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    pressOriginRef.current = null;
  };

  useEffect(() => () => clearPressTimer(), []);

  const handleRowPointerDown = (thread: MessageThread, e: React.PointerEvent) => {
    if (e.button !== 0) return;
    longPressedRef.current = false;
    pressOriginRef.current = { x: e.clientX, y: e.clientY };
    clearPressTimer();
    pressTimerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      soundEngine.play('tick');
      setContextThread(thread);
      pressTimerRef.current = null;
    }, 520);
  };

  const handleRowPointerMove = (e: React.PointerEvent) => {
    if (!pressOriginRef.current) return;
    const dx = Math.abs(e.clientX - pressOriginRef.current.x);
    const dy = Math.abs(e.clientY - pressOriginRef.current.y);
    if (dx > 8 || dy > 8) {
      clearPressTimer();
    }
  };

  const handleRowPointerUp = () => {
    clearPressTimer();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft('');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = newRecipient.trim();
    const text = draft.trim();
    if (!target || !text) return;
    onCreateThread(target, text);
    setNewRecipient('');
    setDraft('');
    setComposingNew(false);
  };

  // ── New Message Compose Screen ────────────────────────────────────────────
  if (composingNew) {
    return (
      <div className="animate-app-open flex h-full w-full flex-col bg-white text-[#111]">
        {/* Grey Metallic Header */}
        <div
          className="flex h-[54px] shrink-0 items-center gap-2.5 border-b border-[#5b5d60] px-2"
          style={{
            background: 'linear-gradient(180deg, #9d9fa2 0%, #838588 55%, #75777a 100%)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setComposingNew(false);
              setDraft('');
            }}
            aria-label={locale === 'es' ? 'Volver a mensajes' : 'Back to messages'}
            className="flex items-center gap-2 text-left active:opacity-80"
          >
            <EclairMsgAvatar size={42} />
            <span
              className="text-[19px] font-bold text-white"
              style={{ textShadow: '0 1px 1px rgba(0,0,0,0.45)' }}
            >
              {locale === 'es' ? 'Mensaje nuevo' : 'New message'}
            </span>
          </button>
        </div>

        {/* Recipient field */}
        <div className="border-b border-[#bcbec0] bg-[#eceeef] px-2 py-2">
          <input
            type="text"
            value={newRecipient}
            onChange={(e) => setNewRecipient(e.target.value)}
            placeholder={locale === 'es' ? 'Para (nombre o número)' : 'To (name or number)'}
            className="w-full rounded-[4px] border border-[#7c7e81] bg-white px-2.5 py-2 text-[14px] text-[#111] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] focus:border-[#7fb800] focus:outline-none"
          />
        </div>

        {/* Pure white body */}
        <div className="flex-1 bg-white" />

        {/* Bottom Metallic Grey Composer Bar */}
        <form
          onSubmit={handleCreateSubmit}
          className="flex shrink-0 items-center gap-1.5 border-t border-[#6e7073] bg-[#96989a] p-1.5"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={locale === 'es' ? 'Escribe el texto aquí.' : 'Type to compose.'}
            className="h-[44px] flex-1 rounded-[4px] border border-[#5e6063] bg-white px-2.5 text-[14px] text-[#111] placeholder-[#7d7f82] shadow-[inset_0_2px_3px_rgba(0,0,0,0.22)] focus:border-[#7fb800] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || !newRecipient.trim()}
            className="h-[44px] shrink-0 rounded-[4px] border border-[#5b5d60] px-3.5 text-[14px] font-medium text-[#1c1e21] disabled:text-[#66686b]"
            style={{
              background: 'linear-gradient(180deg, #f3f4f5 0%, #c8cacd 58%, #aeafb2 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.75)',
            }}
          >
            {locale === 'es' ? 'Enviar' : 'Send'}
          </button>
        </form>
      </div>
    );
  }

  // ── Reference 2: Conversation Thread View ─────────────────────────────────
  if (activeThread) {
    return (
      <div className="animate-app-open flex h-full w-full flex-col bg-white text-[#111]">
        {/* Metallic Grey Header Bar with light Android avatar + bold white name */}
        <div
          className="flex h-[56px] shrink-0 items-center gap-2 border-b border-[#5b5d60] px-2"
          style={{
            background: 'linear-gradient(180deg, #9d9fa2 0%, #838588 55%, #75777a 100%)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              onSelectThread(null);
            }}
            aria-label={locale === 'es' ? 'Volver a mensajes' : 'Back to threads'}
            className="flex min-w-0 flex-1 items-center gap-2 text-left active:opacity-80"
          >
            <EclairMsgAvatar size={44} />
            <span
              className="truncate text-[19.5px] font-bold leading-none text-white"
              style={{ textShadow: '0 1px 1px rgba(0,0,0,0.45)' }}
            >
              {activeThread.contactName}
            </span>
          </button>
        </div>

        {/* Pure white message history anchored from the bottom like Eclair */}
        <div className="flex-1 overflow-y-auto bg-white">
          <div className="flex min-h-full flex-col justify-end divide-y divide-[#e3e5e7]">
            {activeThread.messages.map((m) => {
              const isMe = m.from === 'me';
              const sender = isMe
                ? locale === 'es'
                  ? 'Yo'
                  : 'Me'
                : activeThread.contactName;
              const formattedTime = formatEclairMsgTime(m.time, locale);
              return (
                <div key={m.id} className="bg-white px-2.5 py-2.5">
                  <div className="text-[15.5px] leading-[1.3] text-[#111]">
                    <strong className="font-bold">{sender}: </strong>
                    <span>{m.text}</span>
                  </div>
                  <div className="mt-1 text-[12.5px] leading-none text-[#3d3f42]">
                    {isMe
                      ? locale === 'es'
                        ? `Enviado: ${formattedTime}`
                        : `Sent: ${formattedTime}`
                      : locale === 'es'
                      ? `Recibido: ${formattedTime}`
                      : `Received: ${formattedTime}`}
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
        </div>

        {/* Bottom Metallic Grey Composer Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex shrink-0 items-center gap-1.5 border-t border-[#6e7073] bg-[#96989a] p-1.5"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={locale === 'es' ? 'Escribe el texto aquí.' : 'Type to compose.'}
            className="h-[44px] flex-1 rounded-[4px] border border-[#5e6063] bg-white px-2.5 text-[14.5px] text-[#111] placeholder-[#7c7e81] shadow-[inset_0_2px_3px_rgba(0,0,0,0.22)] focus:border-[#7fb800] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label={locale === 'es' ? 'Enviar' : 'Send'}
            className="h-[44px] shrink-0 rounded-[4px] border border-[#5b5d60] px-3.5 text-[14.5px] font-medium text-[#1c1e21] active:brightness-90 disabled:text-[#66686b]"
            style={{
              background: 'linear-gradient(180deg, #f3f4f5 0%, #c8cacd 58%, #aeafb2 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.75)',
            }}
          >
            {locale === 'es' ? 'Enviar' : 'Send'}
          </button>
        </form>
      </div>
    );
  }

  // ── Reference 1: Messages Thread List ("Mensajes") + Ref 3 Context Menu ───
  return (
    <div className="animate-app-open relative flex h-full w-full flex-col bg-black text-white select-none">
      {/* Thin Metallic Grey Title Bar */}
      <div
        className="flex h-[24px] shrink-0 items-center border-b border-[#4c4e50] px-2"
        style={{
          background: 'linear-gradient(180deg, #a4a6a8 0%, #7d7f82 100%)',
        }}
      >
        <span
          className="text-[13.5px] font-bold leading-none text-white"
          style={{ textShadow: '0 1px 1px rgba(0,0,0,0.45)' }}
        >
          {locale === 'es' ? 'Mensajes' : 'Messaging'}
        </span>
      </div>

      {/* Black Thread List */}
      <div className="flex-1 overflow-y-auto bg-black">
        {/* First Fixed Row: "Mensaje nuevo" */}
        <button
          type="button"
          onClick={() => {
            soundEngine.play('tick');
            setDraft('');
            setComposingNew(true);
          }}
          className="flex w-full items-center gap-3 border-b border-[#3a3c3f] bg-black px-2 py-2.5 text-left transition-colors hover:bg-white/[0.08] active:bg-[#7fb800]/25"
        >
          <EclairMsgAvatar size={50} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[18.5px] font-normal leading-tight text-white">
              {locale === 'es' ? 'Mensaje nuevo' : 'New message'}
            </div>
            <div className="mt-0.5 truncate text-[13.5px] text-[#e1e3e6]">
              {locale === 'es' ? 'Redactar mensaje nuevo' : 'Compose new message'}
            </div>
          </div>
        </button>

        {/* Thread Rows (tap to open, long-press or right-click for context menu) */}
        <div className="divide-y divide-[#2d2f32]">
          {threads.map((t) => {
            const last = t.messages[t.messages.length - 1];
            const formattedTime = formatEclairMsgTime(last?.time, locale);
            return (
              <button
                key={t.id}
                type="button"
                onPointerDown={(e) => handleRowPointerDown(t, e)}
                onPointerMove={handleRowPointerMove}
                onPointerUp={handleRowPointerUp}
                onPointerCancel={handleRowPointerUp}
                onContextMenu={(e) => {
                  e.preventDefault();
                  clearPressTimer();
                  soundEngine.play('tick');
                  setContextThread(t);
                }}
                onClick={() => {
                  if (longPressedRef.current) {
                    longPressedRef.current = false;
                    return;
                  }
                  soundEngine.play('tick');
                  onSelectThread(t.id);
                }}
                className="flex w-full items-center gap-3 border-b border-[#2d2f32] bg-black px-2 py-2.5 text-left transition-colors hover:bg-white/[0.08] active:bg-[#7fb800]/25"
              >
                <EclairMsgAvatar size={50} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[18.5px] font-normal leading-tight text-white">
                    {t.contactName}
                  </div>
                  <div className="mt-0.5 flex items-baseline justify-between gap-2">
                    <span
                      className={`truncate text-[13.5px] ${
                        t.unread ? 'font-semibold text-white' : 'text-[#e1e3e6]'
                      }`}
                    >
                      {last?.text}
                    </span>
                    <span className="shrink-0 text-[12px] text-[#e1e3e6]">
                      {formattedTime}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reference 3: Authentic Long-Press Context Menu Dialog */}
      {contextThread && (
        <div
          role="dialog"
          aria-label={contextThread.contactName}
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/65 px-2.5"
          onClick={() => setContextThread(null)}
        >
          <div
            className="w-full overflow-hidden rounded-[4px] border border-[#222] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#4a4b4d] px-3.5 py-2.5 text-[18.5px] font-normal text-white">
              {contextThread.contactName}
            </div>
            <div className="divide-y divide-[#cfcfcf] bg-white text-[#111]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  const id = contextThread.id;
                  setContextThread(null);
                  onSelectThread(id);
                }}
                className="block w-full px-4 py-4 text-left text-[17.5px] font-normal hover:bg-[#f2f2f2] active:bg-[#9cd419]/35"
              >
                {locale === 'es' ? 'Ver cadena' : 'View thread'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setToast(
                    locale === 'es'
                      ? `${contextThread.contactName} guardado en Contactos`
                      : `${contextThread.contactName} saved to Contacts`
                  );
                  setContextThread(null);
                }}
                className="block w-full px-4 py-4 text-left text-[17.5px] font-normal hover:bg-[#f2f2f2] active:bg-[#9cd419]/35"
              >
                {locale === 'es' ? 'Añadir a contactos' : 'Add to contacts'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  const id = contextThread.id;
                  setContextThread(null);
                  onDeleteThread(id);
                }}
                className="block w-full px-4 py-4 text-left text-[17.5px] font-normal hover:bg-[#f2f2f2] active:bg-[#9cd419]/35"
              >
                {locale === 'es' ? 'Eliminar cadena' : 'Delete thread'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Android 2.1 Bottom Toast */}
      {toast && (
        <div className="pointer-events-none absolute inset-x-4 bottom-5 z-50 flex justify-center">
          <div className="rounded-[4px] border border-white/25 bg-[#202224]/92 px-3 py-1.5 text-center text-[12px] text-white shadow-lg">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};
