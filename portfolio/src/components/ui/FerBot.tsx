/**
 * FerBot - AI-powered alter ego chat component
 * Bilingual support (ES/EN) with RAG-powered responses
 *
 * Deliberately does NOT import react-i18next: it is mounted as the site's
 * only React island (Astro, client:idle), and the 120-key i18n dictionary
 * must not travel to the browser just to fill in a handful of strings.
 * All copy arrives pre-translated as `labels` from the wrapping island,
 * itself fed by the `.astro` layout at render time.
 */

import React, { useState, useEffect, useRef } from 'react';

import { Markdown } from './Markdown';
import './FerBot.css';

/** Lo mínimo que usamos de la conversación de voz de @elevenlabs/client. */
interface VoiceSession {
    endSession: () => Promise<void>;
}

type VoiceState = 'idle' | 'connecting' | 'listening' | 'speaking';

// La web está en Cloudflare y el backend de FerBot en Vercel, en su subdominio (ver
// DEPLOY.md). En local, vacío: `astro dev` hace de proxy de /api/ferbot.
const FERBOT_API = import.meta.env.DEV ? '' : 'https://api.fernandopradagorge.dev';

// Worklets de audio servidos desde /public (los copia scripts/copy-voice-worklets.mjs
// en el prebuild). Así la CSP no necesita blob:, data: ni CDNs en script-src.
const VOICE_ASSETS = {
    workletPaths: {
        rawAudioProcessor: '/ferbot-voice/rawAudioProcessor.js',
        audioConcatProcessor: '/ferbot-voice/audioConcatProcessor.js',
    },
    libsampleratePath: '/ferbot-voice/libsamplerate.worklet.js',
};

