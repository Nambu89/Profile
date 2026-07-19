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
import { track } from '@vercel/analytics';
import { gsap } from '../../lib/gsap';
import { Markdown } from './Markdown';
import './FerBot.css';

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

    // Listen for external open events (from "Hablemos" button)
    useEffect(() => {
        const handleOpenEvent = () => {
            setIsOpen(true);
        };

        window.addEventListener('openFerBot', handleOpenEvent);
        return () => window.removeEventListener('openFerBot', handleOpenEvent);
    }, []);

    // Animate chat open/close — motion only. Under `reduce` the panel simply
    // appears at its final state instead of ramping up from opacity 0.
    useEffect(() => {
        const chat = chatRef.current;
        if (!chat || !isOpen) return;

        const mm = gsap.matchMedia();

        mm.add('(prefers-reduced-motion: no-preference)', () => {
            gsap.fromTo(chat,
                {
                    scale: 0.8,
                    opacity: 0,
                    y: 20
                },
                {
                    scale: 1,
                    opacity: 1,
                    y: 0,
                    duration: 0.3,
                    ease: 'back.out(1.7)'
                }
            );
        });

        return () => mm.revert();
    }, [isOpen]);

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Floating button pulse — perpetual tween, so it must be gated AND cleaned up:
    // under `reduce` it never starts (the prerender snapshot would otherwise bake a
    // mid-frame inline scale into the launcher), and it is reverted when the chat
    // opens or the widget unmounts.
    useEffect(() => {
        const button = buttonRef.current;
        if (!button || isOpen) return;

        const mm = gsap.matchMedia();

        mm.add('(prefers-reduced-motion: no-preference)', () => {
            gsap.to(button, {
                scale: 1.1,
                duration: 1.5,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut'
            });
        });

        return () => mm.revert();
    }, [isOpen]);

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

            const response = await fetch('/api/ferbot/chat', {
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
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const toggleChat = () => {
        if (!isOpen) {
            track('ferbot_opened');
        }
        setIsOpen(!isOpen);
    };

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

                    {/* Input */}
                    <div className="ferbot__input-container">
                        <textarea
                            className="ferbot__input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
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
