/**
 * FerBotLauncher — Eager floating button shown before the FerBot chat chunk
 * is loaded. Markup, classes, icon and pulse mirror the closed-state launcher
 * inside FerBot.tsx exactly, so the swap on first open is visually seamless.
 */

import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from '../../lib/gsap';
import './FerBot.css';

interface FerBotLauncherProps {
    onOpen: () => void;
}

export const FerBotLauncher: React.FC<FerBotLauncherProps> = ({ onOpen }) => {
    const { t } = useTranslation();
    const buttonRef = useRef<HTMLButtonElement>(null);

    // Same perpetual pulse as FerBot's own button — and gated the same way.
    // Under `reduce` it never starts: an infinite tween would otherwise bake a
    // mid-frame inline `scale` into the prerendered snapshot.
    useEffect(() => {
        const button = buttonRef.current;
        if (!button) return;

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
    }, []);

    return (
        <div className="ferbot">
            <button
                ref={buttonRef}
                className="ferbot__button"
                onClick={onOpen}
                aria-label={t('ferbot.openChat')}
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
            </button>
        </div>
    );
};
