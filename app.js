{
'use strict';
const REC = window.REC, A = window.ASSETS;
const TEC = ['J. Rojas · técnico eléctrico','M. Soto · técnico mecánico','C. Pérez · contratista de clima','L. Díaz · inspector municipal'];
const TARIFA_HH = 25000, USD = 950, FE = 0.2017;
const TOWER = {lat:-33.44470, lon:-70.64511};
const PROV = {lat:-33.4290, lon:-70.6110};
const STYLE = 'https://tiles.openfreemap.org/styles/dark';
const GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
const SAT_STYLE = {version:8, glyphs:GLYPHS, sources:{sat:{type:'raster', tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize:256, maxzoom:19, attribution:'Imágenes © Esri, Maxar, Earthstar Geographics'}, openmaptiles:{type:'vector', url:'https://tiles.openfreemap.org/planet'}},
  layers:[{id:'bg', type:'background', paint:{'background-color':'#0a1220'}}, {id:'sat', type:'raster', source:'sat'}, {id:'roads-lbl', type:'symbol', source:'openmaptiles', 'source-layer':'transportation_name', minzoom:14, layout:{'text-field':['get', 'name'], 'text-font':['Noto Sans Regular'], 'text-size':11, 'symbol-placement':'line'}, paint:{'text-color':'#ffffff', 'text-halo-color':'rgba(0,0,0,.8)', 'text-halo-width':1.5}}]};
const OSM_STYLE = {version:8, glyphs:GLYPHS, sources:{osm:{type:'raster', tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize:256, maxzoom:19, attribution:'© OpenStreetMap contributors'}, openmaptiles:{type:'vector', url:'https://tiles.openfreemap.org/planet'}}, layers:[{id:'osm', type:'raster', source:'osm'}]};
const PROV_BB = [[-70.6425,-33.4535],[-70.5765,-33.4040]];
const BASES = [['dark','Mapa'],['sat','Satélite'],['relieve','Relieve 3D'],['osm','OSM'],['sv','Street View'],['gm','Google Maps']];
const styleFor = (b) => b === 'sat' ? SAT_STYLE : b === 'osm' ? OSM_STYLE : b === 'relieve' ? 'https://tiles.openfreemap.org/styles/liberty' : STYLE;
const OVERPASS = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'];
const FOOT_OSM = {id:120367420, lv:19, name:'Nido Lucía', g:[[-70.645414,-33.444558],[-70.644915,-33.444463],[-70.644845,-33.444724],[-70.644892,-33.444733],[-70.644766,-33.444809],[-70.644748,-33.444806],[-70.644745,-33.444816],[-70.64502,-33.444869],[-70.645025,-33.444852],[-70.645326,-33.444918],[-70.645432,-33.444941],[-70.64548,-33.444763],[-70.645365,-33.444742],[-70.645414,-33.444558]]};
const SITE = {edificio:{nom:'Edificio Santa Rosa 76',corto:'Santa Rosa 76',cli:'Territoria',sub:490,impl:12000,col:'linear-gradient(135deg,#40C8B0,#2a6fd6)'},comuna:{nom:'Comuna de Providencia',corto:'Providencia',cli:'Municipalidad',sub:1800,impl:35000,gasto:6447e6,col:'linear-gradient(135deg,#F28C4E,#c4527f)'}};
const TABS = [['mide','Panel','Mide','<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>'],['predice','Predicción','Predice','<path d="M3 17l5-5 4 3 8-8"/><path d="M15 7h5v5"/>'],['actua','Órdenes','Actúa','<path d="M14.7 6.3a4 4 0 0 0-5.6 5.6L3 18l3 3 6.1-6.1a4 4 0 0 0 5.6-5.6l-2.5 2.5-2.8-.7-.7-2.8z"/>'],['esg','Sostenibilidad','ESG','<path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15"/><path d="M5 19l7-7"/>']];
const store = {get:(k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } }, set:(k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }};
const S = {site:'edificio',tab:'mide',sel:{edificio:'EYE-2',comuna:'LUM-0533'},red:20,auto:!matchMedia('(prefers-reduced-motion: reduce)').matches,esgSim:false,
  layers:{atlas:true,sem:true,lum:true,cam:false,lim:true}, base:'dark', camsrc:'osm', planMode:'real', planLayer:'ocup', room:'R07', orbit:true, sun:{day:'hoy', h:(() => { const h = new Date().getHours() + new Date().getMinutes() / 60; return h < 7 || h > 20.5 ? 12 : h; })(), play:false}, windyKey:store.get('atlas-windy') || '',
  ots:[{id:'OT-1041',a:'UMA-2',tipo:'Preventiva',st:'abierta',tec:TEC[2],costo:0},{id:'OT-1042',a:'ASC-A4',tipo:'Correctiva',st:'validacion',tec:TEC[1],costo:2840000,esp:0},{id:'OT-1037',a:'BOM-1',tipo:'Preventiva',st:'cerrada',tec:TEC[1],costo:640000,ah:2150000},{id:'OT-2107',a:'RIE-03',tipo:'Correctiva',st:'abierta',tec:TEC[3],costo:0},{id:'OT-2099',a:'LUM-0418',tipo:'Reemplazo',st:'cerrada',tec:TEC[0],costo:610000,ah:420000}],
  seq:1100,T:{screen:'scan',id:null,draft:null},kw:{edificio:312,comuna:41},
  log:[[-42,'Sensor de nivel del pozo S2 sobre 70 %','edificio'],[-95,'OT-1042 enviada a validación por M. Soto','edificio'],[-160,'LUM-0533 sin consumo según telegestión','comuna'],[-310,'Inspección de recepción en piso 5 iniciada','edificio'],[-600,'OT-2099 cerrada: LUM-0418 reemplazada por LED','comuna']].map((x) => ({t:Date.now() + x[0] * 60000, txt:x[1], s:x[2]})),
  src:{osm:{st:'load',txt:'Conectando…'},foot:{st:'load',txt:'Buscando la huella de la torre…'},wx:{st:'load',txt:'Conectando…'},aq:{st:'load',txt:'Conectando…'},eq:{st:'load',txt:'Conectando…'},cams:{st:'',txt:'Sin clave configurada'},tiles:{st:'load',txt:'Cargando mapa base…'}},
  wx:null, aq:null, quakes:[], osm:null, foot:null, map:null, charts:[]};
const byId = (id) => A.find((a) => a.id === id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = (v, d=0) => new Intl.NumberFormat('es-CL',{maximumFractionDigits:d,minimumFractionDigits:d}).format(v);
const M = (clp) => clp < 1 ? '$0' : clp >= 1e9 ? '$' + nf(clp/1e9,1) + ' mil M' : clp >= 1e6 ? '$' + nf(clp/1e6, clp < 1e7 ? 1 : 0) + ' M' : '$' + nf(Math.round(clp/1000)) + ' mil';
const pad = (n) => String(n).padStart(2,'0');
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const pd = (s) => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const ds = (d) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fd = (s) => { const d = pd(s); return `${pad(d.getDate())}-${pad(d.getMonth()+1)}-${d.getFullYear()}`; };
const dias = (s) => Math.round((pd(s) - today()) / 864e5);
const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m/60)} h` : `hace ${Math.round(m/1440)} d`; };
const EC = {'Crítico':'#FF453A','Alerta':'#FF9F0A','Mantención':'#98989D','Operativo':'#30D158'};
const SEV = {'Crítico':3,'Alerta':2,'Mantención':1,'Operativo':0};
const chip = (e) => `<span class="chip" style="--c:${EC[e]}">${esc(e)}</span>`;
const site = () => A.filter((a) => a.s === S.site);
const cur = () => byId(S.sel[S.site]) || site()[0];
const nivelTxt = (n) => n < 0 ? `Subterráneo ${-n}` : `Piso ${n}`;
const ubTxt = (a) => a.s === 'edificio' ? nivelTxt(a.lv) + ' · ' + ((REC.find((r) => r.id === a.ub) || {}).nombre || a.ub) : a.ub;
const ICON = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const hav = (a1, o1, a2, o2) => { const R = 6371000, r = Math.PI / 180, dA = (a2 - a1) * r, dO = (o2 - o1) * r; const x = Math.sin(dA/2)**2 + Math.cos(a1*r) * Math.cos(a2*r) * Math.sin(dO/2)**2; return 2 * R * Math.asin(Math.sqrt(x)); };
const hash = (n) => { let h = 2166136261; String(n).split('').forEach((c) => { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }); return (h >>> 0) / 4294967295; };

/* ---- fondo ---- */
(() => { let s = ''; for (let k = 0; k < 18; k++) { let d = ''; const cx = 1100, cy = 380, r = 60 + k * 46; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, w = 1 + 0.18 * Math.sin(a * 3 + k * 0.4) + 0.09 * Math.cos(a * 5 - k * 0.3); d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r * w * 1.35).toFixed(1) + ',' + (cy + Math.sin(a) * r * w * 0.8).toFixed(1); } s += `<path d="${d}Z" fill="none" stroke="#fff" stroke-width="${k % 5 === 0 ? 1.4 : .7}"/>`; } document.getElementById('contours').innerHTML = s; })();

/* ================= DATOS ABIERTOS EN VIVO ================= */
async function getJSON(url, opt, ms = 15000) { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, Object.assign({signal:c.signal}, opt || {})); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); } }
function overpass(q) { return Promise.any(OVERPASS.map((u) => getJSON(u, {method:'POST', body:'data=' + encodeURIComponent(q), headers:{'Content-Type':'application/x-www-form-urlencoded'}}, 45000).then((j) => { if (!j || !Array.isArray(j.elements) || !j.elements.length) throw new Error('vacío'); return j; }))); }
function srcSet(k, st, txt) { S.src[k] = {st, txt, t:Date.now()}; const el = document.getElementById('srcs'); if (el) el.innerHTML = srcHTML(); }
async function loadWeather() {
  try { const j = await getJSON('https://api.open-meteo.com/v1/forecast?latitude=-33.44&longitude=-70.65&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,direct_normal_irradiance,diffuse_radiation&timezone=America%2FSantiago&forecast_days=3');
    S.wx = j; srcSet('wx', 'ok', `${nf(j.current.temperature_2m, 1)} °C ahora · máx. ${nf(j.daily.temperature_2m_max[0])} °C · puesta de sol ${j.daily.sunset[0].slice(11)}`); refresh(); }
  catch (e) { srcSet('wx', 'err', 'Sin conexión: se usa el último valor conocido'); }
  try { const j = await getJSON('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=-33.44&longitude=-70.65&current=pm2_5,pm10&timezone=America%2FSantiago');
    S.aq = j.current; srcSet('aq', 'ok', `MP2,5 ${nf(j.current.pm2_5)} µg/m³ · MP10 ${nf(j.current.pm10)} µg/m³`); refresh(); }
  catch (e) { srcSet('aq', 'err', 'Sin conexión'); }
}
async function loadQuakes() {
  try { const st = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
    const j = await getJSON(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${st}&latitude=-33.44&longitude=-70.65&maxradiuskm=350&minmagnitude=3.5&orderby=time`);
    S.quakes = j.features.map((f) => ({m:f.properties.mag, place:f.properties.place, t:f.properties.time, km:Math.round(hav(-33.44, -70.65, f.geometry.coordinates[1], f.geometry.coordinates[0]) / 1000), depth:f.geometry.coordinates[2]}));
    const big = S.quakes.filter((q) => q.m >= 4.5);
    srcSet('eq', 'ok', S.quakes.length ? `${S.quakes.length} sismos M3,5+ en 7 días a menos de 350 km; mayor M${nf(Math.max(...S.quakes.map((q) => q.m)), 1)}` : 'Sin sismos M3,5+ en 7 días a menos de 350 km');
    if (big[0]) logIt(`Sismo M${nf(big[0].m, 1)} a ${big[0].km} km (USGS): inspección post-sismo sugerida`, 'edificio');
    refresh(); }
  catch (e) { srcSet('eq', 'err', 'Sin conexión con USGS'); }
}
async function loadOSM() {
  const c = store.get('atlas-osm-v2');
  if (c && Date.now() - c.t < 864e5 * 3) { S.osm = c.d; srcSet('osm', 'ok', osmTxt() + ' · caché local'); snapAssets(); return; }
  try {
    const q = `[out:json][timeout:40];area["boundary"="administrative"]["admin_level"="8"]["name"="Providencia"]->.a;rel(pivot.a);out geom;node(area.a)["highway"="traffic_signals"];out;node(area.a)["highway"="street_lamp"];out;node(area.a)["man_made"="surveillance"];out;node(around:700,${TOWER.lat},${TOWER.lon})["man_made"="surveillance"];out;`;
    const j = await overpass(q);
    const rel = j.elements.find((e) => e.type === 'relation');
    const lines = rel ? rel.members.filter((m) => m.type === 'way' && m.role === 'outer' && m.geometry).map((m) => m.geometry.map((p) => [p.lon, p.lat])) : [];
    const seen = new Set(); const pick = (k, v) => j.elements.filter((e) => e.type === 'node' && e.tags && e.tags[k] === v && !seen.has(e.id) && seen.add(e.id)).map((e) => ({id:e.id, lat:e.lat, lon:e.lon, tags:e.tags}));
    S.osm = {lines, sem:pick('highway', 'traffic_signals'), lum:pick('highway', 'street_lamp'), cam:pick('man_made', 'surveillance')};
    store.set('atlas-osm-v2', {t:Date.now(), d:S.osm});
    srcSet('osm', 'ok', osmTxt()); snapAssets(); refresh(); drawCams();
  } catch (e) { srcSet('osm', 'err', 'Overpass no respondió; se muestran solo los activos de Atlas'); }
}
const osmTxt = () => `${nf(S.osm.sem.length)} semáforos · ${nf(S.osm.lum.length)} luminarias · ${nf(S.osm.cam.length)} cámaras mapeadas en Providencia`;
function snapAssets() {
  if (!S.osm) return;
  A.filter((a) => a.s === 'comuna' && a.la).forEach((a) => {
    const pool = a.tipo === 'Semáforo' ? S.osm.sem : a.tipo === 'Luminaria' ? S.osm.lum : null; if (!pool || !pool.length) return;
    let best = null, bd = 1e9; pool.forEach((n) => { const d = hav(a.la, a.lo, n.lat, n.lon); if (d < bd) { bd = d; best = n; } });
    if (best && bd < (a.tipo === 'Semáforo' ? 260 : 140)) { a.la = best.lat; a.lo = best.lon; a.osm = best.id; }
  });
}
function loadFootprint() { S.foot = FOOT_OSM; srcSet('foot', 'ok', footTxt()); }
const footTxt = () => `Vía OSM ${S.foot.id} \"${S.foot.name}\", Av. Santa Rosa 76 · ${S.foot.lv} pisos en OSM · ${nf(polyArea(S.foot.g))} m² de planta (instantánea del 07-12-2026)`;
function local(g) { const la0 = g.reduce((s, p) => s + p[1], 0) / g.length, lo0 = g.reduce((s, p) => s + p[0], 0) / g.length, k = Math.cos(la0 * Math.PI / 180); return {pts:g.map((p) => [(p[0] - lo0) * 111320 * k, (p[1] - la0) * 110540]), la0, lo0, k}; }
function polyArea(g) { const p = local(g).pts; let s = 0; for (let i = 0; i < p.length - 1; i++) s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]; return Math.abs(s / 2); }
function footprint() {
  if (S.foot) return S.foot.g;
  const k = Math.cos(TOWER.lat * Math.PI / 180), dx = 26 / (111320 * k), dy = 11 / 110540;
  return [[TOWER.lon - dx, TOWER.lat - dy], [TOWER.lon + dx, TOWER.lat - dy], [TOWER.lon + dx, TOWER.lat + dy], [TOWER.lon - dx, TOWER.lat + dy], [TOWER.lon - dx, TOWER.lat - dy]];
}
function srcHTML() {
  const L = [['tiles','Mapa base','OpenFreeMap · OpenMapTiles · © OpenStreetMap'],['foot','Huella de la torre','OpenStreetMap · Overpass API'],['osm','Inventario urbano','OpenStreetMap · Overpass API'],['wx','Clima','Open-Meteo'],['aq','Calidad del aire','Open-Meteo (CAMS)'],['eq','Sismos','USGS Earthquake Hazards'],['cams','Webcams públicas','Windy Webcams API · requiere clave gratuita']];
  return L.map(([k, n, f]) => { const s = S.src[k]; return `<span class="st ${s.st}"></span><span><b>${n}</b> · <small>${f}</small><br><small>${esc(s.txt)}</small></span><small>${s.t ? hhmm(new Date(s.t)) : ''}</small>`; }).join('') +
    `<span class="st"></span><span><b>Semáforos y cámaras UOCT</b> · <small>sin API pública</small><br><small>Estado simulado; conector listo para convenio en el piloto</small></span><small></small>`;
}

/* ---- motor de riesgo explicable (con clima real) ---- */
function heat() { return S.wx ? S.wx.daily.temperature_2m_max[0] : null; }
function risk(a) {
  const fc = (100 - a.q) / 100, fe = Math.min(1, a.ed / a.v), ff = Math.min(1, a.f / 4), dv = dias(a.p);
  const fv = dv < 0 ? Math.min(1, 0.4 + (-dv) / 90) : (dv < 15 ? 0.2 : 0);
  const parts = [['Condición física', 0.40 * fc], ['Edad sobre vida útil', 0.20 * fe], ['Fallas en 12 meses', 0.20 * ff], ['Mantención vencida', 0.15 * fv]];
  const h = heat(); if (h != null && (a.tipo === 'Clima' || a.tipo === 'Riego')) parts.push([`Calor exterior ${nf(h)} °C (Open-Meteo)`, 0.08 * Math.max(0, Math.min(1, (h - 24) / 10))]);
  const bigQ = S.quakes.find((q) => q.m >= 4.5 && q.km < 200); if (bigQ && a.s === 'edificio' && (a.tipo === 'Ascensor' || a.tipo === 'Eléctrico')) parts.push([`Sismo M${nf(bigQ.m, 1)} reciente (USGS)`, 0.06]);
  let p = 0.05 + parts.reduce((s, x) => s + x[1], 0);
  if (a.e === 'Crítico') p = Math.max(p, 0.9);
  p = Math.min(0.98, p);
  const r = Math.round(p * a.c / 5 * 100), pa = 1 - Math.pow(1 - p, 4), esp = p * a.fa * 1e6;
  let rec, code;
  if ((fe >= 0.9 && (a.f >= 3 || a.q < 50)) || (a.q < 20 && a.rep > 0.35 * a.rz)) { rec = 'Reemplazar'; code = 'R'; }
  else if (r >= 40) { rec = 'Reparar ahora'; code = 'A'; }
  else if (r >= 30) { rec = 'Programar preventivo'; code = 'P'; }
  else { rec = 'Monitorear'; code = ''; }
  return {p, r, pa, esp, parts, rec, code, dv};
}
function explain(a, k) {
  const top = k.parts.slice().sort((x, y) => y[1] - x[1]).filter((x) => x[1] > 0.02).slice(0, 2).map((x) => x[0].toLowerCase());
  const why = top.length ? `Pesan sobre todo ${top.join(' y ')}.` : '';
  if (k.code === 'R') return `${a.id} lleva ${a.ed} de ${a.v} años de vida útil, está al ${a.q} % y acumula ${a.f} fallas en 12 meses. Repararlo cuesta ${M(a.rep*1e6)} y volvería a fallar; reemplazarlo (${M(a.rz*1e6)}) corta el ciclo. ${why}`;
  if (k.code === 'A') return `Probabilidad de falla de ${nf(k.p*100)} % en 90 días en un activo de criticidad ${a.c} de 5. Intervenir hoy cuesta ${M(a.rep*1e6)}; esperar arriesga ${M(k.esp)}. ${why}`;
  if (k.code === 'P') return `Riesgo moderado: adelantar la mantención preventiva y revisar en 30 días. ${why}`;
  return `Activo estable (${a.ed} de ${a.v} años). Se mantiene el plan preventivo.`;
}

