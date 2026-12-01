import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const N = v => ({ k: 0, v }), S = v => ({ k: 1, v }), B = v => ({ k: 2, v }), E = v => ({ k: 3, v });
const BL = { k: 4 };
const isE = v => v.k === 3;
function tn(v) {
  if (v.k === 0) return v;
  if (v.k === 2) return N(v.v ? 1 : 0);
  if (v.k === 4) return N(0);
  if (v.k === 3) return v;
  const s = v.v.trim();
  const m = /^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?(%?)$/.exec(s);
  if (!m) return E('#VALUE!');
  let x = Number(m[4] ? s.slice(0, -1) : s);
  if (m[4]) x /= 100;
  return N(x);
}
function ts(v) {
  if (v.k === 1) return v.v;
  if (v.k === 4) return '';
  if (v.k === 2) return v.v ? 'TRUE' : 'FALSE';
  return v.v === 0 ? '0' : String(Number(v.v.toPrecision(15)));
}
function tb(v) {
  if (v.k === 2) return v;
  if (v.k === 0) return B(v.v !== 0);
  if (v.k === 4) return B(false);
  if (v.k === 3) return v;
  const u = v.v.toUpperCase();
  return u === 'TRUE' ? B(true) : u === 'FALSE' ? B(false) : E('#VALUE!');
}
function ti(v) { const n = tn(v); return isE(n) ? n : N(Math.trunc(n.v)); }
function cmpSame(a, b) {
  if (a.k === 0) return a.v < b.v ? -1 : a.v > b.v ? 1 : 0;
  if (a.k === 1) { const x = a.v.toLowerCase(), y = b.v.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
  return a.v === b.v ? 0 : a.v ? 1 : -1;
}
function cmpVals(a, b) {
  if (a.k === 4 && b.k === 4) return 0;
  const dflt = k => k === 0 ? N(0) : k === 1 ? S('') : B(false);
  if (a.k === 4) a = dflt(b.k);
  if (b.k === 4) b = dflt(a.k);
  return a.k !== b.k ? (a.k < b.k ? -1 : 1) : cmpSame(a, b);
}
function dfc(y, m, d) {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor((y >= 0 ? y : y - 399) / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}
function cfd(z) {
  z += 719468;
  const era = Math.floor((z >= 0 ? z : z - 146096) / 146097), doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp + (mp < 10 ? 3 : -9);
  return [yoe + era * 400 + (m <= 2 ? 1 : 0), m, d];
}
function parse(f) {
  let p = 0;
  const sp = () => { while (f[p] === ' ') p++; };
  const pk = () => { sp(); return f[p]; };
  function expr() { return comp(); }
  function comp() {
    let l = cat();
    for (;;) {
      sp();
      const t2 = f.substr(p, 2);
      let op = null;
      if (t2 === '<=' || t2 === '>=' || t2 === '<>') { op = t2; p += 2; }
      else if (f[p] === '<' || f[p] === '>' || f[p] === '=') { op = f[p]; p++; }
      if (!op) return l;
      l = { t: 'bin', op, l, r: cat() };
    }
  }
  function cat() { let l = add(); while (pk() === '&') { p++; l = { t: 'bin', op: '&', l, r: add() }; } return l; }
  function add() { let l = mul(); for (;;) { const c = pk(); if (c !== '+' && c !== '-') return l; p++; l = { t: 'bin', op: c, l, r: mul() }; } }
  function mul() { let l = pow(); for (;;) { const c = pk(); if (c !== '*' && c !== '/') return l; p++; l = { t: 'bin', op: c, l, r: pow() }; } }
  function pow() { let l = pct(); while (pk() === '^') { p++; l = { t: 'bin', op: '^', l, r: pct() }; } return l; }
  function pct() { let x = sgn(); while (pk() === '%') { p++; x = { t: 'pct', x }; } return x; }
  function sgn() { const c = pk(); if (c === '-') { p++; return { t: 'neg', x: sgn() }; } if (c === '+') { p++; return { t: 'pos', x: sgn() }; } return prim(); }
  function word() { sp(); const s = p; while (p < f.length && /[A-Za-z0-9$]/.test(f[p])) p++; return f.slice(s, p); }
  function refOf(w) {
    const m = /^\$?([A-Za-z])\$?(\d+)$/.exec(w);
    if (!m) return null;
    const r = +m[2];
    return r >= 1 && r <= 999 ? { c: m[1].toUpperCase().charCodeAt(0) - 65, r } : null;
  }
  function prim() {
    const c = pk();
    if (c === '(') { p++; const e = expr(); sp(); p++; return e; }
    if (c === '"') {
      p++; let s = '';
      while (p < f.length) { if (f[p] === '"') { if (f[p + 1] === '"') { s += '"'; p += 2; } else { p++; break; } } else s += f[p++]; }
      return { t: 'str', v: s };
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(f[p + 1]))) {
      const s = p;
      while (/[0-9]/.test(f[p])) p++;
      if (f[p] === '.') { p++; while (/[0-9]/.test(f[p])) p++; }
      if ((f[p] === 'e' || f[p] === 'E') && /[0-9]/.test(f[p + 1] === '+' || f[p + 1] === '-' ? f[p + 2] : f[p + 1])) { p++; if (f[p] === '+' || f[p] === '-') p++; while (/[0-9]/.test(f[p])) p++; }
      return { t: 'num', v: Number(f.slice(s, p)) };
    }
    const w = word();
    if (pk() === '(') {
      p++;
      const args = [];
      if (pk() === ')') p++;
      else for (;;) {
        const q = pk();
        args.push(q === ',' || q === ')' ? { t: 'blank' } : expr());
        const d = pk();
        if (d === ',') { p++; continue; }
        p++; break;
      }
      return { t: 'call', name: w.toUpperCase(), args };
    }
    const rf = refOf(w);
    if (rf) {
      if (pk() === ':') {
        p++;
        const r2 = refOf(word());
        return { t: 'range', c1: Math.min(rf.c, r2.c), c2: Math.max(rf.c, r2.c), r1: Math.min(rf.r, r2.r), r2: Math.max(rf.r, r2.r) };
      }
      return { t: 'ref', c: rf.c, r: rf.r };
    }
    const u = w.toUpperCase();
    if (u === 'TRUE') return { t: 'bool', v: true };
    if (u === 'FALSE') return { t: 'bool', v: false };
    return { t: 'name' };
  }
  return expr();
}
function refsOf(n, out) {
  if (n.t === 'ref') out.push(n);
  else if (n.t === 'range') { for (let r = n.r1; r <= n.r2; r++) for (let c = n.c1; c <= n.c2; c++) out.push({ c, r }); }
  else if (n.t === 'bin') { refsOf(n.l, out); refsOf(n.r, out); }
  else if (n.t === 'pct' || n.t === 'neg' || n.t === 'pos') refsOf(n.x, out);
  else if (n.t === 'call') for (const a of n.args) refsOf(a, out);
}
const key = (c, r) => String.fromCharCode(65 + c) + r;
for (const id of readdirSync(I).sort()) {
  const lines = readFileSync(join(I, id, 'workbook.txt'), 'utf8').split('\n');
  const cells = new Map(), order = [];
  for (const line of lines) {
    const t = line.indexOf('\t');
    if (t < 0) continue;
    const ref = line.slice(0, t), ct = line.slice(t + 1);
    if (ct[0] === '=') { cells.set(ref, { f: parse(ct.slice(1)) }); order.push(ref); }
    else if (ct[0] === "'") cells.set(ref, { v: S(ct.slice(1)) });
    else if (ct === 'TRUE') cells.set(ref, { v: B(true) });
    else if (ct === 'FALSE') cells.set(ref, { v: B(false) });
    else if (/^-?\d+(\.\d+)?$/.test(ct)) cells.set(ref, { v: N(Number(ct)) });
    else cells.set(ref, { v: S(ct) });
  }
  const adj = new Map();
  for (const ref of order) {
    const rs = [];
    refsOf(cells.get(ref).f, rs);
    const es = [];
    for (const q of rs) { const k = key(q.c, q.r); if (cells.has(k) && cells.get(k).f) es.push(k); }
    adj.set(ref, es);
  }
  const cyc = new Set();
  {
    let idx = 0;
    const ix = new Map(), low = new Map(), on = new Set(), st = [];
    function sc(v) {
      ix.set(v, idx); low.set(v, idx); idx++;
      st.push(v); on.add(v);
      for (const w of adj.get(v)) {
        if (!ix.has(w)) { sc(w); low.set(v, Math.min(low.get(v), low.get(w))); }
        else if (on.has(w)) low.set(v, Math.min(low.get(v), ix.get(w)));
      }
      if (low.get(v) === ix.get(v)) {
        const scc = [];
        for (;;) { const w = st.pop(); on.delete(w); scc.push(w); if (w === v) break; }
        if (scc.length > 1 || adj.get(v).includes(v)) for (const w of scc) cyc.add(w);
      }
    }
    for (const ref of order) if (!ix.has(ref)) sc(ref);
  }
  const memo = new Map();
  function cellVal(ref) {
    if (memo.has(ref)) return memo.get(ref);
    const c = cells.get(ref);
    let v;
    if (!c) v = BL;
    else if (!c.f) v = c.v;
    else if (cyc.has(ref)) v = E('#CIRC!');
    else { memo.set(ref, BL); v = ev(c.f); }
    memo.set(ref, v);
    return v;
  }
  function refCells(n) {
    if (n.t === 'ref') return { cs: [cellVal(key(n.c, n.r))], w: 1, h: 1 };
    if (n.t === 'range') {
      const cs = [];
      for (let r = n.r1; r <= n.r2; r++) for (let c = n.c1; c <= n.c2; c++) cs.push(cellVal(key(c, r)));
      return { cs, w: n.c2 - n.c1 + 1, h: n.r2 - n.r1 + 1 };
    }
    return null;
  }
  function lookup(cs, val, type) {
    let found = -1;
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      if (c.k === 4 || c.k === 3 || c.k !== val.k) continue;
      const d = cmpSame(c, val);
      if (type === 0) { if (d === 0) return i; }
      else if (type === 1) { if (d > 0) break; found = i; }
      else { if (d < 0) break; found = i; }
    }
    return found;
  }
  function evInt(n) { const v = ev(n); return isE(v) ? v : ti(v); }
  function ev(n) {
    switch (n.t) {
      case 'num': return N(n.v);
      case 'str': return S(n.v);
      case 'bool': return B(n.v);
      case 'blank': return BL;
      case 'name': return E('#NAME?');
      case 'ref': return cellVal(key(n.c, n.r));
      case 'range': return E('#VALUE!');
      case 'pct': { const v = ev(n.x); if (isE(v)) return v; const x = tn(v); if (isE(x)) return x; const r = x.v / 100; return isFinite(r) ? N(r) : E('#NUM!'); }
      case 'neg': { const v = ev(n.x); if (isE(v)) return v; const x = tn(v); if (isE(x)) return x; const r = -x.v; return isFinite(r) ? N(r === 0 ? 0 : r) : E('#NUM!'); }
      case 'pos': return ev(n.x);
      case 'bin': return evBin(n);
      case 'call': return evCall(n);
    }
  }
  function evBin(n) {
    const op = n.op;
    if (op === '=' || op === '<>' || op === '<' || op === '>' || op === '<=' || op === '>=') {
      const l = ev(n.l); if (isE(l)) return l;
      const r = ev(n.r); if (isE(r)) return r;
      const d = cmpVals(l, r);
      return B(op === '=' ? d === 0 : op === '<>' ? d !== 0 : op === '<' ? d < 0 : op === '>' ? d > 0 : op === '<=' ? d <= 0 : d >= 0);
    }
    if (op === '&') {
      const l = ev(n.l); if (isE(l)) return l;
      const ls = ts(l);
      const r = ev(n.r); if (isE(r)) return r;
      return S(ls + ts(r));
    }
    const l = ev(n.l); if (isE(l)) return l;
    const ln = tn(l); if (isE(ln)) return ln;
    const r = ev(n.r); if (isE(r)) return r;
    const rn = tn(r); if (isE(rn)) return rn;
    const a = ln.v, b = rn.v;
    let x;
    if (op === '+') x = a + b;
    else if (op === '-') x = a - b;
    else if (op === '*') x = a * b;
    else if (op === '/') { if (b === 0) return E('#DIV/0!'); x = a / b; }
    else { if (a === 0 && b === 0) return E('#NUM!'); if (a === 0 && b < 0) return E('#DIV/0!'); x = Math.pow(a, b); }
    return isFinite(x) ? N(x === 0 ? 0 : x) : E('#NUM!');
  }
  function evCall(n) {
    const nm = n.name, A = n.args, na = A.length;
    const bad = () => E('#VALUE!');
    if (nm === 'SUM' || nm === 'AVERAGE' || nm === 'MIN' || nm === 'MAX') {
      if (na < 1) return bad();
      const nums = [];
      for (const a of A) {
        const rc = refCells(a);
        if (rc) { for (const c of rc.cs) { if (isE(c)) return c; if (c.k === 0) nums.push(c.v); } }
        else { const v = ev(a); if (isE(v)) return v; const x = tn(v); if (isE(x)) return x; nums.push(x.v); }
      }
      if (nm === 'MIN' || nm === 'MAX') {
        if (!nums.length) return N(0);
        let m = nums[0];
        for (const x of nums) m = nm === 'MIN' ? Math.min(m, x) : Math.max(m, x);
        return N(m);
      }
      let s = 0;
      for (const x of nums) s += x;
      if (!isFinite(s)) return E('#NUM!');
      if (nm === 'SUM') return N(s);
      return nums.length ? N(s / nums.length) : E('#DIV/0!');
    }
    if (nm === 'COUNT') {
      if (na < 1) return bad();
      let c = 0;
      for (const a of A) {
        const rc = refCells(a);
        if (rc) { for (const x of rc.cs) if (x.k === 0) c++; }
        else { const v = ev(a); if (v.k === 0 || v.k === 2) c++; else if (v.k === 1 && !isE(tn(v))) c++; }
      }
      return N(c);
    }
    if (nm === 'IF') {
      if (na < 2 || na > 3) return bad();
      const v = ev(A[0]); if (isE(v)) return v;
      const b = tb(v); if (isE(b)) return b;
      return b.v ? ev(A[1]) : na === 3 ? ev(A[2]) : B(false);
    }
    if (nm === 'VLOOKUP') {
      if (na < 3 || na > 4) return bad();
      const v = ev(A[0]); if (isE(v)) return v;
      if (v.k === 4) return E('#N/A');
      const rc = refCells(A[1]); if (!rc) return bad();
      const col = evInt(A[2]); if (isE(col)) return col;
      let ap = true;
      if (na === 4) { const q = ev(A[3]); if (isE(q)) return q; const b = tb(q); if (isE(b)) return b; ap = b.v; }
      if (col.v < 1) return bad();
      if (col.v > rc.w) return E('#REF!');
      const first = [];
      for (let i = 0; i < rc.h; i++) first.push(rc.cs[i * rc.w]);
      const at = lookup(first, v, ap ? 1 : 0);
      return at < 0 ? E('#N/A') : rc.cs[at * rc.w + col.v - 1];
    }
    if (nm === 'INDEX') {
      if (na < 2 || na > 3) return bad();
      const rc = refCells(A[0]); if (!rc) return bad();
      let row, col;
      if (na === 2) {
        const x = evInt(A[1]); if (isE(x)) return x;
        if (rc.h === 1 && rc.w > 1) { row = 1; col = x.v; } else { row = x.v; col = 1; }
      } else {
        const x = evInt(A[1]); if (isE(x)) return x;
        const y = evInt(A[2]); if (isE(y)) return y;
        row = x.v; col = y.v;
      }
      if (row < 1 || col < 1) return bad();
      if (row > rc.h || col > rc.w) return E('#REF!');
      return rc.cs[(row - 1) * rc.w + col - 1];
    }
    if (nm === 'MATCH') {
      if (na < 2 || na > 3) return bad();
      const v = ev(A[0]); if (isE(v)) return v;
      if (v.k === 4) return E('#N/A');
      const rc = refCells(A[1]); if (!rc) return bad();
      let type = 1;
      if (na === 3) { const x = evInt(A[2]); if (isE(x)) return x; type = Math.sign(x.v); }
      if (rc.h > 1 && rc.w > 1) return E('#N/A');
      const at = lookup(rc.cs, v, type);
      return at < 0 ? E('#N/A') : N(at + 1);
    }
    if (nm === 'CONCAT') {
      if (na < 1) return bad();
      let out = '';
      for (const a of A) {
        const rc = refCells(a);
        if (rc) { for (const c of rc.cs) { if (isE(c)) return c; out += ts(c); } }
        else { const v = ev(a); if (isE(v)) return v; out += ts(v); }
      }
      return S(out);
    }
    if (nm === 'LEFT' || nm === 'RIGHT') {
      if (na < 1 || na > 2) return bad();
      const v = ev(A[0]); if (isE(v)) return v;
      const s = ts(v);
      let cnt = 1;
      if (na === 2) { const x = evInt(A[1]); if (isE(x)) return x; cnt = x.v; }
      if (cnt < 0) return bad();
      return S(nm === 'LEFT' ? s.slice(0, cnt) : s.slice(Math.max(0, s.length - cnt)));
    }
    if (nm === 'LEN') {
      if (na !== 1) return bad();
      const v = ev(A[0]); if (isE(v)) return v;
      return N(ts(v).length);
    }
    if (nm === 'DATE') {
      if (na !== 3) return bad();
      const y = evInt(A[0]); if (isE(y)) return y;
      const m = evInt(A[1]); if (isE(m)) return m;
      const d = evInt(A[2]); if (isE(d)) return d;
      if (y.v < 1900 || y.v > 9999) return E('#NUM!');
      const tm = y.v * 12 + (m.v - 1), ny = Math.floor(tm / 12), nmth = tm - ny * 12 + 1;
      const serial = dfc(ny, nmth, 1) + (d.v - 1) + 25569;
      return serial < 61 || serial > 2958465 ? E('#NUM!') : N(serial);
    }
    if (nm === 'YEAR' || nm === 'MONTH' || nm === 'DAY') {
      if (na !== 1) return bad();
      const v = ev(A[0]); if (isE(v)) return v;
      const x = tn(v); if (isE(x)) return x;
      const s = Math.floor(x.v);
      if (s < 61 || s > 2958465) return E('#NUM!');
      const c = cfd(s - 25569);
      return N(nm === 'YEAR' ? c[0] : nm === 'MONTH' ? c[1] : c[2]);
    }
    return E('#NAME?');
  }
  let out = '';
  for (const ref of order) {
    const v = cellVal(ref);
    let s;
    if (v.k === 4) s = '0';
    else if (v.k === 0) s = String(v.v === 0 ? 0 : v.v);
    else if (v.k === 1) s = JSON.stringify(v.v);
    else if (v.k === 2) s = v.v ? 'TRUE' : 'FALSE';
    else s = v.v;
    out += ref + '\t' + s + '\n';
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'values.txt'), out);
}
