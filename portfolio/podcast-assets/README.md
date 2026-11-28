# Música del podcast

`intro.mp3` y `outro.mp3` son la intro y el cierre de cada episodio de «La semana en IA».
`scripts/podcast-publish.mjs` los mezcla con la voz al publicar (`mixArgs` en
`scripts/lib/podcast.mjs`). En los episodios a dos voces, los primeros 2,4 s de
`intro.mp3` también suenan como ráfaga entre noticia y noticia (`STING`).

## Origen y licencia

- Pista: «Podcast Music Vol. 15 [Futuristic Intro]», de Sascha Ende.
- Página: https://ende.app/en/song/13179-podcast-music-vol-15-futuristic-intro
- Licencia: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). © 2025 Sascha Ende.
- El autor hace la atribución opcional, pero se pone igual: en la página de cada
  episodio con música y en la descripción del episodio en el feed.
- La pista no está registrada en Content ID.

## Cómo se cortaron

Sacados de la pista original, pasados a mono a 44,1 kHz y nivelados a -17 LUFS:

- `intro.mp3`: de 0 a 19,7 s, donde acaba la primera frase musical, con 0,1 s de fundido.
- `outro.mp3`: de 243,0 s al final (13,4 s), con 0,05 s de fundido de entrada.

Si se cambia la música, basta con sustituir estos dos archivos (mismo nombre y nivel)
y actualizar `PODCAST_MUSIC` en `src/lib/podcast.ts` y `MUSIC_CREDIT` en
`scripts/lib/podcast.mjs`.
