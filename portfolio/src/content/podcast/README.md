# Episodios del podcast «La semana en IA»

Un `ep-NNN.md` por episodio. No se escriben a mano:

1. `.github/workflows/podcast-draft.yml` (viernes) genera el borrador y abre un PR.
2. Fernando revisa y edita el guion en el PR. Merge = aprobación.
3. `.github/workflows/podcast-publish.yml` narra el guion, sube el MP3 a Cloudflare R2
   y marca el episodio como `published` con su `audio`.

Desde el ep. 2 el podcast va a dos voces, Fernando y Andrea Berges (`dialogue: true`
en el frontmatter). Cada turno del guion es un párrafo que empieza por `**Fernando:**`
o `**Andrea:**`, y cada noticia se narra con Text to Dialogue de ElevenLabs en una
sola pasada. Las etiquetas entre corchetes, como `[laughs]`, no se leen: cambian cómo
suena la frase. Solo valen las de `DIALOGUE_TAGS` en `scripts/lib/podcast.mjs`.

La web solo pinta los episodios publicados y con audio. Este README no es un
episodio: la colección solo carga `ep-*.md`.
