/* 가락시장 시세 — 정연규 님 전용 시세 앱
 * 자료: data/config.json(작물 설정), data/meta.json(받은 날), data/holidays.json(명절), data/crops/*.json(날짜별 원/kg)
 */
(function () {
'use strict';

const DAYS = ['월', '화', '수', '목', '금', '토', '일'];          // 화면 순서(월요일부터)
const PAL = ['#2B4C9B', '#8E5BB5', '#E0609F', '#2A9D8F', '#B59B6A']; // 올해, 1년 전, 2년 전, 3년 전, 4년 전
const ICON = {
  dd: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="ddS" x1="0" x2="1"><stop offset="0" stop-color="#cfe47c"/><stop offset=".45" stop-color="#f1f4c4"/><stop offset="1" stop-color="#bcd866"/></linearGradient><linearGradient id="ddL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6bb533"/><stop offset="1" stop-color="#c4ea62"/></linearGradient><linearGradient id="ddB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8607a" stop-opacity="0"/><stop offset=".55" stop-color="#c8607a" stop-opacity=".5"/><stop offset="1" stop-color="#c8607a" stop-opacity=".1"/></linearGradient></defs><ellipse cx="40" cy="75" rx="22" ry="3" fill="#000" opacity=".09"/><g transform="translate(32 38) rotate(-165)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(32 38) rotate(-135)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(32 38) rotate(-105)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(32 38) rotate(-78)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 38) rotate(-102)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 38) rotate(-75)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 38) rotate(-45)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 38) rotate(-15)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><path d="M22.5 70L27.4 39L36.6 39L35.5 70z" fill="url(#ddS)"/><path d="M22.5 70L27.4 39L36.6 39L35.5 70z" fill="url(#ddB)"/><path d="M26.7 67L30.4 42" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".55"/><ellipse cx="29" cy="70" rx="6.8" ry="2.6" fill="#f7f1cd" stroke="#d6cf98" stroke-width=".8"/><path d="M43.5 71L42.4 39L51.6 39L56.5 71z" fill="url(#ddS)"/><path d="M43.5 71L42.4 39L51.6 39L56.5 71z" fill="url(#ddB)"/><path d="M47.7 68L45.4 42" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".55"/><ellipse cx="50" cy="71" rx="6.8" ry="2.6" fill="#f7f1cd" stroke="#d6cf98" stroke-width=".8"/><g transform="translate(32 39) rotate(-92)"><path d="M0 0Q7.2 -6 16 0Q7.2 6 0 0z" fill="url(#ddL)"/><path d="M1 0H12.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 39) rotate(-88)"><path d="M0 0Q7.2 -6 16 0Q7.2 6 0 0z" fill="url(#ddL)"/><path d="M1 0H12.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g></svg>',
  asp: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="aspG" x1="0" x2="1"><stop offset="0" stop-color="#5fae2e"/><stop offset=".4" stop-color="#a6dc5a"/><stop offset="1" stop-color="#5aa62a"/></linearGradient><linearGradient id="aspT" x1="0" x2="1"><stop offset="0" stop-color="#7cc33a"/><stop offset=".45" stop-color="#cdee7e"/><stop offset="1" stop-color="#7cc33a"/></linearGradient></defs><ellipse cx="40" cy="75" rx="22" ry="3" fill="#000" opacity=".09"/><rect x="22" y="26" width="10" height="46" rx="5" fill="url(#aspG)"/><path d="M21.8 32Q21.5 19 27 16Q32.5 19 32.2 32z" fill="url(#aspT)"/><path d="M22.4 31l2.3-6 2.3 6zM27 31l2.3-6 2.3 6zM24.7 25l2.3-6 2.3 6z" fill="#d8f08f" opacity=".9"/><path d="M26.799999999999997 46l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M22.0 58l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M24.8 34V68" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".45"/><rect x="35" y="17" width="10" height="55" rx="5" fill="url(#aspG)"/><path d="M34.8 23Q34.5 10 40 7Q45.5 10 45.2 23z" fill="url(#aspT)"/><path d="M35.4 22l2.3-6 2.3 6zM40 22l2.3-6 2.3 6zM37.7 16l2.3-6 2.3 6z" fill="#d8f08f" opacity=".9"/><path d="M39.8 37l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M35.0 49l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M39.8 61l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M37.8 25V68" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".45"/><rect x="48" y="24" width="10" height="48" rx="5" fill="url(#aspG)"/><path d="M47.8 30Q47.5 17 53 14Q58.5 17 58.2 30z" fill="url(#aspT)"/><path d="M48.4 29l2.3-6 2.3 6zM53 29l2.3-6 2.3 6zM50.7 23l2.3-6 2.3 6z" fill="#d8f08f" opacity=".9"/><path d="M52.8 44l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M48.0 56l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M52.8 68l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M50.8 32V68" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".45"/></svg>',
  gc: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="gcR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a43"/><stop offset=".55" stop-color="#e0261f"/><stop offset="1" stop-color="#9e1316"/></linearGradient><linearGradient id="gcG" x1="0" x2="1"><stop offset="0" stop-color="#8bd247"/><stop offset="1" stop-color="#3f8f26"/></linearGradient></defs><ellipse cx="40" cy="75" rx="22" ry="3" fill="#000" opacity=".09"/><path d="M50 20q8 4 5 19q-6 22-35 33q-7 2-4-4q20-15 22-37q2-11 12-11z" fill="url(#gcR)"/><path d="M47 27q-1 15-13 30" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/><path d="M43 22q4-5 11-2q3 2 2 5q-6-3-13-3z" fill="url(#gcG)"/><path d="M51 21q1-8 6-11q3-1 3 2q-4 2-5 9z" fill="url(#gcG)"/></svg>',
  gg: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="ggB" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eeeae6"/><stop offset="1" stop-color="#cfc8c2"/></linearGradient><radialGradient id="ggP" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#ff6a4a"/><stop offset=".6" stop-color="#d6331f"/><stop offset="1" stop-color="#a5221a"/></radialGradient></defs><ellipse cx="40" cy="75" rx="22" ry="3" fill="#000" opacity=".09"/><path d="M12 46h56q-2 22-28 24q-26-2-28-24z" fill="url(#ggB)"/><path d="M18 52q4 11 16 14" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="40" cy="46" rx="28" ry="4.5" fill="#f3efec" stroke="#d9d2cc" stroke-width="1"/><path d="M15 46q4-22 25-24q21 2 25 24q-25 4-50 0z" fill="url(#ggP)"/><g fill="#8e1a14" opacity=".55"><circle cx="30" cy="36" r="1"/><circle cx="44" cy="30" r="1"/><circle cx="52" cy="39" r="1"/><circle cx="37" cy="42" r="1"/><circle cx="24" cy="43" r=".9"/><circle cx="57" cy="44" r=".9"/></g><g fill="#ffb199" opacity=".7"><circle cx="36" cy="29" r="1.1"/><circle cx="41" cy="35" r=".9"/><circle cx="32" cy="33" r=".8"/></g></svg>',
  rice: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="riB" x1="0" x2="1"><stop offset="0" stop-color="#a9c6ee"/><stop offset=".45" stop-color="#6f9ad8"/><stop offset="1" stop-color="#3e68b0"/></linearGradient><radialGradient id="riR" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f0de"/><stop offset="1" stop-color="#e3d8b8"/></radialGradient></defs><ellipse cx="40" cy="75" rx="22" ry="3" fill="#000" opacity=".09"/><path d="M12 46h56q-2 22-28 24q-26-2-28-24z" fill="url(#riB)"/><path d="M18 52q4 11 16 14" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="40" cy="46" rx="28" ry="4.5" fill="#dfe9f7" stroke="#a9bfe0" stroke-width="1"/><path d="M15 46q4-22 25-24q21 2 25 24q-25 4-50 0z" fill="url(#riR)"/><g fill="#fff" stroke="#e2d6b4" stroke-width=".6"><ellipse cx="30" cy="36" rx="2.6" ry="1.3" transform="rotate(-20 30 36)"/><ellipse cx="40" cy="29" rx="2.6" ry="1.3" transform="rotate(15 40 29)"/><ellipse cx="49" cy="36" rx="2.6" ry="1.3" transform="rotate(30 49 36)"/><ellipse cx="38" cy="40" rx="2.6" ry="1.3" transform="rotate(-10 38 40)"/><ellipse cx="25" cy="43" rx="2.4" ry="1.2" transform="rotate(10 25 43)"/><ellipse cx="55" cy="43" rx="2.4" ry="1.2" transform="rotate(-25 55 43)"/><ellipse cx="45" cy="44" rx="2.4" ry="1.2"/></g></svg>'
};
const $ = id => document.getElementById(id);
const LS = {
  get(k) { try { return localStorage.getItem('garak.' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('garak.' + k, v); } catch (e) { /* 저장이 막혀도 앱은 계속 */ } }
};
const FS = ['16px', '18px', '21px'];

/* ── 상태 ── */
let CFG, META, HOL, CROPS = [], END, CUR, YEARS, YDESC;
const st = {
  view: 'home', crop: null, period: '주간', hide: new Set(), cmp: new Set(), weeks: 2,
  from: null, to: null, quick: null, boxOpen: false, box: {}, zoom: { key: '', lvl: 0, c: 1 },
  fs: FS.includes(LS.get('fs')) ? LS.get('fs') : '18px'
};

/* ── 날짜 도구 ── */
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayDiff = (a, b) => Math.round((a - b) / 86400000);
const wi = d => (d.getDay() + 6) % 7;                  // 월=0 … 일=6
const dw = d => DAYS[wi(d)];
const md = d => (d.getMonth() + 1) + '/' + d.getDate();
const mdw = d => md(d) + '(' + dw(d) + ')';
const kdate = d => (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
const ky = d => d.getFullYear() + '년 ' + kdate(d);
const tipDate = d => (d.getFullYear() !== CUR ? d.getFullYear() + '년 ' : '') + kdate(d) + ' (' + dw(d) + ')';
const color = y => PAL[Math.min(4, Math.max(0, CUR - y))];

/* ── 숫자 도구 ── */
const avg = a => { const f = a.filter(v => v != null); return f.length ? f.reduce((x, y) => x + y, 0) / f.length : null; };
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const short = n => n >= 100000 ? Math.round(n / 1000).toLocaleString('ko-KR') + '천' : Math.round(n).toLocaleString('ko-KR');
const pct = (a, b) => Math.round((a / b - 1) * 100);
const kgL = kg => kg < 1 ? Math.round(kg * 1000) + 'g' : kg + 'kg';
const unit = c => { const b = st.box[c.id]; return kgL(b.kg) + (c.pack ? ' ' + c.pack : '') + ' · ' + b.gr; };
const joinDays = idx => idx.slice().sort((a, b) => a - b).map(i => DAYS[i]).join(', ') + '요일';
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/* ── 시세 계산 ── */
const garakClosed = d => d.getDay() === 0 || HOL.closedSet.has(ymd(d));
const closedDay = (c, d) => c.closedWd.includes(d.getDay()) || HOL.closedSet.has(ymd(d));
function perKg(c, p) {                     // 고른 등급의 kg당 가격. 그 등급이 없으면 다른 등급에서 비율로 환산
  const g = st.box[c.id].gr;
  if (p[g] != null) return p[g];
  for (const k in p) if (p[k] != null && CFG.grades[k]) return p[k] * CFG.grades[g] / CFG.grades[k];
  return null;
}
const roundC = (c, v) => Math.round(v / c.round) * c.round;
function price(c, date) {
  if (date > END) return null;
  const r = c.map.get(ymd(date)); if (!r) return null;
  const pk = perKg(c, r.p); return pk == null ? null : roundC(c, pk * st.box[c.id].kg);
}
function why(c, date) {
  if (date.getFullYear() < YEARS[0]) return '자료 없음';
  if (date > END) return '아직 자료 없음';
  if (closedDay(c, date)) return '시장 쉼';
  return '출하 없음';
}
function monthVal(c, y, m) {                // 그 달의 거래량 가중 평균
  const list = c.byMonth.get(y + '-' + pad(m + 1)); if (!list) return null;
  let s = 0, w = 0;
  for (const r of list) { if (parse(r.d) > END) continue; const pk = perKg(c, r.p); if (pk == null) continue; const v = r.v || 1; s += pk * v; w += v; }
  return w ? roundC(c, s / w * st.box[c.id].kg) : null;
}
function marketDays(c, end, count, maxBack) {
  const out = []; let d = new Date(end);
  for (let i = 0; i < maxBack && out.length < count; i++) { const p = price(c, d); if (p != null) out.unshift({ d: new Date(d), v: p }); d = addD(d, -1); }
  return out;
}
function weekdayAvgs(c) {
  const sums = Array(7).fill(0), cnt = Array(7).fill(0); let d = new Date(END);
  for (let i = 0; i < 56; i++) { const p = price(c, d); if (p != null) { sums[wi(d)] += p; cnt[wi(d)]++; } d = addD(d, -1); }
  return sums.map((s, i) => cnt[i] ? s / cnt[i] : null);
}
function topDays(wa) {
  const r = wa.map((v, i) => [v, i]).filter(x => x[0] != null).sort((a, b) => b[0] - a[0]);
  if (r.length < 2) return r.map(x => x[1]);
  const t = [r[0][1], r[1][1]]; if (r[2] && r[2][0] >= r[1][0] * 0.98) t.push(r[2][1]); return t;
}
const QUICK = [['1m', '지난 1달'], ['3m', '지난 3달'], ['ly', '작년 이맘때'], ['ytd', '올해 처음부터']];
function quickRange(q) {
  const e = END;
  if (q === '1m') return { f: addD(e, -30), t: new Date(e) };
  if (q === '3m') return { f: addD(e, -90), t: new Date(e) };
  if (q === 'ly') { const m = new Date(e.getFullYear() - 1, e.getMonth(), e.getDate()); return { f: addD(m, -14), t: addD(m, 14) }; }
  return { f: new Date(e.getFullYear(), 0, 1), t: new Date(e) };
}
function peakRange(pk) {                    // 그 철의 가장 최근 기간 (이미 시작했으면 올해, 아니면 작년)
  const mk = (y, s) => { const [m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  let y = END.getFullYear(); if (mk(y, pk.from) > END) y--;
  const f = mk(y, pk.from), t = mk(y, pk.to);
  return { f, t: t > END ? new Date(END) : t };
}
function getRange(c) {
  const lo = new Date(YEARS[0], 0, 1); let note = '';
  let to = st.to ? new Date(st.to) : new Date(END), from;
  if (st.from) from = new Date(st.from); else { const m = marketDays(c, END, 14, 60); from = m.length ? m[0].d : addD(END, -20); }
  const clamp = d => d > END ? new Date(END) : d < lo ? new Date(lo) : d;
  from = clamp(from); to = clamp(to); if (from > to) { const t = from; from = to; to = t; }
  if (dayDiff(to, from) > 366) { from = addD(to, -366); note = '한 번에 1년까지 볼 수 있어요. 종료 날짜에서 1년 전부터 보여 드려요.'; }
  return { from, to, note };
}

/* ── 꺾은선 그래프 + 누르면 그날 가격 ── */
const CH = {}; let chSeq = 0;
function svgFont() { const w = Math.max(220, $('main').clientWidth - 28); return parseFloat(st.fs) * 0.9 * 360 / w; }
const LW = 0.7;                                      // 그래프 선 굵기 배율
const ZMIN = 6;                                      // 확대해도 최소 이만큼은 보임
function zoomWin(key, N) {                           // 확대 상태 → 보일 범위 [start, size]
  const z = st.zoom; if (z.key !== key || !z.lvl || N < ZMIN * 2) return { start: 0, size: N, lvl: 0 };
  const size = Math.max(ZMIN, Math.ceil(N / Math.pow(2, z.lvl))), start = Math.max(0, Math.min(N - size, Math.round(z.c * (N - 1) - (size - 1) / 2)));
  return { start, size, lvl: z.lvl };
}
function lineChart(o0) {
  const N = o0.labels.length, zk = st.crop + '|' + (o0.zkey || o0.aria) + '|' + N, zw = zoomWin(zk, N), off = zw.start, cut = a => a ? a.slice(off, off + zw.size) : a;
  const o = Object.assign({}, o0, {
    labels: cut(o0.labels), tips: cut(o0.tips),
    series: o0.series.map(s => Object.assign({}, s, { vals: cut(s.vals), dates: cut(s.dates), _src: s })),
    markers: (o0.markers || []).filter(m => m.i >= off && m.i < off + zw.size).map(m => Object.assign({}, m, { i: m.i - off })),
    why: (s, i) => o0.why(s._src || s, i + off)
  });
  const zbar = N >= ZMIN * 2 ? '<div class="zbar" data-zk="' + esc(zk) + '" data-n="' + N + '" data-start="' + off + '" data-size="' + zw.size + '">' +
    '<button class="zb" type="button" data-z="out"' + (zw.lvl ? '' : ' disabled') + ' aria-label="그래프 작게">－ 작게</button>' +
    '<button class="zb" type="button" data-z="in"' + (zw.size <= ZMIN ? ' disabled' : '') + ' aria-label="그래프 크게">＋ 크게</button>' +
    (zw.lvl ? '<button class="zb" type="button" data-z="left"' + (off === 0 ? ' disabled' : '') + ' aria-label="앞으로">◀</button><button class="zb" type="button" data-z="right"' + (off + zw.size >= N ? ' disabled' : '') + ' aria-label="뒤로">▶</button>' : '') +
    '</div>' + (zw.lvl ? '<p class="zinfo">' + o0.labels[off] + ' ~ ' + o0.labels[off + zw.size - 1] + ' 크게 보는 중</p>' : '') : '';
  const k = 'c' + (++chSeq), f = svgFont(), W = 360, pr = 14, pl = Math.round(f * 3.4 + 8), pt = Math.round(f * 1.9 + 6), pb = Math.round(f * 2.1 + 14), H = Math.round(190 + f * 3.2), n = o.labels.length;
  const vis = o.series.filter(s => !s.hidden), all = vis.flatMap(s => s.vals).filter(v => v != null);
  if (!all.length) return '<div class="nodata">고르신 연도에 보여 드릴 값이 없어요.</div>';
  let mn = Math.min(...all), mx = Math.max(...all); if (mx === mn) { mx *= 1.05; mn *= 0.95; }
  const lo = mn - (mx - mn) * 0.12, hi = mx + (mx - mn) * 0.18;
  const x = i => pl + (W - pl - pr) * (n === 1 ? 0.5 : i / (n - 1)), y = v => pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo));
  const fs = f.toFixed(1); let g = '';
  [0, 0.5, 1].forEach(q => { const v = mn + (mx - mn) * q, yy = y(v).toFixed(1); g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="#e2e2e2" stroke-width="1"/><text x="' + (pl - 6) + '" y="' + (+yy + f * 0.35).toFixed(1) + '" text-anchor="end" font-size="' + fs + '" fill="#333">' + short(v) + '</text>'; });
  (o.markers || []).forEach(m => { const xx = x(m.i).toFixed(1), yb = H - pb; g += '<line x1="' + xx + '" x2="' + xx + '" y1="' + pt + '" y2="' + yb + '" stroke="' + m.color + '" stroke-width="1.4" stroke-dasharray="4 3" opacity=".6"/><path d="M' + (xx - 6) + ' ' + (yb + 11) + 'L' + xx + ' ' + (yb + 2) + 'L' + (+xx + 6) + ' ' + (yb + 11) + 'z" fill="' + m.color + '"/>'; });
  vis.slice().sort((a, b) => a.w - b.w).forEach(s => {
    let p = '', pen = false; s.vals.forEach((v, i) => { if (v != null) { p += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; } });
    g += '<path d="' + p + '" fill="none" stroke="' + s.color + '" stroke-width="' + (s.w * LW).toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round"/>';
    s.vals.forEach((v, i) => { if (v != null && ((s.main && n <= 40) || s.vals.filter(z => z != null).length === 1)) g += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="' + ((s.main ? 3.8 : 3) * LW).toFixed(2) + '" fill="' + s.color + '"/>'; });
  });
  const mainS = vis.find(s => s.main);
  if (mainS && o.top) {
    const t = mainS.vals.map((v, i) => [v, i]).filter(z => z[0] != null).sort((a, b) => b[0] - a[0])[0];
    if (t) g += '<g class="toplab"><circle cx="' + x(t[1]) + '" cy="' + y(t[0]) + '" r="6" fill="none" stroke="' + mainS.color + '" stroke-width="1.8"/><text x="' + Math.min(Math.max(x(t[1]), pl + f * 1.8), W - pr - f * 1.8) + '" y="' + (y(t[0]) - 12) + '" text-anchor="middle" font-size="' + (f * 1.05).toFixed(1) + '" font-weight="900" fill="#111">' + short(t[0]) + '</text></g>';
  }
  const maxL = Math.max(2, Math.floor((W - pl - pr) / (f * 3.3))), every = Math.ceil(n / maxL);
  o.labels.forEach((l, i) => { if (i % every === 0) g += '<text x="' + x(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="' + fs + '" fill="#333">' + l + '</text>'; });
  CH[k] = { x, y, n, o, vis, pt, pb, H, W, pl, pr, cur: null };
  return zbar + '<div class="lc" data-ch="' + k + '"><div class="tipbox" hidden></div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria) + '">' + g + '<g class="hl"></g></svg></div>';
}
const lcEl = k => document.querySelector('.lc[data-ch="' + k + '"]');
function showTip(k, i) {
  const c = CH[k], el = lcEl(k); if (!c || !el) return; c.cur = i;
  const svg = el.querySelector('svg'), xx = c.x(i).toFixed(1); svg.classList.add('tipping');
  const ord = c.vis.slice().sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0) || b.y - a.y), mainS = c.vis.find(s => s.main), mv = mainS ? mainS.vals[i] : null;
  let g = '<line x1="' + xx + '" x2="' + xx + '" y1="' + (c.pt - 6) + '" y2="' + (c.H - c.pb) + '" stroke="#111" stroke-width="1.4"/>', rows = '';
  ord.forEach(s => {
    const v = s.vals[i];
    if (v != null) g += '<circle cx="' + xx + '" cy="' + c.y(v).toFixed(1) + '" r="6" fill="#fff" stroke="' + s.color + '" stroke-width="3"/>';
    let d = ''; if (!s.main && v != null && mv != null) { const df = v - mv; d = '<span class="td">' + (df === 0 ? c.o.mainWord + '와 같음' : c.o.mainWord + '보다 ' + won(Math.abs(df)) + ' ' + (df > 0 ? '높음' : '낮음')) + '</span>'; }
    rows += '<div class="trow"><i style="background:' + s.color + '"></i><span class="ty">' + s.name + '</span><span class="tv">' + (v != null ? won(v) : c.o.why(s, i)) + '</span>' + d + '</div>';
  });
  el.querySelector('.hl').innerHTML = g;
  const tb = el.querySelector('.tipbox');
  tb.innerHTML = '<div class="tt"><b>' + c.o.tips[i] + '</b><button class="tclose" type="button" aria-label="닫기">✕</button></div>' + rows; tb.hidden = false;
  placeTip(c, el, svg, tb, i, mv);
}
function placeTip(c, el, svg, tb, i, mv) {            // 누른 점 바로 옆(위나 아래)에 띄움
  const r = svg.getBoundingClientRect(), box = el.getBoundingClientRect(), sc = r.width / c.W;
  const yv = mv != null ? mv : (c.vis.map(s => s.vals[i]).find(v => v != null));
  const px = r.left - box.left + c.x(i) * sc, py = r.top - box.top + (yv != null ? c.y(yv) : c.pt + (c.H - c.pt - c.pb) / 2) * sc;
  const w = tb.offsetWidth, h = tb.offsetHeight, gap = 14;
  let left = px - w / 2; left = Math.max(0, Math.min(box.width - w, left));
  let top = py - h - gap; if (top < 0) top = py + gap;
  if (top + h > box.height + 40) top = Math.max(0, py - h - gap);
  tb.style.left = left + 'px'; tb.style.top = top + 'px';
}
function hideTip(k) { const c = CH[k], el = lcEl(k); if (c) c.cur = null; if (!el) return; el.querySelector('.tipbox').hidden = true; el.querySelector('.hl').innerHTML = ''; el.querySelector('svg').classList.remove('tipping'); }
function idxFrom(k, e) {
  const c = CH[k], r = lcEl(k).querySelector('svg').getBoundingClientRect(), xv = (e.clientX - r.left) * c.W / r.width;
  if (c.n === 1) return 0; return Math.max(0, Math.min(c.n - 1, Math.round((xv - c.pl) / (c.W - c.pl - c.pr) * (c.n - 1))));
}

/* 연도 단추 — 'all': 5년 모두 보이고 눌러서 끄기(월) · 'cmp': 올해만 보이고 눌러서 더하기(날짜·주간) */
const shown = (y, mode) => mode === 'cmp' ? (y === CUR || st.cmp.has(y)) : !st.hide.has(y);
function legend(mode) {
  if (mode === 'cmp') return '<div class="legend"><span class="yr now" style="--c:' + color(CUR) + '"><i></i>' + CUR + ' 올해</span>' +
    YDESC.filter(y => y !== CUR).map(y => '<button class="yr add" type="button" data-yr="' + y + '" data-mode="cmp" aria-pressed="' + st.cmp.has(y) + '" style="--c:' + color(y) + '"><i></i>' + (st.cmp.has(y) ? '' : '+ ') + y + '</button>').join('') + '</div>';
  return '<div class="legend">' + YDESC.map(y => '<button class="yr' + (y === CUR ? ' now' : '') + '" type="button" data-yr="' + y + '" data-mode="all" aria-pressed="' + !st.hide.has(y) + '" style="--c:' + color(y) + '"><i></i>' + (st.hide.has(y) ? '+ ' : '') + y + (y === CUR ? ' 올해' : '') + '</button>').join('') + '</div>';
}
function mkYears(valsFn, datesFn, mode) {
  return YEARS.map(y => ({ y, name: y === CUR ? y + ' 올해' : String(y), color: color(y), w: y === CUR ? 4 : 2.6, main: y === CUR, hidden: !shown(y, mode), vals: valsFn(y), dates: datesFn ? datesFn(y) : null }));
}
function eventMarks(dates, mode) {
  const markers = [], evl = [];
  YDESC.forEach(y => { if (!shown(y, mode)) return; dates.forEach((d, i) => { const t = new Date(y, d.getMonth(), d.getDate()), e = HOL.events[ymd(t)];
    if (e) { markers.push({ i, color: color(y) }); evl.push('<li style="--c:' + color(y) + '"><span><b>' + y + '</b> ' + kdate(t) + '(' + dw(t) + ') ' + e.join(', ') + '</span></li>'); } }); });
  return { markers, list: evl.length ? '<ul class="evs">' + evl.join('') + '</ul>' : '' };
}

/* ── 기간별 그래프 + 그래프 읽기 ── */
function view(c) {
  const p = st.period, U = unit(c); let cap = '', ctl = '', chart = '', bul = [], extra = '';
  if (p === '날짜') {
    const r = getRange(c), Y0 = r.from.getFullYear();
    const pick = '<div class="qgrid">' + QUICK.map(([q, l]) => '<button class="tab qbtn" type="button" data-q="' + q + '" aria-pressed="' + (st.quick === q) + '">' + l + '</button>').join('') + '</div>' +
      ((c.peaks || []).length ? '<p class="divider">── 거래 많은 때 ──</p><div class="qgrid pk">' + c.peaks.map((pk, i) => '<button class="tab qbtn" type="button" data-peak="' + i + '" aria-pressed="' + (st.quick === 'p' + i) + '">' + esc(pk.label) + '</button>').join('') + '</div>' : '') +
      '<p class="divider">── 날짜 직접 고르기 ──</p>' +
      '<div class="range"><label for="dFrom">시작 날짜<input type="date" id="dFrom" value="' + ymd(r.from) + '" min="' + YEARS[0] + '-01-01" max="' + ymd(END) + '"></label>' +
      '<label for="dTo">종료 날짜<input type="date" id="dTo" value="' + ymd(r.to) + '" min="' + YEARS[0] + '-01-01" max="' + ymd(END) + '"></label></div>' +
      '<button class="pbtn" type="button" id="rangeReset" style="align-self:flex-start">최근 2주로 되돌리기</button>' + (r.note ? '<p class="hint">' + r.note + '</p>' : '');
    const rows = []; for (let d = new Date(r.from); d <= r.to; d = addD(d, 1)) { const v = price(c, d); if (v != null) rows.push({ d: new Date(d), v }); }
    cap = ky(r.from) + ' ~ ' + ky(r.to) + ' · 경매 ' + rows.length + '번 · ' + U;
    if (rows.length < 2) return { cap, ctl: pick, chart: '<div class="nodata">고르신 기간에는 ' + c.name + ' 경매가 없어요.<br>출하 철(' + c.best + ')로 날짜를 바꿔 보세요.</div>', bul: ['출하 철: ' + c.best] };
    const ds = rows.map(o => o.d), shift = (d, k) => new Date(d.getFullYear() + (k - Y0), d.getMonth(), d.getDate());
    const others = YDESC.filter(k => k !== Y0), col = k => k === CUR ? color(Y0) : color(k);
    const series = [{ y: Y0, name: Y0 + (Y0 === CUR ? ' 올해' : ''), color: color(CUR), w: 4, main: true, vals: rows.map(o => o.v), dates: ds }]
      .concat(others.map(k => ({ y: k, name: String(k), color: col(k), w: 2.6, hidden: !st.cmp.has(k), vals: ds.map(d => price(c, shift(d, k))), dates: ds.map(d => shift(d, k)) })));
    const markers = [], evl = [];
    // 명절·신정은 시장이 쉬어 시세가 없는 날이라, 거래한 날만이 아니라 기간 안의 모든 날을 봄 (표시는 앞뒤 거래일 사이)
    const posOf = d => { let j = ds.findIndex(x => x >= d); if (j < 0) return ds.length - 1; if (j === 0 || +ds[j] === +d) return j; return j - 1 + dayDiff(d, ds[j - 1]) / dayDiff(ds[j], ds[j - 1]); };
    const allDays = []; for (let d = new Date(r.from); d <= r.to; d = addD(d, 1)) allDays.push(new Date(d));
    [Y0].concat(others.filter(k => st.cmp.has(k))).forEach(k => allDays.forEach(d => { const t = shift(d, k), e = HOL.events[ymd(t)], cc = k === Y0 ? color(CUR) : col(k), i = posOf(d);
      if (e) { markers.push({ i, color: cc }); evl.push('<li style="--c:' + cc + '"><span><b>' + t.getFullYear() + '</b> ' + kdate(t) + '(' + dw(t) + ') ' + e.join(', ') + '</span></li>'); } }));
    const leg = '<div class="legend"><span class="yr now" style="--c:' + color(CUR) + '"><i></i>' + Y0 + (Y0 === CUR ? ' 올해' : '') + '</span>' +
      others.map(k => '<button class="yr add" type="button" data-yr="' + k + '" data-mode="cmp" aria-pressed="' + st.cmp.has(k) + '" style="--c:' + col(k) + '"><i></i>' + (st.cmp.has(k) ? '' : '+ ') + k + '</button>').join('') + '</div>';
    ctl = pick; chart = leg + lineChart({ labels: ds.map(md), tips: ds.map(tipDate), series, markers, top: true, aria: cap, mainWord: Y0 === CUR ? '올해' : Y0 + '년', why: (s, i) => why(c, s.dates[i]) });
    extra = evl.length ? '<ul class="evs">' + evl.join('') + '</ul>' : '';
    const mx = rows.reduce((a, b) => b.v > a.v ? b : a), mn = rows.reduce((a, b) => b.v < a.v ? b : a), f = avg(rows.slice(0, 3).map(o => o.v)), l = avg(rows.slice(-3).map(o => o.v)), ch = pct(l, f);
    bul = ['가장 비싼 날: ' + mdw(mx.d) + ' ' + won(mx.v), '가장 싼 날: ' + mdw(mn.d) + ' ' + won(mn.v),
      ch === 0 ? '처음과 끝 무렵 값이 비슷해요.' : '끝 무렵 값이 처음보다 ' + Math.abs(ch) + '% ' + (ch > 0 ? '올랐어요.' : '내렸어요.')];
  } else if (p === '주간') {
    const W = st.weeks, N = W * 7, dates = []; for (let i = N - 1; i >= 0; i--) dates.push(addD(END, -i));
    const at = (y, d) => new Date(y, d.getMonth(), d.getDate());
    const series = mkYears(y => dates.map(d => price(c, at(y, d))), y => dates.map(d => at(y, d)), 'cmp');
    cap = '최근 ' + W + '주 (' + md(dates[0]) + ' ~ ' + md(dates[N - 1]) + ') · ' + U;
    const wsel = '<div class="tabs wsel">' + [1, 2, 3, 4].map(k => '<button class="tab" type="button" data-weeks="' + k + '" aria-pressed="' + (W === k) + '">최근 ' + k + '주</button>').join('') + '</div>';
    const em = eventMarks(dates, 'cmp');
    if (!series.some(s => s.vals.some(v => v != null))) return { cap, ctl: wsel, chart: '<div class="nodata">이 ' + W + '주에는 ' + c.name + ' 출하가 없어요.<br>[월] 단추를 눌러 1년 흐름을 보세요.</div>', bul: ['출하 철: ' + c.best] };
    ctl = wsel; chart = legend('cmp') + lineChart({ labels: dates.map(md), tips: dates.map(tipDate), series, markers: em.markers, top: true, aria: cap, mainWord: '올해', why: (s, i) => why(c, s.dates[i]) });
    extra = em.list || '<p class="hint">고르신 해의 이 ' + W + '주에는 시세에 영향을 주는 명절이 없었어요.</p>';
    const ya = YEARS.map(y => avg(series.find(s => s.y === y).vals)), t = ya[4], l = ya[3];
    if (t != null) {
      bul.push('올해 이 ' + W + '주 평균: ' + won(t));
      if (l != null) { const d = pct(t, l); bul.push(d === 0 ? '작년 같은 때와 비슷해요.' : '작년 같은 때보다 ' + Math.abs(d) + '% ' + (d > 0 ? '높아요.' : '낮아요.')); }
      const rank = ya.filter(v => v != null && v > t).length + 1; bul.push('5년 중 ' + (rank === 1 ? '올해가 가장 높아요.' : rank + '번째로 높아요.'));
    }
    YDESC.forEach(y => { if (!shown(y, 'cmp')) return; const s = series.find(z => z.y === y); dates.forEach((d, i) => { const k = ymd(at(y, d)); HOL.fest.forEach(F => { if (F.d === k) {
      const pre = avg(s.vals.slice(Math.max(0, i - 7), Math.max(0, i - 1))), all = avg(s.vals);
      if (pre && all) { const g = pct(pre, all); if (g > 0) bul.push(y + '년은 ' + F.n + '(' + md(d) + ') 앞 일주일 값이 이 ' + W + '주 평균보다 ' + g + '% 높았어요.'); } } }); }); });
  } else if (p === '월') {
    const ms = Array.from({ length: 12 }, (_, i) => i);
    const series = mkYears(y => ms.map(m => monthVal(c, y, m)), null, 'all');
    cap = '월별 평균 · 지난 5년 (가로: 1~12월) · ' + U;
    ctl = '<p class="fnote">보고 싶은 해만 남기세요.</p>' + legend('all'); chart = lineChart({ labels: ms.map(m => (m + 1) + '월'), tips: ms.map(m => (m + 1) + '월'), series, top: false, aria: cap, mainWord: '올해',
      why: (s, i) => (s.y === CUR && i > END.getMonth()) ? '아직 자료 없음' : '출하 없음' });
    const a5 = ms.map(m => avg(YEARS.map(y => monthVal(c, y, m)))), r = a5.map((v, i) => [v, i]).filter(x => x[0] != null).sort((a, b) => b[0] - a[0]);
    if (r.length) bul = ['값이 가장 좋은 달: ' + (r[0][1] + 1) + '월 (5년 평균 ' + won(r[0][0]) + ')', '값이 가장 낮은 달: ' + (r[r.length - 1][1] + 1) + '월 (5년 평균 ' + won(r[r.length - 1][0]) + ')'];
    const both = ms.filter(m => monthVal(c, CUR, m) != null && monthVal(c, CUR - 1, m) != null);
    if (both.length) { const d = pct(avg(both.map(m => monthVal(c, CUR, m))), avg(both.map(m => monthVal(c, CUR - 1, m)))); bul.push('올해는 작년 같은 달보다 평균 ' + Math.abs(d) + '% ' + (d >= 0 ? '높아요.' : '낮아요.')); }
    bul.push('수확·출하 맞추기 좋은 때: ' + c.best, c.how);
  } else {
    const ya = YEARS.map(y => avg(Array.from({ length: 12 }, (_, m) => monthVal(c, y, m))));
    cap = '연도별 평균 · ' + U + ' (올해는 지금까지)';
    ctl = '<p class="fnote">지난 5년, 해마다의 평균 값이에요. 더 고를 것은 없어요.</p>'; chart = lineChart({ labels: YEARS.map(String), tips: YEARS.map(y => y + '년'), series: [{ y: CUR, name: '해마다 평균', color: color(CUR), w: 4, main: true, vals: ya }], top: true, aria: cap, mainWord: '올해', why: () => '자료 없음' });
    const r = ya.map((v, i) => [v, i]).filter(x => x[0] != null).sort((a, b) => b[0] - a[0]);
    const first = ya.find(v => v != null);
    if (r.length) {
      if (first != null && ya[4] != null && first !== ya[4]) { const d = pct(ya[4], first); bul.push('그동안 ' + Math.abs(d) + '% ' + (d >= 0 ? '올랐어요.' : '내렸어요.')); }
      bul.push('가장 높았던 해: ' + YEARS[r[0][1]] + '년 (' + won(r[0][0]) + ')', '가장 낮았던 해: ' + YEARS[r[r.length - 1][1]] + '년 (' + won(r[r.length - 1][0]) + ')');
    }
  }
  return { cap, ctl, chart, bul, extra };
}

/* ── 화면 ── */
function home() {
  const f = parse(META.fetched_at);
  let h = '<p class="hello"><b>' + esc(CFG.greeting) + '</b>' + kdate(f) + ' 아침 6시 시세입니다.</p><div class="crops">';
  CROPS.forEach(c => {
    const r = marketDays(c, END, 2, 10), last = r.length ? null : marketDays(c, END, 1, 60)[0]; let pr = '출하 철 아님';
    if (last) pr = '<small>마지막 ' + (last.d.getMonth() + 1) + '/' + last.d.getDate() + '</small> ' + short(last.v) + '원';
    if (r.length) { const t = r[r.length - 1].v, dlt = r.length > 1 ? t - r[0].v : 0; pr = (dlt > 0 ? '<span class="up">▲</span> ' : dlt < 0 ? '<span class="dn">▼</span> ' : '') + short(t) + '원'; }
    h += '<button class="crop" type="button" data-crop="' + c.id + '">' + (ICON[c.id] || '') + '<span class="nm">' + esc(c.name) + '</span><span class="pr">' + pr + '</span></button>';
  });
  return h + '</div>';
}
function boxUI(c) {
  const b = st.box[c.id];
  const many = c.sizes.length > 1;               // 상자 크기가 하나뿐이면(땅두릅·아스파라거스) 등급만 고르게
  let h = '<button class="pbtn" type="button" id="boxToggle" aria-expanded="' + st.boxOpen + '">' + (many ? '상자·등급' : '등급') + ' 바꾸기 ' + (st.boxOpen ? '▲' : '▼') + '</button>';
  if (st.boxOpen) h += '<div class="bxwrap">' + (many ? '<div class="bxl">상자 크기</div><div class="bxrow">' + c.sizes.map(kg => '<button class="tab bx" type="button" data-kg="' + kg + '" aria-pressed="' + (b.kg === kg) + '">' + kgL(kg) + '</button>').join('') + '</div>' : '') +
    '<div class="bxl">등급</div><div class="bxrow">' + Object.keys(CFG.grades).map(g => '<button class="tab bx" type="button" data-gr="' + g + '" aria-pressed="' + (b.gr === g) + '">' + g + '</button>').join('') + '</div></div>';
  return h;
}
function crop(c) {
  const today = new Date(), r = marketDays(c, END, 2, 10), U = unit(c); let h = '';
  if (r.length) {
    const t = r[r.length - 1], dlt = r.length > 1 ? t.v - r[0].v : 0, isToday = ymd(t.d) === ymd(today);
    const ch = dlt > 0 ? '<span class="up">▲ 지난 경매보다 ' + won(dlt) + ' 올랐어요</span>' : dlt < 0 ? '<span class="dn">▼ 지난 경매보다 ' + won(-dlt) + ' 내렸어요</span>' : '지난 경매와 같아요';
    const lab = isToday ? '오늘 시세' : '마지막 경매 ' + mdw(t.d) + (closedDay(c, today) ? ' · 오늘은 시장이 쉬어요' : '');
    h += '<div class="big"><span class="lab">' + lab + ' · ' + U + '</span><span class="num">' + won(t.v) + '</span><span>' + ch + '</span>' + boxUI(c) + '</div>';
  } else if ((r.last = marketDays(c, END, 1, 60)[0])) {   // 열흘 넘게 거래가 없으면 마지막 경매 값을 날짜와 함께
    h += '<div class="big"><span class="lab">마지막 경매 ' + mdw(r.last.d) + ' · ' + U + '</span><span class="num">' + won(r.last.v) + '</span><span>최근 열흘 동안 가락시장에 국산 ' + esc(c.name) + ' 경매가 없었어요.</span>' + boxUI(c) + '</div>';
  } else h += '<div class="big"><span class="lab">' + U + '</span><span class="num" style="font-size:1.4em">지금은 출하 철이 아니에요</span><span>출하 철: ' + esc(c.best) + '</span>' + boxUI(c) + '</div>';
  const wa = weekdayAvgs(c), td = topDays(wa);
  if (td.length && !c.no_weekday) {              // 건고추·쌀처럼 config에서 no_weekday인 작물은 요일 추천을 안 보임
    const dn = joinDays(td);
    h += '<div class="wbox"><div class="say">지난 8주 동안 <span class="g">' + dn + '</span> 값이 높았어요.</div><div class="wbars" aria-label="요일별 지난 8주 평균 · ' + U + '">';
    const vs = wa.filter(v => v != null), lo = Math.min(...vs), hi = Math.max(...vs);
    DAYS.forEach((name, i) => {                     // 요일별 지난 8주 평균을 가로 막대로 (높은 날은 초록)
      const closed = c.closedWd.includes((i + 1) % 7), v = wa[i], go = td.includes(i);
      if (closed || v == null) { h += '<div class="wrow off"><b>' + name + '</b><span class="wnote">' + (closed ? '시장 쉬는 날' : '거래 없음') + '</span></div>'; return; }
      const w = hi > lo ? 30 + 70 * (v - lo) / (hi - lo) : 100;
      h += '<div class="wrow' + (go ? ' go' : '') + '"><b>' + name + '</b><span class="wbar"><i style="width:' + w.toFixed(0) + '%"></i></span><span class="wv">' + won(roundC(c, v)) + '</span></div>';
    });
    h += '</div></div>';
  }
  const PER = ['날짜', '주간', '월', '연도'], v = view(c), pi = PER.indexOf(st.period);
  // 폴더 탭: 누른 탭과 아래 상자가 이어져 '이 선택지는 이 탭 것'이 보이게
  h += '<div class="folder"><div class="tabs ftabs">' + PER.map(p => '<button class="tab" type="button" data-period="' + p + '" aria-pressed="' + (st.period === p) + '">' + p + '</button>').join('') + '</div>' +
    '<div class="fpanel' + (pi === 0 ? ' first' : pi === PER.length - 1 ? ' last' : '') + '">' + (v.ctl || '') + '</div></div>';
  h += '<div class="chart">' + v.chart + (v.extra || '') + '</div>';
  h += '<div class="tip"><b>그래프 읽기</b><div class="tipcap">' + v.cap + '</div><ul>' + v.bul.map(b => '<li>' + b + '</li>').join('') + '</ul></div><p class="src">' + esc(c.srcLabel) + (isSample(c) ? '<br>지금은 예시 자료입니다.' : '') + '</p>';
  return h;
}
const isSample = c => META.crop_status ? META.crop_status[c.id] !== 'real' : !!META.sample;
function band() {
  const el = $('band');
  const allSample = CROPS.every(isSample);
  if (allSample) { el.className = 'band s'; el.textContent = '예시 자료입니다. 실제 시세는 인증키를 넣은 뒤부터 나옵니다.'; el.hidden = false; return; }
  const f = parse(META.fetched_at), now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let miss = 0;                                   // 시장 여는 날인데 자료가 안 들어온 날 수 (오늘은 아침 7시 이후부터 셈)
  for (let d = addD(f, 1); d <= today; d = addD(d, 1)) { if (ymd(d) === ymd(today) && now.getHours() < 7) continue; if (!garakClosed(d)) miss++; }
  if (miss >= 3) { el.className = 'band r'; el.textContent = kdate(f) + ' 자료입니다. 자녀분께 알려 주세요.'; el.hidden = false; }
  else if (miss >= 1) { const isY = ymd(f) === ymd(addD(today, -1)); el.className = 'band y'; el.textContent = (isY ? '어제(' + kdate(f) + ')' : kdate(f)) + ' 자료입니다. 오늘 자료는 아직 안 들어왔어요.'; el.hidden = false; }
  else if (CROPS.some(isSample)) { el.className = 'band s'; el.textContent = '일부 작물은 아직 예시 자료입니다.'; el.hidden = false; }
  else el.hidden = true;
}
function render() {
  for (const k in CH) delete CH[k];
  document.documentElement.style.setProperty('--fs', st.fs);
  const c = st.view === 'crop' ? CROPS.find(x => x.id === st.crop) : null;
  $('title').textContent = c ? c.name : CFG.app_name;
  $('backBtn').hidden = !c;
  $('fsBtn').textContent = st.fs === '16px' ? '글씨 크게' : st.fs === '18px' ? '글씨 더 크게' : '글씨 보통으로';
  band();
  $('main').innerHTML = c ? crop(c) : home();
}
function keep() { const y = window.scrollY; render(); window.scrollTo(0, y); }

/* ── 이동 (휴대폰 '뒤로' 단추도 처음 화면으로) ── */
function openCrop(id, push) {
  if (!CROPS.some(c => c.id === id)) return;
  st.view = 'crop'; st.crop = id; st.boxOpen = false; st.from = st.to = st.quick = null;
  if (push) history.pushState({ crop: id }, '', '#' + id);
  render(); window.scrollTo(0, 0);
}
function goHome(fromPop) {
  if (!fromPop && history.state && history.state.crop) { history.back(); return; }
  st.view = 'home'; render(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', () => { const id = location.hash.slice(1); if (id) openCrop(id, false); else goHome(true); });

/* ── 누르기 ── */
const main = $('main');
main.addEventListener('click', e => {
  const tc = e.target.closest('.tclose'); if (tc) { const lc = tc.closest('.lc'); if (lc) hideTip(lc.dataset.ch); return; }
  if (e.target.closest('.tipbox')) return;
  const zb = e.target.closest('.zb'); if (zb) { zoomBy(zb); return; }
  if (!e.target.closest('.lc')) for (const k in CH) if (CH[k].cur != null) hideTip(k);
  const cb = e.target.closest('.crop'); if (cb) { openCrop(cb.dataset.crop, true); return; }
  if (e.target.closest('#retry')) { location.reload(); return; }
  if (e.target.closest('#boxToggle')) { st.boxOpen = !st.boxOpen; keep(); return; }
  const bx = e.target.closest('.bx'); if (bx) { const b = st.box[st.crop]; if (bx.dataset.kg) b.kg = +bx.dataset.kg; if (bx.dataset.gr) b.gr = bx.dataset.gr; LS.set('box.' + st.crop, JSON.stringify(b)); keep(); return; }
  const qb = e.target.closest('.qbtn'); if (qb) {
    const r = qb.dataset.peak != null ? peakRange(CROPS.find(c => c.id === st.crop).peaks[+qb.dataset.peak]) : quickRange(qb.dataset.q);
    st.quick = qb.dataset.peak != null ? 'p' + qb.dataset.peak : qb.dataset.q; st.from = r.f; st.to = r.t; keep(); return; }
  if (e.target.closest('#rangeReset')) { st.from = st.to = st.quick = null; keep(); return; }
  const tb = e.target.closest('.tab'); if (tb) { if (tb.dataset.weeks) st.weeks = +tb.dataset.weeks; else if (tb.dataset.period) st.period = tb.dataset.period; keep(); return; }
  const yb = e.target.closest('button.yr'); if (yb) { const y = +yb.dataset.yr, set = yb.dataset.mode === 'cmp' ? st.cmp : st.hide; set.has(y) ? set.delete(y) : set.add(y); keep(); }
});
function zoomBy(btn) {                              // 그래프 크게·작게·옆으로
  const bar = btn.closest('.zbar'), key = bar.dataset.zk, N = +bar.dataset.n, start = +bar.dataset.start, size = +bar.dataset.size, z = st.zoom;
  if (z.key !== key) { z.key = key; z.lvl = 0; }
  let ctr = (start + (size - 1) / 2) / Math.max(1, N - 1);
  const lc = bar.nextElementSibling && bar.nextElementSibling.classList.contains('zinfo') ? bar.nextElementSibling.nextElementSibling : bar.nextElementSibling;
  const ck = lc && lc.dataset.ch, cur = ck && CH[ck] ? CH[ck].cur : null;
  if (cur != null) ctr = (start + cur) / Math.max(1, N - 1);   // 점을 눌러 둔 곳을 가운데로
  const step = (size / 2) / Math.max(1, N - 1);
  if (btn.dataset.z === 'in') { z.lvl++; z.c = ctr; }
  else if (btn.dataset.z === 'out') { z.lvl = Math.max(0, z.lvl - 1); z.c = ctr; }
  else if (btn.dataset.z === 'left') z.c = Math.max(0, ctr - step);
  else z.c = Math.min(1, ctr + step);
  keep();
}
main.addEventListener('change', e => {
  if (e.target.id !== 'dFrom' && e.target.id !== 'dTo') return; if (!e.target.value) return;
  const d = parse(e.target.value); if (isNaN(d)) return;
  const r = getRange(CROPS.find(c => c.id === st.crop)); st.from = st.from || r.from; st.to = st.to || r.to;
  if (e.target.id === 'dFrom') st.from = d; else st.to = d; st.quick = null; keep();
});
let drag = null;
main.addEventListener('pointerdown', e => {
  const tc = e.target.closest('.tclose'); if (tc) { e.preventDefault(); const lc = tc.closest('.lc'); if (lc) hideTip(lc.dataset.ch); return; }
  const svg = e.target.closest('.lc svg'); if (!svg) return; const k = svg.parentNode.dataset.ch, c = CH[k]; if (!c) return;
  const i = idxFrom(k, e); if (c.cur === i) { hideTip(k); drag = null; return; }
  for (const o in CH) if (o !== k && CH[o].cur != null) hideTip(o);
  showTip(k, i); drag = k; try { svg.setPointerCapture(e.pointerId); } catch (_) { /* 무시 */ }
});
main.addEventListener('pointermove', e => { if (!drag || !CH[drag]) return; const i = idxFrom(drag, e); if (CH[drag].cur !== i) showTip(drag, i); });
['pointerup', 'pointercancel'].forEach(t => main.addEventListener(t, () => { drag = null; }));
$('backBtn').addEventListener('click', () => goHome(false));
$('fsBtn').addEventListener('click', () => { st.fs = FS[(FS.indexOf(st.fs) + 1) % 3]; LS.set('fs', st.fs); keep(); });
let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (CFG) keep(); }, 200); });

/* ── 자료 불러오기 ── */
async function getJSON(path) { const r = await fetch(path, { cache: 'no-cache' }); if (!r.ok) throw new Error(path + ' ' + r.status); return r.json(); }
async function load() {
  document.documentElement.style.setProperty('--fs', st.fs);
  try {
    [CFG, META, HOL] = await Promise.all([getJSON('data/config.json'), getJSON('data/meta.json'), getJSON('data/holidays.json')]);
    const lists = await Promise.all(CFG.crops.map(c => getJSON('data/crops/' + c.id + '.json')));
    HOL.closedSet = new Set(HOL.closed);
    const BOXV = '2', boxReset = LS.get('boxv') !== BOXV;   // 기본 상자(일반 거래 단위)를 바꾸면 BOXV를 올려 예전 선택을 한 번 지움
    if (boxReset) LS.set('boxv', BOXV);
    CROPS = CFG.crops.map((c, i) => {
      const recs = lists[i].records || [], map = new Map(), byMonth = new Map();
      recs.forEach(r => { map.set(r.d, r); const k = r.d.slice(0, 7); if (!byMonth.has(k)) byMonth.set(k, []); byMonth.get(k).push(r); });
      const src = CFG.sources[c.source] || {};
      let saved = null; try { saved = boxReset ? null : JSON.parse(LS.get('box.' + c.id) || 'null'); } catch (e) { saved = null; }
      st.box[c.id] = (saved && c.sizes.includes(saved.kg) && CFG.grades[saved.gr]) ? saved : { kg: c.default_kg, gr: c.default_grade };
      return Object.assign({}, c, { map, byMonth, srcLabel: src.label || '', closedWd: src.closed_weekdays || [6] });
    });
    END = parse(META.data_end); CUR = END.getFullYear();
    YEARS = [CUR - 4, CUR - 3, CUR - 2, CUR - 1, CUR]; YDESC = YEARS.slice().reverse();
    const id = location.hash.slice(1);
    if (id && CROPS.some(c => c.id === id)) { history.replaceState(null, '', location.pathname); history.pushState({ crop: id }, '', '#' + id); st.view = 'crop'; st.crop = id; }
    render();
  } catch (err) {
    $('main').innerHTML = '<div class="center"><p>시세를 불러오지 못했어요.<br>인터넷 연결을 확인해 주세요.</p><button class="pbtn" type="button" id="retry">다시 해 보기</button></div>';
    console.error(err);
  }
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // 새 버전 앱이 들어오면 한 번 새로 고쳐 바로 새 화면을 보여 줌 (처음 설치 때는 안 함)
  const hadSW = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
}
load();
})();
