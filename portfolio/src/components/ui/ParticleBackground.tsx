/**
 * ParticleBackground - Modern particle system with connections
 * Creates floating particles with connecting lines
 */

import React, { useEffect, useRef } from 'react';
import './ParticleBackground.css';

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
}

interface ParticleBackgroundProps {
    /** Stops the animation loop (e.g. while Hero is scrolled out of view). */
    paused?: boolean;
}

const TARGET_FPS = 30;
const FRAME_INTERVAL = 1000 / TARGET_FPS;

export const ParticleBackground: React.FC<ParticleBackgroundProps> = ({ paused = false }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    const mouseRef = useRef({ x: 0, y: 0 });
    const animationFrameRef = useRef<number | undefined>(undefined);
    const lastFrameTimeRef = useRef<number>(0);

    useEffect(() => {
        // Reduced motion: never start the rAF loop. The CSS already hides the
        // canvas, but the loop kept burning CPU (O(n^2) connection pass) behind it.
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        // Initialize particles once (guarded so positions persist across
        // pause/resume) — fewer on mobile for performance
        if (particlesRef.current.length === 0) {
            const isMobile = canvas.width < 768;
            const maxParticles = isMobile ? 40 : 100;
            const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 15000), maxParticles);
            particlesRef.current = Array.from({ length: particleCount }, () => ({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1
            }));
        }

        // Track mouse position
        const handleMouseMove = (e: globalThis.MouseEvent) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };
        window.addEventListener('mousemove', handleMouseMove);

        // Animation loop — throttled to TARGET_FPS
        const animate = (timestamp: number) => {
            if (!canvas || !ctx) return;

            const elapsed = timestamp - lastFrameTimeRef.current;
            if (elapsed < FRAME_INTERVAL) {
                animationFrameRef.current = requestAnimationFrame(animate);
                return;
            }
            lastFrameTimeRef.current = timestamp - (elapsed % FRAME_INTERVAL);

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const particles = particlesRef.current;

            // Update and draw particles
            particles.forEach((particle, i) => {
                // Update position
                particle.x += particle.vx;
                particle.y += particle.vy;

                // Bounce off edges
                if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

                // Mouse interaction - attract particles
                const dx = mouseRef.current.x - particle.x;
                const dy = mouseRef.current.y - particle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 150) {
                    const force = (150 - distance) / 150;
                    particle.x += dx * force * 0.01;
                    particle.y += dy * force * 0.01;
                }

                // Draw particle
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(45, 138, 94, 0.6)'; // Forest green
                ctx.fill();

                // Draw connections
                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = particle.x - p2.x;
                    const dy = particle.y - p2.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 150) {
                        ctx.beginPath();
                        ctx.moveTo(particle.x, particle.y);
                        ctx.lineTo(p2.x, p2.y);
                        const opacity = (1 - distance / 150) * 0.3;
                        ctx.strokeStyle = `rgba(45, 138, 94, ${opacity})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            });

            animationFrameRef.current = requestAnimationFrame(animate);
        };

        if (!paused) {
            animationFrameRef.current = requestAnimationFrame(animate);
        }

        // Cleanup — also runs when `paused` flips, cancelling the loop
        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouseMove);
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [paused]);

    return (
        <div className="particle-background" aria-hidden="true">
            <canvas ref={canvasRef} className="particle-background__canvas" />
            {/* Gradient orbs for depth */}
            <div className="particle-background__orb particle-background__orb--1" />
            <div className="particle-background__orb particle-background__orb--2" />
            <div className="particle-background__orb particle-background__orb--3" />
            {/* Vignette overlay */}
            <div className="particle-background__vignette" />
        </div>
    );
};
