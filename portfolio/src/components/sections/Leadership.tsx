/**
 * Workshops, Enablement & Technical Leadership.
 * Refuerza la dimensión de transferencia: no solo diseñar, también acompañar.
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SectionTitle, CaseMetrics } from '../ui';
import { useScrollAnimation, useLocalized } from '../../hooks';
import { enablementTracks } from '../../data/portfolio';
import { sectionNumber } from '../../data/sections';
import './Leadership.css';

const PILLAR_KEYS = [
    'leadership.pillar1',
    'leadership.pillar2',
    'leadership.pillar3',
    'leadership.pillar4',
];

export const Leadership: React.FC = () => {
    const { t } = useTranslation();
    const localized = useLocalized();
    const contentRef = useScrollAnimation<HTMLDivElement>();

    return (
        <section className="leadership section" id="leadership">
            <div className="container">
                <SectionTitle
                    number={sectionNumber('leadership')}
                    title={t('leadership.title')}
                    subtitle={t('leadership.subtitle')}
                />

                <div ref={contentRef} className="leadership__content">
                    <p className="leadership__intro">{t('leadership.intro')}</p>

                    {enablementTracks.map((track) => (
                        <article key={track.id} className="leadership-track">
                            <h3 className="leadership-track__title">{localized(track.title)}</h3>
                            <p className="leadership-track__description">{localized(track.description)}</p>

                            {track.metrics && <CaseMetrics metrics={track.metrics} />}

                            <h4 className="leadership-track__label">{t('leadership.topics')}</h4>
                            <ul className="leadership-track__topics">
                                {track.topics.map((topic, i) => (
                                    <li key={i} className="leadership-track__topic">{localized(topic)}</li>
                                ))}
                            </ul>
                        </article>
                    ))}

                    <h3 className="leadership__pillars-title">{t('leadership.pillarsTitle')}</h3>
                    <ul className="leadership__pillars">
                        {PILLAR_KEYS.map((key) => (
                            <li key={key} className="leadership__pillar">{t(key)}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
};
