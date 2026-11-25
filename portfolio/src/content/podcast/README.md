# Episodios del podcast «La semana en IA»

Un `ep-NNN.md` por episodio. No se escriben a mano:

1. `.github/workflows/podcast-draft.yml` (viernes) genera el borrador y abre un PR.
2. Fernando revisa y edita el guion en el PR. Merge = aprobación.
3. `.github/workflows/podcast-publish.yml` narra el guion, sube el MP3 a Vercel Blob
   y marca el episodio como `published` con su `audio`.

La web solo pinta los episodios publicados y con audio. Este README no es un
episodio: la colección solo carga `ep-*.md`.
