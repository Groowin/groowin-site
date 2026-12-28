// node test/sound.js [wav шығаратын бума]: әр дыбысты OfflineAudioContext-те өлшейді (Playwright керек)
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: '<p>' })); await p.goto('http://x.test/');
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../sound.js'), 'utf8') });
  const R = await p.evaluate(async () => {
    const out = [], { S, master } = UBT.sound, L = Object.keys(S).flatMap((k) => (k === 'tick' || k === 'coin' ? [[k, 0], [k, 1]] : [[k, 1]]));
    for (const [id, k] of L) {
      const c = new OfflineAudioContext(1, 44100 * 6, 44100); S[id](c, master(c), .5, k); const a = (await c.startRendering()).getChannelData(0);
      /* алғашқы 0,5 с: компрессор орнына келеді */ let pk = 0, last = 0, dc = 0; a.forEach((x, i) => { const v = Math.abs(x); pk = Math.max(pk, v); dc += x; if (v > .003) last = i; }); let r = 0; const w = 4410; for (let i = 0; i + w < last + w; i += w / 2) { let s = 0; for (let j = 0; j < w; j++) s += (a[i + j] || 0) ** 2; r = Math.max(r, Math.sqrt(s / w)); }
      out.push({ id: id + (k === 1 && (id === 'tick' || id === 'coin') ? ' 1' : id === 'tick' || id === 'coin' ? ' 0' : ''), pk: +pk.toFixed(3), rms: +r.toFixed(3), s: +(last / 44100 - .5).toFixed(2), bad: a.some((x) => !isFinite(x)), wav: Array.from(a.subarray(0, Math.min(a.length, last + 2000)), (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)) });
    } return out;
  });
  let bad = 0; for (const x of R) { const e = x.bad || x.pk < .02 || x.pk > .98 || x.s > 4; if (e) bad++; console.log(x.id.padEnd(9), 'шың', x.pk, 'rms', x.rms, 'ұзақтығы', x.s, e ? 'ҚАТЕ' : ''); }
  const g = (n) => R.find((x) => x.id === n); if (g('tick 1').pk <= g('tick 0').pk * 1.5) { bad++; console.log('тик өспейді'); } if (g('click').rms > g('good').rms) { bad++; console.log('клик тым қатты'); }
  if (process.argv[2]) for (const x of R) { const d = Buffer.alloc(44 + x.wav.length * 2); d.write('RIFF', 0); d.writeUInt32LE(36 + x.wav.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(44100, 24); d.writeUInt32LE(88200, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(x.wav.length * 2, 40); x.wav.forEach((v, i) => d.writeInt16LE(v, 44 + i * 2)); fs.writeFileSync(path.join(process.argv[2], x.id.replace(' ', '') + '.wav'), d); }
  await b.close(); console.log('Қате: ' + bad); process.exit(bad ? 1 : 0);
})();
