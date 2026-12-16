import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const locales = ['en-GB', 'af-ZA', 'es-ES', 'fr-FR', 'pl-PL'];
const namespaces = [
  'ui',
  'composers',
  'compositions',
  'eras',
  'events',
  'instruments',
  'terms',
  'lives',
  'instrumentExtra',
  'instrumentEras',
  'hall'
];

const readSource = async (lang, namespace) => JSON.parse(await readFile(
  path.join(root, 'locales-src', lang, `${namespace}.json`), 'utf8'
));
const englishUi = await readSource('en-GB', 'ui');

for (const lang of locales) {
  const locale = { lang };
  if (lang === 'en-GB') {
    locale.ui = englishUi;
  } else {
    for (const namespace of namespaces) {
      locale[namespace] = await readSource(lang, namespace);
    }
    const fallbackUi = Object.fromEntries(Object.entries(englishUi).filter(([key]) => !locale.ui[key]));
    if (Object.keys(fallbackUi).length) locale.fallbackUi = fallbackUi;
  }
  const output = path.join(root, 'common', 'locales', `${lang}.js`);
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, `window.ROE_LOCALE = ${JSON.stringify(locale)};\n`);
  console.log(`Built ${path.relative(root, output)}`);
}
