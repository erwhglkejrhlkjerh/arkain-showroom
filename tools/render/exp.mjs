// node exp.mjs <outDir> <N> [pList comma]  — 쇼룸 lab 장면을 프레임마다 GLB + 카메라로 내보냄
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const [out, N = '96', plist = '', LINE = 'mono'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const port = 9900 + Math.floor(Math.random() * 300), dir = 'D:/ARKAIN/TOOLS/_render_work/prof/e' + port; mkdirSync(dir, { recursive: true });
const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--window-size=1600,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws; for (let i = 0; i < 40; i++) { try { const l = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const pg = l.find(x => x.type === 'page'); if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); break; } } catch (e) { } await sleep(250); }
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async js => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result.result.value; };
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `http://localhost:8790/lab/line.html?l=${LINE}&p=0&live` }); await sleep(4000);
for (const f of ['화이트', '월넛']) { let d; try { d = await ev(`__lab.plyPng('${f}')`); } catch (e) { continue; } writeFileSync(`${out}/ply_${f === '화이트' ? 'white' : 'walnut'}.png`, Buffer.from(d.split(',')[1], 'base64')); }
const ps = plist ? plist.split(',').map(Number) : Array.from({ length: +N }, (_, i) => i / (+N - 1));
const meta = [];
for (let i = 0; i < ps.length; i++) {
  await ev(`__lab.setP(${ps[i]})`); await sleep(120);
  const r = await ev(`__lab.exportFrame()`);
  const name = String(i).padStart(4, '0');
  writeFileSync(`${out}/${name}.glb`, Buffer.from(r.glb, 'base64'));
  meta.push({ i, p: ps[i], file: `${name}.glb`, cam: r.cam, W: r.W, fin: r.fin, door: r.door });
}
writeFileSync(`${out}/frames.json`, JSON.stringify(meta, null, 1));
console.log('frames', meta.length);
ws.close(); ch.kill(); process.exit(0);
