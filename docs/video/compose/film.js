'use strict';
/* PQ Vault — launch film controller.
   Deterministic: window.__seek(t) sets every visual property for time t (seconds). No CSS transitions/animations. */

const SCENES = [
  { id: 's1', start: 0.0,  dur: 5.8,  vo: 0.5,  fin: 0.65, fout: 0.32, chapter: '01 — The problem' },
  { id: 's2', start: 5.8,  dur: 5.5,  vo: 0.45, fin: 0.32, fout: 0.30, chapter: '02 — The old way' },
  { id: 's3', start: 11.3, dur: 8.6,  vo: 0.55, fin: 0.34, fout: 0.30, chapter: '03 — The vault' },
  { id: 's4', start: 19.9, dur: 15.4, vo: 0.65, fin: 0.32, fout: 0.30, chapter: '04 — Two gates' },
  { id: 's5', start: 35.3, dur: 13.6, vo: 0.7,  fin: 0.32, fout: 0.30, chapter: '05 — Onchain proof' },
  { id: 's6', start: 48.9, dur: 9.1,  vo: 0.55, fin: 0.32, fout: 0.30, chapter: '06 — SBT & check-in' },
  { id: 's7', start: 58.0, dur: 14.8, vo: 0.5,  fin: 0.32, fout: 0.32, chapter: '07 — Rotation & recovery' },
  { id: 's8', start: 72.8, dur: 12.2, vo: 0.6,  fin: 0.42, fout: 0.55, chapter: '08 — The fine print' }
];
const TOTAL = 85.0;
const FPS = 30;

const A = (id) => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (x, a, b) => clamp((x - a) / (b - a));
const EASE = {
  lin: (t) => t,
  cubic: (t) => 1 - Math.pow(1 - t, 3),
  quart: (t) => 1 - Math.pow(1 - t, 4),
  expo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inout: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
};
function ap(t, s, d, ease) { const p = inv(t, s, s + (d || 0.4)); return EASE[ease || 'cubic'](p); }
function rise(el, t, start, dur, dx, dy, ease, blurAmt) {
  const e = ap(t, start, dur, ease || 'expo'); const q = 1 - e;
  el.style.opacity = clamp(e * 1.03).toFixed(3);
  el.style.transform = `translate(${(dx * q).toFixed(2)}px,${(dy * q).toFixed(2)}px)`;
  if (blurAmt) el.style.filter = e < 0.999 ? `blur(${(q * blurAmt).toFixed(2)}px)` : '';
  return e;
}
function pulse(t, a, b) { return ap(t, a, 0.16, 'cubic') * (1 - ap(t, b, 0.45, 'cubic')); }
let _glowBg = '';
function setGlow(bg, op) {
  const ga = A('glowA');
  if (bg && bg !== _glowBg) { ga.style.background = bg; _glowBg = bg; }
  if (op !== undefined) ga.style.opacity = op.toFixed(3);
}
function glowRGBA(r, g, b, a, a2) {
  const A1 = Math.max(0, Math.round(a / 0.04) * 0.04).toFixed(2);
  const A2 = Math.max(0, Math.round((a2 === undefined ? a * 0.4 : a2) / 0.04) * 0.04).toFixed(2);
  return `radial-gradient(closest-side, rgba(${r},${g},${b},${A1}), rgba(${r},${g},${b},${A2}) 46%, transparent 72%)`;
}

/* ---------------- S1 — the stolen key ---------------- */
function sceneS1(t) {
  const drain = EASE.inout(inv(t, 1.70, 2.62));
  setGlow(glowRGBA(255, 138, 124, 0.08 + 0.20 * drain, 0.04), 0.8);

  const e1 = ap(t, 0.4, 0.62, 'expo');
  const l1 = A('s1-l1');
  l1.style.opacity = clamp(e1 * 1.03).toFixed(3);
  l1.style.transform = `translateY(${((1 - e1) * 38).toFixed(2)}px)`;
  l1.style.filter = e1 < 0.999 ? `blur(${((1 - e1) * 12).toFixed(2)}px)` : '';

  const e2 = ap(t, 1.84, 0.58, 'expo');
  const l2 = A('s1-l2');
  l2.style.opacity = clamp(e2 * 1.05).toFixed(3);
  l2.style.transform = `translateY(${((1 - e2) * 46).toFixed(2)}px) scale(${(0.965 + 0.035 * e2).toFixed(4)})`;
  l2.style.filter = e2 < 0.999 ? `blur(${((1 - e2) * 10).toFixed(2)}px)` : '';
  const lp = t > 2.35 ? Math.exp(-(t - 2.35) * 3.2) : 0;
  l2.style.textShadow = `0 0 ${(40 * lp).toFixed(1)}px rgba(255,138,124,${(0.45 * lp).toFixed(3)})`;

  A('s1-rule').style.opacity = (0.9 * ap(t, 0.9, 0.6, 'cubic')).toFixed(3);
  A('s1-note').style.opacity = ap(t, 0.95, 0.6, 'cubic').toFixed(3);

  const eC = ap(t, 0.1, 0.78, 'expo');
  const shake = (t > 2.2 && t < 2.62) ? Math.sin((t - 2.2) * 78) * 7 * Math.exp(-(t - 2.2) * 7) : 0;
  const fy = Math.sin(t * 1.15) * 7, ry = -16 + Math.sin(t * 0.5) * 2.4, rx = 5 + Math.sin(t * 0.42 + 1) * 1.4, rz = 1.2 + Math.sin(t * 0.35) * 0.5;
  const card = A('s1-card');
  card.style.opacity = clamp(eC * 1.03).toFixed(3);
  card.style.transform = `translate(${shake.toFixed(2)}px,${(fy + (1 - eC) * 26).toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${(0.95 + 0.05 * eC).toFixed(4)})`;
  card.style.filter = eC < 0.999 ? `blur(${((1 - eC) * 10).toFixed(2)}px)` : '';
  card.style.borderColor = `rgba(255,138,124,${(0.13 + 0.45 * drain).toFixed(3)})`;
  A('s1-back').style.opacity = (0.32 * eC).toFixed(3);
  A('s1-wash').style.opacity = (drain * 0.92).toFixed(3);
  A('s1-glow').style.opacity = (ap(t, 1.5, 0.9, 'cubic') * (0.5 + 0.18 * Math.sin(t * 2.1))).toFixed(3);

  // balance countdown
  const v = 8.5 * (1 - drain);
  const bal = A('s1-bal');
  bal.textContent = t < 1.70 ? '8.500' : v.toFixed(3);
  const k = clamp(drain * 1.1);
  bal.style.color = `rgb(${Math.round(lerp(239, 255, k))},${Math.round(lerp(233, 138, k))},${Math.round(lerp(220, 124, k))})`;
  const bar = A('s1-bar');
  bar.style.width = (100 * (1 - drain)).toFixed(2) + '%';
  bar.style.background = `rgb(${Math.round(lerp(214, 255, drain))},${Math.round(lerp(255, 138, drain))},${Math.round(lerp(63, 124, drain))})`;

  // stolen key chip
  const ek = ap(t, 0.84, 0.64, 'cubic');
  const key = A('s1-key');
  const kx = lerp(-150, 0, EASE.cubic(ek));
  const ky = lerp(306, 0, EASE.quart(ek)) - 72 * Math.sin(Math.PI * ek) + (ek >= 1 ? Math.sin(t * 1.4) * 5 : 0);
  key.style.opacity = clamp(inv(t, 0.82, 0.96)).toFixed(3);
  key.style.transform = `translate(${kx.toFixed(2)}px,${ky.toFixed(2)}px) rotate(${lerp(-18, 5, EASE.cubic(ek)).toFixed(2)}deg) scale(${lerp(0.6, 1, EASE.cubic(ek)).toFixed(3)})`;
  const st = ap(t, 0.9, 0.22, 'cubic');
  A('s1-stolen').style.opacity = st.toFixed(3);
  A('s1-prot').style.opacity = (1 - st).toFixed(3);
}

