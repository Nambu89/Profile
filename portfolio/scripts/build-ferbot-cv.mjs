/**
 * prebuild: convierte el CV de FerBot (api/data/cv_data.json) en un módulo de
 * Python, que es lo que se empaqueta con el Worker. No va en dist/: sería público.
 */
import { readFile, writeFile } from 'node:fs/promises';

const { sections } = JSON.parse(await readFile('api/data/cv_data.json', 'utf8'));
const texts = sections.filter((section) => section.trim());
// Una lista de cadenas en JSON es también una lista válida en Python.
await writeFile('worker/cv_data.py', `# Generado por scripts/build-ferbot-cv.mjs. No editar.\nSECTIONS = ${JSON.stringify(texts, null, '\t')}\n`);
console.log(`[build-ferbot-cv] OK: ${texts.length} fragmentos del CV.`);
