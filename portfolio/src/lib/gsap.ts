/**
 * Central GSAP module — the ONLY place plugins are registered.
 * Always import { gsap, ScrollTrigger } from this module, never from 'gsap' directly.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export { gsap, ScrollTrigger };