/* ---------------- S2 — the old way ---------------- */
function sceneS2(t) {
  setGlow(glowRGBA(255, 192, 77, 0.14, 0.04), 0.8);

  rise(A('s2-h1'), t, 0.2, 0.6, 0, 34, 'expo', 10);
  rise(A('s2-h2'), t, 2.7, 0.6, 0, 34, 'expo', 10);
  rise(A('s2-body'), t, 0.85, 0.6, 0, 20, 'cubic');
  rise(A('s2-foot'), t, 4.15, 0.5, 0, 14, 'cubic');

  const cue = [0.5, 1.34, 2.08];
  for (let i = 0; i < 3; i++) {
    const el = A('s2-c' + (i + 1)); const e = ap(t, cue[i], 0.5, 'expo');
    const floatY = Math.sin(t * 1.15 + i * 1.7) * 4;
    const dim = lerp(1, 0.52, ap(t, 3.5, 0.45, 'cubic'));
    el.style.opacity = (clamp(e * 1.03) * dim).toFixed(3);
    el.style.transform = `translate(${((1 - e) * -46).toFixed(2)}px,${((1 - e) * 10 + floatY).toFixed(2)}px)`;
    el.style.filter = e < 0.999 ? `blur(${((1 - e) * 7).toFixed(2)}px)` : '';
    el.firstElementChild.style.transform = `rotateY(${(9 + Math.sin(t * 0.5 + i) * 1.5).toFixed(2)}deg) rotateX(1.4deg)`;
  }

  A('s2-p1').style.strokeDashoffset = (1 - ap(t, 2.5, 0.5, 'cubic')).toFixed(4);
  A('s2-p2').style.strokeDashoffset = (1 - ap(t, 2.7, 0.5, 'cubic')).toFixed(4);
  A('s2-p3').style.strokeDashoffset = (1 - ap(t, 2.9, 0.5, 'cubic')).toFixed(4);

  const ring = A('s2-ring'); const er = ap(t, 2.95, 0.5, 'cubic');
  ring.style.opacity = er.toFixed(3);
  ring.style.transform = `rotate(${(t * 9).toFixed(2)}deg)`;

  const ec = ap(t, 2.98, 0.55, 'back'); const ec1 = Math.min(1, ec);
  let pl = 0;
  for (const c of [3.67, 4.05, 4.42]) { if (t > c) pl += Math.exp(-(t - c) * 7) * Math.sin((t - c) * 26); }
  const core = A('s2-core');
  core.style.opacity = clamp(ec1 * 1.6).toFixed(3);
  core.style.transform = `scale(${(lerp(0.72, 1, ec1) * (1 + 0.05 * pl)).toFixed(4)})`;

  const hot = ap(t, 4.3, 0.35, 'cubic');
  A('s2-coreicon').style.color = `rgb(${Math.round(lerp(239, 255, hot))},${Math.round(lerp(233, 192, hot))},${Math.round(lerp(220, 77, hot))})`;
  const bg = A('s2-corebg');
  bg.style.borderColor = `rgba(255,192,77,${(0.22 + 0.5 * hot).toFixed(3)})`;
  bg.style.boxShadow = `0 34px 70px rgba(0,0,0,.6), 0 0 ${(50 + 40 * hot).toFixed(0)}px rgba(255,192,77,${(0.16 * hot).toFixed(3)}), inset 0 2px 0 rgba(239,233,220,.09)`;

  rise(A('s2-corelabel'), t, 3.1, 0.5, 0, 14, 'cubic');
  rise(A('s2-coresub'), t, 4.38, 0.4, 0, 12, 'cubic');
}

