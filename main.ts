import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const M = '01230000012300004037121280b400001045212191851111547600005476000021562121a296000032672121b3a71111';
const P = (c) => (c >= 'a' ? c.charCodeAt(0) - 87 : +c);
const MV = [];
for (let f = 0; f < 6; f++) {
  const o = f * 16;
  MV.push({
    C: [0, 1, 2, 3].map((i) => P(M[o + i])),
    D: [0, 1, 2, 3].map((i) => P(M[o + 4 + i])),
    E: [0, 1, 2, 3].map((i) => P(M[o + 8 + i])),
    G: [0, 1, 2, 3].map((i) => P(M[o + 12 + i])),
  });
}
function composeMove(f, times) {
  let cp = [0, 1, 2, 3, 4, 5, 6, 7], co = [0, 0, 0, 0, 0, 0, 0, 0];
  let ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const { C, D, E, G } = MV[f];
  for (let t = 0; t < times; t++) {
    const ocp = cp.slice(), oco = co.slice(), oep = ep.slice(), oeo = eo.slice();
    for (let i = 0; i < 4; i++) {
      cp[C[i]] = ocp[C[(i + 3) % 4]]; co[C[i]] = (oco[C[(i + 3) % 4]] + D[i]) % 3;
      ep[E[i]] = oep[E[(i + 3) % 4]]; eo[E[i]] = (oeo[E[(i + 3) % 4]] + G[i]) % 2;
    }
  }
  return { cp, co, ep, eo };
}
const MOVE = [];
for (let f = 0; f < 6; f++) for (let p = 0; p < 3; p++) MOVE.push(composeMove(f, p + 1));
const FACES = 'URFDLB';
const moveName = (m) => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];