/* ---- capas: toast, cajón, búsqueda ---- */
let tt = 0;
function toast(msg, ok = true) { const t = document.getElementById('toast'); t.innerHTML = `<span class="dot" style="background:${ok ? 'var(--ok)' : 'var(--warn)'};margin:0"></span>${esc(msg)}`; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2800); }
function logIt(txt, s) { S.log.unshift({t:Date.now(), txt, s:s || S.site}); }
function notifs() {
  const L = A.filter((a) => SEV[a.e] >= 2).sort((x, y) => risk(y).r - risk(x).r).map((a) => ({id:a.id, col:EC[a.e], t:`${a.id} · ${a.n}`, d:`${SITE[a.s].corto} · ${a.nota || a.e}`}));
  const q = S.quakes.find((x) => x.m >= 4.5); if (q) L.unshift({id:'TGBT', col:'#FF9F0A', t:`Sismo M${nf(q.m, 1)} a ${q.km} km de Santiago`, d:`USGS · ${ago(q.t)} · revisar estructura, ascensores y tablero general`});
  const h = heat(); if (h != null && h >= 30) L.unshift({id:'CH-1', col:'#FF9F0A', t:`Ola de calor: máxima de ${nf(h)} °C hoy`, d:'Open-Meteo · mayor exigencia para enfriadores y manejadoras'});
  if (S.aq && S.aq.pm2_5 >= 50) L.unshift({id:'RIE-03', col:'#FF9F0A', t:`MP2,5 en ${nf(S.aq.pm2_5)} µg/m³`, d:'Open-Meteo · revisar filtros de manejadoras y riego de áreas verdes'});
  return L;
}
function drawer(kind) {
  const d = document.getElementById('drawer'), L = document.getElementById('dList');
  if (kind === 'bell') { document.getElementById('dTitle').textContent = 'Notificaciones'; L.innerHTML = notifs().map((n) => `<button class="ev2" data-go-asset="${n.id}"><span class="dot" style="background:${n.col};margin-top:6px;flex:none"></span><span><b>${esc(n.t)}</b><small>${esc(n.d)}</small></span></button>`).join(''); }
  else { document.getElementById('dTitle').textContent = 'Actividad'; L.innerHTML = S.log.map((e) => `<div class="ev2"><span class="dot" style="background:var(--teal);margin-top:6px;flex:none"></span><span>${esc(e.txt)}<small>${esc(SITE[e.s].corto)} · ${ago(e.t)}</small></span></div>`).join(''); }
  d.classList.add('open');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (b) { const k = b.dataset.act; if (k === 'close') document.getElementById('drawer').classList.remove('open'); else drawer(k); return; }
  const g = e.target.closest('[data-go-asset]'); if (g) { const a = byId(g.dataset.goAsset); S.site = a.s; S.sel[a.s] = a.id; document.getElementById('drawer').classList.remove('open'); setTab('mide'); return; }
  if (!e.target.closest('.search')) document.getElementById('res').style.display = 'none';
});
const qi = document.getElementById('q'), res = document.getElementById('res');
let hits = [], hi = 0;
qi.addEventListener('input', () => {
  const q = qi.value.trim().toLowerCase(); if (!q) { res.style.display = 'none'; return; }
  hits = A.filter((a) => (a.id + ' ' + a.n + ' ' + a.tipo + ' ' + (a.ub || '') + ' ' + SITE[a.s].corto).toLowerCase().includes(q)).slice(0, 8); hi = 0;
  res.innerHTML = hits.length ? hits.map((a, i) => `<button class="${i === hi ? 'on' : ''}" data-go-asset="${a.id}"><span><b>${esc(a.id)}</b> ${esc(a.n)}<br><small style="color:var(--dim)">${esc(SITE[a.s].corto)}</small></span>${chip(a.e)}</button>`).join('') : '<p class="note" style="padding:8px">Sin resultados.</p>';
  res.style.display = 'block';
});
qi.addEventListener('keydown', (e) => { if (e.key === 'Enter' && hits[hi]) { res.querySelectorAll('button')[hi].click(); qi.value = ''; res.style.display = 'none'; } if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && hits.length) { e.preventDefault(); hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; res.querySelectorAll('button').forEach((x, i) => x.classList.toggle('on', i === hi)); } if (e.key === 'Escape') res.style.display = 'none'; });
document.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); qi.focus(); } });
// Atajos de presentación: 1–4 cambian de módulo; E = edificio, C = comuna (no actúan mientras se escribe ni en el recorrido 3D)
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return;
  if (S.w3 && document.getElementById('w3enter') && /^[wasdWASD]$/.test(e.key)) return;
  const i = '1234'.indexOf(e.key); if (i >= 0 && TABS[i]) { setTab(TABS[i][0]); return; }
  const k = e.key.toLowerCase(); if (k === 'e') setSite('edificio'); else if (k === 'c') setSite('comuna');
});

