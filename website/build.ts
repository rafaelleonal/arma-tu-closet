import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { es } from '../src/i18n/website/es';
import { en } from '../src/i18n/website/en';

const output = join(__dirname, 'dist');
mkdirSync(output, { recursive: true });
for (const asset of ['assets', 'styles.css'])
  cpSync(join(__dirname, asset), join(output, asset), { recursive: true });
const art = (name: string, alt = '') =>
  `<img src="assets/${name}.webp" alt="${alt}" width="900" height="900">`;

const scenes = ['camera', 'closet', 'mirror'];
const paths = {
  es: ['index.html', 'terminos.html'],
  en: ['en.html', 'terms.html'],
};
function landing(t: typeof es, theme: string) {
  const looks = [theme + '-music', 'coffee', 'style'];
  return `<section class="hero wrap">
<div class="pitch">
<h1>${t.hero}<br>${t.second} <em>${t.accent}</em></h1>
<p class="intro">${t.intro}</p>
<a class="cta" href="#video"><span aria-hidden="true">▷</span> ${t.watch}</a>
</div>
<fieldset class="dress"><legend class="sr">${t.dress}</legend>
${looks.map((_, i) => `<input class="sr" type="radio" id="look${i}" name="look" ${i === 0 ? 'checked' : ''}>`).join('')}
<div class="stage" aria-hidden="true">
<svg class="spark" viewBox="0 0 100 100" fill="currentColor"><path d="M35 0Q38 43 70 45Q39 48 35 89Q32 48 0 45Q32 42 35 0M78 47Q80 70 98 72Q80 74 78 98Q76 74 58 72Q76 70 78 47"/></svg>
${looks.map((name) => art(name)).join('')}
</div>
<div class="looks">${looks.map((name, i) => `<label for="look${i}">${art(name, t.looks[i])}</label>`).join('')}</div>
<div class="hint" aria-hidden="true">${t.dress}</div>
</fieldset></section>
<section class="film wrap" id="video" aria-label="${t.watch}">
<video width="1280" height="720" controls playsinline preload="none" poster="assets/tenue-cover.jpg" aria-label="${t.filmTitle}">
<source src="assets/tenue-28s.mp4" type="video/mp4">
<a href="assets/tenue-28s.mp4">${t.watch}</a>
</video>
<details><summary>${t.filmText}</summary><p>${t.transcript}</p></details>
</section>
<section id="steps"><div class="wrap"><h2>${t.stepsTitle}</h2>
<div class="steps">${t.steps.map(([heading, body], i) => `<article><div class="scene">${art(scenes[i])}<span>0${i + 1}</span></div><h3>${heading}</h3><p>${body}</p></article>`).join('')}</div>
</div></section>
<section id="faq" class="wrap faq"><div><h2>${t.faq}</h2>${art('lens')}</div>
<div>${t.questions.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
}
function terms(t: typeof es, home: string) {
  return `<div class="wrap legal"><aside><a href="${home}">← ${t.back}</a>${art('lens')}</aside>
<article><p class="date">${t.date}</p><h1>${t.terms}</h1><p class="intro">${t.summary}</p>
${t.sections.map(([heading, body], i) => `<section><h2>${i + 1}. ${heading}</h2><p>${body}</p></section>`).join('')}</article></div>`;
}

for (const lang of ['es', 'en'] as const) {
  const t = lang === 'es' ? es : en;
  const other = lang === 'es' ? 'en' : 'es';
  for (const theme of ['niebla', 'lavanda']) {
    const lavender = theme === 'lavanda';
    const prefix = lavender ? 'lavanda-' : '';
    const alternate = lavender ? '' : 'lavanda-';
    const nextTheme = lavender ? t.mist : t.lavender;
    const [home, legal] = paths[lang].map((file) => prefix + file);
    paths[lang].forEach((file, page) => {
      const brand = `<a class="brand" href="${home}" aria-label="Tenue · ${t.home}">${art(theme + '-logo')}Tenue</a>`;
      writeFileSync(
        join(output, prefix + file),
        `<!doctype html>
<html lang="${lang}" class="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page ? t.terms + ' · Tenue' : t.title}</title>
<meta name="description" content="${page ? t.summary : t.intro}">
<link rel="icon" href="assets/${theme}-logo.webp"><link rel="stylesheet" href="styles.css">
<link rel="alternate" hreflang="${other}" href="${prefix}${paths[other][page]}"></head>
<body><a class="skip" href="#main">${t.skip}</a>
<header class="wrap">${brand}<nav aria-label="${t.nav}">
<a href="${page ? home : ''}#steps">${t.how}</a><a href="${page ? home : ''}#faq">${t.faq}</a>
<a class="theme" href="${alternate}${file}" aria-label="${t.switchTheme(nextTheme)}">${nextTheme}</a>
<a class="lang" href="${prefix}${paths[other][page]}" lang="${other}" hreflang="${other}" aria-label="${other === 'en' ? 'English' : 'Español'}">${other.toUpperCase()}</a></nav></header>
<main id="main">${page ? terms(t, home) : landing(t, theme)}</main>
<footer><div class="wrap">${brand}<a href="${legal}" ${page ? 'aria-current="page"' : ''}>${t.terms}</a></div></footer>
</body></html>`,
      );
    });
  }
}
