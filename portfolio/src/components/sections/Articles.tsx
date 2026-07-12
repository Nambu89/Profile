/**
 * Articles Section - Blog articles published on MSTechGeeks
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SectionTitle } from '../ui';
import { useScrollAnimation } from '../../hooks';
import { sectionNumber } from '../../data/sections';
import articlesData from '../../data/articles.json';
import type { Article } from '../../types';
import './Articles.css';

const articles = articlesData as Article[];
const AUTHOR_URL = 'https://mstechgeeks.com/author/nambu89/';

export const Articles: React.FC = () => {
    const { t, i18n } = useTranslation();
    const gridRef = useScrollAnimation<HTMLDivElement>();

    const dateFormatter = new Intl.DateTimeFormat(i18n.language, {
        year: 'numeric',
        month: 'long',
        timeZone: 'UTC'
    });

    return (
        <section className="articles section" id="articles">
            <div className="container">
                <SectionTitle
                    number={sectionNumber('articles')}
                    title={t('articles.title')}
                    subtitle={t('articles.subtitle')}
                />

                <div ref={gridRef} className="articles__grid">
                    {articles.map((article) => (
                        <a
                            key={article.id}
                            className="article-card"
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <time className="article-card__date" dateTime={article.date}>
                                {dateFormatter.format(new Date(article.date))}
                            </time>
                            <h3 className="article-card__title">{article.title}</h3>
                            <p className="article-card__excerpt">{article.excerpt}</p>
                            <div className="article-card__tags">
                                {article.tags.map((tag) => (
                                    <span key={tag} className="article-card__tag">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            <span className="article-card__read" aria-hidden="true">
                                {t('articles.readArticle')} ↗
                            </span>
                        </a>
                    ))}
                </div>

                <div className="articles__footer">
                    <a
                        className="articles__view-all"
                        href={AUTHOR_URL}
                        target="_blank"
                        rel="me noopener noreferrer"
                    >
                        {t('articles.viewAll')} ↗
                    </a>
                </div>
            </div>
        </section>
    );
};
