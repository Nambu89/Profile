/**
 * Journey Section - Horizontal scroll career timeline
 * Uses GSAP ScrollTrigger for pinned horizontal scrolling
 */

import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { useTranslation } from 'react-i18next';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { SectionTitle } from '../ui';
import { useLocalized } from '../../hooks';
import { experiences } from '../../data/portfolio';
import { sectionNumber } from '../../data/sections';
import './Journey.css';

export const Journey: React.FC = () => {
    const { t, i18n } = useTranslation();
    const localized = useLocalized();

    const formatMonthYear = (date: Date): string => {
        const formatted = new Intl.DateTimeFormat(i18n.language, {
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC'
        }).format(date);
        return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    };
    const containerRef = useRef<HTMLDivElement>(null);
    const scrollerRef = useRef<HTMLDivElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const container = containerRef.current;
            const scroller = scrollerRef.current;
            const progressBar = progressRef.current;
            if (!container || !scroller) return;

            const mm = gsap.matchMedia();

            // Reduced motion: vertical stacked list — no pin, no horizontal scrub
            mm.add('(prefers-reduced-motion: reduce)', () => {
                container.classList.add('journey--static');
                return () => container.classList.remove('journey--static');
            });

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                const getDistance = () => scroller.scrollWidth - container.offsetWidth;

                gsap.to(scroller, {
                    x: () => -getDistance(),
                    ease: 'none',
                    scrollTrigger: {
                        trigger: container,
                        pin: true,
                        scrub: 1,
                        end: () => `+=${getDistance()}`,
                        invalidateOnRefresh: true,
                        onUpdate: (self) => {
                            if (progressBar) {
                                progressBar.style.width = `${self.progress * 100}%`;
                            }
                        },
                    },
                });

                // Re-measure once webfonts settle (replaces the old setTimeout(100) hack)
                document.fonts.ready.then(() => ScrollTrigger.refresh());
            });
        },
        { scope: containerRef }
    );

    return (
        <section className="journey section" id="journey">
            <div className="container">
                <SectionTitle
                    number={sectionNumber('journey')}
                    title={t('journey.title')}
                    subtitle={t('journey.subtitle')}
                />
            </div>

            <div ref={containerRef} className="journey__container">
                <div ref={scrollerRef} className="journey__scroller">
                    {experiences.map((exp) => {
                        const year = exp.endDate
                            ? String(exp.endDate.getFullYear())
                            : t('journey.present');
                        const period = `${formatMonthYear(exp.startDate)} - ${
                            exp.endDate ? formatMonthYear(exp.endDate) : t('journey.present')
                        }`;
                        return (
                            <div key={exp.id} className="journey__card">
                                <span className="journey__year">{year}</span>

                                <span className="journey__period">{period}</span>
                                <h3 className="journey__role">{localized(exp.role)}</h3>
                                <h4 className="journey__company">{exp.company}</h4>

                                <p className="journey__description">{localized(exp.description)}</p>

                                {exp.technologies && (
                                    <div className="journey__tech-tags">
                                        {exp.technologies.map((tech) => (
                                            <span key={tech} className="journey__tech-tag">
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {exp.interview && (
                                    <div className="journey__interview">
                                        <span className="journey__interview-label">
                                            📰 {t('journey.interview.label')} · {exp.interview.source}
                                        </span>
                                        <blockquote className="journey__interview-quote">
                                            {localized(exp.interview.quote)}
                                        </blockquote>
                                        <a
                                            className="journey__interview-link"
                                            href={exp.interview.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {t('journey.interview.readFull')} ↗
                                        </a>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="journey__progress">
                    <div ref={progressRef} className="journey__progress-bar" />
                </div>
            </div>
        </section>
    );
};