/* ---- control segmentado ---- */
function seg(name, opts, val) { return `<div class="seg" data-seg="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === val}">${l}</button>`).join('')}<i></i></div>`; }
function segFit(root) { (root || document).querySelectorAll('.seg').forEach((s) => { const b = s.querySelector('[aria-pressed=true]'), i = s.querySelector('i'); if (b && i) { i.style.width = b.offsetWidth + 'px'; i.style.transform = `translateX(${b.offsetLeft}px)`; } }); }
document.addEventListener('click', (e) => {
  const b = e.target.closest('.seg button'); if (!b) return; const s = b.closest('.seg'), v = b.dataset.v;
  s.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); segFit(s.parentElement);
  const n = s.dataset.seg;
  setTimeout(() => { if (n === 'site') setSite(v); if (n === 'red') { S.red = +v; render(); } if (n === 'cam') camView(v); if (n === 'base') setBase(v); if (n === 'w3mode') { if (S.w3setMode) S.w3setMode(v, v === 'walk'); } if (n === 'plan') { S.planMode = v; const ls = document.getElementById('layerSeg'); if (ls) ls.innerHTML = v !== 'osm' ? seg('player', [['ocup','Ocupación'],['temp','Temperatura'],['co2','CO₂']], S.planLayer) : ''; drawPlan(); requestAnimationFrame(() => segFit()); } if (n === 'player') { S.planLayer = v; if (S.planMode === '3d' && S.w3) S.w3.recolor(); else drawPlan(); } if (n === 'camsrc') { S.camsrc = v; drawCams(); } if (n === 'sunday') { S.sun.day = v; S.charts = S.charts.filter((c) => { const id = c.getDom().id; if (id === 'chSun' || id === 'chSunY') { c.dispose(); return false; } return true; }); drawSolar(); sunTick(); } }, 180);
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => segFit());
window.addEventListener('load', () => segFit());
window.addEventListener('resize', () => { segFit(); S.charts.forEach((c) => c.resize()); });

/* ---- navegación ---- */
function setTab(t) { S.tab = t; try { history.replaceState(null, '', '#' + t); } catch (_) {} render(true); }
function setSite(s) { if (S.site === s) return; S.site = s; S.T = {screen:'scan'}; render(true); }
function navs() {
  const ac = notifs().length;
  document.getElementById('navMain').innerHTML = TABS.map(([k, l, , p]) => `<button class="nav" data-tab="${k}" aria-current="${S.tab === k}">${ICON(p)}${l}${k === 'actua' ? `<span class="cnt" style="background:var(--glass3);color:var(--ink)">${S.ots.filter((o) => o.st !== 'cerrada').length}</span>` : ''}</button>`).join('');
  document.getElementById('navSites').innerHTML = Object.entries(SITE).map(([k, s]) => `<button class="nav" data-site="${k}" aria-current="${S.site === k}"><span class="av" style="background:${s.col};width:24px;height:24px;font-size:10px">${s.corto.slice(0,2).toUpperCase()}</span>${s.corto}</button>`).join('');
  document.getElementById('tabbar').innerHTML = TABS.map(([k, , m, p]) => `<button data-tab="${k}" aria-current="${S.tab === k}">${ICON(p)}${m}</button>`).join('');
  document.getElementById('bellCnt').textContent = ac; document.getElementById('bellCnt2').textContent = ac;
}
document.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (t) { setTab(t.dataset.tab); return; } const s = e.target.closest('.nav[data-site]'); if (s) setSite(s.dataset.site); });
function header() {
  const h = new Date().getHours(), sal = h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  document.getElementById('greet').textContent = `${sal}, ${SITE[S.site].cli}`;
  const f = new Intl.DateTimeFormat('es-CL', {weekday:'long', day:'numeric', month:'long'}).format(new Date());
  const wx = S.wx ? ` · <span class="wx">Santiago ${nf(S.wx.current.temperature_2m, 1)} °C${S.aq ? ` · MP2,5 ${nf(S.aq.pm2_5)}` : ''}</span>` : '';
  document.getElementById('sub').innerHTML = `${f.charAt(0).toUpperCase() + f.slice(1)} · <span class="live">En vivo</span>${wx}`;
  document.getElementById('sitebar').innerHTML = `<div class="hd">${seg('site', [['edificio','Edificio Santa Rosa 76'],['comuna','Comuna de Providencia']], S.site)}<span class="note">${S.site === 'edificio' ? 'Cliente privado · Nido Lucía, Av. Santa Rosa 76, Santiago · torre de 19 pisos' : 'Cliente público · espacio público comunal'}</span></div>`;
}
function route() {
  const h = (location.hash || '').slice(1).toLowerCase(), m = h.match(/^tec-(.+)$/);
  if (m) { const a = A.find((x) => x.id.toLowerCase() === m[1]); if (a) { S.site = a.s; S.sel[a.s] = a.id; S.tab = 'actua'; S.T = {screen:'ficha', id:a.id}; } document.body.classList.toggle('solo', window.innerWidth < 600); }
  else { document.body.classList.remove('solo'); if (TABS.some((t) => t[0] === h)) S.tab = h; }
  render(true);
}
window.addEventListener('hashchange', route);
const V = document.getElementById('view');
function teardown() { if (S.w3) { S.w3.dispose(); S.w3 = null; } if (S.map) { try { S.map.remove(); } catch (_) {} S.map = null; } S.charts.forEach((c) => { try { c.dispose(); } catch (_) {} }); S.charts = []; cancelAnimationFrame(S.spin); }
function render(anim) {
  teardown(); navs(); header();
  if (document.body.classList.contains('solo')) { V.innerHTML = `<div id="phone"></div>`; drawPhone(); return; }
  ({mide:viewMide, predice:viewPredice, actua:viewActua, esg:viewEsg})[S.tab]();
  if (anim) V.querySelectorAll('.glass').forEach((g, i) => { g.classList.add('fade'); g.style.animationDelay = Math.min(i, 8) * 40 + 'ms'; });
  requestAnimationFrame(() => segFit());
}
let rt = 0;
function refresh() { clearTimeout(rt); rt = setTimeout(() => { navs(); header(); requestAnimationFrame(() => segFit()); if (S.tab === 'mide' && S.map) { updateMide(); mapData(); } else if (S.tab !== 'actua' && !document.body.classList.contains('solo')) render(); }, 250); }
function select(id) { S.sel[S.site] = id; if (S.tab === 'mide' && document.getElementById('ficha')) { updateMide(); mapData(); if (S.site === 'edificio') flyFloor(); } else render(); }
V.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]'); if (g) { if (g.dataset.sel) S.sel[S.site] = g.dataset.sel; if (g.dataset.go === 'actua') S.T = {screen:'ficha', id:cur().id}; setTab(g.dataset.go); return; }
  const r = e.target.closest('[data-sel]'); if (r) select(r.dataset.sel);
});

/* ---- lecturas en vivo ---- */
const live = {};
function liveOf(a) { if (!live[a.id]) { const h = S.wx ? S.wx.current.temperature_2m : 20; live[a.id] = {t: a.s === 'edificio' ? (a.lv < 0 ? 16 : a.lv > 17 ? 31.5 : 22) + (a.e !== 'Operativo' ? 2.5 : 0) : h + 4, v: a.e === 'Crítico' ? 0 : 40 + (100 - a.q) * 0.5, k: a.kwh / 8760}; } return live[a.id]; }
setInterval(() => {
  S.kw.edificio = Math.max(240, Math.min(390, S.kw.edificio + (Math.random() - .5) * 14)); S.kw.comuna = Math.max(30, Math.min(55, S.kw.comuna + (Math.random() - .5) * 3));
  A.forEach((a) => { const l = liveOf(a); l.t += (Math.random() - .5) * .3; if (a.e !== 'Crítico') l.v = Math.max(5, Math.min(99, l.v + (Math.random() - .5) * 3)); });
  document.querySelectorAll('[data-live]').forEach((el) => { const [id, f] = el.dataset.live.split(':'); if (id === 'kw') el.textContent = nf(S.kw[S.site]) + ' kW'; else { const l = liveOf(byId(id)); el.textContent = f === 't' ? nf(l.t, 1) + ' °C' : f === 'v' ? nf(l.v) + ' %' : nf(l.k * (0.8 + Math.random() * .4), 1) + ' kW'; } });
}, 2500);

/* ---- piezas comunes ---- */
function spark(seed, col) { let v = 50, pts = []; for (let i = 0; i < 16; i++) { v += Math.sin(i * 1.3 + seed) * 7 + Math.cos(i * .7 + seed * 2) * 4; pts.push(v); } const mn = Math.min(...pts), mx = Math.max(...pts); const d = pts.map((p, i) => `${(i / 15 * 100).toFixed(1)},${(30 - (p - mn) / (mx - mn || 1) * 26 - 2).toFixed(1)}`).join(' '); return `<svg class="spark" viewBox="0 0 100 32" preserveAspectRatio="none"><polyline points="${d}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/><polyline points="0,32 ${d} 100,32" fill="${col}" opacity=".12" stroke="none"/></svg>`; }
function kpi(l, v, d, bad, seed, col) { return `<div class="kpi glass"><div class="l"><span>${l}</span>${d ? `<span class="d ${bad ? 'bad' : ''}">${d}</span>` : ''}</div><b>${v}</b>${spark(seed, col)}</div>`; }
function ring(pct, label, col) { const R = 70, C = 2 * Math.PI * R; return `<div class="ring"><svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="${R}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="14"/><circle cx="85" cy="85" r="${R}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C * Math.max(0, pct) / 100).toFixed(1)} ${C.toFixed(1)}" style="filter:drop-shadow(0 0 8px ${col})"/></svg><div class="c"><div><b>${nf(pct)} %</b><br><span>${label}</span></div></div></div>`; }
function ficha(a) {
  const k = risk(a), venc = k.dv < 0, l = liveOf(a);
  return `<div class="kick">${esc(a.tipo)} · ${esc(ubTxt(a))}</div><div class="ttl">${esc(a.id)} · ${esc(a.n)}</div>${chip(a.e)}
  ${a.nota ? `<div class="alert ${a.e === 'Crítico' ? 'crit' : a.e === 'Operativo' ? 'okk' : ''}">${esc(a.nota)}</div>` : ''}
  <div class="sens"><div>${a.s === 'edificio' ? 'Temperatura' : 'Temp. tablero'}<b data-live="${a.id}:t">${nf(l.t, 1)} °C</b></div><div>${a.tipo === 'Luminaria' ? 'Flujo' : 'Carga'}<b data-live="${a.id}:v">${nf(l.v)} %</b></div><div>Potencia<b data-live="${a.id}:k">${nf(l.k, 1)} kW</b></div></div>
  <dl class="facts">
    <dt>Condición</dt><dd>${a.q} %<div class="meter"><i style="width:${a.q}%;background:${a.q < 40 ? 'var(--bad)' : a.q < 65 ? 'var(--warn)' : 'var(--ok)'}"></i></div></dd>
    <dt>Criticidad</dt><dd>${'●'.repeat(a.c)}<span style="opacity:.25">${'●'.repeat(5 - a.c)}</span></dd>
    <dt>Edad</dt><dd>${a.ed} de ${a.v} años de vida útil</dd>
    <dt>Identidad NFC</dt><dd>ATL-${esc(a.id)}</dd>
    ${a.la ? `<dt>Coordenadas</dt><dd>${a.la.toFixed(5)}, ${a.lo.toFixed(5)}${a.osm ? ` · nodo OSM ${a.osm}` : ''}</dd>` : ''}
    <dt>Próxima mantención</dt><dd class="${venc ? 'out' : ''}">${fd(a.p)}${venc ? ` · vencida hace ${-k.dv} días` : ''}</dd>
    <dt>Mantención anual</dt><dd>${M(a.an*1e6)}</dd>
    <dt>Riesgo Atlas</dt><dd><b>${k.r}</b> de 100 · <span class="rec ${k.code}">${esc(k.rec)}</span></dd>
  </dl>
  <div class="btns"><button class="pill pri" data-go="predice">Ver predicción</button><button class="pill" data-go="actua">Abrir en el teléfono</button></div>`;
}
function invRows() { const a = cur(); return site().slice().sort((x, y) => risk(y).r - risk(x).r).map((x) => { const k = risk(x); return `<tr data-sel="${esc(x.id)}" class="${x.id === a.id ? 'sel' : ''}"><td><b>${esc(x.id)}</b></td><td>${esc(x.n)}</td><td>${esc(x.tipo)}</td><td>${chip(x.e)}</td><td class="n">${x.q} %</td><td class="n"><b>${k.r}</b></td><td class="${k.dv < 0 ? 'out' : ''}">${fd(x.p)}</td></tr>`; }).join(''); }
function hasGL() { try { const c = document.createElement('canvas'); return !!(window.maplibregl && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (_) { return false; } }

/* ================= MIDE ================= */
function viewMide() {
  const rows = site(), al = rows.filter((a) => SEV[a.e] >= 2), venc = rows.filter((a) => dias(a.p) < 0), ab = S.ots.filter((o) => o.st !== 'cerrada' && byId(o.a).s === S.site);
  const ed = S.site === 'edificio', worst = rows.slice().sort((x, y) => risk(y).r - risk(x).r)[0];
  const salud = Math.round(rows.reduce((s, x) => s + x.q * x.c, 0) / rows.reduce((s, x) => s + x.c, 0));
  V.innerHTML = `
  <section class="hero glass"><div>
    <span class="badge"><span class="dot" style="background:var(--bad);margin:0"></span>${al.length} activos piden atención</span>
    <h2>Una semana <em>${al.length > 5 ? 'exigente' : 'decisiva'}</em> para ${ed ? 'la torre' : 'la comuna'}</h2>
    <p>${esc(worst.id)} encabeza el riesgo: ${esc(worst.nota || worst.n)} ${ed ? 'Gemelo digital georreferenciado de la torre recibida el 6 de noviembre de 2026.' : 'Inventario georreferenciado sobre el límite comunal oficial.'}</p>
    <div class="stats"><div><b data-live="kw:">${nf(S.kw[S.site])} kW</b><span>demanda ahora</span></div><div><b>${rows.length}</b><span>activos Atlas</span></div><div><b id="hs3">${ed ? (S.wx ? nf(heat()) + ' °C' : '—') : (S.osm ? nf(S.osm.sem.length) : '—')}</b><span>${ed ? 'máxima de hoy (Open-Meteo)' : 'semáforos reales en OSM'}</span></div></div>
    <div class="btns" style="margin-top:0"><button class="pill pri" data-sel="${worst.id}" data-go="predice">Ver el más urgente</button><button class="pill" data-go="actua">Crear orden de trabajo</button></div>
  </div>${ring(salud, 'salud del portafolio', salud < 60 ? '#FF9F0A' : '#30D158')}</section>
  <section class="kpis">
    ${kpi('Activos Atlas', rows.length, '', false, 1, '#64A8FF')}
    ${kpi('Con alerta o falla', al.length, `${al.length} hoy`, true, 2, '#FF453A')}
    ${kpi('Mantenciones vencidas', venc.length, 'revisar', true, 3, '#FF9F0A')}
    ${kpi('Órdenes abiertas', ab.length, '', false, 4, '#40C8B0')}
  </section>
  <section class="grid2">
    <div class="card glass"><div class="hd"><div><h2>${ed ? 'Gemelo digital georreferenciado' : 'Mapa de activos de Providencia'}</h2><p class="note">${ed ? 'Huella real de OpenStreetMap extruida por piso · toca un piso' : 'Límite comunal oficial · escala métrica · toca un activo'}</p></div>
      ${ed ? `<div class="tools">${seg('cam', [['3d','3D'],['planta','Cenital']], '3d')}<label class="switch"><input type="checkbox" id="auto" ${S.auto ? 'checked' : ''}>Girar</label></div>` : ''}</div>
      <div style="margin-top:10px;overflow-x:auto">${seg('base', BASES, S.base)}</div>
      <div class="map" id="map"><div class="mapfb" id="mapfb">Cargando mapa…</div><div class="ifr" id="ifr" hidden></div><div class="ovl br"><div class="dialbox glass"><div class="dial" id="dial" title="Arrastra para girar 360°"><i id="needle"></i><b>N</b></div><div class="dialbtn"><button class="pill sm" data-rot="-45" aria-label="Girar a la izquierda">⟲</button><button class="pill sm" data-rot="0" aria-label="Norte arriba">N</button><button class="pill sm" data-rot="45" aria-label="Girar a la derecha">⟳</button></div>${ed ? `<label class="switch" style="font-size:12px"><input type="checkbox" id="orbit" ${S.orbit ? 'checked' : ''} style="transform:scale(.8);margin:-3px -4px">Orbitar con la mano</label>` : '<span class="note" style="margin:0;font-size:11.5px">Recorrido limitado a Providencia</span>'}</div></div>
        ${ed ? `<div class="ovl bl"><div class="glass legend">${Object.keys(EC).map((e) => `<span><i class="dot" style="background:${EC[e]}"></i>${e}</span>`).join('')}</div></div>` :
        `<div class="ovl tl"><div class="glass" style="display:flex;flex-direction:column;gap:8px">${[['atlas','Activos Atlas'],['sem','Semáforos OSM'],['lum','Luminarias OSM'],['cam','Cámaras OSM (ubicación)'],['lim','Límite comunal']].map(([k, l]) => `<label class="switch" style="font-size:12.5px"><input type="checkbox" data-layer="${k}" ${S.layers[k] ? 'checked' : ''} style="transform:scale(.8);margin:-3px -4px">${l}</label>`).join('')}</div></div>`}
      </div>
      <div class="btns" id="extLinks">${extLinks()}</div>
      <p class="sample">${ed ? 'Volumen por piso sobre la huella real; colores según el estado de los equipos de cada nivel. La distribución interior se completa con los planos del propietario o un levantamiento LiDAR.' : 'Semáforos, luminarias y cámaras: ubicación real desde OpenStreetMap. Su estado operativo es simulado: la UOCT y el municipio no publican una API abierta.'}</p></div>
    <aside class="card glass" id="ficha">${ficha(cur())}</aside>
  </section>
  <section class="grid2b">
    ${ed ? `<div class="card glass" id="solar" style="grid-column:1/-1"></div>` : ''}
    ${ed ? `<div class="card glass" style="grid-column:1/-1"><div class="hd"><div><h2 id="planT">Planta</h2><p class="note" id="planN">Plano de arquitectura real a escala</p></div><div class="tools">${seg('plan', [['real','Plano'],['3d','Recorrido 3D'],['osm','Huella OSM']], S.planMode)}<span id="layerSeg">${S.planMode !== 'osm' ? seg('player', [['ocup','Ocupación'],['temp','Temperatura'],['co2','CO₂']], S.planLayer) : ''}</span></div></div><div class="plangrid"><div class="plan" id="plan"></div><div id="roomInfo"></div></div></div>` : ''}
    <div class="card glass" id="camcard" style="grid-column:1/-1"><div class="hd"><div><h2>Cámaras</h2><p class="note">Cámaras cercanas al activo seleccionado</p></div>${seg('camsrc', [['osm','Cámaras OSM'],['windy','Webcams en vivo (Windy)']], S.camsrc)}</div><div id="camBody"></div></div>
    <div class="card glass"><h2>Fuentes de datos conectadas</h2><p class="note">Datos abiertos que Atlas consulta en vivo desde el navegador</p><div class="src" id="srcs">${srcHTML()}</div></div>
  </section>
  <section class="card glass"><div class="hd"><div><h2>Inventario</h2><p class="note">Ordenado por riesgo Atlas · en rojo, mantenciones vencidas</p></div><span class="note">Ctrl+K para buscar</span></div>
    <div class="scroll"><table><thead><tr><th>Activo</th><th>Descripción</th><th>Tipo</th><th>Estado</th><th class="n">Condición</th><th class="n">Riesgo</th><th>Próx. mantención</th></tr></thead><tbody id="inv">${invRows()}</tbody></table></div></section>`;
  const au = document.getElementById('auto'); if (au) au.addEventListener('change', () => { S.auto = au.checked; if (S.auto) spin(); });
  V.querySelectorAll('[data-layer]').forEach((c) => c.addEventListener('change', () => { S.layers[c.dataset.layer] = c.checked; layerVis(); }));
  if (ed) { drawPlan(); drawSolar(); }
  drawCams();
  initMap();
  const ob = document.getElementById('orbit'); if (ob) ob.addEventListener('change', () => { S.orbit = ob.checked; if (S.map) { if (S.orbit) S.map.dragPan.disable(); else S.map.dragPan.enable(); } toast(S.orbit ? 'Arrastra para orbitar alrededor de la torre' : 'Arrastre libre dentro del entorno de la torre'); });
  V.querySelectorAll('[data-rot]').forEach((b) => b.addEventListener('click', () => { const m = S.map; if (!m) return; const d = +b.dataset.rot; S.auto = false; const au = document.getElementById('auto'); if (au) au.checked = false; m.easeTo({bearing: d === 0 ? 0 : m.getBearing() + d, duration:600}); }));
  dialInit();
}
function updateMide() {
  const h3 = document.getElementById('hs3'); if (h3) h3.textContent = S.site === 'edificio' ? (S.wx ? nf(heat()) + ' °C' : '—') : (S.osm ? nf(S.osm.sem.length) : '—');
  const f = document.getElementById('ficha'); if (f) f.innerHTML = ficha(cur());
  const t = document.getElementById('inv'); if (t) t.innerHTML = invRows();
  const s = document.getElementById('srcs'); if (s) s.innerHTML = srcHTML();
  if (S.site === 'edificio') drawPlan();
  const el = document.getElementById('extLinks'); if (el) el.innerHTML = extLinks();
  drawCams();
  if (S.base === 'sv' || S.base === 'gm') showIframe(S.base);
}

/* ---- mapa (MapLibre + OpenFreeMap) ---- */
function levelState(n) { const as = A.filter((a) => a.s === 'edificio' && a.lv === n); const rs = REC.filter((r) => r.nivel === n); let w = 'Operativo'; as.forEach((a) => { if (SEV[a.e] > SEV[w]) w = a.e; }); rs.forEach((r) => { if (SEV[r.estado] > SEV[w]) w = r.estado; }); return w; }
function floorsGeo() {
  const g = footprint(), c = [g.reduce((s, p) => s + p[0], 0) / g.length, g.reduce((s, p) => s + p[1], 0) / g.length];
  const ring = g.map((p) => [c[0] + (p[0] - c[0]) * 1.04, c[1] + (p[1] - c[1]) * 1.04]);
  const sel = cur(), FH = 3.5, feats = [];
  for (let n = 1; n <= 19; n++) { const st = levelState(n); feats.push({type:'Feature', properties:{n, st, col: st === 'Operativo' ? '#7fb9e6' : EC[st], b:(n - 1) * FH, h:(n - 1) * FH + FH - 0.45, sel: sel.lv === n || (sel.d0 != null && n >= Math.max(1, sel.d0) && n <= sel.d1) || (sel.lv < 0 && n === 1) ? 1 : 0}, geometry:{type:'Polygon', coordinates:[ring]}}); }
  return {type:'FeatureCollection', features:feats};
}
function comunaGeo() {
  const feats = site().filter((a) => a.la).map((a) => ({type:'Feature', properties:{id:a.id, col:EC[a.e], sel:a.id === cur().id ? 1 : 0, n:a.n, e:a.e}, geometry:{type:'Point', coordinates:[a.lo, a.la]}}));
  return {type:'FeatureCollection', features:feats};
}
function osmGeo(kind) {
  if (!S.osm) return {type:'FeatureCollection', features:[]};
  const used = new Set(A.map((a) => a.osm).filter(Boolean));
  return {type:'FeatureCollection', features:S.osm[kind].filter((n) => !used.has(n.id)).map((n) => { const h = hash(n.id); const st = kind === 'cam' ? 'Ubicación' : h < 0.93 ? 'Operativo' : h < 0.975 ? 'Falla' : 'Sin comunicación'; return {type:'Feature', properties:{id:n.id, st, col: kind === 'cam' ? '#64A8FF' : st === 'Operativo' ? '#30D158' : st === 'Falla' ? '#FF453A' : '#98989D', k:kind}, geometry:{type:'Point', coordinates:[n.lon, n.lat]}}; })};
}
function initMap() {
  const el = document.getElementById('map'), fb = document.getElementById('mapfb');
  if (!hasGL()) { fb.innerHTML = 'Este navegador no puede dibujar el mapa 3D (WebGL desactivado).'; srcSet('tiles', 'err', 'WebGL no disponible'); return; }
  const ed = S.site === 'edificio';
  let map;
  try { map = new maplibregl.Map({container:el, style:styleFor(S.base === 'sv' || S.base === 'gm' ? 'dark' : S.base), center: ed ? [TOWER.lon, TOWER.lat] : [PROV.lon, PROV.lat], zoom: ed ? 17.2 : 13.4, pitch: ed ? 60 : 0, bearing: ed ? -28 : 0, maxPitch:75, attributionControl:{compact:true}}); }
  catch (e) { fb.innerHTML = 'No se pudo iniciar el mapa.'; return; }
  S.map = map; window.__map = map;
  if (ed) { map.setMaxBounds([[TOWER.lon - 0.0065, TOWER.lat - 0.0055], [TOWER.lon + 0.0065, TOWER.lat + 0.0055]]); map.setMinZoom(15.6); orbitInit(map); }
  else { map.setMaxBounds(PROV_BB); map.setMinZoom(12.4); }
  map.on('rotate', needle);
  map.addControl(new maplibregl.NavigationControl({visualizePitch:true}), 'top-right');
  map.addControl(new maplibregl.ScaleControl({unit:'metric', maxWidth:120}), 'bottom-right');
  let ok = false; const to = setTimeout(() => { if (!ok) { fb.innerHTML = 'El mapa base no respondió. Revisa la conexión a internet: el mapa en vivo solo funciona en la versión publicada (GitHub Pages).'; srcSet('tiles', 'err', 'Sin respuesta del servidor de teselas'); } }, 25000);
  map.on('error', () => { if (!ok) srcSet('tiles', 'load', 'Reintentando teselas…'); });
  map.on('load', () => { ok = true; clearTimeout(to); const f2 = document.getElementById('mapfb'); if (f2) f2.remove(); srcSet('tiles', 'ok', 'OpenFreeMap, Esri World Imagery, AWS Terrain y OpenStreetMap'); if (S.base === 'sv' || S.base === 'gm') showIframe(S.base); });
  map.on('style.load', () => { try { addOverlays(map, ed); } catch (e) { console.error('overlays', e); } });
}
function addOverlays(map, ed) {
    if (S.base === 'relieve') { try { if (!map.getSource('dem')) map.addSource('dem', {type:'raster-dem', tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], tileSize:256, encoding:'terrarium', maxzoom:14, attribution:'Relieve: Mapzen Terrain Tiles (AWS)'}); map.addLayer({id:'hill', type:'hillshade', source:'dem', paint:{'hillshade-exaggeration':0.5}}); map.setTerrain({source:'dem', exaggeration:1.5}); } catch (_) {} } else { try { map.setTerrain(null); } catch (_) {} }
    const hasExt = map.getStyle().layers.some((l) => l.type === 'fill-extrusion');
    const firstSym = (map.getStyle().layers.find((l) => l.type === 'symbol') || {}).id;
    if (!hasExt) map.addLayer({id:'b3d', type:'fill-extrusion', source:'openmaptiles', 'source-layer':'building', minzoom:14, paint:{'fill-extrusion-color':S.base === 'sat' ? '#d9e2ef' : '#1f2b40', 'fill-extrusion-height':['coalesce', ['get', 'render_height'], 8], 'fill-extrusion-base':['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity':S.base === 'sat' ? 0.35 : 0.85}}, firstSym);
    if (ed) {
      map.addSource('shadow', {type:'geojson', data:shadowGeo()});
      map.addLayer({id:'shadow', type:'fill', source:'shadow', paint:{'fill-color':'#000', 'fill-opacity':0.45}});
      map.addSource('floors', {type:'geojson', data:floorsGeo()});
      map.addLayer({id:'floors', type:'fill-extrusion', source:'floors', filter:['==', ['get', 'sel'], 0], paint:{'fill-extrusion-color':['get', 'col'], 'fill-extrusion-height':['get', 'h'], 'fill-extrusion-base':['get', 'b'], 'fill-extrusion-opacity':0.62}});
      map.addLayer({id:'floors-sel', type:'fill-extrusion', source:'floors', filter:['==', ['get', 'sel'], 1], paint:{'fill-extrusion-color':['get', 'col'], 'fill-extrusion-height':['get', 'h'], 'fill-extrusion-base':['get', 'b'], 'fill-extrusion-opacity':0.95}});
      const pop = new maplibregl.Popup({closeButton:false, closeOnClick:false, offset:8});
      ['floors', 'floors-sel'].forEach((id) => {
        onOnce(map, 'mousemove', id, (e) => { map.getCanvas().style.cursor = 'pointer'; const p = e.features[0].properties, as = A.filter((a) => a.s === 'edificio' && a.lv === p.n); pop.setLngLat(e.lngLat).setHTML(`<b>Piso ${p.n}</b> · ${esc(p.st)}<br><span style="color:var(--mut)">${as.length ? as.map((a) => esc(a.id)).join(', ') : 'Sin equipos registrados'}</span>`).addTo(map); });
        onOnce(map, 'mouseleave', id, () => { map.getCanvas().style.cursor = ''; pop.remove(); });
        onOnce(map, 'click', id, (e) => { const n = e.features[0].properties.n, as = A.filter((a) => a.s === 'edificio' && a.lv === n).sort((x, y) => risk(y).r - risk(x).r); if (as[0]) select(as[0].id); else { S.planLv = n; drawPlan(); toast(`Piso ${n}: sin equipos registrados`, false); } });
      });
      setTimeout(sunTick, 50);
      onOnce(map, 'dragstart', null, () => { S.auto = false; const au = document.getElementById('auto'); if (au) au.checked = false; });
      spin();
    } else {
      map.addSource('lim', {type:'geojson', data:{type:'Feature', geometry:{type:'MultiLineString', coordinates:S.osm ? S.osm.lines : []}}});
      map.addLayer({id:'lim-glow', type:'line', source:'lim', paint:{'line-color':'#F28C4E', 'line-width':8, 'line-opacity':0.25, 'line-blur':6}});
      map.addLayer({id:'lim', type:'line', source:'lim', paint:{'line-color':'#F28C4E', 'line-width':2, 'line-dasharray':[2, 1]}});
      ['sem', 'lum', 'cam'].forEach((k) => { map.addSource('o-' + k, {type:'geojson', data:osmGeo(k)}); map.addLayer({id:'o-' + k, type:'circle', source:'o-' + k, paint:{'circle-radius':['interpolate', ['linear'], ['zoom'], 12, k === 'lum' ? 1.4 : 2.2, 17, k === 'lum' ? 4 : 6], 'circle-color':['get', 'col'], 'circle-opacity':0.8, 'circle-stroke-color':'#0a1220', 'circle-stroke-width':0.6}}); });
      map.addSource('atlas', {type:'geojson', data:comunaGeo()});
      map.addLayer({id:'atlas-glow', type:'circle', source:'atlas', paint:{'circle-radius':['case', ['==', ['get', 'sel'], 1], 26, 16], 'circle-color':['get', 'col'], 'circle-opacity':0.28, 'circle-blur':0.8}});
      map.addLayer({id:'atlas', type:'circle', source:'atlas', paint:{'circle-radius':['case', ['==', ['get', 'sel'], 1], 10, 7], 'circle-color':['get', 'col'], 'circle-stroke-color':['case', ['==', ['get', 'sel'], 1], '#ffffff', '#0a1220'], 'circle-stroke-width':['case', ['==', ['get', 'sel'], 1], 3, 1.5]}});
      map.addLayer({id:'atlas-lbl', type:'symbol', source:'atlas', filter:['==', ['get', 'sel'], 1], layout:{'text-field':['get', 'id'], 'text-offset':[0, -1.6], 'text-size':12, 'text-font':['Noto Sans Bold']}, paint:{'text-color':'#ffffff', 'text-halo-color':'#0a1220', 'text-halo-width':2}});
      const pop = new maplibregl.Popup({closeButton:false, offset:10});
      onOnce(map, 'click', 'atlas', (e) => select(e.features[0].properties.id));
      ['o-sem', 'o-lum', 'o-cam'].forEach((id) => onOnce(map, 'click', id, (e) => { const p = e.features[0].properties; if (p.k === 'cam') { camViewer(p.id); } pop.setLngLat(e.lngLat).setHTML(`<b>${p.k === 'sem' ? 'Semáforo' : p.k === 'lum' ? 'Luminaria' : 'Cámara'} OSM</b> · nodo ${p.id}<br>${p.k === 'cam' ? 'Solo ubicación: sin acceso a video' : `Estado: ${esc(p.st)} <span style="color:var(--dim)">(simulado)</span>`}<br><a href="https://www.openstreetmap.org/node/${p.id}" target="_blank" rel="noopener" style="color:var(--acc)">Ver en OpenStreetMap</a>`).addTo(map); }));
      ['atlas', 'o-sem', 'o-lum', 'o-cam'].forEach((id) => { onOnce(map, 'mouseenter', id, () => { map.getCanvas().style.cursor = 'pointer'; }); onOnce(map, 'mouseleave', id, () => { map.getCanvas().style.cursor = ''; }); });
      layerVis();
    }
}

const onOnce = (map, ev, layer, fn) => { map.__k = map.__k || {}; const k = ev + '|' + layer; if (map.__k[k]) return; map.__k[k] = 1; if (layer) map.on(ev, layer, fn); else map.on(ev, fn); };
function focusLL() { const a = cur(); if (S.site === 'comuna' && a.la) return {lat:a.la, lon:a.lo, h:0}; return {lat:-33.44475, lon:-70.64560, h:95}; }
function svURL(lat, lon, h) { return `https://www.google.com/maps?layer=c&cbll=${lat.toFixed(6)},${lon.toFixed(6)}&cbp=12,${Math.round(h || 0)},0,0,0&output=svembed`; }
function gmURL(lat, lon) { return `https://maps.google.com/maps?q=${lat.toFixed(6)},${lon.toFixed(6)}&t=k&z=19&output=embed`; }
function extLinks() { const f = focusLL(); return `<a class="pill sm" href="https://earth.google.com/web/@${f.lat},${f.lon},560a,450d,35y,${f.h}h,65t,0r" target="_blank" rel="noopener">Google Earth 3D ↗</a><a class="pill sm" href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${f.lat},${f.lon}&heading=${f.h}" target="_blank" rel="noopener">Street View ↗</a><a class="pill sm" href="https://www.openstreetmap.org/#map=19/${f.lat}/${f.lon}" target="_blank" rel="noopener">OpenStreetMap ↗</a><a class="pill sm" href="https://www.mapillary.com/app/?lat=${f.lat}&lng=${f.lon}&z=18" target="_blank" rel="noopener">Mapillary ↗</a>`; }
function showIframe(b) { const box = document.getElementById('ifr'); if (!box) return; const f = focusLL(); box.hidden = false; box.innerHTML = `<iframe title="${b === 'sv' ? 'Google Street View' : 'Google Maps satelital'}" src="${b === 'sv' ? svURL(f.lat, f.lon, f.h) : gmURL(f.lat, f.lon)}" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe><span class="ifr-tag glass">${b === 'sv' ? 'Google Street View · imagen a nivel de calle' : 'Google Maps · vista satelital'} · ${esc(cur().id)}</span>`; }
function setBase(b) {
  S.base = b; const box = document.getElementById('ifr');
  if (b === 'sv' || b === 'gm') { showIframe(b); return; }
  if (box) { box.hidden = true; box.innerHTML = ''; }
  if (S.map) { S.map.setStyle(styleFor(b), {diff:false}); if (S.site === 'edificio') S.map.easeTo({pitch: b === 'relieve' ? 65 : 60, duration:800}); }
  toast(`Mapa base: ${(BASES.find((x) => x[0] === b) || [, b])[1]}`);
}
/* ---- cámaras ---- */
function camList() {
  if (!S.osm || !S.osm.cam) return [];
  const f = focusLL();
  return S.osm.cam.map((c) => ({c, d:hav(f.lat, f.lon, c.lat, c.lon)})).sort((x, y) => x.d - y.d).slice(0, 6);
}
function camDir(c) { const t = c.tags || {}; const v = parseFloat(t['camera:direction'] || t.direction || t['surveillance:direction']); return isNaN(v) ? null : v; }
function camViewer(id) {
  const c = S.osm && S.osm.cam.find((x) => x.id == id); if (!c) return;
  S.camsrc = 'osm'; drawCams(id);
  const v = document.getElementById('camView'); if (v) v.scrollIntoView({behavior:'smooth', block:'center'});
}
function drawCams(openId) {
  const el = document.getElementById('camBody'); if (!el) return;
  if (S.camsrc === 'windy') { drawWindy(el); return; }
  const L = camList();
  if (!S.osm) { el.innerHTML = '<p class="note">Cargando cámaras desde OpenStreetMap…</p>'; return; }
  const pickId = openId || (L[0] && L[0].c.id), pc = L.find((x) => x.c.id == pickId) || (S.osm.cam.find((x) => x.id == pickId) ? {c:S.osm.cam.find((x) => x.id == pickId), d:0} : null);
  const dir = pc ? camDir(pc.c) : null;
  const kind = (t) => t['surveillance:type'] === 'ALPR' ? ['Lector de patentes', '#F28C4E'] : (t.surveillance === 'traffic' || t['surveillance:zone'] === 'traffic') ? ['Cámara de tránsito', '#FFC79E'] : ['Cámara de vigilancia', '#64A8FF'];
  const camIco = '<path d="M4 7h11l3 3v4l-3 3H4z"/><circle cx="9.5" cy="12" r="2.5"/><path d="M18 10l3-2v8l-3-2"/>';
  el.innerHTML = `<div class="camgrid"><div class="camlist">${L.map(({c, d}) => { const t = c.tags || {}, k = kind(t), dr = camDir(c); return `<button class="camrow ${c.id == pickId ? 'on' : ''}" data-cam="${c.id}"><span class="cico" style="--c:${k[1]}">${ICON(camIco)}</span><span class="ctx"><b>${k[0]}</b><small>${nf(d)} m · nodo ${c.id}${t.operator ? ' · ' + esc(t.operator) : ''}</small></span><span class="cdir" title="${dr != null ? 'Mira a ' + nf(dr) + '°' : 'Orientación no mapeada'}">${dr != null ? `<svg viewBox="0 0 24 24" style="transform:rotate(${dr}deg)"><path d="M12 3l5 14-5-3-5 3z" fill="currentColor"/></svg>` : '·'}</span></button>`; }).join('') || '<p class="note">No hay cámaras mapeadas cerca de este activo.</p>'}</div>
    <div class="camview" id="camView">${pc ? `<iframe title="Vista de la cámara" src="${svURL(pc.c.lat, pc.c.lon, dir != null ? dir : 0)}" loading="lazy" allowfullscreen></iframe><span class="ifr-tag glass"><span class="live" style="margin-right:6px">${esc(kind(pc.c.tags || {})[0])}</span>&nbsp;· ${dir != null ? 'mirando a ' + nf(dir) + '°' : 'orientación no mapeada'} · Street View</span>` : ''}</div></div>
    <p class="sample">Las cámaras municipales (central 1414) y las de la UOCT no publican video: es circuito cerrado protegido por la Ley 19.628. Atlas muestra la ubicación real mapeada en OpenStreetMap y la escena a nivel de calle en esa posición; el conector de video queda listo para un convenio en el piloto.</p>`;
  el.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => drawCams(b.dataset.cam)));
}
async function drawWindy(el) {
  if (!S.windyKey) {
    el.innerHTML = `<div class="pcard" style="display:flex;flex-direction:column;gap:10px"><b>Conectar webcams públicas en vivo</b><p class="note" style="margin:0">Windy Webcams API entrega cámaras públicas georreferenciadas con imagen actualizada y reproductor. Crea una clave gratuita en <a href="https://api.windy.com/keys" target="_blank" rel="noopener" style="color:var(--acc)">api.windy.com/keys</a> (producto "Webcams") y pégala aquí. Se guarda solo en este navegador.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><input id="wkey" type="password" placeholder="Clave de Windy Webcams API" autocomplete="off" style="flex:1;min-width:200px;height:42px;border-radius:12px;border:1px solid var(--stroke);background:rgba(0,0,0,.25);padding:0 12px;font-size:15px"><button class="pill pri" id="wsave">Conectar</button></div></div>`;
    document.getElementById('wsave').addEventListener('click', () => { const v = document.getElementById('wkey').value.trim(); if (!v) return; S.windyKey = v; store.set('atlas-windy', v); drawWindy(el); });
    return;
  }
  el.innerHTML = '<p class="note">Consultando Windy Webcams API…</p>';
  try {
    const f = focusLL();
    const r = await fetch(`https://api.windy.com/webcams/api/v3/webcams?nearby=${f.lat},${f.lon},40&limit=12&include=images,location,player`, {headers:{'x-windy-api-key':S.windyKey}});
    if (r.status === 401 || r.status === 403) throw new Error('clave');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(), W = j.webcams || [];
    srcSet('cams', 'ok', `${W.length} webcams públicas a menos de 40 km`);
    if (!W.length) { el.innerHTML = '<p class="note">Windy no tiene webcams públicas activas cerca de este punto.</p>'; return; }
    const first = W[0];
    const player = (w) => (w.player && (w.player.live || w.player.day)) || '';
    el.innerHTML = `<div class="camgrid"><div class="camlist">${W.map((w, i) => `<button class="pick ${i === 0 ? 'on' : ''}" data-w="${i}"><span style="display:flex;gap:10px;align-items:center">${w.images && w.images.current ? `<img src="${esc(w.images.current.thumbnail || w.images.current.preview)}" alt="" style="width:64px;height:40px;object-fit:cover;border-radius:8px">` : ''}<span><b>${esc(w.title)}</b><br><span class="note">${esc((w.location || {}).city || '')} · ${nf(hav(f.lat, f.lon, w.location.latitude, w.location.longitude) / 1000, 1)} km</span></span></span></button>`).join('')}</div>
      <div class="camview" id="camView"><iframe title="Webcam en vivo" src="${esc(player(first))}" allowfullscreen></iframe><span class="ifr-tag glass"><span class="live" style="margin-right:4px"></span>${esc(first.title)} · Windy</span></div></div>
      <p class="sample">Webcams públicas de Windy.com; cada una con su propietario y licencia. <button class="pill sm" id="wforget" style="margin-left:6px">Quitar clave</button></p>`;
    el.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => { const w = W[+b.dataset.w]; el.querySelectorAll('[data-w]').forEach((x) => x.classList.toggle('on', x === b)); document.getElementById('camView').innerHTML = `<iframe title="Webcam en vivo" src="${esc(player(w))}" allowfullscreen></iframe><span class="ifr-tag glass"><span class="live" style="margin-right:4px"></span>${esc(w.title)} · Windy</span>`; }));
    document.getElementById('wforget').addEventListener('click', () => { S.windyKey = ''; store.set('atlas-windy', ''); drawWindy(el); });
  } catch (e) {
    srcSet('cams', 'err', e.message === 'clave' ? 'Clave de Windy rechazada' : 'Windy no respondió');
    el.innerHTML = `<p class="note">${e.message === 'clave' ? 'Windy rechazó la clave.' : 'No se pudo conectar con Windy (' + esc(e.message) + ').'} <button class="pill sm" id="wforget">Cambiar clave</button></p>`;
    document.getElementById('wforget').addEventListener('click', () => { S.windyKey = ''; store.set('atlas-windy', ''); drawWindy(el); });
  }
}