interface Message {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

export interface FerBotLabels {
    title: string;
    subtitle: string;
    online: string;
    openChat: string;
    closeChat: string;
    placeholder: string;
    send: string;
    welcome: string;
    poweredBy: string;
    errors: {
        rateLimit: string;
        serverError: string;
        unknown: string;
    };
    voice: {
        start: string;
        stop: string;
        connecting: string;
        listening: string;
        speaking: string;
        disclaimer: string;
        errors: {
            mic: string;
            limit: string;
            unavailable: string;
        };
    };
}

interface FerBotProps {
    /** Open the chat immediately on mount (lazy-launcher flow). */
    initialOpen?: boolean;
    /** Language tag sent to the backend and used to localize message timestamps. */
    lang: string;
    /** Strings resolved server-side — this component never touches i18n. */
    labels: FerBotLabels;
}

export const FerBot: React.FC<FerBotProps> = ({ initialOpen = false, lang, labels }) => {
    const [isOpen, setIsOpen] = useState(initialOpen);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [voiceState, setVoiceState] = useState<VoiceState>('idle');
    const [voiceError, setVoiceError] = useState<string | null>(null);
    const voiceRef = useRef<VoiceSession | null>(null);

    const chatRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    // Welcome message on first open
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            setMessages([{
                role: 'assistant',
                content: labels.welcome,
                timestamp: new Date()
            }]);
        }
    }, [isOpen, messages.length, labels.welcome]);

    // Listen for external open events (any [data-open-ferbot] link, wired in
    // Base.astro). A click that happened before this island hydrated is left
    // in window.__ferbotOpenRequested, so it is honoured on mount.
    useEffect(() => {
        const handleOpenEvent = () => {
            setIsOpen(true);
        };

        if ((window as Window & { __ferbotOpenRequested?: boolean }).__ferbotOpenRequested) {
            setIsOpen(true);
        }
        window.addEventListener('openFerBot', handleOpenEvent);
        return () => window.removeEventListener('openFerBot', handleOpenEvent);
    }, []);

    // La entrada del panel y el pulso del botón viven ahora en FerBot.css.
    // Eran las dos únicas cosas que este componente usaba de GSAP, y arrastraban
    // la librería entera al chunk de la isla — ~35 KB gzip pagados en todas las
    // páginas por dos animaciones que CSS hace de fábrica. Ambas siguen apagadas
    // bajo `prefers-reduced-motion: reduce`, ahora vía @media.

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            role: 'user',
            content: input.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            // Build conversation history (exclude welcome message, last 6 messages)
            const allMessages = [...messages, userMessage];
            const conversationHistory = allMessages
                .slice(1) // Skip welcome message (first assistant message)
                .slice(-6) // Keep only last 6 messages
                .map(({ role, content }) => ({ role, content }));

            const response = await fetch(`${FERBOT_API}/api/ferbot/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    question: userMessage.content,
                    language: lang,
                    conversation_history: conversationHistory
                })
            });

            if (!response.ok) {
                if (response.status === 429) {
                    throw new Error(labels.errors.rateLimit);
                }
                if (response.status === 403) {
                    throw new Error(labels.errors.serverError);
                }
                throw new Error(labels.errors.serverError);
            }

            const data = await response.json();
            const answerText = data.answer || labels.errors.unknown;

            const assistantMessage: Message = {
                role: 'assistant',
                content: answerText,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, assistantMessage]);
        } catch (err) {
            // Show error in chat
            const errorMessage: Message = {
                role: 'assistant',
                content: err instanceof Error ? err.message : labels.errors.unknown,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const stopVoice = async () => {
        const session = voiceRef.current;
        voiceRef.current = null;
        setVoiceState('idle');
        if (session) {
            try {
                await session.endSession();
            } catch {
                // La sesión ya estaba cerrada: nada que hacer.
            }
        }
    };

    // Cuelga si el componente se desmonta (navegación sin View Transition).
    useEffect(() => () => {
        voiceRef.current?.endSession().catch(() => undefined);
        voiceRef.current = null;
    }, []);

    const startVoice = async () => {
        if (voiceState !== 'idle') {
            await stopVoice();
            return;
        }
        setVoiceError(null);
        setVoiceState('connecting');

        // 1. Permiso de micrófono primero, para dar un error claro si se niega.
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach((t) => t.stop());
        } catch {
            setVoiceError(labels.voice.errors.mic);
            setVoiceState('idle');
            return;
        }

        try {
            // 2. Signed URL desde nuestro backend: la API key no sale del servidor.
            const response = await fetch(`${FERBOT_API}/api/ferbot/voice-session`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ language: lang === 'en' ? 'en' : 'es' }),
            });
            if (!response.ok) {
                throw new Error(response.status === 429 ? labels.voice.errors.limit : labels.voice.errors.unavailable);
            }
            const data: { signed_url?: unknown } = await response.json();
            if (typeof data.signed_url !== 'string' || !data.signed_url.startsWith('wss://api.elevenlabs.io/')) {
                throw new Error(labels.voice.errors.unavailable);
            }

            // 3. El SDK se descarga solo al pulsar el botón: no pesa en la carga normal.
            const { Conversation } = await import('@elevenlabs/client');
            const session = await Conversation.startSession({
                signedUrl: data.signed_url,
                connectionType: 'websocket',
                overrides: { agent: { language: lang === 'en' ? 'en' : 'es' } },
                ...VOICE_ASSETS,
                onModeChange: ({ mode }) => {
                    setVoiceState(mode === 'speaking' ? 'speaking' : 'listening');
                },
                onDisconnect: () => {
                    voiceRef.current = null;
                    setVoiceState('idle');
                },
                onError: () => {
                    setVoiceError(labels.voice.errors.unavailable);
                },
            });
            voiceRef.current = session;
            setVoiceState('listening');
        } catch (err) {
            voiceRef.current = null;
            setVoiceState('idle');
            const known = [labels.voice.errors.limit, labels.voice.errors.unavailable];
            setVoiceError(err instanceof Error && known.includes(err.message) ? err.message : labels.voice.errors.unavailable);
        }
    };

    const toggleChat = () => {
        if (isOpen) {
            void stopVoice();
        }
        setIsOpen(!isOpen);
    };

    const voiceActive = voiceState !== 'idle';
    const voiceStatus = {
        idle: labels.voice.start,
        connecting: labels.voice.connecting,
        listening: labels.voice.listening,
        speaking: labels.voice.speaking,
    }[voiceState];

    return (
        <div className="ferbot">
            {/* Floating Button. Fixed id: Hero's second CTA anchors to it
                (`#ferbot-launcher`) so it can point at FerBot without shipping
                extra client JS to actually flip the chat open. */}
            <button
                ref={buttonRef}
                id="ferbot-launcher"
                className={`ferbot__button ${isOpen ? 'ferbot__button--open' : ''}`}
                onClick={toggleChat}
                aria-label={isOpen ? labels.closeChat : labels.openChat}
            >
                {isOpen ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                )}
            </button>

            {/* Chat Interface */}
            {isOpen && (
                <div ref={chatRef} className="ferbot__chat" role="dialog" aria-label="FerBot Chat">
                    {/* Header */}
                    <div className="ferbot__header">
                        <div className="ferbot__header-info">
                            <div className="ferbot__avatar">
                                <span>FP</span>
                            </div>
                            <div>
                                <h3 className="ferbot__title">{labels.title}</h3>
                                <p className="ferbot__subtitle">{labels.subtitle}</p>
                            </div>
                        </div>
                        <div className="ferbot__status">
                            <span className="ferbot__status-dot"></span>
                            <span className="ferbot__status-text">{labels.online}</span>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="ferbot__messages" role="log" aria-live="polite" aria-label="Chat messages">
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`ferbot__message ferbot__message--${message.role}`}
                            >
                                <div className="ferbot__message-content">
                                    {message.role === 'assistant'
                                        ? <Markdown text={message.content} />
                                        : message.content}
                                </div>
                                <div className="ferbot__message-time">
                                    {message.timestamp.toLocaleTimeString(lang, {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="ferbot__message ferbot__message--assistant">
                                <div className="ferbot__message-content">
                                    <div className="ferbot__typing">
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Voz: conversación con el agente de ElevenLabs (voz de Fernando) */}
                    <div className={`ferbot__voice ${voiceActive ? 'ferbot__voice--active' : ''}`}>
                        <button
                            type="button"
                            className="ferbot__voice-button"
                            onClick={startVoice}
                            disabled={voiceState === 'connecting'}
                            aria-pressed={voiceActive}
                            aria-label={voiceActive ? labels.voice.stop : labels.voice.start}
                        >
                            {voiceActive ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                    <rect x="6" y="6" width="12" height="12" rx="2" />
                                </svg>
                            ) : (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                    <rect x="9" y="2" width="6" height="12" rx="3" />
                                    <path d="M5 10a7 7 0 0 0 14 0" />
                                    <line x1="12" y1="17" x2="12" y2="22" />
                                </svg>
                            )}
                            <span>{voiceActive && voiceState !== 'connecting' ? labels.voice.stop : voiceStatus}</span>
                        </button>
                        <p className="ferbot__voice-status" role="status" aria-live="polite">
                            {voiceError ?? (voiceActive ? voiceStatus : labels.voice.disclaimer)}
                        </p>
                    </div>

                    {/* Input */}
                    <div className="ferbot__input-container">
                        <textarea
                            className="ferbot__input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyPress}
                            placeholder={labels.placeholder}
                            rows={1}
                            maxLength={500}
                            disabled={isLoading}
                        />
                        <button
                            className="ferbot__send"
                            onClick={handleSendMessage}
                            disabled={!input.trim() || isLoading}
                            aria-label={labels.send}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="22" y1="2" x2="11" y2="13" />
                                <polygon points="22 2 15 22 11 13 2 9 22 2" />
                            </svg>
                        </button>
                    </div>

                    {/* Footer */}
                    <div className="ferbot__footer">
                        <p>{labels.poweredBy}</p>
                    </div>
                </div>
            )}
        </div>
    );
};
