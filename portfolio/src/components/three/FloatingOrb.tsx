/**
 * FloatingOrb — the hero's brand centerpiece: a luminous lime orb.
 *
 * Lighting note (three >= r165): the renderer is physically-correct ONLY —
 * `useLegacyLights` and its Math.PI scale factor are gone. Point/spot lights are
 * therefore in candela and `getDistanceAttenuation()` divides by distance^decay
 * (decay defaults to 2). Directional and hemisphere lights carry no attenuation
 * term at all, so their `intensity` is a plain multiplier. This scene lights the
 * orb exclusively with those two, which keeps the result stable no matter where
 * the orb is scaled or floated to.
 */

import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshDistortMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';

const Orb: React.FC = () => {
    const meshRef = useRef<THREE.Mesh>(null);
    const mouseRef = useRef({ x: 0, y: 0 });
    const { viewport } = useThree();

    // Track mouse for subtle reactivity
    useFrame(({ pointer }) => {
        if (!meshRef.current) return;

        // Smooth follow mouse
        mouseRef.current.x += (pointer.x * 0.3 - mouseRef.current.x) * 0.05;
        mouseRef.current.y += (pointer.y * 0.3 - mouseRef.current.y) * 0.05;

        meshRef.current.rotation.x += 0.003;
        meshRef.current.rotation.y += 0.005;
        meshRef.current.position.x = mouseRef.current.x * viewport.width * 0.1;
        meshRef.current.position.y = mouseRef.current.y * viewport.height * 0.1;
    });

    const orbSize = Math.min(viewport.width, viewport.height) * 0.35;

    return (
        <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.6}>
            {/* detail 12 -> 20 * 13^2 = 3380 tris. MeshDistortMaterial displaces vertices,
                so a coarser sphere faceted the silhouette — the one edge that has to read
                as perfectly round. Still a rounding error on the frame budget. */}
            <mesh ref={meshRef} scale={orbSize}>
                <icosahedronGeometry args={[1, 12]} />
                <MeshDistortMaterial
                    color="#D2FF00"
                    // metalness was 0.8, and that was the primary bug. The shader computes
                    // `diffuseContribution = albedo * (1 - metalness)`, so 80% of the lime was
                    // discarded; what should replace it for a metal is the reflected
                    // environment, but IBL is gated behind `#if defined(USE_ENVMAP)` and this
                    // scene has no env map (and must not download one — strict CSP). The lime
                    // was thus multiplied out of existence, leaving only the green emissive:
                    // a flat, normal-independent fill. Dielectric => the albedo is visible.
                    metalness={0.05}
                    roughness={0.4}
                    // Sheen's Charlie-distribution BRDF peaks at grazing angles, so it acts as
                    // a fresnel rim driven by the direct lights — a lime edge with no env map.
                    sheen={1}
                    sheenColor="#D2FF00"
                    sheenRoughness={0.4}
                    // A tight white specular over the matte lime body: glossy, not chalky.
                    clearcoat={0.7}
                    clearcoatRoughness={0.12}
                    // Kept low and green on purpose. Emissive ignores the normal, so it lifts
                    // every pixel equally — it is what flattened the orb before. At this level
                    // it only tints the unlit side, so the terminator never dies to black.
                    emissive="#2d8a5e"
                    emissiveIntensity={0.08}
                    // Was 0.35 @ speed 2: a wobbling amoeba. A near-sphere that breathes slowly
                    // reads as an orb with volume rather than a blob.
                    distort={0.22}
                    speed={1.2}
                    // NOT transparent. opacity 0.85 washed the body toward the background and
                    // let the self-intersecting distorted hull sort against itself. Opaque
                    // gives the crisp silhouette that sells the volume; the halo behind the
                    // canvas is the CSS `.hero__orb` gradient, which still shows around it.
                />
            </mesh>
        </Float>
    );
};

