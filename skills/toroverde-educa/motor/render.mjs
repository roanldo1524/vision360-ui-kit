// Renderiza el proyecto a video (sin audio). Uso: node motor/render.mjs proyectos/<nombre> [--fotos 1.5,6,12]
// --fotos: solo saca fotogramas sueltos y una hoja de contacto, para revisar antes del render completo.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn, execFileSync } from 'node:child_process';
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const MOTOR = path.dirname(fileURLToPath(import.meta.url));
const PROY = path.resolve(process.argv[2]); const OUT = path.join(PROY, 'salida');
const fotos = process.argv.includes('--fotos') ? process.argv[process.argv.indexOf('--fotos') + 1].split(',').map(Number) : null;
// Página temporal dentro del motor, apuntando al proyecto
const rel = path.relative(MOTOR, PROY).split(path.sep).join('/');
const page = path.join(MOTOR, '_pagina.html');
fs.writeFileSync(page, fs.readFileSync(path.join(MOTOR, 'pagina.html'), 'utf8').replaceAll('PROYECTO', rel));
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + page); await p.evaluate(() => document.fonts.ready);
if (errs.length) { console.error('Error en la página:', errs.join('\n')); process.exit(1); }
const D = await p.evaluate(() => window.DURATION);
if (fotos) {
  const dir = path.join(OUT, 'fotos'); fs.mkdirSync(dir, { recursive: true }); const files = [];
  for (const t of fotos) { await p.evaluate(t => render(t), t); const f = path.join(dir, `t_${String(t).padStart(5, '0')}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 85 }); files.push(f); }
  try { execFileSync('montage', [...files, '-tile', `${Math.min(8, files.length)}x`, '-geometry', '270x480+3+3', path.join(OUT, 'hoja.jpg')]); console.log('hoja de contacto:', path.join(OUT, 'hoja.jpg')); } catch { console.log('fotos en', dir); }
} else {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', path.join(OUT, 'video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(D * 30);
  for (let f = 0; f < N; f++) {
    await p.evaluate(t => render(t), f / 30);
    const buf = await p.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) process.stdout.write(`\r${Math.round(100 * f / N)} %`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(`\rvideo: ${D.toFixed(1)} s`);
}
if (errs.length) console.error('Avisos:', errs.join('\n'));
await b.close(); fs.unlinkSync(page);