/* ---------------- S3 — meet PQ Vault ---------------- */
function sceneS3(t) {
  setGlow(glowRGBA(214, 255, 63, 0.17, 0.05), 0.8);
  const title = A('s3-title');
  const eT = ap(t, 0.04, 0.62, 'expo'); const oT = ap(t, 0.9, 0.44, 'cubic');
  title.style.opacity = (clamp(eT * 1.04) * (1 - oT)).toFixed(3);
  title.style.transform = `translateY(${((1 - eT) * 34 - 46 * oT).toFixed(2)}px) scale(${(0.985 + 0.015 * eT - 0.035 * oT).toFixed(4)})`;
  title.style.filter = (eT < 0.999 || oT > 0.001) ? `blur(${((1 - eT) * 9 + oT * 7).toFixed(2)}px)` : '';

  const win = A('s3-win'); const eW = ap(t, 0.84, 0.74, 'expo');
  const push = EASE.inout(inv(t, 1.5, 8.5));
  win.style.opacity = clamp(eW * 1.1).toFixed(3);
  win.style.transform = `translateY(${((1 - eW) * 96 - 9 * push).toFixed(2)}px) scale(${(0.935 + 0.065 * eW).toFixed(4)})`;
  win.style.filter = eW < 0.999 ? `blur(${((1 - eW) * 14).toFixed(2)}px)` : '';
  A('s3-zoom').style.transform = `scale(${(1 + 0.052 * push).toFixed(5)})`;

  const eH = ap(t, 6.15, 0.45, 'cubic');
  A('s3-gatehl').style.opacity = (eH * (0.8 + 0.2 * Math.sin((t - 6.15) * 4.6))).toFixed(3);
  const tg = A('s3-gatetag');
  tg.style.opacity = eH.toFixed(3);
  tg.style.transform = `translateY(${((1 - eH) * -12).toFixed(2)}px)`;

  const eL = ap(t, 1.7, 0.5, 'cubic'); const lc = A('s3-livechip');
  lc.style.opacity = eL.toFixed(3);
  lc.style.transform = `translateY(${((1 - eL) * 14).toFixed(2)}px)`;
}

