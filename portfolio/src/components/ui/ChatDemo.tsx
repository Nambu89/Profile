/**
 * ChatDemo — isla de chat en vivo para las demos de proyectos.
 * Prop-driven: NO usa react-i18next (los textos llegan ya localizados como
 * props desde el .astro que la monta). Hace fetch directo al backend Railway
 * (CORS resuelto en el backend); sin credentials.
 */
import React, { useState, useRef, useEffect } from 'react';
import { Markdown } from './Markdown';
import './ChatDemo.css';

export interface ChatDemoLabels {
    placeholder: string;
    send: string;
    tryAsking: string;
    fullVersion: string;
    remaining: string;
    latencyNote: string;
    errorGeneric: string;
    errorRateLimit: string;
    sources: string;
    page: string;
}

export interface ChatDemoProps {
    appName: string;
    icon: string;
    apiUrl: string;
    appUrl: string;
    welcome: string;
    exampleQuestions: string[];
    labels: ChatDemoLabels;
}

interface Message {
    id: string;
    type: 'user' | 'assistant';
    content: string;
    sources?: Array<{ title: string; page?: number }>;
}

interface ChatResponse {
    response: string;
    sources?: Array<{ title: string; page?: number }>;
    remaining_requests?: number;
}

export const ChatDemo: React.FC<ChatDemoProps> = ({
    appName,
    icon,
    apiUrl,
    appUrl,
    welcome,
    exampleQuestions,
    labels,
}) => {
    const [messages, setMessages] = useState<Message[]>([
        { id: 'welcome', type: 'assistant', content: welcome },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [remainingRequests, setRemainingRequests] = useState<number | null>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Solo la lista interna hace scroll, nunca el documento (scrollIntoView
    // arrastraría toda la página hacia este widget bajo el fold).
    useEffect(() => {
        const container = messagesContainerRef.current;
        if (container) container.scrollTop = container.scrollHeight;
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            type: 'user',
            content: input.trim(),
        };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 40000);

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: userMessage.content }),
                signal: controller.signal,
            });

            if (!response.ok) {
                throw new Error(response.status === 429 ? labels.errorRateLimit : labels.errorGeneric);
            }

            const data: ChatResponse = await response.json();
            setMessages((prev) => [
                ...prev,
                { id: `${Date.now()}-a`, type: 'assistant', content: data.response, sources: data.sources },
            ]);
            if (typeof data.remaining_requests === 'number') {
                setRemainingRequests(data.remaining_requests);
            }
        } catch (err) {
            const isKnown = err instanceof Error && (err.message === labels.errorRateLimit || err.message === labels.errorGeneric);
            const msg = isKnown ? err.message : labels.errorGeneric;
            setMessages((prev) => [...prev, { id: `${Date.now()}-e`, type: 'assistant', content: `❌ ${msg}` }]);
        } finally {
            clearTimeout(timeout);
            setIsLoading(false);
            inputRef.current?.focus();
        }
    };

    return (
        <div className="chat-demo">
            <div className="chat-demo__header">
                <div className="chat-demo__header-content">
                    <div className="chat-demo__icon">{icon}</div>
                    <div>
                        <h3 className="chat-demo__title">{appName}</h3>
                        <p className="chat-demo__subtitle">{labels.latencyNote}</p>
                    </div>
                </div>
                {remainingRequests !== null && (
                    <div className="chat-demo__counter">
                        <span className="chat-demo__counter-badge">
                            {remainingRequests} {labels.remaining}
                        </span>
                    </div>
                )}
            </div>

            <div className="chat-demo__messages" ref={messagesContainerRef}>
                {messages.map((message) => (
                    <div key={message.id} className={`chat-demo__message chat-demo__message--${message.type}`}>
                        <div className="chat-demo__message-avatar">{message.type === 'user' ? '👤' : '🤖'}</div>
                        <div className="chat-demo__message-content">
                            <div className="chat-demo__message-text">
                                {message.type === 'assistant'
                                    ? <Markdown text={message.content} />
                                    : message.content.split('\n').map((line, i) => (
                                        <p key={i}>{line}</p>
                                    ))}
                            </div>
                            {Array.isArray(message.sources) && message.sources.length > 0 && (
                                <div className="chat-demo__sources">
                                    <strong>📚 {labels.sources}:</strong>
                                    <ul>
                                        {message.sources.map((source, idx) => (
                                            <li key={idx}>
                                                {source.title}
                                                {source.page && ` (${labels.page} ${source.page})`}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="chat-demo__message chat-demo__message--assistant">
                        <div className="chat-demo__message-avatar">🤖</div>
                        <div className="chat-demo__message-content">
                            <div className="chat-demo__typing"><span></span><span></span><span></span></div>
                        </div>
                    </div>
                )}
            </div>

            {messages.length === 1 && !isLoading && exampleQuestions.length > 0 && (
                <div className="chat-demo__examples">
                    <p className="chat-demo__examples-label">💡 {labels.tryAsking}</p>
                    <div className="chat-demo__examples-buttons">
                        {exampleQuestions.map((question, idx) => (
                            <button key={idx} onClick={() => { setInput(question); inputRef.current?.focus(); }} className="chat-demo__example-button">
                                {question}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="chat-demo__input-form">
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={labels.placeholder}
                    className="chat-demo__input"
                    maxLength={500}
                    disabled={isLoading}
                />
                <button type="submit" disabled={!input.trim() || isLoading} className="chat-demo__send-button" aria-label={labels.send}>
                    {isLoading ? (
                        <span className="chat-demo__send-loading">⏳</span>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                        </svg>
                    )}
                </button>
            </form>

            <div className="chat-demo__footer">
                <a href={appUrl} target="_blank" rel="noopener noreferrer" className="chat-demo__footer-link">
                    🚀 {labels.fullVersion}
                </a>
            </div>
        </div>
    );
};