const Lights: React.FC = () => {
    return (
        <>
            {/* The whole budget is deliberately dark. Lambert radiance is `albedo * E / PI`,
                so a surface displays roughly its own albedo once total irradiance reaches PI
                (~3.14) — push past that and ACES (R3F's default tone mapping) desaturates the
                saturated lime toward cream. Ambient is the worst offender because it lights
                every normal equally: it buys brightness by spending contrast. Keeping the sum
                under PI is what lets #D2FF00 stay #D2FF00 and lets the orb emerge from the
                near-black hero instead of sitting on top of it. */}

            {/* Deliberately NO env map. A procedural drei <Environment> of inline
                <Lightformer>s (the only CSP-safe option — a preset downloads an HDR) was tried
                here and reverted: its area panels flooded the ambient and flattened the very
                terminator they were meant to soften, the low-res cubemap reflection made the
                distorted hull's per-face `geometryRoughness` visible as polygonal facets, and
                the three extra IBL evaluations (base + clearcoat + sheen) roughly quadrupled
                the fragment cost of a shader that runs full-screen-ish on the hero.
                Hemisphere + two directionals get the same read for a fraction of the price. */}

            {/* Volumetric ambient. Hemisphere irradiance is
                `mix(groundColor, skyColor, 0.5 * dot(N, up) + 0.5)` — a top-to-bottom gradient
                across the surface — so it shades the orb by itself: lime where it faces up,
                forest green where it faces down. On-palette, and free. This much lengthens the
                terminator into a soft falloff without erasing it. */}
            <hemisphereLight args={['#D2FF00', '#2d8a5e', 0.2]} />

            {/* Key. The position matters more than the intensity: it must be OFF-AXIS. Most
                of z is what points a light down the camera's own axis, and a head-on light
                gives every visible normal a similar dot(N,L) — flat, terminator-free,
                on-camera-flash lighting. Swinging the key out to the upper-left side (x and y
                dominant, z small) drops the right and lower-right of the sphere into shadow,
                and that terminator IS the volume.
                White, not lime: a lime key on a lime albedo squares the color and turns it
                green, whereas white lets the albedo show as its true #D2FF00 and keeps the
                dielectric specular white. Aimed left to agree with the CSS halo's
                `circle at 30% 30%` and to turn the highlight back toward the headline. */}
            <directionalLight position={[-5, 3.5, 2]} intensity={2.0} color="#ffffff" />

            {/* Rim, from behind. Only grazing normals see it, so it costs almost no contrast
                in the midtones while lighting the silhouette edge — the single strongest cue
                separating a sphere from a near-black background, and the reason the orb reads
                as luminous rather than pasted on. It can therefore run hot. */}
            <directionalLight position={[3.5, -1.5, -4]} intensity={3.4} color="#D2FF00" />

            {/* No fill light on purpose. The shadow side is carried by the hemisphere's green
                ground term plus the material's low green emissive, which is enough to keep the
                terminator alive without flattening it back out. */}
        </>
    );
};

interface FloatingOrbProps {
    /**
     * 'never' freezes the R3F render loop while Hero is off-screen: no useFrame
     * callbacks, no gl.render, and R3F cancels its rAF entirely (the loop stops
     * once no root asks to repeat). Flipping back to 'always' restarts it — the
     * root store subscription re-invalidates on the state change.
     */
    frameloop?: 'always' | 'never';
}

export const FloatingOrb: React.FC<FloatingOrbProps> = ({ frameloop = 'always' }) => {
    return (
        <Canvas
            frameloop={frameloop}
            camera={{ position: [0, 0, 5], fov: 45 }}
            // Absolute: the Canvas overlays the static .hero__orb glow, which is now a
            // permanent sibling rather than a fallback (.hero__visual is position:relative).
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            // offsetSize: measure the parent with offsetWidth/offsetHeight instead of
            // getBoundingClientRect. Hero's entrance tween scales .hero__visual from 0.8,
            // and the rect is transform-inclusive — mounting mid-tween sized the canvas to
            // 80% (320px of 400px) forever, since a transform never fires ResizeObserver.
            resize={{ offsetSize: true }}
            gl={{ antialias: true, alpha: true }}
            dpr={[1, 1.5]}
        >
            <Lights />
            <Orb />
        </Canvas>
    );
};