/* ---------------- S4 — two gates ---------------- */
const PTH = {};
function initPaths() {
  for (const k of ['lA', 'lB', 'lP']) { const el = A('s4-' + k); PTH[k] = { el, len: el.getTotalLength() }; }
}
function movePkt(id, pathKey, p, alpha) {
  const el = A(id); const pk = PTH[pathKey];
  const pt = pk.el.getPointAtLength(clamp(p) * pk.len);
  el.style.left = pt.x.toFixed(2) + 'px';
  el.style.top = pt.y.toFixed(2) + 'px';
  el.style.opacity = clamp(alpha).toFixed(3);
  el.style.transform = 'translate(-50%,-50%)';
}
function sceneS4(t) {
  rise(A('s4-h1'), t, 0.12, 0.6, 0, 26, 'expo', 8);
  rise(A('s4-h2'), t, 0.26, 0.62, 0, 26, 'expo', 8);
  rise(A('s4-note'), t, 0.4, 0.5, 0, 12, 'cubic');

  const e1 = ap(t, 0.46, 0.5, 'expo'); const c1 = A('s4-c1');
  c1.style.opacity = clamp(e1 * 1.03).toFixed(3);
  c1.style.transform = `translate(${((1 - e1) * -70).toFixed(2)}px,${((1 - e1) * 8).toFixed(2)}px)`;
  c1.style.filter = e1 < 0.999 ? `blur(${((1 - e1) * 8).toFixed(2)}px)` : '';

  const e2 = ap(t, 2.82, 0.5, 'expo'); const c2 = A('s4-c2');
  c2.style.opacity = clamp(e2 * 1.03).toFixed(3);
  c2.style.transform = `translate(${((1 - e2) * 70).toFixed(2)}px,${((1 - e2) * 8).toFixed(2)}px)`;
  c2.style.filter = e2 < 0.999 ? `blur(${((1 - e2) * 8).toFixed(2)}px)` : '';

  const a1 = ap(t, 0.72, 0.3, 'cubic') * (1 - ap(t, 3.0, 0.5, 'cubic'));
  const a2 = ap(t, 3.0, 0.3, 'cubic') * (1 - ap(t, 7.9, 0.6, 'cubic'));
  const c1in = A('s4-c1in'), c2in = A('s4-c2in');
  c1in.style.borderColor = `rgba(214,255,63,${(0.13 + 0.42 * a1).toFixed(3)})`;
  c1in.style.boxShadow = `0 42px 90px rgba(0,0,0,.55), 0 0 ${(54 * a1).toFixed(0)}px rgba(214,255,63,${(0.16 * a1).toFixed(3)}), inset 0 1px 0 rgba(239,233,220,.06)`;
  c2in.style.borderColor = `rgba(214,255,63,${(0.13 + 0.42 * a2).toFixed(3)})`;
  c2in.style.boxShadow = `0 42px 90px rgba(0,0,0,.55), 0 0 ${(54 * a2).toFixed(0)}px rgba(214,255,63,${(0.16 * a2).toFixed(3)}), inset 0 1px 0 rgba(239,233,220,.06)`;

  A('s4-lA').style.strokeDashoffset = (1 - ap(t, 0.9, 0.38, 'cubic')).toFixed(4);
  A('s4-lB').style.strokeDashoffset = (1 - ap(t, 3.28, 0.4, 'cubic')).toFixed(4);
  A('s4-lV').style.strokeDashoffset = (1 - ap(t, 8.08, 0.3, 'cubic')).toFixed(4);
  A('s4-lP').style.strokeDashoffset = (1 - ap(t, 8.08, 0.34, 'cubic')).toFixed(4);
  A('s4-lH1').style.strokeDashoffset = (1 - ap(t, 0.86, 0.32, 'cubic')).toFixed(4);
  A('s4-lH2').style.strokeDashoffset = (1 - ap(t, 3.28, 0.36, 'cubic')).toFixed(4);

  const eAnd = ap(t, 0.98, 0.42, 'back'); const and = A('s4-and');
  and.style.opacity = clamp(eAnd * 1.4).toFixed(3);
  and.style.transform = `scale(${lerp(0.6, 1, Math.min(1, eAnd)).toFixed(3)})`;
  const andPulse = t > 3.4 ? Math.exp(-(t - 3.4) * 4) : 0;
  and.style.boxShadow = `0 0 0 8px rgba(214,255,63,.05), 0 0 ${(46 * andPulse).toFixed(0)}px rgba(214,255,63,${(0.35 * andPulse).toFixed(3)}), 0 14px 40px rgba(0,0,0,.5)`;

  movePkt('s4-pkt1', 'lA', EASE.inout(inv(t, 0.95, 2.15)), inv(t, 0.95, 1.05) * (1 - inv(t, 2.08, 2.22)));
  movePkt('s4-pkt2', 'lB', EASE.inout(inv(t, 4.45, 7.15)), inv(t, 4.45, 4.56) * (1 - inv(t, 7.08, 7.22)));
  movePkt('s4-pkt3', 'lP', EASE.inout(inv(t, 8.15, 8.85)), inv(t, 8.14, 8.24) * (1 - inv(t, 8.78, 8.92)));
  movePkt('s4-pkt4', 'lP', 1 - EASE.inout(inv(t, 10.55, 10.95)), inv(t, 10.52, 10.6) * (1 - inv(t, 10.9, 11.04)));

  const vp1 = t > 2.15 ? Math.exp(-(t - 2.15) * 4.0) : 0;
  const vp2 = t > 7.15 ? Math.exp(-(t - 7.15) * 3.6) : 0;
  const vAct = ap(t, 7.5, 0.4, 'cubic') * (1 - ap(t, 11.5, 0.6, 'cubic'));
  const vg = Math.min(1, Math.max(vp1, vp2, vAct));
  const vault = A('s4-vault');
  vault.style.borderColor = `rgba(214,255,63,${(0.13 + 0.42 * vg).toFixed(3)})`;
  vault.style.boxShadow = `0 42px 90px rgba(0,0,0,.55), 0 0 ${(60 * vg).toFixed(0)}px rgba(214,255,63,${(0.18 * vg).toFixed(3)}), inset 0 1px 0 rgba(239,233,220,.06)`;

  const pcAct = ap(t, 8.4, 0.35, 'cubic') * (1 - ap(t, 11.1, 0.55, 'cubic'));
  const pcp = pcAct * (0.72 + 0.28 * Math.sin((t - 8.4) * 4.4));
  const pc = A('s4-pc');
  pc.style.borderColor = `rgba(214,255,63,${(0.13 + 0.45 * pcAct).toFixed(3)})`;
  pc.style.boxShadow = `0 42px 90px rgba(0,0,0,.55), 0 0 ${(58 * pcp).toFixed(0)}px rgba(214,255,63,${(0.16 * pcAct).toFixed(3)}), inset 0 1px 0 rgba(239,233,220,.06)`;
  const pci = A('s4-pcicon');
  pci.style.borderColor = `rgba(214,255,63,${(0.15 + 0.55 * pcAct).toFixed(3)})`;
  pci.style.color = pcAct > 0.25 ? '#d6ff3f' : '#cdc7b9';
  const eb = ap(t, 10.55, 0.36, 'back'); const badge = A('s4-pcbadge');
  badge.style.opacity = clamp(eb * 1.3).toFixed(3);
  badge.style.transform = `scale(${lerp(0.7, 1, Math.min(1, eb)).toFixed(3)})`;

  // verdict bar
  const vb = A('s4-verdict'), vt = A('s4-vtext'), vs = A('s4-vsub'), vr = A('s4-vreject');
  let txt = 'Awaiting both factors', sub = '', col = '#979e91', bd = 'rgba(239,233,220,.13)', bg = 'rgba(239,233,220,.035)';
  if (t >= 8.35) { txt = 'Verifying through X Layer precompile\u2026'; col = '#cdc7b9'; bd = 'rgba(214,255,63,.32)'; }
  if (t >= 10.6) { txt = 'Precompile returned 1 \u00b7 ML-DSA-65 signature valid'; sub = 'Signature check passed'; col = '#86e8b0'; bd = 'rgba(134,232,176,.5)'; bg = 'rgba(134,232,176,.06)'; }
  if (t >= 12.07) { txt = 'Test \u00b7 wrong EVM wallet \u2192 InvalidKey'; sub = 'Foundry test suite'; col = '#ff8a7c'; bd = 'rgba(255,138,124,.55)'; bg = 'rgba(255,138,124,.08)'; }
  if (t >= 13.35) { txt = 'Test \u00b7 bad ML-DSA signature \u2192 InvalidSignature'; sub = 'Foundry test suite'; col = '#ff8a7c'; bd = 'rgba(255,138,124,.55)'; bg = 'rgba(255,138,124,.08)'; }
  if (t >= 12.07) vs.style.color = '#ffb3a8'; else vs.style.color = '#7b8376';
  if (t >= 14.18) { bd = 'rgba(255,138,124,.78)'; bg = 'rgba(255,138,124,.12)'; }
  vt.textContent = txt; vt.style.color = col; vs.textContent = sub;
  const hide = t >= 14.18;
  vt.style.opacity = hide ? '0' : '1'; vs.style.opacity = hide ? '0' : '1';
  vb.style.borderColor = bd; vb.style.background = bg;
  const er = ap(t, 14.18, 0.2, 'cubic');
  vr.style.opacity = er.toFixed(3);
  vr.style.transform = `scale(${(1 + 0.14 * (1 - ap(t, 14.18, 0.3, 'cubic'))).toFixed(4)})`;

  let sh = 0;
  if (t >= 14.2 && t < 14.62) sh = Math.sin((t - 14.2) * 66) * 9 * Math.exp(-(t - 14.2) * 9);
  A('s4').style.transform = `translate(${sh.toFixed(2)}px,${(sh * 0.35).toFixed(2)}px)`;
  if (t > 13.9) {
    const rk = ap(t, 14.1, 0.3, 'cubic');
    setGlow(glowRGBA(255, 138, 124, 0.06 + 0.14 * rk, 0.03));
  }
}

