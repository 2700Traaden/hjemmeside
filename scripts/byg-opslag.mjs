// Læser opslagene i opslag/*.md og skriver opslag/opslag.json, som siden henter.
//
//   node scripts/byg-opslag.mjs            kun opslag med status: udgivet (den rigtige side)
//   node scripts/byg-opslag.mjs --kladder  også kladder (Netlify-forhåndsvisning)
//   node scripts/byg-opslag.mjs --streng   stop med fejl, hvis en opslagsfil har fejl
//
// En opslagsfil med fejl springes over, så siden aldrig går i stykker.
// Kategorier og bydele styres i scripts/opslag-regler.json.
import fs from 'node:fs';
import path from 'node:path';

const ROD = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MAPPE = path.join(ROD, 'opslag');
const BILLEDER = path.join(MAPPE, 'billeder');
const REGLER = JSON.parse(fs.readFileSync(path.join(ROD, 'scripts', 'opslag-regler.json'), 'utf8'));
const MED_KLADDER = process.argv.includes('--kladder');
const STRENG = process.argv.includes('--streng');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function inline(tekst) {
  let t = esc(tekst);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, url) => {
    const u = url.replace(/&amp;/g, '&');
    if (!/^(https?:\/\/|mailto:)/i.test(u)) return txt;
    return `<a href="${esc(u)}" target="_blank" rel="noopener">${txt}</a>`;
  });
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
  return t;
}

// Lille Markdown-oversætter: afsnit, overskrifter (#), punktlister (- eller *),
// nummererede lister (1.), fed (**), kursiv (*) og links [tekst](https://...).
function markdown(md) {
  const blokke = md.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  return blokke.map(b => {
    const linjer = b.split('\n').map(l => l.trim());
    if (/^#{1,6}\s/.test(linjer[0]) && linjer.length === 1) return `<h3>${inline(linjer[0].replace(/^#+\s*/, ''))}</h3>`;
    if (linjer.every(l => /^[-*]\s+/.test(l))) return '<ul>' + linjer.map(l => `<li>${inline(l.replace(/^[-*]\s+/, ''))}</li>`).join('') + '</ul>';
    if (linjer.every(l => /^\d+[.)]\s+/.test(l))) return '<ol>' + linjer.map(l => `<li>${inline(l.replace(/^\d+[.)]\s+/, ''))}</li>`).join('') + '</ol>';
    return `<p>${linjer.map(inline).join('<br/>')}</p>`;
  }).join('\n');
}

function uddrag(md) {
  const første = md.split(/\n\s*\n/).map(b => b.trim()).find(b => b && !/^#/.test(b) && !/^[-*]\s/.test(b)) || '';
  let t = første.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
  if (t.length > 220) t = t.slice(0, 217).replace(/\s+\S*$/, '') + ' …';
  return t;
}

function gyldigDato(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

function læsFil(fil) {
  let tekst = fs.readFileSync(path.join(MAPPE, fil), 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(tekst);
  if (!m) throw new Error('mangler felterne øverst mellem to linjer med ---');
  const felter = {};
  for (const linje of m[1].split('\n')) {
    if (!linje.trim() || linje.trim().startsWith('#')) continue;
    const k = /^([^:]+):(.*)$/.exec(linje);
    if (!k) throw new Error(`kan ikke læse linjen "${linje}"`);
    felter[k[1].trim().toLowerCase()] = k[2].trim().replace(/^["']|["']$/g, '');
  }
  const krop = m[2].trim();
  const fejl = [];
  if (!felter.titel) fejl.push('mangler titel');
  if (!gyldigDato(felter.dato)) fejl.push(`dato skal skrives ÅÅÅÅ-MM-DD (fx 2026-12-19), ikke "${felter.dato || ''}"`);
  const kategori = (felter.kategori || '').toLowerCase();
  if (!REGLER.kategorier[kategori]) fejl.push(`kategori skal være en af: ${Object.keys(REGLER.kategorier).join(', ')}`);
  const bydel = REGLER.bydele.find(b => b.toLowerCase() === (felter.bydel || '').toLowerCase());
  if (!bydel) fejl.push(`bydel skal være en af: ${REGLER.bydele.join(', ')}`);
  const status = (felter.status || '').toLowerCase();
  if (!['kladde', 'udgivet'].includes(status)) fejl.push('status skal være kladde eller udgivet');
  if (!krop) fejl.push('mangler tekst under felterne');
  if (fejl.length) throw new Error(fejl.join('; '));

  const advarsler = [];
  let billede = null;
  if (felter.billede) {
    const navn = path.basename(felter.billede);
    if (!REGLER.billedtyper.includes(path.extname(navn).toLowerCase())) advarsler.push(`billedet "${navn}" er ikke jpg, png eller webp – vises uden billede`);
    else if (!fs.existsSync(path.join(BILLEDER, navn))) advarsler.push(`billedet "${navn}" findes ikke i opslag/billeder – vises uden billede`);
    else billede = 'opslag/billeder/' + navn;
  }
  const id = 'opslag-' + fil.replace(/\.md$/i, '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return {
    opslag: {
      id, titel: felter.titel, dato: felter.dato, kategori, kategoriNavn: REGLER.kategorier[kategori].navn,
      bydel, status, billede, uddrag: uddrag(krop), html: markdown(krop)
    },
    advarsler
  };
}

const filer = fs.readdirSync(MAPPE).filter(f => /\.md$/i.test(f) && !/^l(æ|ae)s-mig\.md$/i.test(f)).sort();
const opslag = [], fejlliste = [];
for (const fil of filer) {
  try {
    const { opslag: o, advarsler } = læsFil(fil);
    advarsler.forEach(a => fejlliste.push({ fil, fejl: a, sprunget_over: false }));
    if (o.status === 'udgivet' || MED_KLADDER) opslag.push(o);
  } catch (e) {
    fejlliste.push({ fil, fejl: e.message, sprunget_over: true });
  }
}
opslag.sort((a, b) => b.dato.localeCompare(a.dato) || a.titel.localeCompare(b.titel));

const sider = {};
for (const [k, v] of Object.entries(REGLER.kategorier)) if (v.side) sider[k] = v.side;
const ud = { bygget: new Date().toISOString(), kladder: MED_KLADDER, sider, opslag };
if (MED_KLADDER) ud.fejl = fejlliste;
fs.writeFileSync(path.join(MAPPE, 'opslag.json'), JSON.stringify(ud, null, 1) + '\n');

console.log(`opslag.json: ${opslag.length} opslag (${MED_KLADDER ? 'med kladder' : 'kun udgivne'})`);
for (const f of fejlliste) console.log(`${f.sprunget_over ? 'SPRUNGET OVER' : 'ADVARSEL'}: ${f.fil}: ${f.fejl}`);
if (STRENG && fejlliste.some(f => f.sprunget_over)) process.exit(1);
