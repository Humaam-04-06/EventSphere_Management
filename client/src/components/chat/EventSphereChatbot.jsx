import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronDown,
  faPaperPlane,
  faRobot,
  faRotateRight,
  faWandMagicSparkles,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import api from '../../lib/api';

const INITIAL_ASSISTANT_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hi! I am **EventSphere Concierge**. Ask me about live Hall A/B/C booth pricing & availability, exhibitors, keynote times, or VIP/QR passes.',
};

const QUICK_PROMPTS = [
  'Which halls have open booths?',
  'Show keynote schedule highlights',
  'Where is Unitree Robotics?',
  'How do VIP & QR passes work?',
];

const APP_ROUTES = new Set([
  '/expos',
  '/floor-plan',
  '/exhibitors',
  '/schedule',
  '/passports',
  '/security',
  '/login',
  '/register',
  '/dashboard',
  '/dashboard/organizer',
  '/dashboard/exhibitor',
  '/dashboard/attendee',
]);

function renderInlineFormatting(text, onNavigate) {
  const segments = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`|\/(?:floor-plan|expos|exhibitors|schedule|passports|security|login|register|dashboard(?:\/(?:organizer|exhibitor|attendee))?))/g);
  return segments.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-ink-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      const inner = part.slice(1, -1);
      if (APP_ROUTES.has(inner)) {
        return (
          <Link
            key={idx}
            to={inner}
            onClick={onNavigate}
            className="inline-block px-1.5 py-0.5 rounded bg-brand/15 border border-brand/35 text-brand-deep font-mono text-[11px] hover:bg-brand/25 transition-colors"
          >
            {inner}
          </Link>
        );
      }
      return (
        <code key={idx} className="px-1 py-0.5 rounded bg-app border border-subtle font-mono text-[11px] text-bronze-ink">
          {inner}
        </code>
      );
    }
    if (APP_ROUTES.has(part)) {
      return (
        <Link
          key={idx}
          to={part}
          onClick={onNavigate}
          className="underline decoration-brand/60 text-brand-deep font-mono text-[11px] hover:text-ink-primary"
        >
          {part}
        </Link>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedReply({ content, onNavigate }) {
  const lines = String(content || '').split('\n');
  return (
    <div className="space-y-1.5 text-xs leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="text-brand-deep mt-0.5">•</span>
              <span className="flex-1">{renderInlineFormatting(trimmed.slice(2), onNavigate)}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineFormatting(trimmed, onNavigate)}</p>;
      })}
    </div>
  );
}

export default function EventSphereChatbot() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_ASSISTANT_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorText, setErrorText] = useState('');

  const scrollEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(timer);
    }
  }, [isOpen, messages.length, sending]);

  const sendMessage = async (rawText) => {
    const trimmed = String(rawText ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setErrorText('');
    setSending(true);

    try {
      const apiMessages = nextMessages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.chat.send({
        messages: apiMessages,
        currentPath: location.pathname,
      });

      if (!res?.success || !res.reply) {
        setErrorText(res?.message || 'Unable to generate a response right now.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
        },
      ]);
    } catch {
      setErrorText('Unable to reach EventSphere assistant. Verify API connection.');
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setMessages([INITIAL_ASSISTANT_MESSAGE]);
    setErrorText('');
  };

  const positionClasses = isDashboard
    ? 'bottom-5 right-5'
    : 'bottom-20 right-4 sm:bottom-6 sm:right-6';

  return (
    <div className={`fixed ${positionClasses} z-[60] flex flex-col items-end font-sans`}>
      {/* Expanded Chat Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="EventSphere AI Concierge"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[75vh] rounded-3xl bg-sidebar border border-subtle shadow-2xl flex flex-col overflow-hidden backdrop-blur-2xl"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-surface border-b border-subtle flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-brand text-on-brand flex items-center justify-center shrink-0 shadow-sm">
                <FontAwesomeIcon icon={faRobot} className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-bold font-display text-ink-primary truncate">
                    EventSphere AI
                  </h2>
                  <span className="w-2 h-2 rounded-full bg-status-available animate-pulse shrink-0" />
                </div>
                <p className="text-[11px] text-ink-secondary truncate">
                  Live Expo &amp; Floor Concierge
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Reset conversation"
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-sidebar transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faRotateRight} className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Minimize assistant"
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-sidebar transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faChevronDown} className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div
            data-lenis-prevent
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-app/60"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 border ${
                      isUser
                        ? 'bg-brand text-on-brand border-brand/50 rounded-br-sm text-xs font-medium shadow-sm'
                        : 'bg-sidebar text-ink-secondary border-subtle rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    ) : (
                      <FormattedReply content={msg.content} onNavigate={() => setIsOpen(false)} />
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-sidebar border border-subtle flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {errorText && (
              <div className="p-2.5 rounded-xl bg-status-danger/15 border border-status-danger/35 text-coral-ink text-xs">
                {errorText}
              </div>
            )}

            {/* Quick Suggested Prompts */}
            {messages.length <= 1 && !sending && (
              <div className="pt-2 space-y-1.5">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-secondary px-1">
                  Quick Questions
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-sidebar hover:bg-surface border border-subtle hover:border-brand/50 text-ink-primary transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-sidebar border-t border-subtle flex items-end gap-2"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask about booths, halls, passes..."
              className="flex-1 max-h-24 resize-none rounded-xl bg-app border border-subtle px-3 py-2 text-xs text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="h-9 px-3.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <FontAwesomeIcon icon={faPaperPlane} className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close AI Concierge' : 'Open AI Concierge'}
        className="group h-12 px-4 rounded-2xl bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs shadow-2xl border border-brand/60 flex items-center gap-2 transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
      >
        <FontAwesomeIcon
          icon={isOpen ? faXmark : faWandMagicSparkles}
          className="w-4 h-4 transition-transform group-hover:rotate-6"
        />
        <span className="hidden sm:inline">{isOpen ? 'Close Chat' : 'AI Concierge'}</span>
      </button>
    </div>
  );
}