/* ---------------- S5 — live proof ledger ---------------- */
const S5_ROWS = [
  { ix: '01', name: 'Deploy PQVault',       sub: 'contract creation',            hash: '0x5c0a6824\u2026a7a72e', block: '79,894,028' },
  { ix: '02', name: 'Register PQ key',      sub: 'registerPQKey()',              hash: '0xcda38e2d\u20261af421', block: '79,894,135' },
  { ix: '03', name: 'Deposit OKB',          sub: 'depositOKB()',                 hash: '0x0ecf2bc5\u20263b2ad7', block: '79,894,137' },
  { ix: '04', name: 'ML-DSA check-in',      sub: 'checkIn()',                    hash: '0xb37b8af2\u2026dcbf6c', block: '79,894,140' },
  { ix: '05', name: 'Withdraw \u00b7 EVM + PQ', sub: 'withdrawOKB()',            hash: '0x4bef2f96\u202662ff44', block: '79,894,142' },
  { ix: '06', name: 'Initiate rotation',    sub: 'initiateRotation()',           hash: '0xfb51c243\u2026e579a7c', block: '79,894,144' },
  { ix: '07', name: 'Cancel rotation',      sub: 'cancelPending()',              hash: '0x949661a6\u2026a1e3cd8', block: '79,894,146' },
  { ix: '08', name: 'Initiate recovery',    sub: 'initiateRecovery()',           hash: '0x6ff9b024\u20261db2188', block: '79,894,149' },
  { ix: '09', name: 'Cancel recovery',      sub: 'cancelPending()',              hash: '0xc20b20bf\u202612a7ee2', block: '79,894,152' }
];
function buildS5() {
  let h = '';
  for (let i = 0; i < S5_ROWS.length; i++) {
    const r = S5_ROWS[i];
    h += `<div class="s5-row" id="s5r${i}"><div class="s5-glow"></div><div class="s5-edge"></div>` +
         `<div class="ix">${r.ix}</div><div class="nm"><b>${r.name}</b><i>${r.sub}</i></div>` +
         `<div class="hs">${r.hash}</div><div class="bl">${r.block}</div>` +
         `<div class="st"><svg class="ic" style="width:13px;height:13px;stroke-width:2.6"><use href="#i-check"/></svg>OK</div></div>`;
  }
  A('s5-rows').innerHTML = h;
}
const S5_CUES = [[1.95, 2.6], [4.26, 5.02], [5.08, 5.86], [5.92, 6.60], [6.67, 7.36], [7.41, 8.14], [7.41, 8.14], [8.21, 8.98], [8.21, 8.98]];
function sceneS5(t) {
  rise(A('s5-h1'), t, 0.28, 0.6, 0, 28, 'expo', 8);
  rise(A('s5-h2'), t, 2.4, 0.62, 0, 28, 'expo', 8);
  rise(A('s5-contract'), t, 0.72, 0.55, 0, 18, 'cubic');

  const es = ap(t, 2.42, 0.5, 'expo'); const sc = A('s5-sourcify');
  sc.style.opacity = clamp(es * 1.03).toFixed(3);
  sc.style.transform = `translateY(${((1 - es) * 22).toFixed(2)}px)`;
  const sglow = t > 3.25 ? Math.exp(-(t - 3.25) * 3.5) : 0;
  sc.style.boxShadow = `0 42px 90px rgba(0,0,0,.55), 0 0 ${(46 * sglow).toFixed(0)}px rgba(134,232,176,${(0.18 * sglow).toFixed(3)}), inset 0 1px 0 rgba(239,233,220,.06)`;
  sc.style.borderColor = `rgba(134,232,176,${(0.13 + 0.3 * sglow).toFixed(3)})`;

  const ech = ap(t, 3.15, 0.5, 'cubic'); const chips = A('s5-chips');
  chips.style.opacity = ech.toFixed(3); chips.style.transform = `translateY(${((1 - ech) * 14).toFixed(2)}px)`;
  rise(A('s5-url'), t, 3.45, 0.5, 0, 12, 'cubic');
  rise(A('s5-quote'), t, 9.35, 0.55, 0, 18, 'cubic');
  rise(A('s5-quote2'), t, 9.65, 0.5, 0, 12, 'cubic');

  const eL = ap(t, 0.5, 0.75, 'expo'); const led = A('s5-ledger');
  led.style.opacity = clamp(eL * 1.03).toFixed(3);
  led.style.transform = `perspective(2400px) translateX(${((1 - eL) * 80).toFixed(2)}px) translateY(${((1 - eL) * 16).toFixed(2)}px) rotateY(${lerp(-10, -3.5, eL).toFixed(2)}deg) rotateX(1.1deg)`;
  led.style.filter = eL < 0.999 ? `blur(${((1 - eL) * 10).toFixed(2)}px)` : '';

  for (let i = 0; i < 9; i++) {
    const row = A('s5r' + i); const e = ap(t, 0.82 + i * 0.105, 0.46, 'expo');
    const wave = 0.75 * Math.exp(-Math.pow((t - (9.05 + i * 0.12)) / 0.17, 2));
    const hi = Math.max(pulse(t, S5_CUES[i][0], S5_CUES[i][1]), wave);
    row.style.opacity = clamp(e * 1.03).toFixed(3);
    row.style.transform = `translate(${((1 - e) * 26 + hi * 5).toFixed(2)}px,${((1 - e) * 12).toFixed(2)}px)`;
    row.style.filter = e < 0.999 ? `blur(${((1 - e) * 5).toFixed(2)}px)` : '';
    row.style.background = `rgba(214,255,63,${(0.065 * hi).toFixed(3)})`;
    row.querySelector('.s5-glow').style.opacity = (0.9 * hi).toFixed(3);
    row.querySelector('.s5-edge').style.opacity = hi.toFixed(3);
    row.querySelector('.nm b').style.color = hi > 0.02
      ? `rgb(${Math.round(lerp(239, 214, hi))},${Math.round(lerp(233, 255, hi))},${Math.round(lerp(220, 63, hi))})`
      : '#efe9dc';
  }
  const cnt = A('s5-count');
  const cp = 1 + 0.10 * Math.exp(-Math.pow((t - 9.55) / 0.22, 2));
  cnt.style.transform = `scale(${cp.toFixed(4)})`;
  cnt.style.transformOrigin = 'left center';
  cnt.style.color = t > 9.1 ? '#d6ff3f' : '#efe9dc';
}

