// Single notes picked while a strummed chord still rings (nothing muted in between), on the realistic
// string of synth.js. The notes must still be identified; before the linear-prediction removal of
// ringing notes (v1.18.0) about a third of them were lost.
const { run, SCEN } = require('./detect-bench.js');
const opts = { hum: 0, onset: 'flux', sens: 'normal', ring: 'normal', pitchLp: false, confirm: 2 };
let n = 0, right = 0, wrong = 0, extra = 0;
for (const [name, notes, cfg] of SCEN.filter((s) => /strum|power chord/.test(s[0]))) {
  const r = run(opts, 48000, notes, cfg, 'real');
  n += r.n; right += r.right; wrong += r.wrong; extra += r.extra;
  console.log(`${r.right === r.n ? 'ok  ' : '    '} ${name}: ${r.right}/${r.n}${r.wrong ? ', wrong ' + r.wrong : ''}${r.unclear ? ', unclear ' + r.unclear : ''}${r.missed ? ', missed ' + r.missed : ''}`);
}
console.log(`notes over a ringing strum: ${right}/${n} right, ${wrong} wrong, ${extra} extra`);
process.exitCode = right >= 0.88 * n && wrong <= 1 && extra <= 1 ? 0 : 1;
