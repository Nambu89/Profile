/**
 * Hero Section - Asymmetric layout with kinetic typography
 */

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { track } from '@vercel/analytics';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsap';
import { MagneticButton, ParticleBackground } from '../ui';
import { personalInfo, socialLinks } from '../../data/portfolio';
import profileImage from '../../assets/profile.webp';
import './Hero.css';

// SVG Icons
const ArrowDown = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 5v14M5 12l7 7 7-7" />
    </svg>
);

const LinkedInIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
);

const GitHubIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
);

const EmailIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
    </svg>
);

const getIcon = (iconName: string) => {
    switch (iconName) {
        case 'linkedin': return <LinkedInIcon />;
        case 'github': return <GitHubIcon />;
        case 'mail': return <EmailIcon />;
        default: return null;
    }
};

/**
 * Split a string into individual <span> elements for character animation.
 * Spaces become non-breaking whitespace spans to preserve word gaps.
 */
const SplitChars: React.FC<{
    text: string;
    className?: string;
}> = ({ text, className }) => (
    <>
        {text.split('').map((char, i) => (
            <span
                key={i}
                className={className}
                aria-hidden="true"
                style={{ display: 'inline-block', whiteSpace: char === ' ' ? 'pre' : undefined }}
            >
                {char === ' ' ? '\u00A0' : char}
            </span>
        ))}
    </>
);

export const Hero: React.FC = () => {
    const { t } = useTranslation();
    // heroRef doubles as the useGSAP scope and the IntersectionObserver target.
    const heroRef = useRef<HTMLElement>(null);
    const [isHeroVisible, setIsHeroVisible] = useState(true);
    const spotlightRef = useRef<HTMLDivElement>(null);
    const nameRef = useRef<HTMLHeadingElement>(null);
    const roleRef = useRef<HTMLParagraphElement>(null);
    const subtitleRef = useRef<HTMLParagraphElement>(null);
    const proofRef = useRef<HTMLDivElement>(null);
    const ctaRef = useRef<HTMLDivElement>(null);
    const socialRef = useRef<HTMLDivElement>(null);
    const visualRef = useRef<HTMLDivElement>(null);

    // Kinetic typography + staggered reveal.
    // Initial hidden states are set ONLY inside the no-preference context,
    // so reduced-motion users (and the prerender snapshot) see final states — no opacity:0 flash.
    useGSAP(
        () => {
            if (!nameRef.current) return;

            const chars = nameRef.current.querySelectorAll('.hero__char');
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                // The subtitle is deliberately NOT hidden: it is the LCP element on
                // mobile, and it ships painted in the prerendered HTML. Hiding it
                // here and fading it in at the end of the timeline pushed LCP to
                // 3.9s — 81% of that was render delay waiting for this animation,
                // not for the network. It stays put; everything else still animates.
                gsap.set(chars, { y: '100%', opacity: 0 });
                gsap.set(
                    [roleRef.current, proofRef.current, ctaRef.current, socialRef.current],
                    { opacity: 0, y: 20 }
                );
                gsap.set(visualRef.current, { opacity: 0, scale: 0.8 });

                const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
                tl.to(chars, {
                    y: '0%',
                    opacity: 1,
                    stagger: 0.04,
                    duration: 0.8,
                    delay: 0.3
                })
                    .to(roleRef.current, { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
                    .to(proofRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
                    .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
                    .to(socialRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
                    .to(visualRef.current, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.4)' }, '-=0.6');
            });
        },
        { scope: heroRef }
    );

    // Cursor spotlight effect
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (spotlightRef.current) {
                spotlightRef.current.style.background =
                    `radial-gradient(600px at ${e.clientX}px ${e.clientY}px, rgba(210, 255, 0, 0.06), transparent 80%)`;
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // Pause the particle rAF + the orb render loop while Hero is out of the
    // viewport — both otherwise run forever, for the whole page, once mounted.
    useEffect(() => {
        const el = heroRef.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => setIsHeroVisible(entry.isIntersecting),
            { threshold: 0 }
        );
        observer.observe(el);

        return () => observer.disconnect();
    }, []);

    const handleScrollToProjects = (e: React.MouseEvent) => {
        e.preventDefault();
        track('cta_view_projects');
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleOpenFerBot = (e: React.MouseEvent) => {
        e.preventDefault();
        track('cta_talk_ferbot');
        window.dispatchEvent(new CustomEvent('openFerBot'));
    };

    const handleScrollDown = () => {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="hero" id="hero" ref={heroRef}>
            <ParticleBackground paused={!isHeroVisible} />

            {/* Cursor spotlight overlay */}
            <div ref={spotlightRef} className="hero__spotlight" />

            <div className="container">
                <div className="hero__grid">
                    {/* Left column: Text content */}
                    <div className="hero__content">
                        <h1 ref={nameRef} className="hero__name" aria-label={personalInfo.name}>
                            <SplitChars text={personalInfo.name} className="hero__char" />
                        </h1>
                        <p ref={roleRef} className="hero__role">
                            {t('hero.title')}
                        </p>
                        <p ref={subtitleRef} className="hero__subtitle">
                            {t('hero.subtitle')}
                        </p>

                        {/* Proof line */}
                        <div ref={proofRef} className="hero__proof">
                            <span className="hero__proof-item">{t('hero.proof1')}</span>
                            <span className="hero__proof-separator">/</span>
                            <span className="hero__proof-item">{t('hero.proof2')}</span>
                            <span className="hero__proof-separator">/</span>
                            <span className="hero__proof-item">{t('hero.proof3')}</span>
                        </div>

                        {/* CTAs */}
                        <div ref={ctaRef} className="hero__cta">
                            <MagneticButton
                                variant="primary"
                                size="md"
                                href="#projects"
                                onClick={handleScrollToProjects}
                            >
                                {t('hero.cta1')}
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </MagneticButton>
                            <MagneticButton variant="outline" size="md" onClick={handleOpenFerBot}>
                                {t('hero.cta2')}
                            </MagneticButton>
                        </div>

                        {/* Social */}
                        <div ref={socialRef} className="hero__social">
                            {socialLinks.map((link) => (
                                <a
                                    key={link.id}
                                    href={link.url}
                                    target="_blank"
                                    rel={link.id === 'email' ? 'noopener noreferrer' : 'me noopener noreferrer'}
                                    className="hero__social-link"
                                    aria-label={link.name}
                                >
                                    {getIcon(link.icon)}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Right column: brand-treated portrait. A permanent DOM element
                        (not lazy) so the prerender snapshot and no-WebGL clients see it. */}
                    <div className="hero__visual" ref={visualRef}>
                        <div className="hero__portrait">
                            <span className="hero__portrait-glow" aria-hidden="true" />
                            <img
                                src={profileImage.src}
                                alt={personalInfo.name}
                                className="hero__portrait-img"
                                width={416}
                                height={368}
                                loading="eager"
                                fetchPriority="high"
                                decoding="async"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* WCAG 2.5.3 (Label in Name): the accessible name has to contain the
                visible "Scroll", so the label extends it instead of replacing it. */}
            <button className="hero__scroll" onClick={handleScrollDown} aria-label={`${t('hero.scroll')} — ${t('a11y.scrollDown')}`}>
                <span className="hero__scroll-text">{t('hero.scroll')}</span>
                <span className="hero__scroll-icon">
                    <ArrowDown />
                </span>
            </button>
        </section>
    );
};
