import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MAIL_ASSETS } from '../../data/nexusData';
import {
  EmailThread,
  INITIAL_EMAIL_THREADS,
  MAIL_ACCOUNT_EMAIL,
} from '../../data/mailData';
import { Locale } from '../../types';
import {
  countUnreadEmails,
  formatEmailReplySubject,
  getVisibleInboxThreads,
} from '../../utils/nexusLogic';
import { soundEngine } from '../../utils/soundEngine';

interface MailAppProps {
  locale: Locale;
  backHandlerRef?: React.MutableRefObject<(() => boolean) | null>;
}

type MailView =
  | { kind: 'inbox' }
  | { kind: 'detail'; threadId: string }
  | {
      kind: 'compose';
      threadId: string;
      mode: 'reply' | 'replyAll' | 'forward';
      to: string;
      subject: string;
      initialBody: string;
    };

const STORAGE_KEY = 'nexus-one-eclair-mail-v1';

function loadInitialThreads(): EmailThread[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as EmailThread[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default inbox
  }
  return INITIAL_EMAIL_THREADS;
}

const MailStar: React.FC<{
  starred: boolean;
  onClick: (e: React.MouseEvent) => void;
  ariaLabel: string;
}> = ({ starred, onClick, ariaLabel }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={ariaLabel}
    aria-pressed={starred}
    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5a623]"
  >
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={starred ? 'mailStarGold' : 'mailStarGrey'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={starred ? '#ffe44d' : '#e8eaed'} />
          <stop offset="55%" stopColor={starred ? '#ffc20e' : '#cccfd3'} />
          <stop offset="100%" stopColor={starred ? '#e09100' : '#b2b5ba'} />
        </linearGradient>
      </defs>
      <path
        d="M12 2.4l2.92 5.98 6.58.95-4.76 4.62 1.12 6.55L12 17.4l-5.86 3.1 1.12-6.55-4.76-4.62 6.58-.95L12 2.4z"
        fill={`url(#${starred ? 'mailStarGold' : 'mailStarGrey'})`}
        stroke={starred ? '#a36500' : '#969aa0'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  </button>
);

const MailCheckbox: React.FC<{
  checked: boolean;
  onClick: (e: React.MouseEvent) => void;
  ariaLabel: string;
}> = ({ checked, onClick, ariaLabel }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={ariaLabel}
    aria-pressed={checked}
    className={`flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[2px] border transition-colors ${
      checked
        ? 'border-[#4d7800] bg-gradient-to-b from-[#96cc24] to-[#6d9d08]'
        : 'border-[#b4b7bb] bg-gradient-to-b from-[#dfe1e4] to-[#c7cacf]'
    }`}
  >
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3 8.5l3.2 3.2L13 4.8"
        fill="none"
        stroke={checked ? '#ffffff' : '#f4f5f6'}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </button>
);

const LabelPill: React.FC<{ text: string }> = ({ text }) => (
  <span className="inline-flex shrink-0 items-center rounded-[2px] bg-[#50a5dc] px-[5px] py-[1px] text-[10.5px] font-bold leading-tight text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
    {text}
  </span>
);

export const MailApp: React.FC<MailAppProps> = ({ locale, backHandlerRef }) => {
  const [threads, setThreads] = useState<EmailThread[]>(() => loadInitialThreads());
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [view, setView] = useState<MailView>({ kind: 'inbox' });
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    } catch {
      // Ignore storage quota issues
    }
  }, [threads]);

  const visibleThreads = useMemo(() => getVisibleInboxThreads(threads), [threads]);
  const unreadCount = useMemo(() => countUnreadEmails(threads), [threads]);

  const activeThread = useMemo(() => {
    if (view.kind === 'detail' || view.kind === 'compose') {
      return threads.find((t) => t.id === view.threadId) || null;
    }
    return null;
  }, [threads, view]);

  useEffect(() => {
    if (view.kind === 'compose') {
      const id = window.setTimeout(() => bodyRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
  }, [view.kind]);

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (view.kind === 'compose') {
        setView({ kind: 'detail', threadId: view.threadId });
        return true;
      }
      if (view.kind === 'detail') {
        setView({ kind: 'inbox' });
        return true;
      }
      if (selectedIds.length > 0) {
        setSelectedIds([]);
        return true;
      }
      return false;
    };
    return () => {
      backHandlerRef.current = null;
    };
  }, [backHandlerRef, view, selectedIds.length]);

  const toggleStar = (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.play('tick');
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, starred: !t.starred } : t))
    );
  };

  const toggleSelect = (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.play('tick');
    setSelectedIds((prev) =>
      prev.includes(threadId) ? prev.filter((id) => id !== threadId) : [...prev, threadId]
    );
  };

  const openThread = (thread: EmailThread) => {
    soundEngine.play('tick');
    setThreads((prev) =>
      prev.map((t) => (t.id === thread.id ? { ...t, unread: false } : t))
    );
    setSelectedIds([]);
    setView({ kind: 'detail', threadId: thread.id });
  };

  const archiveThreads = (ids: string[]) => {
    soundEngine.play('tick');
    setThreads((prev) =>
      prev.map((t) => (ids.includes(t.id) ? { ...t, archived: true } : t))
    );
    setSelectedIds([]);
    if (view.kind === 'detail' && ids.includes(view.threadId)) {
      setView({ kind: 'inbox' });
    }
  };

  const deleteThreads = (ids: string[]) => {
    soundEngine.play('tick');
    setThreads((prev) => prev.filter((t) => !ids.includes(t.id)));
    setSelectedIds([]);
    if (view.kind === 'detail' && ids.includes(view.threadId)) {
      setView({ kind: 'inbox' });
    }
  };

  const markSelectedReadState = (unread: boolean) => {
    soundEngine.play('tick');
    setThreads((prev) =>
      prev.map((t) => (selectedIds.includes(t.id) ? { ...t, unread } : t))
    );
    setSelectedIds([]);
  };

  const startCompose = (thread: EmailThread, mode: 'reply' | 'replyAll' | 'forward') => {
    soundEngine.play('tick');
    const latest = thread.messages[thread.messages.length - 1];
    const to =
      mode === 'forward'
        ? ''
        : mode === 'replyAll' && latest.recipients.includes(',')
          ? `${latest.senderEmail}, equipo@work.example`
          : latest.senderEmail;
    const subject = formatEmailReplySubject(thread.subject[locale], mode);
    const initialBody =
      mode === 'forward'
        ? `\n\n--- ${locale === 'es' ? 'Mensaje reenviado' : 'Forwarded message'} ---\n${latest.senderName}: ${latest.body[locale]}`
        : '';

    setComposeTo(to);
    setComposeSubject(subject);
    setComposeBody(initialBody);
    setView({
      kind: 'compose',
      threadId: thread.id,
      mode,
      to,
      subject,
      initialBody,
    });
  };

  const handleSendCompose = () => {
    if (view.kind !== 'compose') return;
    const trimmed = composeBody.trim();
    if (!trimmed) return;
    soundEngine.play('tick');
    const now = new Date();
    const timeLabel = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newPart = {
      id: `reply-${Date.now()}`,
      senderName: locale === 'es' ? 'yo' : 'me',
      senderEmail: MAIL_ACCOUNT_EMAIL,
      recipients: composeTo.trim() || 'yo',
      timeLabel,
      body: { es: trimmed, en: trimmed },
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === view.threadId
          ? {
              ...t,
              unread: false,
              dateLabel: { es: timeLabel, en: timeLabel },
              snippet: { es: trimmed.slice(0, 42), en: trimmed.slice(0, 42) },
              messages: [...t.messages, newPart],
            }
          : t
      )
    );
    setView({ kind: 'detail', threadId: view.threadId });
  };

  // Compose / Reply View
  if (view.kind === 'compose' && activeThread) {
    const modeLabel =
      view.mode === 'forward'
        ? locale === 'es'
          ? 'Reenviar'
          : 'Forward'
        : view.mode === 'replyAll'
          ? locale === 'es'
            ? 'Responder a todos'
            : 'Reply all'
          : locale === 'es'
            ? 'Responder'
            : 'Reply';

    return (
      <div className="animate-app-open flex h-full w-full flex-col bg-white text-[#111]">
        <header className="flex h-[28px] shrink-0 items-center justify-between border-b border-[#4b4d50] bg-gradient-to-b from-[#818387] via-[#717377] to-[#636569] px-2 text-[12px] text-white">
          <span className="font-bold">{modeLabel}</span>
          <span className="truncate pl-2 text-[11px] text-[#e6e8ea]">{MAIL_ACCOUNT_EMAIL}</span>
        </header>

        <div className="flex flex-1 flex-col overflow-y-auto px-2.5 py-2 gap-2">
          <label className="flex flex-col gap-0.5 border-b border-[#d4d6d8] pb-1.5">
            <span className="text-[11px] font-bold text-[#666]">
              {locale === 'es' ? 'Para' : 'To'}
            </span>
            <input
              type="text"
              value={composeTo}
              onChange={(e) => setComposeTo(e.target.value)}
              placeholder="nombre@correo.example"
              className="text-[13px] text-[#111] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-0.5 border-b border-[#d4d6d8] pb-1.5">
            <span className="text-[11px] font-bold text-[#666]">
              {locale === 'es' ? 'Asunto' : 'Subject'}
            </span>
            <input
              type="text"
              value={composeSubject}
              onChange={(e) => setComposeSubject(e.target.value)}
              className="text-[13px] text-[#111] focus:outline-none"
            />
          </label>
          <textarea
            ref={bodyRef}
            value={composeBody}
            onChange={(e) => setComposeBody(e.target.value)}
            placeholder={
              locale === 'es' ? 'Escribe tu mensaje aquí...' : 'Compose your message...'
            }
            className="min-h-[160px] flex-1 resize-none pt-1 text-[13.5px] leading-snug text-[#111] focus:outline-none"
          />
        </div>

        <footer className="flex shrink-0 gap-1.5 border-t border-[#8b8e92] bg-gradient-to-b from-[#a8abaf] via-[#d2d4d7] to-[#b8bbbf] px-1.5 py-1.5">
          <button
            type="button"
            onClick={handleSendCompose}
            disabled={!composeBody.trim()}
            className="flex-1 rounded-[3px] border border-[#6c6f73] bg-gradient-to-b from-[#f5f6f7] via-[#e2e4e7] to-[#c4c7cb] py-2 text-[13px] font-medium text-[#111] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] disabled:opacity-50 active:from-[#f8b225] active:to-[#e08205] active:text-white"
          >
            {locale === 'es' ? 'Enviar' : 'Send'}
          </button>
          <button
            type="button"
            onClick={() => setView({ kind: 'detail', threadId: view.threadId })}
            className="flex-1 rounded-[3px] border border-[#6c6f73] bg-gradient-to-b from-[#f5f6f7] via-[#e2e4e7] to-[#c4c7cb] py-2 text-[13px] font-medium text-[#111] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] active:from-[#f8b225] active:to-[#e08205] active:text-white"
          >
            {locale === 'es' ? 'Descartar' : 'Discard'}
          </button>
        </footer>
      </div>
    );
  }

  // Detail View matching ref 031836
  if (view.kind === 'detail' && activeThread) {
    const threadIndex = visibleThreads.findIndex((t) => t.id === activeThread.id);
    const olderThread =
      threadIndex >= 0 && threadIndex < visibleThreads.length - 1
        ? visibleThreads[threadIndex + 1]
        : null;

    return (
      <div className="animate-app-open flex h-full w-full flex-col bg-white text-[#111]">
        <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
          {/* Subject & label chips */}
          <div className="px-2.5 pb-2 pt-2.5">
            <h1 className="text-[16.5px] font-bold leading-snug text-[#111]">
              {activeThread.subject[locale]}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <LabelPill text={locale === 'es' ? 'Recibidos' : 'Inbox'} />
              {activeThread.label && <LabelPill text={activeThread.label.name[locale]} />}
            </div>
          </div>

          {/* Email message card(s) */}
          <div className="flex flex-col gap-2.5 pb-3 pl-1.5 pr-1">
            {activeThread.messages.map((msg, idx) => {
              const isLast = idx === activeThread.messages.length - 1;
              const isMe = msg.senderName === 'yo' || msg.senderName === 'me';
              return (
                <article
                  key={msg.id}
                  className="overflow-hidden rounded-l-[4px] border border-r-0 border-[#b9bcbf] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                >
                  {/* Sender Header Strip */}
                  <div className="flex flex-col gap-1 border-b border-[#dadce0] bg-[#f4f5f6] px-2.5 py-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-[16px] w-[16px] shrink-0 rounded-full border border-[#6e7175] bg-gradient-to-b from-[#d8dade] via-[#bec1c5] to-[#989ba0] shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)]"
                      />
                      <span
                        className={`min-w-0 flex-1 truncate text-[15px] font-bold leading-tight ${
                          isMe ? 'text-[#2b4d82]' : 'text-[#1b6e22]'
                        }`}
                      >
                        {msg.senderName}
                      </span>
                      {idx === 0 && (
                        <MailStar
                          starred={activeThread.starred}
                          onClick={(e) => toggleStar(activeThread.id, e)}
                          ariaLabel={
                            activeThread.starred
                              ? locale === 'es'
                                ? 'Quitar estrella'
                                : 'Remove star'
                              : locale === 'es'
                                ? 'Destacar'
                                : 'Star message'
                          }
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[12px] text-[#1c1e20]">
                      <span className="truncate">
                        {locale === 'es' ? 'Para' : 'To'}: {msg.recipients}
                      </span>
                      <span className="shrink-0 pl-2 text-[11.5px] text-[#333]">
                        {msg.timeLabel}
                      </span>
                    </div>
                  </div>

                  {/* Email Body */}
                  <div className="bg-white px-2.5 py-3 text-[13.5px] leading-[1.38] text-[#111]">
                    {msg.body[locale]}
                  </div>

                  {/* Action Footer with user's uploaded blue arrows matching ref 031836 */}
                  {isLast && (
                    <div className="border-t border-[#e1e3e6] bg-[#f1f2f3] px-2.5 py-2.5">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                        <button
                          type="button"
                          onClick={() => startCompose(activeThread, 'reply')}
                          className="group flex items-center gap-1.5 rounded-[3px] px-1 py-0.5 text-[12.5px] text-[#5e6165] active:bg-[#f8b225]/35 active:text-[#111]"
                        >
                          <img
                            src={MAIL_ASSETS.reply}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-[24px] w-[24px] object-contain select-none pointer-events-none"
                          />
                          <span>{locale === 'es' ? 'Responder' : 'Reply'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => startCompose(activeThread, 'replyAll')}
                          className="group flex items-center gap-1.5 rounded-[3px] px-1 py-0.5 text-[12.5px] text-[#5e6165] active:bg-[#f8b225]/35 active:text-[#111]"
                        >
                          <img
                            src={MAIL_ASSETS.replyAll}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-[24px] w-[24px] object-contain select-none pointer-events-none"
                          />
                          <span>
                            {locale === 'es' ? 'Responder a todos' : 'Reply all'}
                          </span>
                        </button>
                      </div>
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => startCompose(activeThread, 'forward')}
                          className="group flex items-center gap-1.5 rounded-[3px] px-1 py-0.5 text-[12.5px] text-[#5e6165] active:bg-[#f8b225]/35 active:text-[#111]"
                        >
                          <img
                            src={MAIL_ASSETS.forward}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-[22px] w-[24px] object-contain select-none pointer-events-none"
                          />
                          <span>{locale === 'es' ? 'Reenviar' : 'Forward'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom metallic 3-button dock matching ref 031836 */}
        <footer className="flex shrink-0 gap-1.5 border-t border-[#8b8e92] bg-gradient-to-b from-[#a8abaf] via-[#d2d4d7] to-[#b8bbbf] px-1.5 py-1.5">
          <button
            type="button"
            onClick={() => archiveThreads([activeThread.id])}
            className="flex-1 rounded-[3px] border border-[#6c6f73] bg-gradient-to-b from-[#f5f6f7] via-[#e2e4e7] to-[#c4c7cb] py-2 text-[12.5px] font-medium text-[#111] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] active:from-[#f8b225] active:to-[#e08205] active:text-white"
          >
            {locale === 'es' ? 'Archivar' : 'Archive'}
          </button>
          <button
            type="button"
            onClick={() => deleteThreads([activeThread.id])}
            className="flex-1 rounded-[3px] border border-[#6c6f73] bg-gradient-to-b from-[#f5f6f7] via-[#e2e4e7] to-[#c4c7cb] py-2 text-[12.5px] font-medium text-[#111] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] active:from-[#f8b225] active:to-[#e08205] active:text-white"
          >
            {locale === 'es' ? 'Suprimir' : 'Delete'}
          </button>
          <button
            type="button"
            disabled={!olderThread}
            onClick={() => olderThread && openThread(olderThread)}
            className="flex-1 rounded-[3px] border border-[#6c6f73] bg-gradient-to-b from-[#f5f6f7] via-[#e2e4e7] to-[#c4c7cb] py-2 text-[12.5px] font-medium text-[#111] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] disabled:opacity-50 active:from-[#f8b225] active:to-[#e08205] active:text-white"
          >
            {locale === 'es' ? 'Anterior' : 'Older'}
          </button>
        </footer>
      </div>
    );
  }

  // Inbox View matching ref 031726
  return (
    <div className="animate-app-open flex h-full w-full flex-col bg-[#e4e5e7] text-[#111]">
      {/* Metallic grey header bar matching ref 031726 */}
      <header className="flex h-[28px] shrink-0 items-center justify-between border-b border-[#4b4d50] bg-gradient-to-b from-[#818387] via-[#717377] to-[#636569] px-1.5 text-[12px] text-white">
        <span className="font-bold">
          {locale === 'es' ? `Recibidos (${unreadCount})` : `Inbox (${unreadCount})`}
        </span>
        <span className="truncate pl-2 text-[11px] font-normal text-[#f0f1f3]">
          {MAIL_ACCOUNT_EMAIL}
        </span>
      </header>

      {/* Scrollable Email Thread Rows */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#c6c8cb] no-scrollbar">
        {visibleThreads.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center bg-white px-6 text-center">
            <p className="text-[13.5px] text-[#555]">
              {locale === 'es'
                ? 'No hay mensajes en Recibidos.'
                : 'No conversations in Inbox.'}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setThreads(INITIAL_EMAIL_THREADS);
              }}
              className="mt-3 rounded-[3px] border border-[#6c6f73] bg-gradient-to-b from-[#f5f6f7] to-[#c4c7cb] px-3 py-1.5 text-[12px] font-medium text-[#111]"
            >
              {locale === 'es' ? 'Restaurar bandeja' : 'Restore inbox'}
            </button>
          </div>
        ) : (
          visibleThreads.map((thread) => {
            const isChecked = selectedIds.includes(thread.id);
            const msgCount = thread.messages.length;
            const hasMyReply =
              msgCount > 1 &&
              thread.messages.some((m) => m.senderName === 'yo' || m.senderName === 'me');
            const arrowGlyph = thread.arrowKind === 'single' ? '›' : '»';

            return (
              <div
                key={thread.id}
                className={`group flex items-start gap-2 px-1.5 py-2 transition-colors active:bg-gradient-to-b active:from-[#f8b225] active:to-[#e08205] ${
                  thread.unread ? 'bg-white' : 'bg-[#e4e5e7]'
                }`}
              >
                <div className="pt-0.5">
                  <MailCheckbox
                    checked={isChecked}
                    onClick={(e) => toggleSelect(thread.id, e)}
                    ariaLabel={
                      locale === 'es'
                        ? `Seleccionar ${thread.subject[locale]}`
                        : `Select ${thread.subject[locale]}`
                    }
                  />
                </div>

                <div className="min-w-0 flex-1">
                  {/* Top line: open-thread button + Star */}
                  <div className="flex items-start gap-1">
                    <button
                      type="button"
                      onClick={() => openThread(thread)}
                      className="min-w-0 flex-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5a623]"
                    >
                      <div className="truncate text-[15px] leading-snug group-active:text-white">
                        <span
                          className={`${
                            thread.unread ? 'font-bold text-[#111]' : 'font-normal text-[#1e2022]'
                          } group-active:text-white`}
                        >
                          {thread.subject[locale]}
                        </span>
                        <span className="font-normal text-[#6d7074] group-active:text-[#fff6dc]">
                          {' '}
                          - {thread.snippet[locale]}
                        </span>
                      </div>
                    </button>
                    <MailStar
                      starred={thread.starred}
                      onClick={(e) => toggleStar(thread.id, e)}
                      ariaLabel={
                        thread.starred
                          ? locale === 'es'
                            ? 'Quitar estrella'
                            : 'Remove star'
                          : locale === 'es'
                            ? 'Destacar'
                            : 'Star message'
                      }
                    />
                  </div>

                  {/* Bottom line: arrow + sender + label pill + date right-aligned */}
                  <button
                    type="button"
                    onClick={() => openThread(thread)}
                    className="mt-1 flex w-full items-center justify-end gap-1.5 pr-0.5 text-[11.5px] leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5a623]"
                  >
                    <span
                      aria-hidden="true"
                      className="text-[13px] font-bold text-[#55595e] group-active:text-white"
                    >
                      {arrowGlyph}
                    </span>
                    <span className="truncate text-[#222] group-active:text-white">
                      <span className={thread.unread ? 'font-bold' : 'font-normal'}>
                        {thread.senderDisplay[locale]}
                      </span>
                      {hasMyReply && (
                        <span className="font-normal">
                          , {locale === 'es' ? 'yo' : 'me'} ({msgCount})
                        </span>
                      )}
                    </span>
                    {thread.label && <LabelPill text={thread.label.name[locale]} />}
                    <span className="shrink-0 pl-0.5 text-[11px] text-[#222] group-active:text-white">
                      {thread.dateLabel[locale]}
                    </span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bulk selection bar when 1+ rows are checked */}
      {selectedIds.length > 0 && (
        <footer className="flex shrink-0 gap-1 border-t border-[#8b8e92] bg-gradient-to-b from-[#a8abaf] via-[#d2d4d7] to-[#b8bbbf] px-1.5 py-1.5">
          <button
            type="button"
            onClick={() => archiveThreads(selectedIds)}
            className="flex-1 rounded-[3px] border border-[#6c6f73] bg-gradient-to-b from-[#f5f6f7] to-[#c4c7cb] py-1.5 text-[11.5px] font-medium text-[#111]"
          >
            {locale === 'es' ? 'Archivar' : 'Archive'}
          </button>
          <button
            type="button"
            onClick={() => deleteThreads(selectedIds)}
            className="flex-1 rounded-[3px] border border-[#6c6f73] bg-gradient-to-b from-[#f5f6f7] to-[#c4c7cb] py-1.5 text-[11.5px] font-medium text-[#111]"
          >
            {locale === 'es' ? 'Suprimir' : 'Delete'}
          </button>
          <button
            type="button"
            onClick={() => markSelectedReadState(true)}
            className="flex-1 rounded-[3px] border border-[#6c6f73] bg-gradient-to-b from-[#f5f6f7] to-[#c4c7cb] py-1.5 text-[11.5px] font-medium text-[#111]"
          >
            {locale === 'es' ? 'No leído' : 'Unread'}
          </button>
        </footer>
      )}
    </div>
  );
};
