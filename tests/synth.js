// Karplus-Strong plucked string, with optional hum, noise, and soft-clip "crunch"
function ks(freq, sr, dur, amp=0.5, seed=1){
  const N = Math.round(dur*sr), out = new Float32Array(N);
  const L = sr/freq, Li = Math.floor(L + 0.4), frac = L + 0.5 - Li; // loop delay = Li - 0.5 + allpass
  const buf = new Float32Array(Li+2); let s = seed;
  const rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647*2-1; };
  // pick position ~ 1/5 of string: comb the noise burst
  for(let i=0;i<buf.length;i++) buf[i]=rnd();
  const pp = Math.max(1, Math.round(Li/5)); const b2 = buf.slice();
  for(let i=0;i<buf.length;i++) buf[i]=b2[i]-b2[(i+pp)%buf.length];
  let idx=0, last=0; const decay = Math.pow(0.001, 1/(freq*3.5)); // ~3.5 s T60
  // fractional delay via first-order allpass
  const C=(1-frac)/(1+frac); let apx=0, apy=0;
  for(let n=0;n<N;n++){
    const a = buf[idx], b = buf[(idx+1)%(Li)];
    let y = decay*0.5*(a+b);
    const ap = C*y + apx - C*apy; apx=y; apy=ap;
    out[n]=ap*amp; buf[idx]=ap; idx=(idx+1)%Li;
  }
  return out;
}
function mix(sr, events, total, {hum=0, noise=0, drive=0}={}){
  const out = new Float32Array(Math.round(total*sr));
  for(const e of events){ const s=ks(e.f, sr, e.dur, e.amp||0.4, e.seed||7); const o=Math.round(e.t*sr);
    for(let i=0;i<s.length && o+i<out.length;i++){ out[o+i]+=s[i]; } }
  let s=12345; const rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647*2-1; };
  for(let i=0;i<out.length;i++){
    let x = out[i] + hum*(Math.sin(2*Math.PI*60*i/sr)+0.3*Math.sin(2*Math.PI*180*i/sr)) + noise*rnd();
    if(drive>0) x = Math.tanh(x*(1+drive))/Math.tanh(1+drive);
    out[i]=x;
  }
  return out;
}
// A more realistic electric-guitar string, by additive synthesis: stretched (inharmonic) partials,
// pick and pickup position, treble that dies faster, two slightly detuned polarisations (beating),
// a pitch that starts a few cents sharp, and a short pick click. Harder for a detector than ks():
// comb filters at k/P only partly cancel it, and it stays bright while it rings.
function pluck(freq, sr, dur, amp=0.5, seed=1){
  const N = Math.round(dur*sr), out = new Float32Array(N);
  let s = seed*7919+13; const rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  const B = (freq < 200 ? 1.2e-4 : 4e-5) * (0.7 + 0.6*rnd());        // inharmonicity (wound strings more)
  const pick = 0.12 + 0.1*rnd(), pu = 0.16 + 0.06*rnd();            // pick and pickup position along the string
  const t60 = 5.5 - 2.5*Math.min(1, freq/660);                       // seconds, fundamental
  const sharp = 0.0025*(0.5+rnd()), glide = 0.12;                    // starts up to ~4 cents sharp
  const det = 0.0006*(0.5+rnd());                                    // second polarisation, ~1 cent away
  const TWO_PI = 2*Math.PI;
  let peak = 0;
  for(let k=1; k*freq*Math.sqrt(1+B*k*k) < Math.min(7000, 0.45*sr); k++){
    const fk = k*freq*Math.sqrt(1+B*k*k);
    const a = Math.abs(Math.sin(k*Math.PI*pick)*Math.sin(k*Math.PI*pu))/k / (1 + Math.pow(fk/4500, 2)); // pickup + tone roll-off
    if (a < 1e-4) continue;
    const tk = t60/(1 + 0.25*(k-1) + Math.pow(fk/2500, 2)), dk = Math.log(1000)/tk;
    const ph1 = TWO_PI*rnd(), ph2 = TWO_PI*rnd(), mix2 = 0.35;
    let p1 = ph1, p2 = ph2;
    for(let n=0;n<N;n++){
      const t = n/sr, f = fk*(1 + sharp*Math.exp(-t/glide)), e = a*Math.exp(-dk*t);
      p1 += TWO_PI*f/sr; p2 += TWO_PI*f*(1+det)/sr;
      out[n] += e*(Math.sin(p1) + mix2*Math.sin(p2));
    }
  }
  // pick click: 4 ms of filtered noise
  let lp = 0;
  for(let n=0;n<Math.min(N, Math.round(0.004*sr));n++){ lp += 0.5*((rnd()*2-1) - lp); out[n] += 0.25*lp*(1 - n/(0.004*sr)); }
  const at = Math.round(0.0015*sr);
  for(let n=0;n<N;n++){ if(n<at) out[n] *= n/at; const v=Math.abs(out[n]); if(v>peak) peak=v; }
  for(let n=0;n<N;n++) out[n] *= amp/(peak||1);
  return out;
}
module.exports={ks,mix,pluck};
