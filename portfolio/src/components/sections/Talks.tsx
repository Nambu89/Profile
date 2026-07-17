/**
 * Talks Section — conference talks, snapshot of Sessionize at build time.
 *
 * Talks and events are two separate lists on purpose: Sessionize's API carries
 * no date on a session and no link between a session and an event, so pairing
 * them would mean hardcoding a map and losing the auto-update.
 *
 * The events list holds CONFIRMED engagements only — Sessionize never exposes
 * talks merely submitted to a call for papers. So it can legitimately be empty,
 * and it fills itself as proposals get accepted.
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SectionTitle, HoverCard } from '../ui';
import { useScrollAnimation } from '../../hooks';
import { sectionNumber } from '../../data/sections';
import talksData from '../../data/talks.json';
import type { TalksData } from '../../types';
import './Talks.css';

const { talks, events, profileUrl } = talksData as TalksData;

const ExternalLinkIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
    </svg>
);

export const Talks: React.FC = () => {
    const { t, i18n } = useTranslation();
    const gridRef = useScrollAnimation<HTMLDivElement>();

    const dateFormatter = new Intl.DateTimeFormat(i18n.language, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC'
    });

    return (
        <section className="talks section" id="talks">
            <div className="container">
                <SectionTitle
                    number={sectionNumber('talks')}
                    title={t('talks.title')}
                    subtitle={t('talks.subtitle')}
                />

                <p className="talks__intro">{t('talks.intro')}</p>

                <div ref={gridRef} className="talks__grid">
                    {talks.map((talk) => (
                        <HoverCard key={talk.id} intensity={0.5}>
                            <article className="talk-card">
                                {talk.language && (
                                    <span className="talk-card__lang">{talk.language}</span>
                                )}
                                <h3 className="talk-card__title">
                                    <a
                                        href={talk.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="talk-card__link"
                                    >
                                        {talk.title}
                                    </a>
                                </h3>
                                <p className="talk-card__excerpt">{talk.excerpt}</p>
                            </article>
                        </HoverCard>
                    ))}
                </div>

                {events.length > 0 && (
                    <>
                        <h3 className="talks__events-title">{t('talks.eventsTitle')}</h3>
                        <ul className="talks__events">
                            {events.map((event) => (
                                <li key={event.id} className="talk-event">
                                    <time className="talk-event__date" dateTime={event.startDate}>
                                        {dateFormatter.format(new Date(event.startDate))}
                                    </time>
                                    <span className="talk-event__name">
                                        {event.website ? (
                                            <a href={event.website} target="_blank" rel="noopener noreferrer">
                                                {event.name}
                                            </a>
                                        ) : (
                                            event.name
                                        )}
                                    </span>
                                    {event.location && (
                                        <span className="talk-event__location">{event.location}</span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </>
                )}

                <a
                    href={profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="talks__profile-link"
                >
                    {t('talks.viewProfile')} <ExternalLinkIcon />
                </a>
            </div>
        </section>
    );
};
