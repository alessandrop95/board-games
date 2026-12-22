// Misura dei consumi: un telefono simulato (schermo 3x, CPU rallentata) apre l'app e si contano lavoro della CPU,
// messaggi e connessioni di rete, fotogrammi della neve e animazioni infinite accese.
// Uso: node tests/tools/perf.mjs [cartella del sito] [secondi]     (serve Edge o Chrome; BROWSER=percorso per sceglierlo)
import { spawn } from 'node:child_process';
import net from 'node:net'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(process.argv[2] || path.join(HERE, '../..')), SECS = +(process.argv[3] || 20);
const EXE = process.env.BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => fs.existsSync(f));
const wait = ms => new Promise(r => setTimeout(r, ms)), BASE = 9300 + Math.floor(Math.random() * 400) * 10;
const kids = [], servers = [];
// proxy che ritarda ogni pacchetto: un server lontano o un telefono in affanno
function delayed(port, to, ms) { const s = net.createServer(a => { const b = net.connect(to, '127.0.0.1'); const pipe = (x, y) => { x.on('data', d => setTimeout(() => y.destroyed || y.write(d), ms)); x.on('close', () => y.destroy()); x.on('error', () => y.destroy()); }; pipe(a, b); pipe(b, a); }); s.listen(port); servers.push(s); }
async function browser(dbg) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bgperf-'));
  kids.push(spawn(EXE, ['--headless=new', '--remote-debugging-port=' + dbg, '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' }));
  for (let i = 0; i < 60; i++) { try { const l = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); const p = l.find(x => x.type === 'page'); if (p) return p.webSocketDebuggerUrl; } catch {} await wait(250); }
  throw new Error('browser non partito');
}
async function run(k, name, page, o) {
  const port = BASE + k * 10, sock = [1, 2, 3].map(i => port + i);
  kids.push(spawn(process.execPath, [path.join(HERE, 'broker.js'), ROOT, String(port)], { stdio: 'ignore' }));
  sock.forEach(p => delayed(p, port, o.delay || 5));
  const ws = new WebSocket(await browser(port + 5)); await new Promise(r => ws.onopen = r);
  let id = 0; const cb = {}, n = { sent: 0, recv: 0, bytes: 0, open: 0, err: [] };
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { cb[m.id]?.(m.result); return; }
    if (m.method === 'Network.webSocketFrameSent') n.sent++; if (m.method === 'Network.webSocketFrameReceived') { n.recv++; n.bytes += m.params.response.payloadData.length; }
    if (m.method === 'Network.webSocketCreated') n.open++; if (m.method === 'Runtime.exceptionThrown') n.err.push(m.params.exceptionDetails.exception?.description?.slice(0, 200)); };
  const cmd = (method, params = {}) => new Promise(r => { cb[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const js = async x => (await cmd('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true }))?.result?.value;
  for (const d of ['Page', 'Network', 'Runtime', 'Performance']) await cmd(d + '.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('pp-nick','Ale');${o.pre || ''};window.__arc=0;(function(){var a=CanvasRenderingContext2D.prototype,c=a.clearRect;a.clearRect=function(){window.__arc++;return c.apply(this,arguments)}})();` });
  await cmd('Page.navigate', { url: `http://127.0.0.1:${port}/${page}?feste=1&broker=${sock.map(p => 'ws://127.0.0.1:' + p + '/').join(',')}` });
  await wait(3000 + (o.delay || 0) * 3);
  // 40 tavoli aperti da altri, sparsi tra i giochi: come una serata con gente
  await js(`const c=await Net._client(0);const now=Date.now();for(let i=0;i<40;i++)c.publish(['skyjo','flip7','scopa','cabo'][i%4]+'/v1/lobby/t'+i,JSON.stringify({v:1,id:'t'+i,vis:'public',code:'AB'+String.fromCharCode(65+i%26)+'C',host:'Amico'+i,n:2,max:6,phase:'lobby',note:'',t:now,c:now-3e5,g:'Skyjo'}),true)`);
  if (o.table) {
    await js(`Coach.start();return 1`); await wait(9000 + (o.delay || 0) * 6);
    await js(`App.sheet=null;renderSheet();return 1`);
  }
  if (o.cpu) await cmd('Emulation.setCPUThrottlingRate', { rate: o.cpu });
  if (o.idle) await wait(o.idle);
  await wait(1500);
  const met = async () => Object.fromEntries((await cmd('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const a = await met(), n0 = { ...n }, f0 = await js('return __arc'), t0 = Date.now();
  await wait(SECS * 1000);
  const b = await met(), T = (Date.now() - t0) / 1000, f1 = await js('return __arc');
  const inf = await js(`return document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations===Infinity).length`);
  const glass = await js(`return [...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return s.backdropFilter&&s.backdropFilter!=='none'&&e.getClientRects().length}).length`);
  const st = await js(`return {phase:window.App&&App.doc?App.doc.phase:'-',eco:document.documentElement.className}`);
  ws.close();
  return { prova: name, 'CPU %': +((b.TaskDuration - a.TaskDuration) / T * 100).toFixed(1), 'stili/s': +((b.RecalcStyleCount - a.RecalcStyleCount) / T).toFixed(1), 'neve fps': +((f1 - f0) / T).toFixed(1), 'anim. infinite': inf, vetri: glass, 'msg/min': Math.round((n.sent - n0.sent + n.recv - n0.recv) / T * 60), 'KB/min': Math.round((n.bytes - n0.bytes) / 1024 / T * 60), 'conn. nuove/min': +((n.open - n0.open) / T * 60).toFixed(1), stato: st.phase, classi: st.eco, errori: n.err.length ? n.err[0] : '' };
}
const LOW = `localStorage.setItem('pp-eco','on')`;
const CASES = [
  ['home, mano sullo schermo', '', { cpu: 4 }], ['home, ferma da 25 s', '', { cpu: 4, idle: 25000 }],
  ['partita (skyjo)', 'skyjo/', { cpu: 4, table: 1 }], ['partita (gattomina), ferma', 'gattomina/', { cpu: 4, table: 1, idle: 22000 }],
  ['partita, telefono in affanno', 'skyjo/', { cpu: 6, table: 1, delay: 450 }], ['home, telefono in affanno', '', { cpu: 6, delay: 450 }],
  ['partita, risparmio attivo', 'flip7/', { cpu: 4, table: 1, pre: LOW }]
].filter(c => !process.env.ONLY || c[0].includes(process.env.ONLY));
try { console.table(await Promise.all(CASES.map((c, i) => run(i, ...c)))); }
catch (e) { console.error(e); process.exitCode = 1; }
finally { kids.forEach(k => k.kill()); servers.forEach(s => s.close()); setTimeout(() => process.exit(), 300); }
