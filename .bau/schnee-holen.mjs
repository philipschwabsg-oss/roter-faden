// Holt einmal am Tag die Schneehöhen des SLF (CC BY 4.0) und legt sie als sonnen-app/schnee.json ab.
// h: Handmessung [cm, neu, Zeit], a: automatische Station rund um die Ostschweiz [cm, Zeit]
import {readFileSync, writeFileSync} from 'node:fs';
const B = 'https://measurement-api.slf.ch/public/api/', D = 'sonnen-app/schnee.json';
const AUTO = 'TAM2 TAM3 AMD2 MLB2 GLA2 ENG2 ELM2 ORT2 KLT4 CMA2 KLO2 PAR2 YBR2'.split(' ');
const hol = async p => { for (let n = 0; ; n++) try { const r = await fetch(B + p, {signal: AbortSignal.timeout(60000)}); if (!r.ok) throw Error(p + ' ' + r.status); const j = await r.json(); if (!Array.isArray(j)) throw Error('Keine Liste'); return j } catch (e) { if (n > 2) throw e; await new Promise(f => setTimeout(f, 20000)) } };
const gut = x => typeof x.HS === 'number' && x.HS >= 0 && x.HS < 700, neuer = (a, z) => !a || new Date(a[a.length - 1]) < new Date(z);
const alt = JSON.parse(readFileSync(D, 'utf8')), h = {...alt.h}, a = {...alt.a};
for (const x of await hol('study-plot/measurements')) if (gut(x) && neuer(h[x.station_code], x.measure_date)) h[x.station_code] = [Math.floor(x.HS), Math.round(x.HN_1D || 0), x.measure_date];
try { for (const x of await hol('imis/measurements')) if (AUTO.includes(x.station_code) && gut(x) && neuer(a[x.station_code], x.measure_date)) a[x.station_code] = [Math.round(x.HS), x.measure_date] } catch (e) { console.log('Automatische Stationen fehlen:', e.message) }
// Was älter als vier Tage ist, fällt weg
const jung = o => Object.fromEntries(Object.entries(o).filter(([, v]) => Date.now() - new Date(v[v.length - 1]) < 3456e5));
const neu = {at: new Date().toISOString(), quelle: 'SLF, CC BY 4.0', h: jung(h), a: jung(a)};
writeFileSync(D, JSON.stringify(neu));
console.log(Object.keys(neu.h).length, 'Handmessungen,', Object.keys(neu.a).length, 'automatische Stationen');