/* ---------------- S6 — SBT & daily check-in ---------------- */
function sceneS6(t) {
  rise(A('s6-h1'), t, 0.14, 0.6, 0, 26, 'expo', 8);
  rise(A('s6-h2'), t, 4.02, 0.6, 0, 26, 'expo', 8);

  const eS = ap(t, 0.62, 0.72, 'expo'); const sbt = A('s6-sbt');
  sbt.style.opacity = clamp(eS * 1.04).toFixed(3);
  sbt.style.transform = `translateY(${(Math.sin(t * 1.05) * 6 + (1 - eS) * 20).toFixed(2)}px) perspective(1500px) rotateY(${lerp(62, 0, eS).toFixed(2)}deg) rotateX(${lerp(6, 2, eS).toFixed(2)}deg)`;
  sbt.style.filter = eS < 0.999 ? `blur(${((1 - eS) * 12).toFixed(2)}px)` : '';
  const cardA = A('s6-sbtcard');
  const hot = ap(t, 2.35, 0.35, 'cubic') * (1 - ap(t, 3.7, 0.8, 'cubic'));
  cardA.style.borderColor = `rgba(214,255,63,${(0.13 + 0.42 * hot).toFixed(3)})`;
  cardA.style.boxShadow = `0 42px 90px rgba(0,0,0,.55), 0 0 ${(50 * hot).toFixed(0)}px rgba(214,255,63,${(0.16 * hot).toFixed(3)}), inset 0 1px 0 rgba(239,233,220,.06)`;

  const p = inv(t, 1.65, 2.35); const sh = A('s6-sheen');
  sh.style.opacity = (p > 0 && p < 1 ? Math.sin(Math.PI * p) : 0).toFixed(3);
  sh.style.left = lerp(-160, 640, EASE.inout(p)).toFixed(1) + 'px';

  const eC = ap(t, 3.82, 0.55, 'expo'); const chk = A('s6-check');
  chk.style.opacity = clamp(eC * 1.03).toFixed(3);
  chk.style.transform = `translateY(${((1 - eC) * 24).toFixed(2)}px)`;
  chk.style.filter = eC < 0.999 ? `blur(${((1 - eC) * 8).toFixed(2)}px)` : '';

  const days = A('s6-days').children;
  for (let i = 0; i < days.length; i++) {
    const e = ap(t, 4.35 + i * 0.07, 0.4, 'back'); const d = days[i];
    d.style.opacity = clamp(e * 1.3).toFixed(3);
    d.style.transform = `scale(${lerp(0.8, 1, Math.min(1, e)).toFixed(3)})`;
  }
  const eT = clamp(ap(t, 5.02, 0.36, 'back')); const today = A('s6-today');
  today.style.background = `rgba(214,255,63,${(0.92 * eT).toFixed(3)})`;
  today.style.borderColor = `rgba(214,255,63,${(0.22 + 0.78 * eT).toFixed(3)})`;
  const tcol = Math.round(lerp(123, 10, eT)); const tcol2 = Math.round(lerp(131, 13, eT)); const tcol3 = Math.round(lerp(118, 8, eT));
  today.style.color = `rgb(${tcol},${tcol2},${tcol3})`;
  today.style.boxShadow = `0 0 ${(34 * eT).toFixed(0)}px rgba(214,255,63,${(0.28 * eT).toFixed(3)})`;

  const eB = ap(t, 5.38, 0.5, 'expo'); const tb = A('s6-tileB');
  tb.style.opacity = clamp(eB * 1.03).toFixed(3); tb.style.transform = `translateY(${((1 - eB) * 22).toFixed(2)}px)`;
  const eA = ap(t, 6.88, 0.5, 'expo'); const ta = A('s6-tileA');
  ta.style.opacity = clamp(eA * 1.03).toFixed(3); ta.style.transform = `translateY(${((1 - eA) * 22).toFixed(2)}px)`;
  const apA = ap(t, 6.95, 0.3, 'cubic') * (1 - ap(t, 7.95, 0.6, 'cubic'));
  ta.style.boxShadow = `0 42px 90px rgba(0,0,0,.55), 0 0 ${(44 * apA).toFixed(0)}px rgba(255,192,77,${(0.2 * apA).toFixed(3)}), inset 0 1px 0 rgba(239,233,220,.06)`;
  ta.style.borderColor = `rgba(255,192,77,${(0.4 + 0.35 * apA).toFixed(3)})`;
  if (t > 6.6) {
    setGlow(glowRGBA(255, 192, 77, 0.07 + 0.08 * apA, 0.03));
  }
}