function applyMove(st, m) {
  const mv = MOVE[m];
  const { cp, co, ep, eo } = st;
  const ncp = new Array(8), nco = new Array(8), nep = new Array(12), neo = new Array(12);
  for (let i = 0; i < 8; i++) { ncp[i] = cp[mv.cp[i]]; nco[i] = (co[mv.cp[i]] + mv.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { nep[i] = ep[mv.ep[i]]; neo[i] = (eo[mv.ep[i]] + mv.eo[i]) % 2; }
  st.cp = ncp; st.co = nco; st.ep = nep; st.eo = neo;
}
const solved = () => ({ cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] });

const CF = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
const EF = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
const CC = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EC = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
function fromFacelets(s) {
  const st = solved();
  for (let i = 0; i < 8; i++) {
    let o = 0;
    while (o < 3 && s[CF[i][o]] !== 'U' && s[CF[i][o]] !== 'D') o++;
    const a = s[CF[i][o]], b = s[CF[i][(o + 1) % 3]], c = s[CF[i][(o + 2) % 3]];
    const j = CC.findIndex((x) => x[0] === a && x[1] === b && x[2] === c);
    if (j < 0) return null;
    st.cp[i] = j; st.co[i] = o;
  }
  for (let i = 0; i < 12; i++) {
    const a = s[EF[i][0]], b = s[EF[i][1]];
    let j = EC.findIndex((x) => x[0] === a && x[1] === b), o = 0;
    if (j < 0) { j = EC.findIndex((x) => x[0] === b && x[1] === a); o = 1; }
    if (j < 0) return null;
    st.ep[i] = j; st.eo[i] = o;
  }
  return st;
}

const Cnk = (n, k) => { if (n < k) return 0; if (k > n / 2) k = n - k; let s = 1; for (let i = n, j = 1; i > n - k; i--, j++) { s *= i; s /= j; } return s; };
const fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const twistGet = (st) => { let v = 0; for (let i = 0; i < 7; i++) v = 3 * v + st.co[i]; return v; };
const twistSet = (st, v) => { let p = 0; for (let i = 6; i >= 0; i--) { st.co[i] = v % 3; p += st.co[i]; v = (v / 3) | 0; } st.co[7] = (3 - (p % 3)) % 3; };
const flipGet = (st) => { let v = 0; for (let i = 0; i < 11; i++) v = 2 * v + st.eo[i]; return v; };
const flipSet = (st, v) => { let p = 0; for (let i = 10; i >= 0; i--) { st.eo[i] = v % 2; p += st.eo[i]; v = (v / 2) | 0; } st.eo[11] = (2 - (p % 2)) % 2; };
const sliceGet = (st) => {
  const pos = [];
  for (let i = 0; i < 12; i++) if (st.ep[i] >= 8) pos.push(i);
  return Cnk(pos[3], 4) + Cnk(pos[2], 3) + Cnk(pos[1], 2) + Cnk(pos[0], 1);
};
const sliceSet = (st, v) => {
  // place edges 8..11 at the combination positions, edges 0..7 elsewhere in order
  let x = 4, k = v;
  const pos = [];
  for (let i = 11; i >= 0; i--) { const c = Cnk(i, x); if (k - c >= 0) { pos.push(i); k -= c; x--; } if (x === 0) break; }
  pos.reverse();
  const rest = [];
  for (let i = 0; i < 12; i++) if (!pos.includes(i)) rest.push(i);
  for (let i = 0; i < 4; i++) st.ep[pos[i]] = 8 + i;
  for (let i = 0; i < 8; i++) st.ep[rest[i]] = i;
  st.eo.fill(0);
};
const frtobrGet = (st) => {
  const slice = sliceGet(st);
  // permutation of edges 8..11 among the 4 middle positions
  const pos = [];
  for (let i = 0; i < 12; i++) if (st.ep[i] >= 8) pos.push(i);
  const perm = pos.map((p) => st.ep[p] - 8); // values 0..3 in position order
  let v = 0;
  for (let i = 0; i < 4; i++) { let c = 0; for (let j = i + 1; j < 4; j++) if (perm[j] < perm[i]) c++; v = v * (4 - i) + c; }
  return slice * 24 + v;
};
const frtobrSet = (st, v) => {
  const slice = (v / 24) | 0, permIdx = v % 24;
  sliceSet(st, slice);
  // inverse Lehmer for permIdx over 4 elements
  const avail = [0, 1, 2, 3];
  let x = permIdx;
  const perm = [];
  for (let i = 0; i < 4; i++) { const f = fact(3 - i); const d = (x / f) | 0; x %= f; perm.push(avail.splice(d, 1)[0]); }
  const pos = [];
  for (let i = 0; i < 12; i++) if (st.ep[i] >= 8) pos.push(i);
  for (let i = 0; i < 4; i++) st.ep[pos[i]] = 8 + perm[i];
};
const permGet = (arr, n) => { let v = 0; for (let i = 0; i < n; i++) { let c = 0; for (let j = i + 1; j < n; j++) if (arr[j] < arr[i]) c++; v = v * (n - i) + c; } return v; };
const permSet = (arr, n, v) => { const avail = []; for (let i = 0; i < n; i++) avail.push(i); let x = v; for (let i = 0; i < n; i++) { const f = fact(n - 1 - i); const d = (x / f) | 0; x %= f; arr[i] = avail.splice(d, 1)[0]; } };
const cpGet = (st) => permGet(st.cp, 8);
const cpSet = (st, v) => { permSet(st.cp, 8, v); st.co.fill(0); };
const epUDGet = (st) => permGet(st.ep.slice(0, 8), 8);
const epUDSet = (st, v) => { const a = st.ep.slice(0, 8); permSet(a, 8, v); for (let i = 0; i < 8; i++) st.ep[i] = a[i]; st.eo.fill(0); };



function buildTable(get, set, size, moves) {
  const tab = new Int32Array(size * 18);
  for (let i = 0; i < size; i++) {
    const st = solved(); set(st, i);
    for (const m of moves) {
      const s2 = { cp: st.cp.slice(), co: st.co.slice(), ep: st.ep.slice(), eo: st.eo.slice() };
      applyMove(s2, m);
      tab[i * 18 + m] = get(s2);
    }
  }
  return tab;
}
const ALL18 = Array.from({ length: 18 }, (_, i) => i);
const P2 = [0, 1, 2, 9, 10, 11, 4, 13, 7, 16]; // U U2 U' D D2 D' R2 L2 F2 B2
const INP2 = new Uint8Array(18); for (const m of P2) INP2[m] = 1;

function pruningTable(size, moves, next, start = 0) {
  const t = new Uint8Array(size).fill(255);
  t[start] = 0;
  let done = 1;
  for (let d = 0; done < size; d++) {
    for (let i = 0; i < size; i++) {
      if (t[i] !== d) continue;
      for (const m of moves) {
        const j = next(i, m);
        if (t[j] === 255) { t[j] = d + 1; done++; }
      }
    }
  }
  return t;
}

let T = null;
function initTables() {
  if (T) return T;
  const tw = buildTable(twistGet, twistSet, 2187, ALL18);
  const fl = buildTable(flipGet, flipSet, 2048, ALL18);
  const fr = buildTable(frtobrGet, frtobrSet, 11880, ALL18);
  const cpT = buildTable(cpGet, cpSet, 40320, P2);
  const epT = buildTable(epUDGet, epUDSet, 40320, P2);
  // phase-1 pruning: (twist, slice) and (flip, slice); index = coord*495 + slice
  const sliceOf = (frVal) => (frVal / 24) | 0;
  const sTw = pruningTable(2187 * 495, ALL18, (i, m) => {
    const s = i % 495, t = (i / 495) | 0;
    return tw[t * 18 + m] * 495 + sliceOf(fr[(s * 24) * 18 + m]);
  }, 494); // solved = twist 0, slice 494
  const sFl = pruningTable(2048 * 495, ALL18, (i, m) => {
    const s = i % 495, f = (i / 495) | 0;
    return fl[f * 18 + m] * 495 + sliceOf(fr[(s * 24) * 18 + m]);
  }, 494); // solved = flip 0, slice 494
  // phase-2 pruning: (cp, slicePerm) and (epUD, slicePerm); index = coord*24 + perm
  // frtobr for a G1 state with slice = solved slice (edges 8..11 in positions 8..11):
  // solved slice = sliceGet of solved cube. Compute it.
  const solvedSlice = sliceGet(solved());
  const sCp = pruningTable(40320 * 24, P2, (i, m) => {
    const p = i % 24, c = (i / 24) | 0;
    const frVal = solvedSlice * 24 + p;
    return cpT[c * 18 + m] * 24 + (fr[frVal * 18 + m] % 24);
  });
  const sEp = pruningTable(40320 * 24, P2, (i, m) => {
    const p = i % 24, e = (i / 24) | 0;
    const frVal = solvedSlice * 24 + p;
    return epT[e * 18 + m] * 24 + (fr[frVal * 18 + m] % 24);
  });
  T = { tw, fl, fr, cpT, epT, sTw, sFl, sCp, sEp, solvedSlice };
  return T;
}


const NEXT1 = [];
const NEXT2 = [];
for (let last = 0; last < 7; last++) {
  const a1 = [], a2 = [];
  for (let f = 0; f < 6; f++) {
    if (last === 6 || (f !== last && f !== last - 3)) for (let p = 0; p < 3; p++) a1.push(f * 3 + p);
  }
  for (const m of P2) if (last === 6 || (((m / 3) | 0) !== last && ((m / 3) | 0) !== last - 3)) a2.push(m);
  NEXT1.push(a1); NEXT2.push(a2);
}

function solveCube(st0, { maxLength = 22, nodes = 5000000, first = false } = {}) {
  const T = initTables();
  const flip0 = flipGet(st0), twist0 = twistGet(st0), fr0 = frtobrGet(st0);
  const slice0 = (fr0 / 24) | 0;
  const path = new Int8Array(64);
  let best = null, bestLen = maxLength + 1, spent = 0, stop = false;
  const dist1 = (fl, tw, sl) => Math.max(T.sFl[fl * 495 + sl], T.sTw[tw * 495 + sl]);
  const dist2 = (cp, ep, sp) => Math.max(T.sCp[cp * 24 + sp], T.sEp[ep * 24 + sp]);

  function phase2(depth, togo, cp, ep, sp, last) {
    if (++spent > nodes) { stop = true; return false; }
    if (togo === 0) return dist2(cp, ep, sp) === 0;
    if (dist2(cp, ep, sp) > togo) return false;
    const next = NEXT2[last];
    for (let k = 0; k < next.length; k++) {
      const m = next[k];
      path[depth] = m;
      // new slicePerm via fr table: frtobr = solvedSlice*24 + sp
      const frV = T.solvedSlice * 24 + sp;
      if (phase2(depth + 1, togo - 1, T.cpT[cp * 18 + m], T.epT[ep * 18 + m], T.fr[frV * 18 + m] % 24, (m / 3) | 0)) return true;
      if (stop) return false;
    }
    return false;
  }

  function startPhase2(d1) {
    // replay phase-1 path on the initial cube to get phase-2 coordinates
    const st = { cp: st0.cp.slice(), co: st0.co.slice(), ep: st0.ep.slice(), eo: st0.eo.slice() };
    for (let i = 0; i < d1; i++) applyMove(st, path[i]);
    const cp = cpGet(st), ep = epUDGet(st), sp = frtobrGet(st) % 24;
    const last = d1 === 0 ? 6 : (path[d1 - 1] / 3) | 0;
    const d2min = dist2(cp, ep, sp);
    for (let d2 = d2min; d1 + d2 < bestLen; d2++) {
      if (phase2(d1, d2, cp, ep, sp, last)) {
        best = Array.from(path.subarray(0, d1 + d2));
        bestLen = d1 + d2;
        if (first) stop = true;
        return;
      }
      if (stop) return;
    }
  }

  function phase1(depth, togo, fl, tw, sl, last) {
    if (++spent > nodes) { stop = true; return; }
    if (togo === 0) {
      if (dist1(fl, tw, sl) === 0 && (depth === 0 || !INP2[path[depth - 1]])) startPhase2(depth);
      return;
    }
    if (dist1(fl, tw, sl) > togo) return;
    const next = NEXT1[last];
    for (let k = 0; k < next.length; k++) {
      const m = next[k];
      path[depth] = m;
      phase1(depth + 1, togo - 1, T.fl[fl * 18 + m], T.tw[tw * 18 + m], (T.fr[(sl * 24) * 18 + m] / 24) | 0, (m / 3) | 0);
      if (stop) return;
    }
  }

  for (let d1 = 0; d1 < bestLen && !stop; d1++) phase1(0, d1, flip0, twist0, slice0, 6);
  return { moves: best, nodes: Math.min(spent, nodes) };
}


const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
for (const id of readdirSync(I).sort()) {
  const st = fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  const { moves } = solveCube(st, { maxLength: 30, nodes: 50000000, first: false });
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