/* ---- control de giro 360° y órbita ---- */
function needle() { const n = document.getElementById('needle'); if (n && S.map) n.style.transform = `rotate(${-S.map.getBearing()}deg)`; const d = document.getElementById('dial'); if (d && S.map) d.querySelector('b').style.transform = `rotate(${-S.map.getBearing()}deg)`; }
function dialInit() {
  const d = document.getElementById('dial'); if (!d) return; let on = false;
  const ang = (e) => { const r = d.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360; };
  d.addEventListener('pointerdown', (e) => { on = true; d.setPointerCapture(e.pointerId); S.auto = false; const au = document.getElementById('auto'); if (au) au.checked = false; if (S.map) S.map.setBearing(-ang(e)); e.preventDefault(); });
  d.addEventListener('pointermove', (e) => { if (on && S.map) S.map.setBearing(-ang(e)); });
  d.addEventListener('pointerup', () => { on = false; });
}
function orbitInit(map) {
  if (S.orbit) map.dragPan.disable();
  const c = map.getCanvasContainer(); let st = null;
  c.addEventListener('pointerdown', (e) => { if (!S.orbit || e.button !== 0) return; st = {x:e.clientX, y:e.clientY, b:map.getBearing(), p:map.getPitch()}; });
  window.addEventListener('pointermove', (e) => { if (!st || !S.orbit) return; const dx = e.clientX - st.x, dy = e.clientY - st.y; if (Math.abs(dx) + Math.abs(dy) < 3) return; S.auto = false; const au = document.getElementById('auto'); if (au) au.checked = false; map.jumpTo({center:[TOWER.lon, TOWER.lat], bearing:st.b - dx * 0.45, pitch:Math.max(0, Math.min(75, st.p - dy * 0.3))}); });
  window.addEventListener('pointerup', () => { st = null; });
}

