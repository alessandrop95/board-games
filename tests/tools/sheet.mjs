// Provino di tutti i giochi: pagina iniziale e tavolo (partita guidata), foto e errori. Per controllare a occhio le modifiche allo stile comune.
// Uso: node tests/tools/sheet.mjs <cartella delle foto>
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '../..'), OUT = process.argv[2], PORT = 9170 + Math.floor(Math.random() * 90) * 2;
const EXE = process.env.BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(f => fs.existsSync(f));
const wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const kids = [spawn(process.execPath, [path.join(HERE, 'broker.js'), ROOT, String(PORT)], { stdio: 'ignore' }), spawn(EXE, ['--headless=new', '--remote-debugging-port=' + (PORT + 1), '--user-data-dir=' + fs.mkdtempSync(path.join(os.tmpdir(), 'bgs-')), '--mute-audio', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', 'about:blank'], { stdio: 'ignore' })];
const D = 'http://127.0.0.1:' + (PORT + 1);
for (let i = 0; i < 60; i++) { try { await (await fetch(D + '/json')).json(); break; } catch { await wait(250); } }
const list = fs.readdirSync(path.join(ROOT, 'src')).filter(g => fs.existsSync(path.join(ROOT, g, 'index.html')) && (!process.env.ONLY || process.env.ONLY.split(' ').includes(g))), todo = list.slice();
async function worker() {
  for (let g; (g = todo.shift());) {
    const t = await (await fetch(D + '/json/new?about:blank', { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let id = 0; const cb = {}, err = []; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) cb[m.id]?.(m.result); else if (m.method === 'Runtime.exceptionThrown') err.push((m.params.exceptionDetails.exception?.description || '').slice(0, 160)); };
    const cmd = (method, params = {}) => new Promise(r => { cb[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
    const js = async x => (await cmd('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true }))?.result?.value;
    const shot = async n => fs.writeFileSync(path.join(OUT, g + '-' + n + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 75 })).data, 'base64'));
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 780, deviceScaleFactor: 1, mobile: true });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "localStorage.setItem('pp-nick','Ale');localStorage.setItem('pp-eco','off')" });
    await cmd('Page.navigate', { url: `http://127.0.0.1:${PORT}/${g}/?broker=ws://127.0.0.1:${PORT}/` }); await wait(2600); await shot('1');
    const wide = await js('return document.documentElement.scrollWidth');
    await js("if(window.Coach)Coach.start();return 1"); let ph = ''; for (let i = 0; i < 24 && ph !== 'play'; i++) { await wait(400); ph = await js("return window.App&&App.doc&&App.doc.phase"); }
    await js("var b=document.querySelector('[data-act=introdone],[data-act=introskip]');if(b)b.click();if(window.App&&App.sheet){App.sheet=null;window.renderSheet&&renderSheet()}return 1"); await wait(1900); await shot('2');
    console.log([g, ph, wide > 391 ? 'LARGA ' + wide : '', (await js('return document.documentElement.scrollWidth')) > 391 ? 'TAVOLO LARGO' : '', err[0] || ''].filter(Boolean).join(' | '));
    ws.close(); await fetch(D + '/json/close/' + t.id);
  }
}
await Promise.all([1, 2, 3, 4, 5, 6].map(worker)); kids.forEach(k => k.kill()); process.exit();
