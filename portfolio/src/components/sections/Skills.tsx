/**
 * Skills Section - Flowing text layout with level-based sizing
 */

import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsap';
import { SectionTitle } from '../ui';
import { skillGroups } from '../../data/portfolio';
import { sectionNumber } from '../../data/sections';
import './Skills.css';

export const Skills: React.FC = () => {
    const { t } = useTranslation();
    const skillsRef = useRef<HTMLDivElement>(null);

    // Word stagger only when motion is allowed; reduce-users see words instantly.
    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                const words = gsap.utils.toArray<HTMLElement>('.skills__word');
                gsap.set(words, { opacity: 0, y: 20 });
                gsap.to(words, {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    stagger: 0.03,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: skillsRef.current,
                        start: 'top 80%',
                        once: true,
                    },
                });
            });
        },
        { scope: skillsRef }
    );

    return (
        <section className="skills section" id="skills">
            <div className="container">
                <SectionTitle
                    number={sectionNumber('skills')}
                    title={t('skills.title')}
                    subtitle={t('skills.subtitle')}
                />

                <div ref={skillsRef} className="skills__flow">
                    {skillGroups.map((group) => (
                        <div key={group.category} className="skills__category">
                            <h3 className="skills__category-title">
                                {t(`skills.${group.category}`)}
                            </h3>
                            <div className="skills__words">
                                {group.skills.map((skill) => (
                                    <span
                                        key={skill.id}
                                        className={`skills__word skills__word--${skill.level}`}
                                    >
                                        {skill.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