/* ---------------- S7 — rotation & recovery ---------------- */
function sceneS7(t) {
  rise(A('s7-h1'), t, 0.12, 0.6, 0, 26, 'expo', 8);
  rise(A('s7-h2'), t, 0.28, 0.62, 0, 26, 'expo', 8);
  rise(A('s7-note'), t, 0.45, 0.5, 0, 12, 'cubic');

  const eA = ap(t, 1.34, 0.55, 'expo'); const lA = A('s7-laneA');
  lA.style.opacity = clamp(eA * 1.03).toFixed(3); lA.style.transform = `translateY(${((1 - eA) * 26).toFixed(2)}px)`;
  lA.style.filter = eA < 0.999 ? `blur(${((1 - eA) * 6).toFixed(2)}px)` : '';
  A('s7-barA').style.width = (EASE.inout(inv(t, 2.04, 4.05)) * 100).toFixed(2) + '%';
  const stA = ap(t, 4.70, 0.32, 'back'); const sa = A('s7-stampA');
  sa.style.opacity = clamp(stA * 1.3).toFixed(3); sa.style.transform = `rotate(-3deg) scale(${lerp(0.78, 1, Math.min(1, stA)).toFixed(3)})`;

  const eB = ap(t, 4.98, 0.55, 'expo'); const lB = A('s7-laneB');
  lB.style.opacity = clamp(eB * 1.03).toFixed(3); lB.style.transform = `translateY(${((1 - eB) * 26).toFixed(2)}px)`;
  lB.style.filter = eB < 0.999 ? `blur(${((1 - eB) * 6).toFixed(2)}px)` : '';
  A('s7-barB').style.width = (EASE.inout(inv(t, 6.58, 9.1)) * 100).toFixed(2) + '%';
  const ePB = ap(t, 7.25, 0.3, 'cubic') * (1 - ap(t, 8.0, 0.5, 'cubic'));
  const pb = A('s7-pillB');
  pb.style.boxShadow = `0 0 ${(26 * ePB).toFixed(0)}px rgba(255,192,77,${(0.3 * ePB).toFixed(3)})`;
  pb.style.borderColor = `rgba(255,192,77,${(0.45 + 0.5 * ePB).toFixed(3)})`;
  lB.style.borderColor = `rgba(255,192,77,${(0.13 + 0.35 * ePB).toFixed(3)})`;
  const stB = ap(t, 10.30, 0.32, 'back'); const sb = A('s7-stampB');
  sb.style.opacity = clamp(stB * 1.3).toFixed(3); sb.style.transform = `rotate(-3deg) scale(${lerp(0.78, 1, Math.min(1, stB)).toFixed(3)})`;

  const eC = ap(t, 11.08, 0.55, 'expo'); const lC = A('s7-laneC');
  lC.style.opacity = clamp(eC * 1.03).toFixed(3); lC.style.transform = `translateY(${((1 - eC) * 26).toFixed(2)}px)`;
  lC.style.filter = eC < 0.999 ? `blur(${((1 - eC) * 6).toFixed(2)}px)` : '';
  const pC = EASE.inout(inv(t, 12.2, 13.6));
  A('s7-barC').style.width = (pC * 100).toFixed(2) + '%';
  const eL = ap(t, 12.52, 0.42, 'back'); const li = A('s7-lockicon');
  li.style.opacity = clamp(eL * 1.3).toFixed(3); li.style.transform = `scale(${lerp(0.5, 1, Math.min(1, eL)).toFixed(3)})`;
  const lockPulse = t > 12.55 ? Math.exp(-(t - 12.55) * 3) : 0;
  li.style.boxShadow = `0 12px 34px rgba(0,0,0,.5), 0 0 ${(50 * lockPulse).toFixed(0)}px rgba(255,192,77,${(0.45 * lockPulse).toFixed(3)})`;
  const ll = A('s7-locklabel');
  ll.style.color = pC > 0.12 ? '#1a1408' : '#ffc04d';
  ll.style.textShadow = pC > 0.12 ? 'none' : '0 0 18px rgba(0,0,0,.6)';
  const cGlow = ap(t, 12.5, 0.3, 'cubic') * (1 - ap(t, 13.7, 0.6, 'cubic'));
  lC.style.boxShadow = `0 42px 90px rgba(0,0,0,.55), 0 0 ${(46 * cGlow).toFixed(0)}px rgba(255,192,77,.16), inset 0 1px 0 rgba(255,192,77,.08)`;
  rise(A('s7-foot'), t, 13.28, 0.5, 0, 12, 'cubic');

  if (t > 11.0) {
    setGlow(glowRGBA(255, 192, 77, 0.07 + 0.08 * ap(t, 11.5, 0.6, 'cubic'), 0.03));
  }
}