/* ---- asoleamiento: posición solar, sombra y carga de clima ---- */
function sunPos(date, lat, lon) {
  const rad = Math.PI / 180, d = date.valueOf() / 864e5 - 0.5 + 2440588 - 2451545, e = rad * 23.4397;
  const M = rad * (357.5291 + 0.98560028 * d), C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)), L = M + C + rad * 102.9372 + Math.PI;
  const dec = Math.asin(Math.sin(L) * Math.sin(e)), ra = Math.atan2(Math.sin(L) * Math.cos(e), Math.cos(L)), phi = rad * lat, H = rad * (280.16 + 360.9856235 * d) - rad * -lon - ra;
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)), alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  return {alt:alt / rad, az:((az / rad) + 180) % 360};
}
const FLOOR_H = 3.5, HT = 19 * FLOOR_H, WWR = 0.45, SHGC = 0.6, SHGC_CTRL = 0.3, COP = 3, TARIFA = 150;
function sunDate(h) { const now = new Date(), y = now.getFullYear(); const base = S.sun.day === 'hoy' ? new Date(y, now.getMonth(), now.getDate()) : S.sun.day === 'verano' ? new Date(y, 11, 21) : S.sun.day === 'invierno' ? new Date(y, 5, 21) : new Date(y, 2, 21); base.setMinutes(Math.round(h * 60)); return base; }
function facades() {
  const L = local(footprint()), p = L.pts; let area = 0; for (let i = 0; i < p.length - 1; i++) area += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1];
  const s = area > 0 ? 1 : -1, F = [];
  for (let i = 0; i < p.length - 1; i++) { const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], len = Math.hypot(dx, dy); if (len < 1) continue; const nx = s * dy, ny = -s * dx; F.push({len, n:(Math.atan2(nx, ny) * 180 / Math.PI + 360) % 360}); }
  return F;
}
const card4 = (n) => ['Norte', 'Oriente', 'Sur', 'Poniente'][Math.round(n / 90) % 4];
function irr(alt, az, n, dniReal, dhiReal) {
  if (alt <= 0) return 0;
  const am = 1 / Math.max(0.05, Math.sin(alt * Math.PI / 180)), dni = dniReal != null ? dniReal : 1353 * Math.pow(0.7, Math.pow(am, 0.678)) * 0.85, dhi = dhiReal != null ? dhiReal : 0.12 * dni;
  const cos = Math.cos(alt * Math.PI / 180) * Math.cos((az - n) * Math.PI / 180);
  return Math.max(0, cos) * dni + dhi * 0.5;
}
function realRad(date) { if (!S.wx || !S.wx.hourly || !S.wx.hourly.direct_normal_irradiance || S.sun.day !== 'hoy') return null; const key = `${ds(date)}T${pad(date.getHours())}:00`; const i = S.wx.hourly.time.indexOf(key); return i < 0 ? null : {dni:S.wx.hourly.direct_normal_irradiance[i], dhi:S.wx.hourly.diffuse_radiation[i]}; }
function dayProfile() {
  const F = facades(), groups = {Norte:0, Oriente:0, Sur:0, Poniente:0}; F.forEach((f) => { groups[card4(f.n)] += f.len; });
  const hours = [], series = {Norte:[], Oriente:[], Sur:[], Poniente:[]}; let gain = 0;
  for (let h = 5; h <= 21; h++) { const dt = sunDate(h), sp = sunPos(dt, TOWER.lat, TOWER.lon), rr = realRad(dt); hours.push(pad(h) + ':00'); const acc = {Norte:0, Oriente:0, Sur:0, Poniente:0};
    F.forEach((f) => { const I = irr(sp.alt, sp.az, f.n, rr ? rr.dni : null, rr ? rr.dhi : null); acc[card4(f.n)] += I * f.len; gain += I * f.len * HT * WWR * SHGC / 1000; });
    Object.keys(acc).forEach((k) => series[k].push(groups[k] ? Math.round(acc[k] / groups[k]) : 0)); }
  return {hours, series, gain, groups, real: S.sun.day === 'hoy' && !!realRad(sunDate(12))};
}
function annual() {
  const F = facades(), wt = [1, 1, 0.8, 0.4, 0.1, 0, 0, 0.1, 0.4, 0.7, 0.9, 1], dim = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], y = new Date().getFullYear();
  return wt.map((w, m) => { let g = 0; for (let h = 5; h <= 21; h++) { const dt = new Date(y, m, 21, h, 0), sp = sunPos(dt, TOWER.lat, TOWER.lon); F.forEach((f) => { g += irr(sp.alt, sp.az, f.n) * f.len * HT * WWR * SHGC / 1000; }); } return g * dim[m] * w / COP; });
}
function shadowGeo() {
  const dt = sunDate(S.sun.h), sp = sunPos(dt, TOWER.lat, TOWER.lon); if (sp.alt < 2) return {type:'FeatureCollection', features:[]};
  const L = local(footprint()), len = Math.min(400, HT / Math.tan(sp.alt * Math.PI / 180)), dir = (sp.az + 180) * Math.PI / 180, ox = Math.sin(dir) * len, oy = Math.cos(dir) * len;
  const pts = L.pts.concat(L.pts.map((p) => [p[0] + ox, p[1] + oy]));
  const hull = (() => { const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; P.forEach((p) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }); P.slice().reverse().forEach((p) => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }); return lo.slice(0, -1).concat(up.slice(0, -1)); })();
  const ring = hull.map((p) => [L.lo0 + p[0] / (111320 * L.k), L.la0 + p[1] / 110540]); ring.push(ring[0]);
  return {type:'FeatureCollection', features:[{type:'Feature', properties:{}, geometry:{type:'Polygon', coordinates:[ring]}}]};
}
let sunT = 0;
function drawSolar() {
  const el = document.getElementById('solar'); if (!el) return;
  const dt = sunDate(S.sun.h), sp = sunPos(dt, TOWER.lat, TOWER.lon), prof = dayProfile(), yr = annual(), tot = yr.reduce((s, v) => s + v, 0);
  const len = sp.alt > 2 ? Math.min(400, HT / Math.tan(sp.alt * Math.PI / 180)) : 0;
  const gday = prof.gain, eDay = gday / COP;
  el.innerHTML = `<div class="hd"><div><h2>Asoleamiento, sombra y costo de clima</h2><p class="note">Posición solar calculada para Av. Santa Rosa 76 · sombra proyectada en el mapa 3D · ganancia solar por fachada</p></div>
    ${seg('sunday', [['hoy','Hoy'],['verano','21 dic · verano'],['equinoccio','21 mar · equinoccio'],['invierno','21 jun · invierno']], S.sun.day)}</div>
    <div class="sunbar"><button class="pill sm" id="sunplay">${S.sun.play ? 'Pausar' : 'Reproducir el día'}</button><input type="range" id="sunh" min="5" max="21" step="0.25" value="${S.sun.h.toFixed(2)}" aria-label="Hora del día"><b id="sunlbl">${pad(Math.floor(S.sun.h))}:${pad(Math.round((S.sun.h % 1) * 60))}</b></div>
    <div class="kpis" style="margin-top:12px">
      <div class="kpi glass"><div class="l"><span>Sol ahora</span></div><b id="sunpos">${sp.alt > 0 ? `${nf(sp.alt)}° · ${nf(sp.az)}°` : 'Bajo el horizonte'}</b><p class="note">altura · azimut</p></div>
      <div class="kpi glass"><div class="l"><span>Largo de la sombra</span></div><b id="sunlen">${len ? nf(len) + ' m' : '—'}</b><p class="note">torre de ${nf(HT)} m</p></div>
      <div class="kpi glass"><div class="l"><span>Ganancia solar del día</span>${prof.real ? '<span class="d">Open-Meteo</span>' : ''}</div><b>${nf(gday / 1000, 1)} MWh</b><p class="note">térmicos por ventanas</p></div>
      <div class="kpi glass"><div class="l"><span>Clima por sol, al año</span></div><b>${nf(tot / 1000)} MWh</b><p class="note">${M(tot * TARIFA)} · ${nf(tot / 1000 * FE, 1)} tCO₂e</p></div>
      <div class="kpi glass"><div class="l"><span>Ahorro con control solar (−${nf((1 - SHGC_CTRL / SHGC) * 100)} %)</span></div><b>${M(tot * TARIFA * (1 - SHGC_CTRL / SHGC))}</b><p class="note">al año, con lámina o celosías</p></div>
    </div>
    <div class="grid2b" style="margin-top:12px"><div><p class="note">Radiación sobre cada fachada en el día elegido, W/m²</p><div class="ch" id="chSun"></div></div><div><p class="note">Consumo eléctrico de clima por ganancia solar, kWh al mes</p><div class="ch" id="chSunY"></div></div></div>
    <p class="sample">Modelo de cielo despejado${prof.real ? ' con radiación directa y difusa real de hoy (Open-Meteo)' : ''}. Supuestos del MVP: ${nf(WWR * 100)} % de superficie vidriada, factor solar ${SHGC} (vidrio simple de 1968), COP ${COP}, tarifa $${TARIFA}/kWh y temporada de enfriamiento de octubre a abril. No considera sombra de edificios vecinos; se calibra con medición real.</p>`;
  const pal = {Norte:'#F28C4E', Oriente:'#FFC79E', Sur:'#64A8FF', Poniente:'#c4527f'};
  mkChart('chSun', {legend:{top:0, right:0, textStyle:{color:'rgba(232,238,250,.75)'}}, xAxis:ax({type:'category', data:prof.hours, boundaryGap:false}), yAxis:ax({type:'value'}), series:Object.keys(prof.series).filter((k) => prof.groups[k]).map((k) => ({name:`${k} (${nf(prof.groups[k])} m)`, type:'line', smooth:true, symbol:'none', data:prof.series[k], lineStyle:{width:2.5, color:pal[k]}, itemStyle:{color:pal[k]}, areaStyle:{color:pal[k], opacity:0.08}}))});
  mkChart('chSunY', {grid:{left:58, right:18, top:20, bottom:30}, tooltip:Object.assign({}, CH.tooltip, {valueFormatter:(v) => nf(v) + ' kWh'}), xAxis:ax({type:'category', data:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']}), yAxis:ax({type:'value'}), series:[{type:'bar', data:yr.map(Math.round), itemStyle:{borderRadius:[5, 5, 0, 0], color:new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset:0, color:'#F28C4E'}, {offset:1, color:'rgba(242,140,78,.25)'}])}}]});
  requestAnimationFrame(() => segFit(el));
  const r = document.getElementById('sunh'); r.addEventListener('input', () => { S.sun.h = +r.value; S.sun.play = false; sunTick(); });
  document.getElementById('sunplay').addEventListener('click', () => { S.sun.play = !S.sun.play; document.getElementById('sunplay').textContent = S.sun.play ? 'Pausar' : 'Reproducir el día'; if (S.sun.play) playSun(); });
}
function sunTick() {
  const dt = sunDate(S.sun.h), sp = sunPos(dt, TOWER.lat, TOWER.lon), len = sp.alt > 2 ? Math.min(400, HT / Math.tan(sp.alt * Math.PI / 180)) : 0;
  const q = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  q('sunlbl', `${pad(Math.floor(S.sun.h))}:${pad(Math.round((S.sun.h % 1) * 60) % 60)}`); q('sunpos', sp.alt > 0 ? `${nf(sp.alt)}° · ${nf(sp.az)}°` : 'Bajo el horizonte'); q('sunlen', len ? nf(len) + ' m' : '—');
  const r = document.getElementById('sunh'); if (r && document.activeElement !== r) r.value = S.sun.h;
  const m = S.map; if (m && m.getSource && m.getSource('shadow')) m.getSource('shadow').setData(shadowGeo());
  if (m && m.setLight) { try { m.setLight({anchor:'map', position:[1.5, (sp.az + 180) % 360, Math.max(10, 90 - Math.max(0, sp.alt))], intensity: sp.alt > 0 ? 0.55 : 0.15}); } catch (_) {} }
}
function playSun() { cancelAnimationFrame(sunT); let last = performance.now(); const step = (t) => { if (!S.sun.play || !document.getElementById('solar')) return; S.sun.h += (t - last) / 1000 * 1.2; last = t; if (S.sun.h > 21) S.sun.h = 5; sunTick(); sunT = requestAnimationFrame(step); }; sunT = requestAnimationFrame(step); }

function mapData() {
  const m = S.map; if (!m || !m.isStyleLoaded()) return;
  if (S.site === 'edificio') { const s = m.getSource('floors'); if (s) s.setData(floorsGeo()); }
  else { const s = m.getSource('atlas'); if (s) s.setData(comunaGeo()); ['sem', 'lum', 'cam'].forEach((k) => { const o = m.getSource('o-' + k); if (o) o.setData(osmGeo(k)); }); const l = m.getSource('lim'); if (l && S.osm) l.setData({type:'Feature', geometry:{type:'MultiLineString', coordinates:S.osm.lines}}); }
}
function layerVis() { const m = S.map; if (!m || !m.getLayer('atlas')) return; const v = (on) => on ? 'visible' : 'none'; ['atlas', 'atlas-glow', 'atlas-lbl'].forEach((l) => m.setLayoutProperty(l, 'visibility', v(S.layers.atlas))); m.setLayoutProperty('o-sem', 'visibility', v(S.layers.sem)); m.setLayoutProperty('o-lum', 'visibility', v(S.layers.lum)); m.setLayoutProperty('o-cam', 'visibility', v(S.layers.cam)); ['lim', 'lim-glow'].forEach((l) => m.setLayoutProperty(l, 'visibility', v(S.layers.lim))); }
function spin() { cancelAnimationFrame(S.spin); const m = S.map; if (!m) return; const step = () => { if (!S.map || !S.auto) return; if (!m.isMoving()) m.setBearing(m.getBearing() + 0.06); S.spin = requestAnimationFrame(step); }; S.spin = requestAnimationFrame(step); }
function flyFloor() { const m = S.map; if (!m) return; const a = cur(); m.easeTo({pitch:60, zoom:17.4, duration:900}); toast(`${a.id} · ${nivelTxt(a.lv)}`); }
function camView(v) { const m = S.map; if (!m) return; S.auto = false; const au = document.getElementById('auto'); if (au) au.checked = false; m.easeTo(v === 'planta' ? {pitch:0, bearing:0, zoom:18.2, duration:1000} : {pitch:60, bearing:-28, zoom:17.2, duration:1000}); }

/* ---- planta real del piso 8 (Hub M · Fundación Chile) ---- */
const RL = {};
function roomLive(r) {
  if (!RL[r.id]) RL[r.id] = {j:Math.random()};
  const h = new Date().getHours() + new Date().getMinutes() / 60, work = h >= 8.5 && h <= 19 ? Math.sin((h - 8.5) / 10.5 * Math.PI) : 0.04;
  const base = {trabajo:0.85, reunion:0.6, evento:0.75, social:0.5, oficina:0.7, servicio:0.2, circulacion:0.1}[r.t] || 0.3;
  const o = Math.max(0, Math.min(1, work * base * (0.75 + RL[r.id].j * 0.5)));
  const fcAlert = A.some((x) => x.rm === r.id && x.tipo === 'Clima' && SEV[x.e] >= 2);
  return {o, p:Math.round(o * r.cap), t:+(21.2 + o * 2.6 + (fcAlert ? 2.4 : 0) + (RL[r.id].j - .5) * .6).toFixed(1), co2:Math.round(430 + o * (r.cap > 20 ? 780 : 520) + (fcAlert ? 180 : 0))};
}
function layerCol(v, k) {
  const g = (x, stops) => { for (let i = 1; i < stops.length; i++) if (x <= stops[i][0]) { const [a0, c0] = stops[i - 1], [a1, c1] = stops[i], f = (x - a0) / (a1 - a0); return c0.map((c, j) => Math.round(c + (c1[j] - c) * f)); } return stops[stops.length - 1][1]; };
  const S3 = k === 'ocup' ? [[0, [64, 200, 176]], [0.5, [255, 159, 10]], [1, [255, 69, 58]]] : k === 'temp' ? [[20, [100, 168, 255]], [22.5, [48, 209, 88]], [24.5, [255, 159, 10]], [26.5, [255, 69, 58]]] : [[450, [48, 209, 88]], [800, [255, 159, 10]], [1200, [255, 69, 58]]];
  const c = g(Math.max(S3[0][0], Math.min(S3[S3.length - 1][0], v)), S3); return `rgb(${c.join(',')})`;
}
function drawPlan8(el) {
  const P = window.PLAN8, a = cur(), lv8 = A.filter((x) => x.s === 'edificio' && x.lv === 8);
  document.getElementById('planT').textContent = 'Planta real · Piso 8 · Hub M Fundación Chile';
  const pn = document.getElementById('planN'); if (pn) pn.textContent = 'Plano de arquitectura vectorizado a escala desde las cotas de ejes · sensores de recinto en vivo (simulados)';
  const W = el.clientWidth || 800, H = Math.max(320, W * 34.5 / 52.5); el.style.height = H + 'px';
  const X0 = -3.2, Y0 = -3.4, VW = 52.6, VH = 34.6;
  const val = (r) => { const L = roomLive(r); return S.planLayer === 'ocup' ? L.o : S.planLayer === 'temp' ? L.t : L.co2; };
  const fmt = (r) => { const L = roomLive(r); return S.planLayer === 'ocup' ? (r.cap ? `${L.p}/${r.cap}` : '') : S.planLayer === 'temp' ? `${nf(L.t, 1)} °C` : `${nf(L.co2)} ppm`; };
  const rect = (r, extra) => `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" ${extra}/>`;
  let s = `<svg viewBox="${X0} ${Y0} ${VW} ${VH}" role="img" aria-label="Planta real del piso 8">`;
  Object.entries(P.axes.x).forEach(([k, v]) => { s += `<line x1="${v}" y1="-1.6" x2="${v}" y2="29.9" stroke="rgba(255,255,255,.12)" stroke-width=".06" stroke-dasharray=".5 .4"/><circle cx="${v}" cy="-2.3" r=".75" fill="none" stroke="rgba(255,255,255,.4)" stroke-width=".07"/><text x="${v}" y="-2.05" font-size=".8" text-anchor="middle" fill="rgba(232,238,250,.7)">${k}</text>`; });
  Object.entries(P.axes.y).forEach(([k, v]) => { s += `<line x1="-1.6" y1="${v}" x2="48.1" y2="${v}" stroke="rgba(255,255,255,.12)" stroke-width=".06" stroke-dasharray=".5 .4"/><circle cx="-2.3" cy="${v}" r=".75" fill="none" stroke="rgba(255,255,255,.4)" stroke-width=".07"/><text x="-2.3" y="${v + .28}" font-size=".8" text-anchor="middle" fill="rgba(232,238,250,.7)">${k}</text>`; });
  s += rect(P.slab, 'fill="rgba(255,255,255,.03)" stroke="rgba(159,216,255,.75)" stroke-width=".18"');
  P.rooms.forEach((r) => { const on = S.room === r.id, sv = r.t === 'servicio' || r.t === 'circulacion'; s += `<g data-room="${r.id}" style="cursor:pointer">${rect(r.r, `fill="${sv ? 'rgba(255,255,255,.05)' : layerCol(val(r), S.planLayer)}" fill-opacity="${sv ? 1 : on ? .62 : .38}" stroke="${on ? '#fff' : 'rgba(255,255,255,.28)'}" stroke-width="${on ? .16 : .06}" rx=".25"`)}`;
    if (r.r[2] > 3.4 && r.r[3] > 2.2) s += `<text x="${r.r[0] + r.r[2] / 2}" y="${r.r[1] + r.r[3] / 2 - .15}" font-size="${r.r[2] > 10 ? .85 : .62}" text-anchor="middle" fill="#fff" font-weight="600" pointer-events="none">${esc(r.n)}</text><text x="${r.r[0] + r.r[2] / 2}" y="${r.r[1] + r.r[3] / 2 + .75}" font-size="${r.r[2] > 10 ? .7 : .55}" text-anchor="middle" fill="rgba(255,255,255,.75)" pointer-events="none">${fmt(r)}</text>`;
    s += '</g>'; });
  P.core.forEach((c) => { const f = c.t === 'muro' ? 'rgba(120,128,140,.55)' : c.t === 'bano' ? 'rgba(100,168,255,.16)' : c.t === 'esc' ? 'rgba(255,255,255,.08)' : c.t === 'ducto' ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.1)'; s += rect(c.r, `fill="${f}" stroke="rgba(255,255,255,.3)" stroke-width=".05"`); if (c.t === 'esc') { for (let i = 1; i < 9; i++) { const y = c.r[1] + c.r[3] * i / 9; s += `<line x1="${c.r[0] + .3}" y1="${y}" x2="${c.r[0] + c.r[2] - .3}" y2="${y}" stroke="rgba(255,255,255,.25)" stroke-width=".04"/>`; } } if (c.t === 'bano' || c.t === 'esc') s += `<text x="${c.r[0] + c.r[2] / 2}" y="${c.r[1] + c.r[3] / 2}" font-size=".5" text-anchor="middle" fill="rgba(232,238,250,.75)" pointer-events="none">${esc(c.n)}</text>`; });
  Object.entries(P.cab).forEach(([id, r]) => { const x = byId(id); if (!x) return; const on = a.id === id; s += `<g data-sel="${id}" style="cursor:pointer">${rect(r, `fill="${EC[x.e]}" fill-opacity="${on ? .95 : .55}" stroke="${on ? '#fff' : 'rgba(10,18,32,.8)'}" stroke-width="${on ? .16 : .06}" rx=".12"`)}<text x="${r[0] + r[2] / 2}" y="${r[1] + r[3] / 2 + .18}" font-size=".46" text-anchor="middle" fill="#0a1220" font-weight="700" pointer-events="none">${id.replace('ASC-', '').replace('MONT-1', 'MC')}</text></g>`; });
  [[P.axes.x.B, 0], [P.axes.x.C, 0], [P.axes.x.D, 0], [P.axes.x.E, 0], [P.axes.x.F, 0], [P.axes.x.B, 28.34], [P.axes.x.C, 28.34], [P.axes.x.D, 28.34], [P.axes.x.E, 28.34], [P.axes.x.F, 28.34], [0, 4.98], [0, 14.17], [0, 23.36], [46.54, 4.98], [46.54, 14.17], [46.54, 23.36]].forEach(([x, y]) => { s += `<rect x="${x - .4}" y="${y - .4}" width=".8" height=".8" fill="rgba(200,206,216,.85)"/>`; });
  lv8.filter((x) => x.rm).forEach((x, i) => { const r = P.rooms.find((q) => q.id === x.rm); if (!r) return; const cx = r.r[0] + 1.2 + i * 0.0, cy = r.r[1] + 1.1, on = a.id === x.id; s += `${on ? `<circle class="pulse" cx="${cx}" cy="${cy}" r=".6" fill="${EC[x.e]}"/>` : ''}<circle data-sel="${x.id}" cx="${cx}" cy="${cy}" r="${on ? .62 : .48}" fill="${EC[x.e]}" stroke="${on ? '#fff' : '#0a1220'}" stroke-width=".14" style="cursor:pointer"><title>${esc(x.id + ' · ' + x.n)}</title></circle>`; });
  s += `<g transform="translate(0.3,31)"><rect width="10" height=".35" fill="#fff"/><rect width="5" height=".35" fill="#0a1220" stroke="#fff" stroke-width=".05"/><text x="0" y="-.35" font-size=".6" fill="rgba(232,238,250,.7)">0</text><text x="10" y="-.35" font-size=".6" text-anchor="end" fill="rgba(232,238,250,.7)">10 m</text></g>`;
  s += `<g transform="translate(47.6,30.2)"><path d="M0,-1.3 L.45,.45 L0,.15 L-.45,.45Z" fill="#F28C4E"/><text y="-1.55" font-size=".6" text-anchor="middle" fill="#fff">N</text></g><text x="47.9" y="31.2" font-size=".5" text-anchor="end" fill="rgba(232,238,250,.5)">Norte según rotulación del plano</text>`;
  s += `<text x="23.3" y="31.2" font-size=".55" text-anchor="middle" fill="rgba(232,238,250,.55)">Ejes A–G: ${nf(46.54, 2)} m · ejes 1–5: ${nf(28.34, 2)} m · planta útil ≈ ${nf(P.slab[2] * P.slab[3])} m²</text></svg>`;
  el.innerHTML = s;
  el.querySelectorAll('[data-room]').forEach((g) => g.addEventListener('click', (e) => { e.stopPropagation(); S.room = g.dataset.room; drawPlan8(el); }));
  roomInfo();
}
function roomInfo() {
  const el = document.getElementById('roomInfo'); if (!el || !window.PLAN8) return;
  const r = window.PLAN8.rooms.find((q) => q.id === S.room) || window.PLAN8.rooms[3], L = roomLive(r), area = r.r[2] * r.r[3];
  const eq = A.filter((x) => x.rm === r.id), occAll = window.PLAN8.rooms.reduce((s, q) => s + roomLive(q).p, 0), capAll = window.PLAN8.rooms.reduce((s, q) => s + q.cap, 0);
  el.innerHTML = `<div class="kick">Recinto · piso 8</div><div class="ttl">${esc(r.n)}</div>
    <div class="sens"><div>Ocupación<b>${r.cap ? `${L.p} de ${r.cap}` : '—'}</b></div><div>Temperatura<b>${nf(L.t, 1)} °C</b></div><div>CO₂<b>${nf(L.co2)} ppm</b></div></div>
    <dl class="facts"><dt>Superficie</dt><dd>${nf(area)} m² (${nf(r.r[2], 1)} × ${nf(r.r[3], 1)} m)</dd><dt>Densidad</dt><dd>${r.cap ? nf(area / r.cap, 1) + ' m² por persona' : '—'}</dd><dt>Confort</dt><dd>${L.co2 > 1000 || L.t > 25.5 ? '<span class="out">Fuera de rango: ventilar o ajustar clima</span>' : L.co2 > 800 || L.t > 24.5 ? 'Límite: vigilar' : 'Dentro de rango'}</dd><dt>Equipos</dt><dd>${eq.length ? eq.map((x) => `<span data-sel="${x.id}" style="color:var(--acc);cursor:pointer;font-weight:600">${esc(x.id)}</span> ${chip(x.e)}`).join('<br>') : 'Sin equipos registrados'}</dd><dt>Piso completo</dt><dd>${occAll} de ${capAll} personas · ${nf(occAll / capAll * 100)} %</dd></dl>
    ${eq[0] ? `<div class="btns"><button class="pill pri" data-sel="${eq[0].id}" data-go="actua">Crear orden para ${esc(eq[0].id)}</button></div>` : ''}
    <p class="sample">${esc(window.PLAN8.src)} Ocupación, temperatura y CO₂ son lecturas simuladas para la demo.</p>`;
}
setInterval(() => { if (S.planMode === '3d' && S.w3) { Object.values(RL).forEach((x) => { x.j = Math.max(0, Math.min(1, x.j + (Math.random() - .5) * .08)); }); S.w3.recolor(); roomInfo(); return; }
  if (S.planMode === 'real' && document.getElementById('plan') && S.tab === 'mide' && S.site === 'edificio') { Object.values(RL).forEach((x) => { x.j = Math.max(0, Math.min(1, x.j + (Math.random() - .5) * .08)); }); drawPlan8(document.getElementById('plan')); } }, 6000);

/* ---- recorrido 3D del piso 8 (Three.js) ---- */
async function walk3d(el) {
  el.style.height = Math.max(420, Math.min(620, (el.clientWidth || 800) * 0.62)) + 'px';
  el.innerHTML = '<div class="mapfb">Cargando modelo 3D…</div>';
  let THREE; try { THREE = await import('./lib/three.module.min.js'); } catch (e) { el.innerHTML = '<div class="mapfb">No se pudo cargar el motor 3D.</div>'; return; }
  if (!el.isConnected || S.planMode !== '3d') return;
  const P = window.PLAN8, m = (px) => (px - 143) / 22.24, mz = (py) => (py - 135) / 22.23;
  el.innerHTML = `<div class="w3hud"><div class="glass w3top"><span id="w3where">Vista general</span></div>
    <div class="w3ctl">${seg('w3mode', [['orbit','Vista'],['walk','Caminar']], 'orbit')}<button class="pill sm pri" id="w3enter">Entrar<span class="lg"> por recepción</span></button></div>
    <div class="glass w3help" id="w3help">${matchMedia('(pointer: coarse)').matches ? 'Un dedo gira · dos dedos acercan' : 'Arrastra para girar · rueda para acercar · clic derecho para desplazar'}</div>
    <div class="w3pad" id="w3pad" hidden><button data-k="f" aria-label="Avanzar">▲</button><button data-k="l" aria-label="Izquierda">◀</button><button data-k="b" aria-label="Retroceder">▼</button><button data-k="r" aria-label="Derecha">▶</button></div></div>`;
  const W = el.clientWidth, H = el.clientHeight;
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false}); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio)); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'w3canvas'; el.prepend(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b1424); scene.fog = new THREE.Fog(0x0b1424, 60, 140);
  const cam = new THREE.PerspectiveCamera(55, W / H, 0.1, 400);
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x1a2233, 0.9));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.1); sun.position.set(10, 40, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left:-35, right:35, top:35, bottom:-35, far:120}); sun.target.position.set(23, 0, 14); scene.add(sun, sun.target);
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color:c, roughness:0.85, metalness:0.05}, o));
  const box = (w, h, d, x, y, z, mt, cast = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; scene.add(b); return b; };
  const HFL = 3.2, solids = [];
  const [sx, sy, sw, sh] = P.slab;
  box(sw + 1.2, 0.3, sh + 1.2, sx + sw / 2, -0.15, sy + sh / 2, mat(0x2a3446));
  // ciudad de fondo
  const city = mat(0x16202f); for (let i = 0; i < 70; i++) { const ang = i / 70 * Math.PI * 2, r = 70 + (i * 37 % 40), hgt = 6 + (i * 53 % 45); box(6 + i % 5, hgt, 6 + i % 7, 23 + Math.cos(ang) * r, hgt / 2 - 26, 14 + Math.sin(ang) * r, city, false); }
  box(400, 0.5, 400, 23, -26, 14, mat(0x0e1626), false);
  // recintos (pisos coloreados)
  const roomMeshes = [];
  P.rooms.forEach((r) => { const sv = r.t === 'servicio' || r.t === 'circulacion'; const mm = new THREE.Mesh(new THREE.BoxGeometry(r.r[2], 0.04, r.r[3]), mat(sv ? 0x3a4558 : 0x40c8b0, {transparent:true, opacity: sv ? 1 : 0.55})); mm.position.set(r.r[0] + r.r[2] / 2, 0.02, r.r[1] + r.r[3] / 2); mm.receiveShadow = true; mm.userData.room = r; scene.add(mm); roomMeshes.push(mm); });
  // tabiques vidriados en salas cerradas
  const glass = mat(0x9fd8ff, {transparent:true, opacity:0.18, roughness:0.1, metalness:0.2}), frame = mat(0x8a96a8);
  P.rooms.filter((r) => ['reunion','oficina','evento'].includes(r.t)).forEach((r) => { const [x, y, w, h] = r.r, t = 0.08; [[w, t, x + w / 2, y], [w, t, x + w / 2, y + h], [t, h, x, y + h / 2], [t, h, x + w, y + h / 2]].forEach(([ww, dd, cx, cz]) => { box(ww, 2.7, dd, cx, 1.35, cz, glass, false); box(ww + (dd > ww ? 0 : 0), 0.06, dd, cx, 2.7, cz, frame, false); solids.push({x0:cx - ww / 2 - .25, x1:cx + ww / 2 + .25, z0:cz - dd / 2 - .25, z1:cz + dd / 2 + .25, door: true}); }); });
  // núcleo
  const conc = mat(0x6d7684), wet = mat(0x5f86b8), stair = mat(0x8b95a5);
  P.core.forEach((c) => { const [x, y, w, h] = c.r;
    if (c.t === 'muro') { const t = 0.35; [[w, t, x + w / 2, y + t / 2], [w, t, x + w / 2, y + h - t / 2], [t, h, x + t / 2, y + h / 2], [t, h, x + w - t / 2, y + h / 2]].forEach(([ww, dd, cx, cz]) => box(ww, HFL, dd, cx, HFL / 2, cz, conc)); solids.push({x0:x - .3, x1:x + w + .3, z0:y - .3, z1:y + h + .3}); }
    else if (c.t === 'bano') box(w, 2.6, h, x + w / 2, 1.3, y + h / 2, wet);
    else if (c.t === 'esc') { for (let i = 0; i < 12; i++) box(w * 0.42, 0.18 * (i + 1), h / 12, x + w * 0.25, 0.09 * (i + 1), y + h * (i + 0.5) / 12, stair); box(w * 0.08, HFL, h * 0.9, x + w / 2, HFL / 2, y + h / 2, conc); }
    else if (c.t === 'ducto') box(w, HFL, h, x + w / 2, HFL / 2, y + h / 2, mat(0x1d2533)); });
  const cabMeshes = []; Object.entries(P.cab).forEach(([id, r]) => { const as = byId(id); if (!as) return; const b = box(r[2] * .92, 2.5, r[3] * .92, r[0] + r[2] / 2, 1.25, r[1] + r[3] / 2, mat(EC[as.e], {emissive:EC[as.e], emissiveIntensity:0.25})); b.userData.asset = id; cabMeshes.push(b); });
  // pilares y fachada
  const col = mat(0xc8ced8);
  [[P.axes.x.B, 0], [P.axes.x.C, 0], [P.axes.x.D, 0], [P.axes.x.E, 0], [P.axes.x.F, 0], [P.axes.x.B, 28.34], [P.axes.x.C, 28.34], [P.axes.x.D, 28.34], [P.axes.x.E, 28.34], [P.axes.x.F, 28.34], [0, 4.98], [0, 14.17], [0, 23.36], [46.54, 4.98], [46.54, 14.17], [46.54, 23.36]].forEach(([x, z]) => { box(0.8, HFL, 0.8, x, HFL / 2, z, col); solids.push({x0:x - .7, x1:x + .7, z0:z - .7, z1:z + .7}); });
  const fac = mat(0x6fb6ff, {transparent:true, opacity:0.14, roughness:0.05, metalness:0.4}), mul = mat(0x9aa6b8);
  [[sw, sx + sw / 2, sy], [sw, sx + sw / 2, sy + sh]].forEach(([w, cx, cz]) => { box(w, HFL, 0.06, cx, HFL / 2, cz, fac, false); for (let x = sx; x <= sx + sw; x += 1.5) box(0.06, HFL, 0.12, x, HFL / 2, cz, mul, false); });
  [[sh, sx, sy + sh / 2], [sh, sx + sw, sy + sh / 2]].forEach(([h, cx, cz]) => { box(0.06, HFL, h, cx, HFL / 2, cz, fac, false); for (let z = sy; z <= sy + sh; z += 1.5) box(0.12, HFL, 0.06, cx, HFL / 2, z, mul, false); });
  // mobiliario
  const wood = mat(0xc9a77c), dark = mat(0x2b3240), chair = mat(0x8892a4), sofa = mat(0x6e5a8a);
  [453, 535, 617, 700, 782, 864, 947, 1030].forEach((px) => { box(1.3, 0.05, 3.9, m(px), 0.74, mz(201), wood); box(1.3, 0.7, 0.1, m(px), 0.37, mz(201), dark); for (let k = 0; k < 3; k++) [-1, 1].forEach((sd) => box(0.5, 0.45, 0.5, m(px) + sd * 0.95, 0.23, mz(170 + k * 31), chair)); });
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) box(0.45, 0.45, 0.45, m(170 + c * 17), 0.23, mz(372 + r * 20), chair);
  box(0.6, 1.1, 2.6, m(160), 0.55, mz(425), dark);
  box(1.4, 0.05, 6.2, m(1122), 0.74, mz(240), wood); box(1.6, 0.05, 3.6, m(198), 0.74, mz(218), wood); box(2.6, 0.05, 1.2, m(295), 0.74, mz(195), wood);
  [[190, 530], [255, 530], [190, 590], [255, 590], [1080, 460], [1132, 460]].forEach(([px, py]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.05, 24), wood); t.position.set(m(px), 0.74, mz(py)); t.castShadow = true; scene.add(t); box(0.08, 0.72, 0.08, m(px), 0.36, mz(py), dark); });
  box(5.4, 1.05, 0.9, m(1100), 0.53, mz(500), dark); box(3.2, 1.05, 0.9, m(655), 0.53, mz(618), wood);
  [[490, 690], [560, 690], [650, 680]].forEach(([px, py]) => box(2.2, 0.45, 0.9, m(px), 0.23, mz(py), sofa));
  box(0.9, 0.05, 3.8, m(1121), 0.74, mz(702), wood); box(1.6, 0.05, 0.8, m(1000), 0.74, mz(690), wood); box(1.6, 0.05, 0.8, m(890), 0.74, mz(690), wood);
  for (let i = 0; i < 9; i++) { const pl = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), mat(0x3f8f5a)); pl.position.set(m(380 + i * 24), 0.7, mz(625 + (i % 3) * 10)); pl.castShadow = true; scene.add(pl); }
  // equipos del piso 8
  const assetMeshes = []; A.filter((x) => x.s === 'edificio' && x.lv === 8 && x.rm).forEach((x) => { const r = P.rooms.find((q) => q.id === x.rm); if (!r) return; const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 16), mat(EC[x.e], {emissive:EC[x.e], emissiveIntensity:0.9})); s.position.set(r.r[0] + 1.2, 2.9, r.r[1] + 1.1); s.userData.asset = x.id; scene.add(s); assetMeshes.push(s); const pl = new THREE.PointLight(EC[x.e], 1.2, 5); pl.position.copy(s.position); scene.add(pl); });
  // rótulos
  const labels = [];
  const label = (txt, sub, x, z, y = 3.4) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d'); const draw = (t2) => { g.clearRect(0, 0, 512, 128); g.fillStyle = 'rgba(14,20,34,.78)'; g.beginPath(); g.roundRect(6, 10, 500, 108, 30); g.fill(); g.fillStyle = '#fff'; g.font = '600 40px Inter, Arial'; g.textAlign = 'center'; g.fillText(txt, 256, 58); g.fillStyle = 'rgba(232,238,250,.8)'; g.font = '32px Inter, Arial'; g.fillText(t2, 256, 98); }; draw(sub); const tx = new THREE.CanvasTexture(cv); const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:tx, depthTest:false, transparent:true})); sp.scale.set(4.2, 1.05, 1); sp.position.set(x, y, z); sp.renderOrder = 10; scene.add(sp); return {sp, draw, tx}; };
  P.rooms.filter((r) => r.cap).forEach((r) => labels.push({r, l:label(r.n, '', r.r[0] + r.r[2] / 2, r.r[1] + r.r[3] / 2)}));
  const subOf = (r) => { const L = roomLive(r); return S.planLayer === 'ocup' ? `${L.p} de ${r.cap} personas` : S.planLayer === 'temp' ? `${nf(L.t, 1)} °C` : `${nf(L.co2)} ppm CO₂`; };
  const recolor = () => { roomMeshes.forEach((mm) => { const r = mm.userData.room; if (r.t === 'servicio' || r.t === 'circulacion') return; const v = S.planLayer === 'ocup' ? roomLive(r).o : S.planLayer === 'temp' ? roomLive(r).t : roomLive(r).co2; mm.material.color.set(layerCol(v, S.planLayer)); mm.material.opacity = S.room === r.id ? 0.85 : 0.5; }); labels.forEach(({r, l}) => { l.draw(subOf(r)); l.tx.needsUpdate = true; }); };
  recolor();
  // controles
  const C3 = {mode:'orbit', tgt:new THREE.Vector3(23.3, 0, 14.2), th:-0.9, ph:0.95, dist:52, pos:new THREE.Vector3(m(605), 1.65, mz(712)), yaw:Math.PI, pitch:0, keys:{}, drag:null, fly:null};
  const placeOrbit = () => { const d = C3.dist; cam.position.set(C3.tgt.x + d * Math.sin(C3.ph) * Math.sin(C3.th), C3.tgt.y + d * Math.cos(C3.ph), C3.tgt.z + d * Math.sin(C3.ph) * Math.cos(C3.th)); cam.lookAt(C3.tgt); };
  const placeWalk = () => { cam.position.copy(C3.pos); const dir = new THREE.Vector3(Math.sin(C3.yaw) * Math.cos(C3.pitch), Math.sin(C3.pitch), Math.cos(C3.yaw) * Math.cos(C3.pitch)); cam.lookAt(C3.pos.clone().add(dir)); };
  const cvs = renderer.domElement;
  cvs.addEventListener('contextmenu', (e) => e.preventDefault());
  const pts = new Map(); let pinch = 0;
  cvs.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [p1, p2] = [...pts.values()]; pinch = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]); C3.drag = null; return; } C3.drag = {x:e.clientX, y:e.clientY, b:e.button, moved:false}; cvs.setPointerCapture(e.pointerId); });
  cvs.addEventListener('pointermove', (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2 && pinch) { const [p1, p2] = [...pts.values()], d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), k = pinch / d; pinch = d; if (C3.mode === 'orbit') C3.dist = Math.max(8, Math.min(90, C3.dist * k)); else C3.keys.wheel = (C3.keys.wheel || 0) + (1 - k) * 6; } });
  ['pointerup', 'pointercancel'].forEach((ev) => cvs.addEventListener(ev, (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; }));
  cvs.addEventListener('pointermove', (e) => { const d = C3.drag; if (!d || pts.size > 1) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true; d.x = e.clientX; d.y = e.clientY;
    if (C3.mode === 'orbit') { if (d.b === 2 || e.shiftKey) { const r = new THREE.Vector3(Math.cos(C3.th), 0, -Math.sin(C3.th)), f = new THREE.Vector3(Math.sin(C3.th), 0, Math.cos(C3.th)); C3.tgt.addScaledVector(r, -dx * C3.dist / 900).addScaledVector(f, -dy * C3.dist / 900); C3.tgt.x = Math.max(-5, Math.min(52, C3.tgt.x)); C3.tgt.z = Math.max(-5, Math.min(34, C3.tgt.z)); } else { C3.th -= dx * 0.006; C3.ph = Math.max(0.12, Math.min(1.45, C3.ph - dy * 0.005)); } }
    else { C3.yaw -= dx * 0.004; C3.pitch = Math.max(-0.9, Math.min(0.9, C3.pitch - dy * 0.004)); } });
  cvs.addEventListener('pointerup', (e) => { const d = C3.drag; C3.drag = null; if (d && !d.moved) pick(e); });
  cvs.addEventListener('wheel', (e) => { e.preventDefault(); if (C3.mode === 'orbit') C3.dist = Math.max(8, Math.min(90, C3.dist * (1 + Math.sign(e.deltaY) * 0.1))); else { C3.keys.wheel = (C3.keys.wheel || 0) - Math.sign(e.deltaY) * 0.8; } }, {passive:false});
  const kd = (e) => { if (C3.mode !== 'walk' || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = {KeyW:'f', ArrowUp:'f', KeyS:'b', ArrowDown:'b', KeyA:'l', ArrowLeft:'l', KeyD:'r', ArrowRight:'r'}[e.code]; if (k) { C3.keys[k] = e.type === 'keydown'; e.preventDefault(); } };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', kd);
  el.querySelectorAll('#w3pad [data-k]').forEach((b) => { const k = b.dataset.k; b.addEventListener('pointerdown', (e) => { C3.keys[k] = true; e.preventDefault(); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => { C3.keys[k] = false; })); });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(e) { const r = cvs.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam); const hit = ray.intersectObjects(assetMeshes.concat(cabMeshes, roomMeshes))[0]; if (!hit) return; const o = hit.object; if (o.userData.asset) { S.sel.edificio = o.userData.asset; const f = document.getElementById('ficha'); if (f) f.innerHTML = ficha(cur()); toast(`${o.userData.asset} seleccionado`); } else if (o.userData.room) { S.room = o.userData.room.id; recolor(); roomInfo(); } }
  const touch = matchMedia('(pointer: coarse)').matches;
  const setMode = (md, fly) => { C3.mode = md; document.getElementById('w3help').textContent = md === 'orbit' ? (touch ? 'Un dedo gira · dos dedos acercan' : 'Arrastra para girar · rueda para acercar · clic derecho para desplazar') : (touch ? 'Flechas para caminar · arrastra para mirar' : 'W A S D o flechas para caminar · arrastra para mirar · toca una sala o un equipo'); document.getElementById('w3pad').hidden = md !== 'walk'; const sg = el.querySelector('[data-seg=w3mode]'); if (sg) { sg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === md))); segFit(el); } if (md === 'walk' && fly) { C3.fly = {t:0, from:cam.position.clone(), to:C3.pos.clone()}; } };
  S.w3setMode = setMode;
  document.getElementById('w3enter').addEventListener('click', () => { C3.pos.set(m(605), 1.65, mz(712)); C3.yaw = Math.PI; C3.pitch = 0; setMode('walk', true); });
  const blocked = (x, z) => { if (x < sx + .4 || x > sx + sw - .4 || z < sy + .4 || z > sy + sh - .4) return true; return solids.some((s) => !s.door && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1); };
  const where = () => { const r = P.rooms.find((q) => C3.pos.x >= q.r[0] && C3.pos.x <= q.r[0] + q.r[2] && C3.pos.z >= q.r[1] && C3.pos.z <= q.r[1] + q.r[3]); return r; };
  let last = performance.now(), raf3 = 0, lastRoom = null, tick = 0;
  const loop = (t) => { if (!renderer.domElement.isConnected) { dispose(); return; } const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (C3.mode === 'orbit') placeOrbit();
    else { const sp = 3.2 * dt, f = new THREE.Vector3(Math.sin(C3.yaw), 0, Math.cos(C3.yaw)), r = new THREE.Vector3(-Math.cos(C3.yaw), 0, Math.sin(C3.yaw)); let mv = new THREE.Vector3(); if (C3.keys.f) mv.add(f); if (C3.keys.b) mv.sub(f); if (C3.keys.l) mv.sub(r); if (C3.keys.r) mv.add(r); if (C3.keys.wheel) { mv.addScaledVector(f, C3.keys.wheel); C3.keys.wheel *= 0.8; if (Math.abs(C3.keys.wheel) < 0.05) C3.keys.wheel = 0; } if (mv.lengthSq()) { mv.normalize().multiplyScalar(sp); if (!blocked(C3.pos.x + mv.x, C3.pos.z)) C3.pos.x += mv.x; if (!blocked(C3.pos.x, C3.pos.z + mv.z)) C3.pos.z += mv.z; }
      if (C3.fly) { C3.fly.t = Math.min(1, C3.fly.t + dt / 1.6); const e = 1 - Math.pow(1 - C3.fly.t, 3); cam.position.lerpVectors(C3.fly.from, C3.pos, e); const dir = new THREE.Vector3(Math.sin(C3.yaw), 0, Math.cos(C3.yaw)); cam.lookAt(cam.position.clone().lerp(C3.pos.clone().add(dir), 1).add(new THREE.Vector3(0, -2.5 * (1 - e), 0))); if (C3.fly.t >= 1) C3.fly = null; } else placeWalk();
      const r0 = where(); if (r0 !== lastRoom) { lastRoom = r0; if (r0 && r0.cap) { S.room = r0.id; recolor(); roomInfo(); } } }
    tick += dt; if (tick > 0.5) { tick = 0; const r0 = C3.mode === 'walk' ? where() : null, w = document.getElementById('w3where'); if (w) { if (r0) { const L = roomLive(r0); w.innerHTML = `<span class="live" style="margin-right:6px">Estás en ${esc(r0.n)}</span> · ${nf(L.t, 1)} °C · ${nf(L.co2)} ppm${r0.cap ? ` · ${L.p} de ${r0.cap} personas` : ''}`; } else w.textContent = C3.mode === 'walk' ? 'Recorriendo el piso 8' : 'Vista general · Piso 8 · Hub M Fundación Chile'; } }
    assetMeshes.forEach((s, i) => { s.position.y = 2.9 + Math.sin(t / 400 + i) * 0.12; });
    renderer.render(scene, cam); raf3 = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(() => { const w2 = el.clientWidth, h2 = el.clientHeight; if (!w2) return; renderer.setSize(w2, h2); cam.aspect = w2 / h2; cam.updateProjectionMatrix(); }); ro.observe(el);
  function dispose() { cancelAnimationFrame(raf3); ro.disconnect(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', kd); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); renderer.dispose(); if (renderer.domElement.parentNode) renderer.domElement.remove(); }
  S.w3 = {canvas:cvs, recolor, dispose};
  requestAnimationFrame(() => segFit(el));
  raf3 = requestAnimationFrame(loop);
}

/* ---- planta del piso a escala ---- */
function drawPlan() {
  const el = document.getElementById('plan'); if (!el) return;
  if (S.w3 && S.planMode !== '3d') { S.w3.dispose(); S.w3 = null; }
  if (S.planMode === '3d' && window.PLAN8) { document.getElementById('planT').textContent = 'Recorrido 3D · Piso 8 · Hub M Fundación Chile'; const pn3 = document.getElementById('planN'); if (pn3) pn3.textContent = 'Modelo 3D a escala desde el plano de arquitectura · entra y camina por el piso'; if (!S.w3 || !el.contains(S.w3.canvas)) walk3d(el); roomInfo(); return; }
  if (S.planMode === 'real' && window.PLAN8) { drawPlan8(el); return; }
  const ri = document.getElementById('roomInfo'); if (ri) ri.innerHTML = '';
  const a = cur(), lv = S.planLv && S.planLv !== a.lv ? S.planLv : a.lv; S.planLv = null;
  const L = local(footprint()), pts = L.pts;
  let ang = 0, best = 0; for (let i = 0; i < pts.length - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], d = Math.hypot(dx, dy); if (d > best) { best = d; ang = Math.atan2(dy, dx); } }
  const rot = (p) => [p[0] * Math.cos(-ang) - p[1] * Math.sin(-ang), p[0] * Math.sin(-ang) + p[1] * Math.cos(-ang)];
  const rp = pts.map(rot), xs = rp.map((p) => p[0]), ys = rp.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), Wm = x1 - x0, Hm = y1 - y0;
  const W = el.clientWidth || 600, H = Math.max(260, Math.min(380, W * Hm / Wm + 90)); el.style.height = H + 'px';
  const pad = 46, s = Math.min((W - pad * 2) / Wm, (H - pad * 2) / Hm), ox = (W - Wm * s) / 2, oy = (H - Hm * s) / 2;
  const P = (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  const path = 'M' + rp.map((p) => P(p).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z';
  const st = lv >= 1 ? levelState(lv) : (A.filter((x) => x.s === 'edificio' && x.lv === lv).sort((x, y) => SEV[y.e] - SEV[x.e])[0] || {e:'Operativo'}).e;
  const eqs = A.filter((x) => x.s === 'edificio' && (x.lv === lv || (x.d0 != null && lv >= x.d0 && lv <= x.d1)));
  const mapP = (e) => { const u = (e.px + 8) / 70, v = (e.py + 6) / 36; return P([x0 + Wm * (0.08 + 0.84 * u), y1 - Hm * (0.12 + 0.76 * v)]); };
  const sb = [5, 10, 20, 50].find((m) => m * s > 70) || 50;
  const nAng = -ang * 180 / Math.PI;
  const midX = P([x0 + Wm / 2, 0])[0];
  document.getElementById('planT').textContent = `Planta · ${nivelTxt(lv)}`; const pn = document.getElementById('planN'); if (pn) pn.textContent = 'Contorno real de OpenStreetMap a escala · posiciones de equipos aproximadas';
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Planta a escala de ${nivelTxt(lv)}">
    <defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,255,255,.07)" stroke-width="2"/></pattern></defs>
    <path d="${path}" fill="url(#hatch)" stroke="${st === 'Operativo' ? 'rgba(159,216,255,.8)' : EC[st]}" stroke-width="2.5" style="filter:drop-shadow(0 0 6px ${st === 'Operativo' ? 'rgba(159,216,255,.4)' : EC[st]})"/>
    <line x1="${midX}" y1="${oy}" x2="${midX}" y2="${oy + Hm * s}" stroke="rgba(255,255,255,.25)" stroke-dasharray="4 4"/>
    <text class="mlbl" x="${ox + 8}" y="${oy + 16}">Ala norte</text><text class="mlbl" x="${midX + 8}" y="${oy + 16}">Ala sur</text>
    <rect x="${midX - 22}" y="${oy + Hm * s / 2 - 18}" width="44" height="36" rx="4" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.25)"/><text class="mlbl" x="${midX}" y="${oy + Hm * s / 2 + 4}" text-anchor="middle">Núcleo</text>
    ${eqs.map((e) => { const p = mapP(e), on = e.id === a.id; return `${on ? `<circle class="pulse" cx="${p[0]}" cy="${p[1]}" r="7" fill="${EC[e.e]}"/>` : ''}<circle data-sel="${e.id}" cx="${p[0]}" cy="${p[1]}" r="${on ? 8 : 5.5}" fill="${EC[e.e]}" stroke="${on ? '#fff' : '#0a1220'}" stroke-width="2" style="cursor:pointer"><title>${esc(e.id)}</title></circle>${on ? `<text class="lbl" x="${p[0]}" y="${p[1] - 13}" text-anchor="middle">${esc(e.id)}</text>` : ''}`; }).join('')}
    <g transform="translate(${W - 34},34) rotate(${nAng})"><path d="M0,-16 L6,6 L0,2 L-6,6Z" fill="#F28C4E"/><text class="lbl" y="-20" text-anchor="middle">N</text></g>
    <g transform="translate(16,${H - 18})"><rect width="${sb * s}" height="5" fill="#fff"/><rect width="${sb * s / 2}" height="5" fill="#0a1220" stroke="#fff"/><text class="mlbl" x="0" y="-6">0</text><text class="mlbl" x="${sb * s}" y="-6" text-anchor="end">${sb} m</text></g>
    <text class="mlbl" x="${W - 12}" y="${H - 10}" text-anchor="end">${nf(Wm)} × ${nf(Hm)} m · ${S.foot ? 'huella OSM' : 'huella aproximada'}</text></svg>`;
}

/* ================= PREDICE ================= */
const CH = {textStyle:{color:'rgba(232,238,250,.7)', fontFamily:'Inter'}, grid:{left:58, right:18, top:36, bottom:34}, tooltip:{trigger:'axis', backgroundColor:'rgba(20,28,44,.94)', borderColor:'rgba(255,255,255,.14)', textStyle:{color:'#F4F6FB'}}};
const ax = (o) => Object.assign({axisLine:{lineStyle:{color:'rgba(255,255,255,.15)'}}, splitLine:{lineStyle:{color:'rgba(255,255,255,.06)'}}, axisLabel:{color:'rgba(232,238,250,.55)'}}, o);
function mkChart(id, opt) { const el = document.getElementById(id); if (!el || !window.echarts) { if (el) el.innerHTML = '<p class="note">Gráfico no disponible.</p>'; return null; } const c = echarts.init(el, null, {renderer:'svg'}); c.setOption(Object.assign({}, CH, opt)); S.charts.push(c); return c; }
function proyeccion(rows) {
  const red = S.red / 100, base = [], atl = [], sub = SITE[S.site].sub * 12 * USD, impl = SITE[S.site].impl * USD, ed = S.site === 'edificio';
  for (let y = 0; y < 5; y++) { const g = Math.pow(1.06, y), m = rows.reduce((s, a) => s + a.an * 1e6, 0) * Math.pow(1.03, y), fall = rows.reduce((s, a) => s + Math.min(0.95, risk(a).pa) * a.fa * 1e6, 0) * g; base.push(m + fall); atl.push(m * 1.05 + fall * (1 - red) + (ed ? sub + (y === 0 ? impl : 0) : 0)); }
  return {base, atl};
}
function curve(a, k) {
  const lam = -Math.log(1 - Math.min(0.97, k.p)) / 3, Tf = Math.max(1, Math.min(48, 1 / lam)), q0 = a.q, thr = 30;
  const kk = q0 > thr ? Math.log(q0 / thr) / Tf : 0.02;
  const rep = k.code === 'R' ? 100 : 85, k2 = kk * (k.code === 'R' ? 0.3 : 0.6), xs = [], sin = [], con = [];
  for (let m = 0; m <= 36; m++) { xs.push(m); sin.push(+Math.max(5, q0 * Math.exp(-kk * m)).toFixed(1)); con.push(m < 1 ? +(q0 * Math.exp(-kk * m)).toFixed(1) : +Math.max(5, rep * Math.exp(-k2 * (m - 1))).toFixed(1)); }
  const fm = sin.findIndex((v) => v <= thr); return {xs, sin, con, fm, thr};
}
function viewPredice() {
  const rows = site().map((a) => ({a, k:risk(a)})).sort((x, y) => y.k.r - x.k.r);
  const tot = rows.reduce((s, x) => s + x.k.r, 0), top = rows.slice(0, 5), share = top.reduce((s, x) => s + x.k.r, 0) / tot;
  const urg = rows.filter((x) => x.k.code === 'A' || x.k.code === 'R');
  const cInt = urg.reduce((s, x) => s + (x.k.code === 'R' ? x.a.rz : x.a.rep) * 1e6, 0), cEsp = urg.reduce((s, x) => s + x.k.esp, 0);
  const a = cur(), k = risk(a), pr = proyeccion(site()), ed = S.site === 'edificio', cv = curve(a, k);
  const sb = pr.base.reduce((s, v) => s + v, 0), sa = pr.atl.reduce((s, v) => s + v, 0), ah = sb - sa, pct = ah / sb;
  const opts = [['No actuar', k.esp, 'costo esperado 90 días'], ['Reparar', a.rep * 1e6, 'intervención hoy'], ['Reemplazar', a.rz * 1e6, 'activo nuevo']];
  const win = k.code === 'R' ? 2 : (k.code === 'A' || k.code === 'P') ? 1 : 0;
  const fDate = cv.fm >= 0 ? (() => { const d = today(); d.setMonth(d.getMonth() + cv.fm); return new Intl.DateTimeFormat('es-CL', {month:'long', year:'numeric'}).format(d); })() : null;
  V.innerHTML = `
  <section class="hero glass"><div><span class="badge">Motor de riesgo explicable · datos de clima y sismos en vivo</span>
    <h2>${top.length} activos concentran el <em>${nf(share * 100)} %</em> del riesgo</h2>
    <p>${urg.length} activos requieren acción ahora. Intervenirlos cuesta ${M(cInt)}; dejarlos fallar tiene un costo esperado de ${M(cEsp)} en los próximos 90 días.</p>
    <div class="stats"><div><b>${M(cInt)}</b><span>intervenir hoy</span></div><div><b>${M(cEsp)}</b><span>costo esperado de esperar</span></div><div><b>${nf(pct * 100)} %</b><span>menos gasto a 5 años</span></div></div>
    <div class="btns" style="margin-top:0"><button class="pill pri" id="planAll">Programar los ${urg.length} urgentes</button><button class="pill" data-go="actua">Ver órdenes</button></div></div>
    ${ring(share * 100, 'riesgo en 5 activos', '#F28C4E')}</section>
  <section class="grid2">
    <div class="card glass"><div class="hd"><div><h2>Ranking de riesgo · ${esc(SITE[S.site].corto)}</h2><p class="note">Probabilidad de falla en 90 días × criticidad</p></div></div>
      <div class="rklist">${rows.map(({a:x, k:q}) => `<div class="rk ${x.id === a.id ? 'sel' : ''}" data-sel="${esc(x.id)}"><span class="n">${q.r}</span><span><b>${esc(x.id)}</b> <span style="color:var(--mut)">${esc(x.n)}</span></span><span class="meter" style="margin:0"><i style="width:${q.r}%;background:${q.r >= 40 ? 'linear-gradient(90deg,#FF9F0A,#FF453A)' : q.r >= 30 ? '#FF9F0A' : '#40C8B0'}"></i></span><span class="rec ${q.code}">${esc(q.rec)}</span><button class="pill sm qa" data-ot="${esc(x.id)}">Crear OT</button></div>`).join('')}</div></div>
    <aside class="card glass"><div class="kick">Por qué · ${esc(a.tipo)} · ${esc(ubTxt(a))}</div><div class="ttl">${esc(a.id)} · ${esc(a.n)}</div>${chip(a.e)}
      <div style="display:flex;gap:22px;align-items:end;margin:14px 0 6px"><div><div class="big">${k.r}</div><div class="kick">riesgo de 100</div></div><div><div class="big" style="font-size:30px">${nf(k.p * 100)} %</div><div class="kick">falla en 90 días</div></div></div>
      <div class="ch" id="chParts" style="height:${80 + k.parts.length * 30}px"></div>
      <div class="alert ${k.code === 'R' || k.code === 'A' ? 'crit' : ''}"><b>Atlas recomienda: ${esc(k.rec)}.</b> ${esc(explain(a, k))}</div>
      <div class="cmp">${opts.map((o, i) => `<div class="${i === win ? 'win' : ''}">${o[0]}<b>${M(o[1])}</b>${o[2]}</div>`).join('')}</div>
      <div class="actbar"><button class="pill pri" data-ot="${esc(a.id)}">Crear orden: ${esc(k.rec.toLowerCase())}</button><button class="pill" id="post">Posponer 30 días</button></div>
      <p class="sample">Atlas recomienda y explica; decide el administrador.</p></aside>
  </section>
  <section class="card glass"><div class="hd"><div><h2>Curva de degradación de ${esc(a.id)}</h2><p class="note">Condición proyectada a 36 meses, con y sin intervención${fDate ? ` · sin actuar cruza el umbral de falla en <b style="color:var(--ink)">${fDate}</b>` : ''}</p></div></div><div class="ch" id="chCurve" style="height:320px"></div></section>
  <section class="card glass"><div class="hd"><div><h2>Gasto a 5 años: reactivo frente a predictivo</h2><p class="note">Mantención más costo esperado de fallas, con envejecimiento de 6 % anual${ed ? '; incluye implementación y suscripción de Atlas' : ''}</p></div>
    <div><p class="note" style="margin:0 0 6px">Fallas evitadas con mantención predictiva</p>${seg('red', [['10','10 %'],['20','20 %'],['30','30 %'],['40','40 %']], String(S.red))}</div></div>
    <div class="grid2b" style="margin-top:12px"><div class="ch" id="chProj" style="height:320px"></div>
    <div><div class="kpis">${kpi('Reactivo, 5 años', M(sb), '', false, 7, '#FF453A')}${kpi('Con Atlas, 5 años', M(sa), `−${nf(pct * 100)} %`, false, 8, '#30D158')}${kpi('Ahorro', M(Math.max(0, ah)), '', false, 9, '#40C8B0')}${kpi('Ingreso Atlas (2 %)', M(Math.max(0, ah) * 0.02), '', false, 10, '#F28C4E')}</div>
    ${ed ? `<p class="note" style="margin-top:12px">Suscripción referencial de USD 490 al mes e implementación de USD 12.000, a $950 por dólar (supuesto).</p>` : `<p class="note" style="margin-top:12px">Con el gasto anual de mantención de Providencia (${M(SITE.comuna.gasto)}, Cuenta Pública 2025), el supuesto conservador del pitch (10 %) libera <b style="color:var(--ink)">${M(SITE.comuna.gasto * 0.1)} al año</b>; la muestra sugiere hasta ${nf(pct * 100)} %, antes de la suscripción.</p>`}
    <p class="sample">Escenario ilustrativo con datos de muestra.</p></div></div></section>`;
  const parts = k.parts.slice().reverse();
  mkChart('chParts', {grid:{left:150, right:30, top:4, bottom:4}, tooltip:{show:false}, xAxis:{type:'value', show:false, max:40}, yAxis:{type:'category', data:parts.map((p) => p[0]), axisLine:{show:false}, axisTick:{show:false}, axisLabel:{color:'rgba(232,238,250,.75)', fontSize:12, width:140, overflow:'truncate'}},
    series:[{type:'bar', data:parts.map((p) => +(p[1] * 100).toFixed(1)), barWidth:12, showBackground:true, backgroundStyle:{color:'rgba(255,255,255,.06)', borderRadius:6}, itemStyle:{borderRadius:6, color:new echarts.graphic.LinearGradient(0, 0, 1, 0, [{offset:0, color:'#64A8FF'}, {offset:1, color:'#40C8B0'}])}, label:{show:true, position:'right', color:'#F4F6FB', formatter:(p) => nf(p.value) + ' pts'}}]});
  const mlab = (m) => { const d = today(); d.setMonth(d.getMonth() + m); return new Intl.DateTimeFormat('es-CL', {month:'short', year:'2-digit'}).format(d); };
  mkChart('chCurve', {legend:{top:0, right:0, textStyle:{color:'rgba(232,238,250,.75)'}}, xAxis:ax({type:'category', data:cv.xs.map(mlab), boundaryGap:false}), yAxis:ax({type:'value', min:0, max:100, axisLabel:{formatter:'{value} %', color:'rgba(232,238,250,.55)'}}),
    series:[{name:'Sin intervenir', type:'line', smooth:true, symbol:'none', data:cv.sin, itemStyle:{color:'#FF453A'}, lineStyle:{color:'#FF453A', width:3, type:'dashed'}, markLine:{symbol:'none', silent:true, data:[{yAxis:cv.thr, label:{formatter:'Umbral de falla', color:'#ff8a80', position:'insideEndTop'}, lineStyle:{color:'#FF453A', type:'dotted'}}]}, markPoint: cv.fm >= 0 ? {symbol:'pin', symbolSize:44, itemStyle:{color:'#FF453A'}, label:{formatter:'falla', fontSize:10}, data:[{coord:[cv.fm, cv.sin[cv.fm]]}]} : undefined},
      {name:`Con Atlas: ${k.code === 'R' ? 'reemplazo' : 'intervención'} en el mes 1`, type:'line', smooth:true, symbol:'none', data:cv.con, itemStyle:{color:'#30D158'}, lineStyle:{color:'#30D158', width:3}, areaStyle:{color:new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset:0, color:'rgba(48,209,88,.35)'}, {offset:1, color:'rgba(48,209,88,0)'}])}}]});
  const yr = new Date().getFullYear() + 1, cum = []; pr.base.reduce((s, v, i) => { const t = s + v - pr.atl[i]; cum.push(Math.round(t)); return t; }, 0);
  mkChart('chProj', {grid:{left:62, right:62, top:40, bottom:30}, legend:{top:0, right:0, textStyle:{color:'rgba(232,238,250,.75)'}}, tooltip:Object.assign({}, CH.tooltip, {valueFormatter:(v) => M(v)}), xAxis:ax({type:'category', data:pr.base.map((_, i) => String(yr + i))}),
    yAxis:[ax({type:'value', axisLabel:{formatter:(v) => M(v), color:'rgba(232,238,250,.55)'}}), ax({type:'value', splitLine:{show:false}, axisLabel:{formatter:(v) => M(v), color:'rgba(232,238,250,.55)'}})],
    series:[{name:'Reactivo', type:'bar', data:pr.base.map(Math.round), barGap:'15%', itemStyle:{borderRadius:[6, 6, 0, 0], color:'rgba(255,69,58,.75)'}}, {name:'Con Atlas', type:'bar', data:pr.atl.map(Math.round), itemStyle:{borderRadius:[6, 6, 0, 0], color:'rgba(48,209,88,.8)'}}, {name:'Ahorro acumulado', type:'line', yAxisIndex:1, smooth:true, data:cum, lineStyle:{color:'#F28C4E', width:3}, itemStyle:{color:'#F28C4E'}, symbolSize:7}]});
  V.querySelectorAll('[data-ot]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); S.sel[S.site] = b.dataset.ot; S.T = {screen:'ficha', id:b.dataset.ot}; setTab('actua'); }));
  document.getElementById('post').addEventListener('click', () => { logIt(`${a.id}: decisión pospuesta 30 días`); toast(`${a.id} pospuesto 30 días · queda en el registro`, false); });
  document.getElementById('planAll').addEventListener('click', () => { let n = 0; urg.forEach(({a:x, k:q}) => { if (!S.ots.some((o) => o.a === x.id && o.st !== 'cerrada')) { S.ots.push({id:'OT-' + (++S.seq), a:x.id, tipo:q.code === 'R' ? 'Reemplazo' : 'Correctiva', st:'abierta', tec:TEC[x.tipo === 'Clima' ? 2 : x.tipo === 'Luminaria' || x.tipo === 'Eléctrico' ? 0 : 1], costo:0}); n++; } }); logIt(`${n} órdenes creadas desde Predicción`); toast(`${n} órdenes de trabajo creadas`); navs(); });
}

/* ================= ACTÚA ================= */
function viewActua() {
  const ots = S.ots.filter((o) => byId(o.a).s === S.site);
  const col = (st, t) => { const L = ots.filter((o) => o.st === st); return `<div class="col"><h3><span>${t}</span><span>${L.length}</span></h3>${L.map((o) => { const a = byId(o.a); return `<div class="ot"><b>${esc(o.id)} · ${esc(o.a)}</b>${chip(a.e)}<div style="margin-top:6px">${esc(o.tipo)} · ${esc(o.tec)}</div>${o.costo ? `<div>Costo real ${M(o.costo)}${o.ah ? ` · ahorro ${M(o.ah)}` : ''}</div>` : ''}${o.st === 'validacion' ? `<button class="pill pri sm" data-val="${esc(o.id)}">Validar y cerrar</button>` : ''}${o.st === 'abierta' ? `<button class="pill sm" data-open="${esc(o.id)}">Abrir en el teléfono</button>` : ''}</div>`; }).join('') || '<p class="note">Sin órdenes.</p>'}</div>`; };
  const ah = ots.filter((o) => o.st === 'cerrada').reduce((s, o) => s + (o.ah || 0), 0);
  V.innerHTML = `
  <section class="grid2" style="grid-template-columns:minmax(19rem,25rem) minmax(0,1fr)">
    <div id="phone"></div>
    <div style="display:flex;flex-direction:column;gap:18px">
      <div class="hero glass" style="grid-template-columns:1fr"><div><span class="badge">Mide · Predice · <b>Actúa</b></span><h2>Del sticker NFC a la <em>orden cerrada</em></h2><p>El técnico acerca el teléfono al activo, ve la recomendación de Atlas y ejecuta la orden con evidencia. El supervisor valida, el activo vuelve a operativo y el ahorro queda documentado.</p></div></div>
      <div class="kpis">${kpi('Ahorro documentado', M(ah), '', false, 11, '#30D158')}${kpi('Ingreso Atlas, 2 %', M(ah * 0.02), '', false, 12, '#F28C4E')}${kpi('Órdenes cerradas', ots.filter((o) => o.st === 'cerrada').length, '', false, 13, '#64A8FF')}</div>
      <div class="card glass"><h2>Órdenes de trabajo · ${esc(SITE[S.site].corto)}</h2><p class="note">Técnico, supervisor y contratista ven la misma orden, cada uno con su rol</p>
      <div class="board" style="margin-top:12px">${col('abierta', 'Abiertas')}${col('validacion', 'En validación')}${col('cerrada', 'Cerradas')}</div></div>
    </div>
  </section>`;
  V.querySelectorAll('[data-val]').forEach((b) => b.addEventListener('click', () => cerrar(b.dataset.val)));
  V.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { const o = S.ots.find((x) => x.id === b.dataset.open); S.T = {screen:'ot', id:o.a, draft:nuevoDraft(byId(o.a), o)}; drawPhone(); }));
  drawPhone();
}
function nuevoDraft(a, o) {
  const k = risk(a), tipo = o ? o.tipo : (k.code === 'R' ? 'Reemplazo' : k.code === 'A' ? 'Correctiva' : 'Preventiva');
  return {ot:o ? o.id : 'OT-' + (++S.seq), tipo, tec:o ? o.tec : TEC[a.tipo === 'Luminaria' || a.tipo === 'Eléctrico' ? 0 : a.tipo === 'Clima' ? 2 : 1], chk:[false, false, false], foto:null, hh:tipo === 'Reemplazo' ? 8 : 5, mat:Math.round((tipo === 'Reemplazo' ? a.rz : a.rep * 0.6) * 1e6 / 1000) * 1000, esp:tipo === 'Reemplazo' ? k.pa * a.fa * 1e6 : k.esp};
}
const CHK = {Correctiva:['Aislar y bloquear el equipo','Reparar o cambiar la pieza dañada','Probar en operación normal'], Preventiva:['Inspección visual y limpieza','Lubricación y ajustes','Medición y registro de parámetros'], Reemplazo:['Retiro del equipo antiguo','Instalación del equipo nuevo','Puesta en marcha y prueba']};
function drawPhone() {
  const el = document.getElementById('phone'); if (!el) return;
  const T = S.T, a = T.id ? byId(T.id) : null, now = new Date();
  let body = '', title = 'Escanear';
  if (T.screen === 'scan' || !a) {
    const near = site().slice().sort((x, y) => risk(y).r - risk(x).r).slice(0, 4);
    body = `<p class="note" style="margin:0">Acerca el teléfono al sticker NFC o escanea el QR del activo</p><div class="nfc"><span></span><span></span><span></span><i>NFC</i></div>
    <button class="pill pri pbtn" data-ph="leer">Simular lectura de ${esc(cur().id)}</button>
    <p class="note" style="margin:6px 0 0">Mayor riesgo cerca de ti</p>${near.map((x) => `<button class="pick" data-ph="pick" data-id="${esc(x.id)}"><span><b>${esc(x.id)}</b><br><span class="note">${esc(x.n)}</span></span>${chip(x.e)}</button>`).join('')}`;
  } else if (T.screen === 'ficha') {
    const k = risk(a); title = a.id;
    body = `<div class="pcard"><div class="kick">ATL-${esc(a.id)} · leído ${hhmm(now)}</div><div class="ttl" style="font-size:18px">${esc(a.n)}</div>${chip(a.e)}
    ${a.nota ? `<div class="alert ${a.e === 'Crítico' ? 'crit' : a.e === 'Operativo' ? 'okk' : ''}">${esc(a.nota)}</div>` : ''}
    <dl class="facts" style="font-size:13.5px"><dt>Ubicación</dt><dd>${esc(ubTxt(a))}</dd><dt>Condición</dt><dd>${a.q} %</dd><dt>Última mantención</dt><dd>${fd(a.u)}</dd><dt>Riesgo</dt><dd><b>${k.r}</b> · ${nf(k.p * 100)} % en 90 días</dd></dl></div>
    <div class="pcard"><b>Atlas recomienda: ${esc(k.rec)}</b><p class="note" style="margin:4px 0 0">${esc(explain(a, k))}</p></div>
    <button class="pill pri pbtn" data-ph="crear">Crear orden de trabajo</button><button class="pill pbtn" data-ph="scan">Leer otro activo</button>`;
  } else if (T.screen === 'ot') {
    const d = T.draft, tot = d.hh * TARIFA_HH + d.mat, ok = d.chk.every(Boolean); title = d.ot;
    body = `<div class="kick">${esc(a.id)} · ${esc(a.n)}</div><div class="form">
      <label>Tipo de orden<select data-f="tipo">${['Correctiva','Preventiva','Reemplazo'].map((t) => `<option ${t === d.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Responsable<select data-f="tec">${TEC.map((t) => `<option ${t === d.tec ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <div class="pcard" style="padding:4px 12px">${CHK[d.tipo].map((c, i) => `<label class="chk"><input type="checkbox" data-c="${i}" ${d.chk[i] ? 'checked' : ''}>${c}</label>`).join('')}</div>
      <label class="pill" style="justify-content:center;flex-direction:row;color:var(--ink)">${d.foto ? 'Cambiar foto de evidencia' : 'Tomar o subir foto de evidencia'}<input type="file" accept="image/*" capture="environment" data-f="foto" style="position:absolute;width:1px;height:1px;opacity:0"></label>${d.foto ? `<img class="ev" src="${d.foto}" alt="Evidencia de la intervención">` : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label>Horas<input type="number" min="0" step="0.5" value="${d.hh}" data-f="hh"></label><label>Materiales, $<input type="number" min="0" step="1000" value="${d.mat}" data-f="mat"></label></div>
      <div style="display:flex;justify-content:space-between"><span class="note" style="margin:0">Costo total</span><b>${M(tot)}</b></div>
      <button class="pill pri pbtn" data-ph="enviar" ${ok ? '' : 'disabled'}>Cerrar y enviar a validación</button>${ok ? '' : '<p class="note" style="margin:0;text-align:center">Marca las tres tareas para cerrar</p>'}</div>`;
  } else if (T.screen === 'done') {
    title = 'Listo';
    body = `<div style="text-align:center;padding-top:40px"><div style="width:84px;height:84px;border-radius:50%;background:rgba(48,209,88,.2);display:grid;place-items:center;margin:0 auto 14px;font-size:40px;color:var(--ok)">✓</div><b style="font-size:19px">${esc(T.msg)}</b><p class="note">El supervisor recibe la orden. Al validarla, el activo vuelve a operativo y el ahorro queda documentado.</p></div><button class="pill pbtn" data-ph="scan">Leer otro activo</button>`;
  }
  el.innerHTML = `<div class="phone"><div class="screen"><div class="island"></div><div class="sbar"><span>${hhmm(now)}</span><span>5G ▮▮▮</span></div><div class="pbar"><b>${esc(title)}</b><span class="av" style="background:${SITE[S.site].col};width:30px;height:30px">${SITE[S.site].corto.slice(0,2).toUpperCase()}</span></div><div class="pbody">${body}</div></div></div>`;
  el.querySelectorAll('[data-ph]').forEach((b) => b.addEventListener('click', () => {
    const act = b.dataset.ph;
    if (act === 'leer') { S.T = {screen:'ficha', id:cur().id}; toast(`NFC leído: ATL-${cur().id}`); }
    if (act === 'pick') { S.sel[S.site] = b.dataset.id; S.T = {screen:'ficha', id:b.dataset.id}; toast(`NFC leído: ATL-${b.dataset.id}`); }
    if (act === 'scan') S.T = {screen:'scan'};
    if (act === 'crear') { const o = S.ots.find((x) => x.a === a.id && x.st === 'abierta'); S.T = {screen:'ot', id:a.id, draft:nuevoDraft(a, o)}; }
    if (act === 'enviar') { enviar(a); return; }
    drawPhone();
  }));
  el.querySelectorAll('[data-c]').forEach((c) => c.addEventListener('change', () => { S.T.draft.chk[+c.dataset.c] = c.checked; drawPhone(); }));
  el.querySelectorAll('[data-f]').forEach((f) => f.addEventListener('change', () => {
    const d = S.T.draft, k = f.dataset.f;
    if (k === 'foto') { const file = f.files && f.files[0]; if (file) { d.foto = URL.createObjectURL(file); toast('Foto de evidencia adjunta'); } }
    else if (k === 'hh' || k === 'mat') d[k] = Math.max(0, +f.value || 0);
    else { d[k] = f.value; if (k === 'tipo') { d.chk = [false, false, false]; d.mat = Math.round((f.value === 'Reemplazo' ? a.rz : a.rep * 0.6) * 1e6 / 1000) * 1000; d.hh = f.value === 'Reemplazo' ? 8 : 5; } }
    drawPhone();
  }));
}
function enviar(a) {
  const d = S.T.draft, tot = d.hh * TARIFA_HH + d.mat; let o = S.ots.find((x) => x.id === d.ot);
  if (!o) { o = {id:d.ot, a:a.id}; S.ots.push(o); }
  Object.assign(o, {tipo:d.tipo, tec:d.tec, st:'validacion', costo:tot, esp:d.esp});
  S.T = {screen:'done', id:a.id, msg:`${d.ot} enviada a validación`}; logIt(`${d.ot} enviada a validación por ${d.tec.split(' · ')[0]}`); toast(`${d.ot} enviada a validación`);
  if (S.tab === 'actua' && !document.body.classList.contains('solo')) render(); else drawPhone();
}
function cerrar(id) {
  const o = S.ots.find((x) => x.id === id), a = byId(o.a);
  if (o.esp == null) o.esp = o.tipo === 'Reemplazo' ? risk(a).pa * a.fa * 1e6 : risk(a).esp;
  o.st = 'cerrada'; o.ah = Math.max(0, (o.esp || 0) - o.costo);
  a.e = 'Operativo'; a.q = o.tipo === 'Reemplazo' ? 100 : Math.max(a.q, 85); if (o.tipo === 'Reemplazo') { a.ed = 0; a.f = 0; }
  a.u = ds(today()); const nx = today(); nx.setMonth(nx.getMonth() + 6); a.p = ds(nx); a.nota = `Orden ${o.id} cerrada el ${fd(a.u)}.`;
  logIt(`${o.id} validada: ${a.id} vuelve a operativo`); toast(`${o.id} cerrada · ahorro documentado ${M(o.ah)}`); render();
}

/* ================= ESG · HuellaChile ================= */
function viewEsg() {
  const rows = site().filter((a) => a.kwh > 0), ed = S.site === 'edificio';
  const hit = (a) => (ed && (a.id === 'UMA-2' || a.id === 'CH-1')) || (!ed && (a.sodio || a.id === 'BC-02'));
  const fOf = (a) => ed ? 0.75 : (a.id === 'BC-02' ? 0.8 : 0.55);
  const sim = (a) => S.esgSim && hit(a) ? fOf(a) : 1;
  const kwh = rows.reduce((s, a) => s + a.kwh, 0), kwh2 = rows.reduce((s, a) => s + a.kwh * sim(a), 0), kwhM = rows.reduce((s, a) => s + a.kwh * (hit(a) ? fOf(a) : 1), 0);
  const t = kwh / 1000 * FE, t2 = kwh2 / 1000 * FE, tM = (kwh - kwhM) / 1000 * FE;
  const byTipo = {}; rows.forEach((a) => { byTipo[a.tipo] = (byTipo[a.tipo] || 0) + a.kwh * sim(a) / 1000 * FE; });
  const sunset = S.wx ? S.wx.daily.sunset[0].slice(11) : null, sunrise = S.wx ? S.wx.daily.sunrise[1].slice(11) : null;
  const yr = new Date().getFullYear();
  const steps = ed ? [['Registro','Ventanilla Única del MMA con ClaveÚnica','done'],['Cuantificación','Inventario alcances 1, 2 y 3 · Atlas aporta el alcance 2','now'],['Reducción','Medidas con reducción verificable', S.esgSim ? 'now' : ''],['Neutralización y excelencia','Compensación y gestión integral','']] : [['Registro','Ventanilla Única del MMA con ClaveÚnica','done'],['Cuantificación comunal','Inventario de GEI de la comuna','now'],['Reducción','Medidas municipales con reducción verificable', S.esgSim ? 'now' : ''],['Excelencia','Gestión integral del carbono','']];
  const repTxt = `INFORME DE CUANTIFICACIÓN DE GEI · FORMATO HUELLACHILE (BORRADOR)
${SITE[S.site].nom} · ${ed ? 'Alcance organizacional' : 'Alcance comunal (activos municipales inventariados)'}
Generado por Atlas el ${fd(ds(today()))}

1. Antecedentes: ${ed ? 'Territoria · edificio de oficinas e innovación, Av. Santa Rosa 76, Santiago' : 'Municipalidad de Providencia · espacio público y edificios municipales'}.
2. Período de reporte: enero a diciembre de ${yr}. Año base propuesto: ${yr}.
3. Límites operacionales: activos inventariados en Atlas (${rows.length} con consumo eléctrico).
4. Inventario por alcance:
   · Alcance 1 (combustibles propios: grupo electrógeno, flota): por completar en el piloto.
   · Alcance 2 (electricidad comprada): ${nf(kwh)} kWh/año × 0,2017 tCO2e/MWh = ${nf(t, 1)} tCO2e/año.
   · Alcance 3 (contratistas, materiales de mantención): por completar en el piloto.
5. Factor de emisión: Sistema Eléctrico Nacional 2024, 0,2017 tCO2e/MWh (Cochilco, 2025).
6. Medida de reducción evaluada: ${ed ? 'reemplazo de UMA-2 y modernización de CH-1 (−25 %, supuesto)' : 'luminarias de sodio a LED (−45 %, rango Ministerio de Energía) y programación horaria de BC-02 (−20 %, supuesto)'}. Reducción estimada: ${nf(tM, 1)} tCO2e/año.
7. Trazabilidad: cada cifra se vincula al activo, su medición y su orden de trabajo en Atlas.
8. Verificación: los sellos HuellaChile requieren verificación por tercera parte independiente.
Marco: Programa HuellaChile, Ministerio del Medio Ambiente; Ley 21.455, art. 30 (sistema de certificación voluntaria).

Datos de muestra del MVP.`;
  V.innerHTML = `
  <section class="hero glass"><div><span class="badge">Programa HuellaChile · Ministerio del Medio Ambiente</span>
    <h2>${ed ? 'Dos equipos de clima' : 'La bomba de calor y el sodio'} pesan en la <em>huella</em></h2>
    <p>Atlas convierte el consumo de cada activo en emisiones de alcance 2 con el factor oficial del sistema eléctrico y prepara el informe con el formato de HuellaChile para postular a sus sellos.</p>
    <div class="stats"><div><b>${nf(kwh2 / 1000)} MWh</b><span>consumo anual</span></div><div><b>${nf(t2, 1)} t</b><span>CO₂e alcance 2</span></div><div><b style="color:var(--ok)">${nf(t - t2, 1)} t</b><span>evitadas con la medida</span></div>${!ed && sunset ? `<div><b>${sunset}</b><span>encendido de alumbrado hoy (puesta de sol)</span></div>` : ''}</div>
    <label class="switch"><input type="checkbox" id="sim" ${S.esgSim ? 'checked' : ''}>${ed ? 'Aplicar reemplazo de UMA-2 y CH-1' : 'Aplicar LED y programación de BC-02'}</label>
    <div class="steps">${steps.map(([n, d, c]) => `<div class="step ${c}"><b>${c === 'done' ? '✓ ' : ''}${n}</b>${d}</div>`).join('')}</div></div>
    ${ring(S.esgSim ? (t - t2) / t * 100 : 0, 'de reducción', '#30D158')}</section>
  <section class="grid2b">
    <div class="card glass"><h2>Emisiones mensuales, tCO₂e</h2><p class="note">Perfil estacional: clima en verano y alumbrado en invierno${S.esgSim ? ' · con la medida aplicada' : ''}</p><div class="ch" id="chMes"></div></div>
    <div class="card glass"><h2>Emisiones por tipo de activo</h2><p class="note">Alcance 2, tCO₂e al año</p><div class="ch" id="chTipo"></div></div>
  </section>
  <section class="grid2b">
    <div class="card glass"><h2>Mayores consumos, kWh al año</h2><p class="note">${S.esgSim ? 'En naranja, los activos intervenidos' : 'Situación actual'}</p>
      <div class="bars" style="margin-top:14px">${rows.slice().sort((x, y) => y.kwh - x.kwh).slice(0, 8).map((a, i, arr) => `<div class="bar" data-sel="${esc(a.id)}" style="cursor:pointer"><span><b>${esc(a.id)}</b> <span style="color:var(--mut)">${esc(a.tipo)}</span></span><span class="t"><i style="width:${(a.kwh * sim(a) / arr[0].kwh * 100).toFixed(1)}%;background:${sim(a) < 1 ? 'linear-gradient(90deg,#F28C4E,#FFC79E)' : 'linear-gradient(90deg,#0E5E52,#40C8B0)'}"></i></span><span class="v">${nf(a.kwh * sim(a))}</span></div>`).join('')}</div>
      <p class="sample">${ed ? 'Reducción de 25 % por reemplazo de equipos de clima: supuesto del MVP.' : 'LED: −45 %, dentro del rango de 40 % a 90 % que informa el Ministerio de Energía. BC-02: −20 % por programación horaria, supuesto del MVP.'}${S.aq ? ` Calidad del aire hoy: MP2,5 ${nf(S.aq.pm2_5)} µg/m³ (Open-Meteo).` : ''}</p></div>
    <div class="card glass"><div class="hd"><div><h2>Informe formato HuellaChile</h2><p class="note">Borrador para la Ventanilla Única del MMA</p></div><div class="tools"><button class="pill sm" id="cp">Copiar</button><button class="pill sm" id="dl">Descargar</button></div></div><div class="rep">${esc(repTxt)}</div>
      <div class="actbar"><a class="pill pri" href="https://huellachile.mma.gob.cl/" target="_blank" rel="noopener" style="text-decoration:none">Ir a HuellaChile</a><span class="note" style="align-self:center">La postulación se hace con ClaveÚnica; los sellos exigen verificación de tercera parte.</span></div></div>
  </section>`;
  const mes = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const prof = (a, m) => { const summer = [1.35, 1.3, 1.15, .9, .75, .7, .7, .75, .85, 1, 1.15, 1.3][m], night = [.8, .85, .95, 1.05, 1.15, 1.2, 1.2, 1.1, 1, .9, .85, .8][m]; return a.tipo === 'Clima' || a.tipo === 'Edificio municipal' ? summer : a.tipo === 'Luminaria' ? night : a.tipo === 'Riego' ? summer * 1.1 : 1; };
  const mk = (f) => mes.map((_, m) => +rows.reduce((s, a) => s + a.kwh * f(a) / 12 * prof(a, m) / 1000 * FE, 0).toFixed(2));
  const base = mk(() => 1), med = mk(sim);
  mkChart('chMes', {legend:{top:0, right:0, textStyle:{color:'rgba(232,238,250,.75)'}}, xAxis:ax({type:'category', data:mes}), yAxis:ax({type:'value'}),
    series:[{name:'Línea base', type:'bar', data:base, itemStyle:{borderRadius:[5, 5, 0, 0], color:'rgba(255,255,255,.18)'}, barGap:'-100%'}, {name: S.esgSim ? 'Con la medida' : 'Actual', type:'bar', data:med, itemStyle:{borderRadius:[5, 5, 0, 0], color:new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset:0, color:'#40C8B0'}, {offset:1, color:'#0E5E52'}])}}]});
  const pal = ['#40C8B0', '#F28C4E', '#64A8FF', '#c4527f', '#FFC79E', '#98989D', '#30D158'];
  mkChart('chTipo', {tooltip:{trigger:'item', backgroundColor:'rgba(20,28,44,.94)', borderColor:'rgba(255,255,255,.14)', textStyle:{color:'#F4F6FB'}, valueFormatter:(v) => nf(v, 1) + ' t'}, legend:{orient:'vertical', right:0, top:'middle', textStyle:{color:'rgba(232,238,250,.75)'}},
    series:[{type:'pie', radius:['52%', '78%'], center:['36%', '52%'], itemStyle:{borderColor:'#0a1220', borderWidth:3, borderRadius:8}, label:{show:true, position:'center', formatter:() => `${nf(t2, 1)} t`, color:'#F4F6FB', fontSize:22, fontWeight:700}, data:Object.entries(byTipo).map(([n, v], i) => ({name:n, value:+v.toFixed(2), itemStyle:{color:pal[i % pal.length]}}))}]});
  document.getElementById('sim').addEventListener('change', (e) => { S.esgSim = e.target.checked; toast(S.esgSim ? 'Medida aplicada al escenario' : 'Escenario actual'); setTimeout(() => render(), 260); });
  document.getElementById('cp').addEventListener('click', async () => { try { await navigator.clipboard.writeText(repTxt); toast('Informe copiado'); } catch (_) { toast('Selecciona el texto y cópialo', false); } });
  document.getElementById('dl').addEventListener('click', () => { try { const b = new Blob([repTxt], {type:'text/plain;charset=utf-8'}); const u = URL.createObjectURL(b); const l = document.createElement('a'); l.href = u; l.download = `HuellaChile_${S.site}_${ds(today())}.txt`; document.body.append(l); l.click(); setTimeout(() => { URL.revokeObjectURL(u); l.remove(); }, 400); toast('Informe descargado'); } catch (_) { toast('Descarga no disponible aquí: usa Copiar', false); } });
}

route();
loadWeather(); loadQuakes(); loadOSM(); loadFootprint();
}
