/**
 * Enterprise AI & Agentic Systems — casos de cliente anonimizados.
 * Estructura problema → arquitectura → impacto, sin nombres de cliente.
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SectionTitle, HoverCard, CaseMetrics } from '../ui';
import { useScrollAnimation, useLocalized } from '../../hooks';
import { enterpriseCases } from '../../data/portfolio';
import { sectionNumber } from '../../data/sections';
import './Enterprise.css';

const CheckIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

export const Enterprise: React.FC = () => {
    const { t } = useTranslation();
    const localized = useLocalized();
    const casesRef = useScrollAnimation<HTMLDivElement>();

    const featured = enterpriseCases.filter((c) => c.featured);
    const rest = enterpriseCases.filter((c) => !c.featured);

    return (
        <section className="enterprise section" id="enterprise">
            <div className="container">
                <SectionTitle
                    number={sectionNumber('enterprise')}
                    title={t('enterprise.title')}
                    subtitle={t('enterprise.subtitle')}
                />

                <p className="enterprise__intro">{t('enterprise.intro')}</p>

                <div ref={casesRef} className="enterprise__featured">
                    {featured.map((c, index) => (
                        <article key={c.id} className="enterprise-card">
                            <span className="enterprise-card__number" aria-hidden="true">
                                {String(index + 1).padStart(2, '0')}
                            </span>

                            <div className="enterprise-card__content">
                                <span className="enterprise-card__sector">{localized(c.sector)}</span>
                                <h3 className="enterprise-card__title">{localized(c.name)}</h3>
                                <p className="enterprise-card__type">{localized(c.type)}</p>

                                {c.metrics && <CaseMetrics metrics={c.metrics} />}

                                <div className="enterprise-card__block">
                                    <h4 className="enterprise-card__label">{t('enterprise.problem')}</h4>
                                    <p className="enterprise-card__text">{localized(c.problem)}</p>
                                </div>

                                <div className="enterprise-card__block">
                                    <h4 className="enterprise-card__label">{t('enterprise.architecture')}</h4>
                                    <p className="enterprise-card__text">{localized(c.architecture)}</p>
                                </div>

                                <div className="enterprise-card__block">
                                    <h4 className="enterprise-card__label">{t('enterprise.impact')}</h4>
                                    <ul className="enterprise-card__impact-list">
                                        {c.impact.map((item, i) => (
                                            <li key={i} className="enterprise-card__impact-item">
                                                <CheckIcon />
                                                <span>{localized(item)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="enterprise-card__stack">
                                    <h4 className="enterprise-card__label">{t('enterprise.stack')}</h4>
                                    <div className="enterprise-card__tags">
                                        {c.stack.map((tech) => (
                                            <span key={tech} className="enterprise-card__tag">{tech}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                {rest.length > 0 && (
                    <>
                        <h3 className="enterprise__more-title">{t('enterprise.moreCases')}</h3>
                        <div className="enterprise__grid">
                            {rest.map((c) => (
                                <HoverCard key={c.id} intensity={0.5}>
                                    <article className="enterprise-card enterprise-card--small">
                                        <span className="enterprise-card__sector">{localized(c.sector)}</span>
                                        <h4 className="enterprise-card__title">{localized(c.name)}</h4>
                                        {/* Solo las dos primeras: en una card estrecha, cuatro cifras
                                            dejan de ser un titular y pasan a ser una tabla. */}
                                        {c.metrics && <CaseMetrics metrics={c.metrics.slice(0, 2)} />}
                                        <p className="enterprise-card__text">{localized(c.problem)}</p>
                                        <div className="enterprise-card__tags">
                                            {c.stack.slice(0, 3).map((tech) => (
                                                <span key={tech} className="enterprise-card__tag">{tech}</span>
                                            ))}
                                        </div>
                                    </article>
                                </HoverCard>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </section>
    );
};
