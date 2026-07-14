/**
 * FloatingOrb — the hero's ambient brand object: a dark, organic form that the
 * lime rim-light carves out of the near-black background.
 *
 * Hierarchy note (this is a design constraint, not a taste): #D2FF00 is the
 * INTERACTIVE accent — it belongs to the CTA, links and focus rings, and it has
 * to be the most salient thing on the page. #2d8a5e is the AMBIENT accent. The
 * orb is decorative, so it must not wear the interactive colour as its body:
 * an orb with a lime ALBEDO is a lime object, and a 400px lime object beats a
 * 249x65 lime button no matter how the two are lit. The lime here is therefore
 * confined to light — a rim and a sheen that graze the silhouette — while the
 * body itself is a near-black dielectric. The orb reads as depth and craft; the
 * button still reads as the thing to click.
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
        <Float speed={1.1} rotationIntensity={0.35} floatIntensity={0.7}>
            {/* detail 12 -> 20 * 13^2 = 3380 tris. MeshDistortMaterial displaces vertices,
                so a coarser sphere facets the silhouette — and on a dark body the silhouette
                is nearly the whole read. Still a rounding error on the frame budget. */}
            <mesh ref={meshRef} scale={orbSize}>
                <icosahedronGeometry args={[1, 12]} />
                <MeshDistortMaterial
                    // Near-black dielectric (the design system's own surface colour).
                    // `diffuse = albedo * (1 - metalness) * E / PI`, and this albedo is
                    // ~0.006 in linear space, so the body contributes almost no diffuse at
                    // any sane exposure: what you see is specular, sheen and rim. That is
                    // exactly the brief — a dark object that catches light, not a lit ball.
                    color="#111113"
                    // Dielectric. Metals take F0 from the albedo, so metalness on a black
                    // body would blacken the specular too and the orb would disappear.
                    metalness={0}
                    roughness={0.5}
                    // Sheen's Charlie-distribution BRDF peaks at grazing angles, so it acts
                    // as a fresnel rim driven by the direct lights — a lime edge with no env
                    // map (which we cannot have: strict CSP forbids downloading an HDR).
                    sheen={1}
                    sheenColor="#D2FF00"
                    sheenRoughness={0.45}
                    // The gloss is deliberately BROAD, not tight. GGX peak radiance goes as
                    // 1/(PI * alpha^2) with alpha = roughness^2, so tightening the coat is a
                    // fourth-power lever on the highlight: at clearcoatRoughness 0.12 the whole
                    // key collapsed into a few pixels and blew them to white (peak luminance
                    // 99% — the brightest thing on the page was a decorative object). Spreading
                    // the same energy over a wide lobe reads as a soft, expensive finish and
                    // keeps the orb's peak below the button's.
                    clearcoat={0.4}
                    clearcoatRoughness={0.5}
                    // Emissive ignores the normal and lifts every pixel equally, so it is the
                    // one term that can flatten the form. Kept to a whisper, and forest green
                    // (the AMBIENT accent) — just enough that the shadow side is a dark object
                    // rather than a hole cut in the page.
                    emissive="#2d8a5e"
                    emissiveIntensity={0.06}
                    // The organic character lives here. A dark body tolerates — and wants —
                    // far more distortion than a bright one: with no glossy ball to "look
                    // wrong", the irregular silhouette reads as a designed object that
                    // breathes. Slow, so it never becomes a wobbling amoeba.
                    distort={0.34}
                    speed={1.0}
                    // NOT transparent: opacity < 1 let the self-intersecting distorted hull
                    // sort against itself, and the crisp silhouette is what sells the volume.
                    // The soft halo around the orb is the CSS `.hero__orb` gradient behind it.
                />
            </mesh>
        </Float>
    );
};

const Lights: React.FC = () => {
    return (
        <>
            {/* The whole budget is deliberately dark, and much darker than it was. Lambert
                radiance is `albedo * E / PI`, so a surface displays roughly its own albedo
                once total irradiance reaches PI (~3.14). The previous rig ran a 2.0 white key
                plus a 3.4 rim over a #D2FF00 albedo, which is how the orb ended up as a
                fully-lit, fully-saturated lime ball. Here the albedo is near-black, so the
                same lights would still be wasted on a body that cannot return them: the rig
                is tuned instead to graze the form and let it stay dark. */}

            {/* Deliberately NO env map. A procedural drei <Environment> of inline
                <Lightformer>s (the only CSP-safe option — a preset downloads an HDR) was tried
                and reverted: its area panels flooded the ambient and flattened the very
                terminator they were meant to soften, the low-res cubemap reflection made the
                distorted hull's per-face `geometryRoughness` visible as polygonal facets, and
                the three extra IBL evaluations (base + clearcoat + sheen) roughly quadrupled
                the fragment cost of a shader that runs full-screen-ish on the hero.
                Hemisphere + two directionals get the same read for a fraction of the price. */}

            {/* Volumetric ambient. Hemisphere irradiance is
                `mix(groundColor, skyColor, 0.5 * dot(N, up) + 0.5)` — a top-to-bottom gradient
                across the surface — so it shades the orb by itself. Sky is the AMBIENT forest
                green, not lime: at this intensity it is the only thing tinting the mass, and
                the mass must not be the interactive colour. */}
            <hemisphereLight args={['#2d8a5e', '#0a0a0b', 0.35]} />

            {/* Key. The position matters more than the intensity: it must be OFF-AXIS. Most
                of z is what points a light down the camera's own axis, and a head-on light
                gives every visible normal a similar dot(N,L) — flat, terminator-free,
                on-camera-flash lighting. Swinging the key out to the upper-left side (x and y
                dominant, z small) drops the right and lower-right of the form into shadow,
                and that terminator IS the volume. White, so the clearcoat's specular stays a
                neutral gloss instead of adding more green to the page. Aimed left to agree
                with the CSS halo's `circle at 30% 30%`. */}
            <directionalLight position={[-5, 3.5, 2]} intensity={0.75} color="#ffffff" />

            {/* Rim, from behind. Only grazing normals see it, so it lights the silhouette edge
                while costing almost nothing in the midtones — the single strongest cue
                separating a form from a near-black background. This is where ALL of the lime
                lives, and it is the reason the orb still feels like it belongs to the brand
                while its body stays dark. Halved from 3.4: the rim is an accent, and it must
                not become a second CTA.
                This light now sets the orb's PEAK brightness (the broadened clearcoat no
                longer does), which makes it the one value that can break the page's hierarchy.
                Measured at 1440x900 over several animation frames: the orb's brightest pixel
                stays at 74-82% relative luminance against the CTA's 85%, so the button keeps
                the brightest pixel on the page. Raise this and that stops being true. */}
            <directionalLight position={[3.5, -1.5, -4]} intensity={1.7} color="#D2FF00" />

            {/* No fill light on purpose. The shadow side is carried by the hemisphere's forest
                sky term plus the material's low green emissive, which is enough to keep the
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