/* ---------------- S8 — fine print & close ---------------- */
const S8W = { A: 6.62, stolen: 6.72, EVM: 7.12, key: 7.55, alone: 7.72, cannot: 8.10, drain: 8.48, your: 8.74, savings: 8.85 };
function sceneS8(t) {
  const clear = ap(t, 5.2, 0.42, 'cubic');
  const pa = A('s8-a');
  pa.style.opacity = (1 - clear).toFixed(3);
  pa.style.transform = `translateY(${(-50 * clear).toFixed(2)}px)`;
  pa.style.filter = clear > 0.001 ? `blur(${(clear * 7).toFixed(2)}px)` : '';

  rise(A('s8-r1'), t, 0.45, 0.55, -46, 0, 'expo', 8);
  rise(A('s8-r2'), t, 1.82, 0.55, -46, 0, 'expo', 8);
  rise(A('s8-r2sub'), t, 2.22, 0.5, -30, 0, 'cubic', 5);
  rise(A('s8-r3'), t, 2.95, 0.55, -46, 0, 'expo', 8);
  rise(A('s8-r4'), t, 4.74, 0.55, -46, 0, 'expo', 8);

  const eg = ap(t, 0.68, 0.8, 'expo'); const gate = A('s8-gate');
  gate.style.opacity = (clamp(eg * 1.03) * (1 - clear)).toFixed(3);
  gate.style.transform = `translateY(${((1 - eg) * 30 + Math.sin(t * 0.95) * 6).toFixed(2)}px)`;

  const bA = A('s8-b'); bA.style.opacity = t >= 5.5 ? '1' : '0';
  const eb = ap(t, 5.5, 0.5, 'expo'); const br = A('s8-brand');
  br.style.opacity = clamp(eb * 1.04).toFixed(3);
  br.style.transform = `translateY(${((1 - eb) * -22).toFixed(2)}px)`;

  const ws = document.querySelectorAll('#s8 .w');
  for (const w of ws) {
    const e = ap(t, S8W[w.dataset.w], 0.38, 'expo');
    w.style.opacity = clamp(e * 1.03).toFixed(3);
    w.style.transform = `translateY(${((1 - e) * 30).toFixed(2)}px)`;
    w.style.filter = e < 0.999 ? `blur(${((1 - e) * 7).toFixed(2)}px)` : '';
  }
  A('s8-underline').style.transform = `scaleX(${ap(t, 8.95, 0.45, 'expo').toFixed(4)})`;

  const ed = ap(t, 9.15, 0.55, 'cubic'); const det = A('s8-detail');
  det.style.opacity = ed.toFixed(3);
  det.style.transform = `translateY(${((1 - ed) * 18).toFixed(2)}px)`;

  if (t > 5.4) {
    setGlow(glowRGBA(214, 255, 63, 0.10 + 0.06 * eb, 0.04), 0.75);
  }
}

const SCENE_FN = { s1: sceneS1, s2: sceneS2, s3: sceneS3, s4: sceneS4, s5: sceneS5, s6: sceneS6, s7: sceneS7, s8: sceneS8 };

/* ---------------- global ---------------- */
function updateAll(t) {
  t = Math.max(0, Math.min(TOTAL, t));
  setGlow(glowRGBA(214, 255, 63, 0.17, 0.05), 0.85);

  let active = null;
  for (const sc of SCENES) {
    const w = A(sc.id); const l = t - sc.start;
    if (l < 0 || l >= sc.dur) { w.style.display = 'none'; continue; }
    w.style.display = 'block'; active = sc;
    const fin = EASE.inout(clamp(l / sc.fin)), fout = EASE.inout(clamp((sc.dur - l) / sc.fout));
    w.style.opacity = (fin * fout).toFixed(4);
    SCENE_FN[sc.id](l, sc.dur);
  }

  // chrome
  const brand = A('brand'), beta = A('beta'), chap = A('chapter'), footer = A('footer');
  if (!active) {
    brand.style.opacity = '0'; beta.style.opacity = '0'; chap.style.opacity = '0'; footer.style.opacity = '0';
    A('progressfill').style.width = (t / TOTAL * 100).toFixed(2) + '%';
    return;
  }
  const sc = active, l = t - sc.start;
  const fin = EASE.inout(clamp(l / sc.fin)), fout = EASE.inout(clamp((sc.dur - l) / sc.fout));
  const wf = fin * fout;
  let hk = 0;
  if (sc.id === 's1' || sc.id === 's2') {
    brand.style.opacity = '0'; beta.style.opacity = '0';
    chap.className = 'mono solo'; chap.style.opacity = wf.toFixed(3);
  } else if (sc.id === 's3') {
    hk = ap(l, 1.2, 0.4, 'cubic');
    brand.style.opacity = hk.toFixed(3); beta.style.opacity = hk.toFixed(3);
    chap.style.opacity = '0';
  } else if (sc.id === 's8') {
    brand.style.opacity = '0'; beta.style.opacity = '0'; chap.style.opacity = '0';
  } else {
    brand.style.opacity = wf.toFixed(3); beta.style.opacity = wf.toFixed(3);
    chap.style.opacity = '0';
  }
  chap.textContent = sc.chapter;
  footer.style.opacity = wf.toFixed(3);
  A('progressfill').style.width = (t / TOTAL * 100).toFixed(2) + '%';
}

function init() {
  buildS5();
  initPaths();
  A('s6-today').innerHTML = '<svg class="ic" style="width:15px;height:15px;stroke-width:2.6"><use href="#i-check"/></svg><span>Today</span>';
  window.__seek(0);
  window.__ready = true;
}

window.__seek = function (t) { updateAll(t); return true; };
window.__meta = { total: TOTAL, fps: FPS, scenes: SCENES };
window.__ready = false;

try {
  init();
} catch (e) {
  const el = document.getElementById('err');
  if (el) { el.style.display = 'block'; el.textContent = 'INIT ERROR: ' + (e && e.stack || e); }
  window.__error = String(e && e.stack || e);
  throw e;
}
