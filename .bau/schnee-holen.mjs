// Holt dreimal am Tag die Schneehöhen von SLF (CC BY 4.0) und MeteoSchweiz sowie das Wetter für alle Schneeorte (Open-Meteo, CC BY 4.0)
// und legt alles als sonnen-app/schnee.json ab.
// h: Handmessung [cm, neu, Zeit], vierstellige Codes vom SLF, dreistellige von MeteoSchweiz. a: automatische Station [cm, Zeit]
// w: {tag, o:{Ort:[heute, morgen]}}, je Tag [Grad um 9, 12, 15 Uhr, Wettercode 12 Uhr, Sonnenminuten 10 bis 16 Uhr, Schneehöhe Modell cm, Neuschnee 24 h cm,
//    Sonne je Stunde 8 bis 18 Uhr (zehn Zeichen, Zehntel der Stunde, a heisst ganze Stunde), stärkste Böe 9 bis 17 Uhr km/h, Niederschlag 9 bis 17 Uhr mm]
import {readFileSync, writeFileSync} from 'node:fs';
const B = 'https://measurement-api.slf.ch/public/api/', D = 'sonnen-app/schnee.json', G = 'https://data.geo.admin.ch/ch.meteoschweiz.messwerte-';
const {orte, auto} = JSON.parse(readFileSync('.bau/orte.json', 'utf8')), AUTO = new Set(auto), pause = s => new Promise(f => setTimeout(f, s * 1000));
const hol = async (u, n = 0) => { try { const r = await fetch(u, {signal: AbortSignal.timeout(60000)}); if (!r.ok) throw Error(r.status + ' ' + (await r.text()).slice(0, 200)); return await r.json() } catch (e) { if (n > 2) throw e; await pause(25 + 20 * n); return hol(u, n + 1) } };
const neuer = (a, z) => !a || new Date(a[a.length - 1]) < new Date(z), ok = x => typeof x === 'number' && x >= 0 && x < 900;
const alt = JSON.parse(readFileSync(D, 'utf8')), h = {...alt.h}, a = {...alt.a}; let w = alt.w || null, gut = 0;
const teil = async (n, f) => { try { await f(); gut++ } catch (e) { console.log(n + ' fehlt:', e.message) } };
await teil('SLF Handmessung', async () => { for (const x of await hol(B + 'study-plot/measurements')) if (ok(x.HS) && neuer(h[x.station_code], x.measure_date)) h[x.station_code] = [Math.floor(x.HS), Math.round(x.HN_1D || 0), x.measure_date] });
await teil('SLF automatisch', async () => { for (const x of await hol(B + 'imis/measurements')) if (AUTO.has(x.station_code) && ok(x.HS) && neuer(a[x.station_code], x.measure_date)) a[x.station_code] = [Math.round(x.HS), x.measure_date] });
await teil('MeteoSchweiz', async () => {
  const neu = {}; try { for (const f of (await hol(G + 'neuschnee-1d/ch.meteoschweiz.messwerte-neuschnee-1d_de.json')).features) neu[f.id] = +f.properties.value } catch (e) { console.log('Neuschnee fehlt:', e.message) }
  for (const f of (await hol(G + 'gesamtschnee-1d/ch.meteoschweiz.messwerte-gesamtschnee-1d_de.json')).features) { const p = f.properties, v = +p.value; if (/^[A-Z]{3}$/.test(f.id) && p.value !== null && ok(v) && !isNaN(new Date(p.reference_ts)) && neuer(h[f.id], p.reference_ts)) h[f.id] = [Math.floor(v), ok(neu[f.id]) ? Math.round(neu[f.id]) : 0, p.reference_ts] }
});
await teil('Wetter der Schneeorte', async () => {
  const o = {}; let tag = '';
  for (let i = 0; i < orte.length; i += 90) {
    const l = orte.slice(i, i + 90); if (i) await pause(20);
    const r = await hol(`https://api.open-meteo.com/v1/forecast?latitude=${l.map(x => x[1])}&longitude=${l.map(x => x[2])}&elevation=${l.map(x => x[3])}&hourly=temperature_2m,weather_code,sunshine_duration,snow_depth,snowfall,wind_gusts_10m,precipitation&past_days=1&forecast_days=2&timezone=Europe%2FZurich`);
    r.forEach((x, j) => { const y = x.hourly; tag = y.time[24].slice(0, 10); o[l[j][0]] = [1, 2].map(t => { const b = t * 24, T = k => Math.round(y.temperature_2m[b + k]), su = (A, v, n) => A.slice(b + v, b + n).reduce((p, q) => p + (+q || 0), 0); return [T(9), T(12), T(15), y.weather_code[b + 12] ?? 3, Math.round(su(y.sunshine_duration, 11, 17) / 60), Math.round((y.snow_depth[b + 12] || 0) * 100), Math.round(su(y.snowfall, -12, 12)), y.sunshine_duration.slice(b + 9, b + 19).map(v => Math.max(0, Math.min(10, Math.round((+v || 0) / 360))).toString(36)).join(''), Math.round(Math.max(...y.wind_gusts_10m.slice(b + 9, b + 18).map(v => +v || 0))), Math.round(su(y.precipitation, 10, 18) * 10) / 10] }) });
  }
  w = {tag, at: new Date().toISOString(), o};
});
if (!gut) throw Error('Keine Quelle erreichbar');
// Was älter als vier Tage ist, fällt weg
const jung = o => Object.fromEntries(Object.entries(o).filter(([, v]) => Date.now() - new Date(v[v.length - 1]) < 3456e5));
const neu = {at: new Date().toISOString(), quelle: 'SLF, CC BY 4.0. MeteoSchweiz. Open-Meteo, CC BY 4.0', h: jung(h), a: jung(a), w};
writeFileSync(D, JSON.stringify(neu));
console.log(Object.keys(neu.h).length, 'Handmessungen,', Object.keys(neu.a).length, 'automatische Stationen,', Object.keys(w?.o || {}).length, 'Orte mit Wetter', w?.tag);
