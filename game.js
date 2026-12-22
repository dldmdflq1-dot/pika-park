// 피카파크 — 찌릿이들의 협동 퍼즐
// 화면: 학생(?room=) · 선생님 TV(?teacher) · 공유 링크(?play: 친구방 / 혼자 연습)
// 데이터: Realtime Database jeokjeong-game, 경로 ginger-jelly/pikapark/ (기존 ginger-jelly 보안 규칙 줄이 덮어 줌)

const firebaseConfig = {
  apiKey: "AIzaSyDlUfqL2DdsxnKTrcoMG9ClkpgVo4XL1Ao",
  authDomain: "jeokjeong-game.firebaseapp.com",
  databaseURL: "https://jeokjeong-game-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "jeokjeong-game",
  storageBucket: "jeokjeong-game.firebasestorage.app",
  messagingSenderId: "751248081382",
  appId: "1:751248081382:web:255d06c520a62155a89627"
};
const ROOT = 'ginger-jelly/pikapark/';

// ───────── 물리 기준 숫자 (맵을 만들 때 기준) ─────────
const T = 32, VH = 544;          // 칸 크기, 화면 높이(17칸)
let VW = 960;                     // 화면 너비(30칸). 가로로 긴 휴대폰에서는 넓혀서 화면을 꽉 채움
const PW = 22, PH = 24;                     // 찌릿이 몸 크기
const GRAV = 2000, JV = 580, MAXF = 820, GLIDE = 260;    // 점프 높이 ≈ 84px(2.6칸), 목마 1단 +24px
const SPD = 165, ACC_G = 2600, ACC_A = 1700, PUSH = 70;
const STEP = 1/60;

const COLORS = [
  {c:'#FFD23F', d:'#C99700', n:'노랑'}, {c:'#FF6B6B', d:'#C73E3E', n:'빨강'},
  {c:'#4D96FF', d:'#2B63C4', n:'파랑'}, {c:'#4CC764', d:'#2A8F40', n:'초록'},
  {c:'#FF9F43', d:'#C86E14', n:'주황'}, {c:'#A66CFF', d:'#7240C9', n:'보라'},
  {c:'#FF7EB6', d:'#C94A83', n:'분홍'}, {c:'#2EC4B6', d:'#16877D', n:'청록'}
];
const TEAM_COL = ['#e5484d', '#f76b15', '#e2b203', '#2fb36d', '#3e8ef7', '#8e4ec6', '#e93d82', '#12a594', '#8d6e63', '#607d8b'];
const MAX_SLOTS = 8;
// 캐릭터 선택 및 이미지 (기존 물리/자리 색상과 독립)
// characters/c0.png ~ c14.png 그림이 있으면 고르기 화면이 나타나고, 없으면 기본 찌릿이 (이름은 characters/names.js 의 window.PP_CHAR_NAMES, 없으면 번호)
const CHAR_MAX = 15;
const CHAR_NAMES = Array.from({length: CHAR_MAX}, (_, i) => (window.PP_CHAR_NAMES || [])[i] || `${i + 1}번`);
const HIDDEN_CHARS = [11, 13, 14];
const CHAR_ORDER = [0, 1, 2, 6, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14];   // 고르기 화면 순서(플러시·마이농은 나란히)   // 변신·진화로만 나오는 모습(모르페코 배고픈 모양, 빠모트, 빠르모트)은 고르기에서 뺌
const baseChar = v => v === 11 ? 10 : (v === 13 || v === 14) ? 12 : v;
const validChar = (v, fallback=0) => baseChar(Number.isInteger(v) && v >= 0 && v < CHAR_NAMES.length ? v : fallback);
let chosenChar = validChar(Number(localStorage.pp_char ?? 0));
const CHAR_IMAGES = CHAR_NAMES.map((name,i) => { const im = new Image(); im.onload = () => document.querySelectorAll(`.charBtn[data-char="${i}"]`).forEach(b => { b.hidden = false; const wrap = b.closest('.charWrap'); if(wrap) wrap.hidden = false; }); im.src = `characters/c${i}.png?v=rm11`; return im; });
if(window.PPMotion) window.PPMotion.init(CHAR_IMAGES);
const charOk = i => { const im = CHAR_IMAGES[i]; return !!(im && im.complete && im.naturalWidth); };
const charSrc = (i, slot) => charOk(i) ? `characters/c${i}.png?v=rm11` : spr(slot).toDataURL();
let SOLO_CHARS = []; try { SOLO_CHARS = JSON.parse(localStorage.pp_solo || '[]') || []; } catch(e){}
function charGrid(){ const any = CHAR_IMAGES.some((_, i) => charOk(i)); return `<div class="charWrap"${any ? '' : ' hidden'}><label>내 캐릭터 선택</label><div class="charGrid">${CHAR_ORDER.map(i=>[CHAR_NAMES[i],i]).map(([n,i])=>HIDDEN_CHARS.includes(i) ? '' : `<button type="button" class="charBtn${i===chosenChar?' selected':''}" data-char="${i}" aria-pressed="${i===chosenChar}"${charOk(i) ? '' : ' hidden'}><img src="characters/c${i}.png?v=rm11" alt=""><span>${esc(n)}</span></button>`).join('')}</div></div>`; }
function bindChars(){ document.querySelectorAll('.charWrap .charBtn').forEach(b=>b.onclick=()=>{ chosenChar=+b.dataset.char; localStorage.pp_char=chosenChar; document.querySelectorAll('.charWrap .charBtn').forEach(x=>{const on=+x.dataset.char===chosenChar; x.classList.toggle('selected',on); x.setAttribute('aria-pressed',on);}); }); }


const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q = new URLSearchParams(location.search);
const LV = window.PP_LEVELS || [];
const MYID = localStorage.pp_pid || (localStorage.pp_pid = 'p' + Math.random().toString(36).slice(2, 10));

// ───────── 파이어베이스 ─────────
let fdb = null, tOff = 0;
function db(){
  if(!fdb){
    // 한 번 웹소켓이 끊긴 기기는 다음부터 느린 방식(롱폴링)으로 시작함 → 매번 빠른 방식부터 다시 시도
    try{ Object.keys(localStorage).forEach(k => { if(/previous_websocket_failure/.test(k)) localStorage.removeItem(k); }); }catch(e){}
    firebase.initializeApp(firebaseConfig);
    fdb = firebase.database();
    fdb.ref('.info/serverTimeOffset').on('value', s => tOff = s.val() || 0);
  }
  return fdb;
}
const R = p => db().ref(ROOT + p);
const now = () => Date.now() + tOff;
const TS = () => firebase.database.ServerValue.TIMESTAMP;

// ───────── 소리 (짧은 삑 소리) ─────────
let AC = null;
function beep(f, d = 0.08, type = 'square', v = 0.05){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f; g.gain.value = v;
    o.connect(g); g.connect(AC.destination);
    const t = AC.currentTime; g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.start(t); o.stop(t + d);
  }catch(e){}
}
const SND = {
  jump: () => beep(520, 0.06, 'square', 0.03),
  key:  () => { beep(880, 0.08); setTimeout(() => beep(1320, 0.12), 80); },
  door: () => { beep(440, 0.1, 'triangle', 0.08); setTimeout(() => beep(660, 0.15, 'triangle', 0.08), 100); },
  die:  () => beep(140, 0.25, 'sawtooth', 0.06),
  clear:() => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.14, 'triangle', 0.08), i * 110))
};

// ───────── 맵 읽기 ─────────
function parseLevel(L){
  const rows = L.map, H = rows.length, W = Math.max(...rows.map(r => r.length));
  const g = rows.map(r => r.padEnd(W, '.').split(''));
  const lv = {def: L, W, H, g, spawn: {x: 2, y: H - 4}, key: null, door: null, btns: [], togs: [], gates: [], movers: [], jc: null, boxes: [], kind: [],
              whoAt: {}, lasers: [], lifts: [], goals: [], notes: [], rev: {}};
  const boxCells = {};
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    const c = g[y][x];
    let k = 0;                 // 0 빈칸, 1 벽, 2 가시, 3 다리·벽(버튼), 4 점프 벽, 5 빙판, 6 무너지는 발판, 7·8 컨베이어(←→), 9 천장 가시
                               // 11 번호 전용 벽, 12 내 눈에만 보이는 발판, 13 내 눈에만 보이는 가시, 14 레이저 쏘개
    if(c === '#') k = 1;
    else if(c === '^') k = 2;
    else if(c === '~') k = 5;
    else if(c === '%') k = 6;
    else if(c === '<') k = 7;
    else if(c === '>') k = 8;
    else if(c === 'v') k = 9;
    else if(c === '*') k = 10;
    else if(c === 'S'){ lv.spawn = {x, y}; }
    else if(c === 'K'){ lv.key = {x: x*T + 6, y: y*T + 6, w: 20, h: 20}; }
    else if(c === 'D'){ lv.door = {x: x*T + 2, y: (y-1)*T + 4, w: T - 4, h: T*2 - 4, tx: x, ty: y}; }
    else if(c !== '.'){
      const d = (L.legend || {})[c];
      if(d && d.t === 'btn') lv.btns.push({ch: c, x: x*T + 3, y: y*T + T - 7, w: T - 6, h: 7, g: d.g, n: d.n, who: d.who, hold: d.hold, trap: !!d.trap});
      else if(d && d.t === 'only'){ k = 11; lv.whoAt[y*W + x] = d.who || 0; }
      else if(d && d.t === 'nokey'){ k = 15; (lv.nokey || (lv.nokey = [])).push(y*W + x); }   // 열쇠 든 친구만 못 지나가는 벽
      else if(d && d.t === 'see'){ k = d.k === '^' ? 13 : 12; lv.whoAt[y*W + x] = d.who || 0; }
      else if(d && d.t === 'note') lv.notes.push({x, y, who: d.who || 0, text: d.text || ''});
      else if(d && d.t === 'sign') lv.notes.push({x, y, who: 'all', text: d.text || ''});
      else if(d && d.t === 'laser'){ k = 14; lv.lasers.push({x, y, d: d.d || 'r', g: d.g, off: !!d.off}); }
      else if(d && d.t === 'lift') lv.lifts.push({key: c + x, ch: c, x0: x*T, y0: y*T, w: (d.w || 3)*T, h: 14, step: (d.step == null ? 1 : d.step)*T, max: (d.max || 4)*T, pair: d.pair || null});
      else if(d && d.t === 'ball') lv.boxes.push({x0: x*T + 3, y0: y*T + 6, w: 26, h: 26, ball: true});
      else if(d && d.t === 'goal') lv.goals.push({x: x*T, y: y*T, w: T, h: T, g: d.g});
      else if(d && d.t === 'rev') lv.rev[y*W + x] = true;
      else if(d && d.t === 'tog') lv.togs.push({x: x*T + 3, y: y*T + T - 9, w: T - 6, h: 9, flip: d.flip || [d.g], once: !!d.once});
      else if(d && d.t === 'gate'){ k = 3; lv.gates.push({x, y, g: d.g, all: d.all || null, show: !!d.show}); }
      else if(d && d.t === 'mover') lv.movers.push({x0: x*T, y0: y*T, w: (d.w || 3)*T, h: (d.h || 1)*T, mx: (d.dx || 0)*T, my: (d.dy || 0)*T, period: d.period || 4, phase: d.phase || 0, hazard: !!d.hazard});
      else if(d && d.t === 'jc'){ k = 4; lv.jc = lv.jc || {n: d.n || 10, cells: []}; lv.jc.cells.push({x, y}); }
      else if(d && d.t === 'box'){ (boxCells[c] = boxCells[c] || {d, cells: []}).cells.push({x, y}); }
    }
    lv.kind[y*W + x] = k;
  }
  // 같은 글자 버튼이 옆으로 이어지면 넓은 버튼 하나 (정확히 N명 버튼은 여러 명이 올라가야 해서)
  lv.btns = lv.btns.reduce((out, b) => { const p = out[out.length - 1]; if(p && p.ch === b.ch && p.y === b.y && Math.abs(p.x + p.w + 6 - b.x) < 1){ p.w += T; } else out.push(b); return out; }, []);
  lv.gateAt = {};
  lv.gates.forEach(gt => lv.gateAt[gt.y*W + gt.x] = gt);
  Object.keys(boxCells).sort().forEach(ch => {
    const {d, cells} = boxCells[ch];
    const x0 = Math.min(...cells.map(c => c.x)), x1 = Math.max(...cells.map(c => c.x));
    const y0 = Math.min(...cells.map(c => c.y)), y1 = Math.max(...cells.map(c => c.y));
    lv.boxes.push({x0: x0*T + 1, y0: y0*T, w: (x1-x0+1)*T - 2, h: (y1-y0+1)*T, need: d.need, col: d.col});
  });
  return lv;
}

// ───────── 게임 상태 ─────────
const G = {
  mode: null,            // 'class' | 'friend' | 'solo'
  room: null, team: 1,
  lv: null, stage: -1, run: 0,
  st: {}, slots: {}, jc: {n: 0, open: false},
  players: {},           // pid → 찌릿이
  local: [],             // 내가 조종하는 찌릿이 pid 목록 (혼자 연습이면 여러 마리)
  active: 0, together: false,
  boxes: [], groups: {}, tog: {}, movers: [], broken: {}, crT: {}, sjN: null,
  host: false, paused: false, done: false,
  camX: 0, camY: 0, zoom: 1, flash: 0, tipT: 0, deadLock: 0,
  keyTry: 0, doorTry: 0, inTry: 0,
  lastPos: '', lastPosT: 0, lastW: '', lastWT: 0, posBusy: 0, ping: 0
};

// 끊김 표시: off/{연결번호} = 끊긴 시각. 지금 연결번호(c)의 끊김만 진짜(예전 연결이 늦게 남긴 끊김·다른 학생의 끊김은 무시)
// 2026-12-22: 늦게 도착한 예전 연결의 끊김이 다시 붙은 학생에게 붙어, 연결돼 있는데도 모두의 화면(자기 화면까지)에서 빠지던 것 고침
function isGhost(sl){ if(!sl || !sl.off) return false; if(typeof sl.off === 'number') return true; return !!(sl.c && sl.off[sl.c]); }
function ghostAt(sl){ return typeof sl.off === 'number' ? sl.off : (sl.off && sl.c && sl.off[sl.c]) || 0; }
let healT = 0;
async function healSlot(){
  if(G.offAt || G._moving || !G.room || G.mode === 'solo' || performance.now() - healT < 2000) return;
  healT = performance.now();
  const r = await R(`rooms/${G.room}/t/${G.team}/s`).transaction(cur => { if(!cur) return cur; for(const k of Object.keys(cur)) if(cur[k] && cur[k].id === MYID){ cur[k].c = G.conn; delete cur[k].off; } return cur; });
  R(`rooms/${G.room}/t/${G.team}/s/${G.slotK}/off/${G.conn}`).onDisconnect().set(TS());
}
function rankList(){       // 접속 중인 팀원(자리 번호 순)
  return Object.keys(G.slots).map(Number).sort((a, b) => a - b).map(k => ({slot: k, id: G.slots[k].id, n: G.slots[k].n, char: validChar(G.slots[k].char, k % CHAR_NAMES.length)}));
}
const teamN = () => Math.max(1, rankList().length);

function makePlayer(id, slot, name, local){
  return {id, slot, name, local, x: 0, y: 0, vx: 0, vy: 0, f: 1, dir: 0, ground: false, gref: null,
          coyote: 0, jbuf: 0, jhold: false, dx: 0, dy: 0, tx: 0, ty: 0, anim: 0, inDoor: false, seen: 0};
}

function syncPlayers(){
  const list = rankList(), keep = {};
  list.forEach(r => {
    keep[r.id] = 1;
    let P = G.players[r.id];
    if(!P && r.id === MYID && G._mine && G._mine.run === G.run){ P = G.players[r.id] = G._mine; }   // 잠깐 끊겼다 돌아오면 그 자리 그대로
    if(!P && G.gone && G.gone[r.id] && G.gone[r.id].run === G.run && r.id !== MYID){ P = G.players[r.id] = G.gone[r.id]; P.buf = null; }   // 친구가 돌아오면 사라졌던 자리에서 다시
    if(!P){
      P = G.players[r.id] = makePlayer(r.id, r.slot, r.n, G.local.includes(r.id));
      placeAtSpawn(P);
    }
    P.slot = r.slot; P.name = r.n; P.char = r.char;
  });
  G.gone = G.gone || {};
  Object.keys(G.players).forEach(id => { if(!keep[id]){ if(id === MYID) G._mine = Object.assign(G.players[id], {run: G.run}); else G.gone[id] = Object.assign(G.players[id], {run: G.run}); delete G.players[id]; } });
  G.host = G.mode === 'solo' || (list.length && list[0].id === MYID);
}

function placeAtSpawn(P){
  if(!G.lv) return;
  const idx = rankList().findIndex(r => r.id === P.id);
  const i = idx < 0 ? 0 : idx;
  P.x = G.lv.spawn.x*T + 4 + i*26; P.y = (G.lv.spawn.y + 1)*T - PH;
  P.tx = P.x; P.ty = P.y; P.vx = P.vy = 0; P.dx = P.dy = 0; P.gref = null; P.ground = false;
}

function loadStage(idx, run){
  const L = LV[idx];
  if(!L) return;
  G.stage = idx; G.run = run;
  G.lv = parseLevel(L);
  hofWatch(idx);
  G.boxes = G.lv.boxes.map((b, i) => ({i, x: b.x0, y: b.y0, w: b.w, h: b.h, need: b.need, col: b.col, ball: !!b.ball, vx: 0, vy: 0, dx: 0, dy: 0, tx: b.x0, ty: b.y0}));
  G.groups = {}; G.tog = {}; G.broken = {}; G.crT = {}; G.btnT = {}; G.beams = [];
  G.lifts = G.lv.lifts.map(l => Object.assign({}, l, {x: l.x0, y: l.y0, off: 0, dx: 0, dy: 0, n: 0}));
  G.movers = G.lv.movers.map(m => Object.assign({}, m, {x: m.x0, y: m.y0, dx: 0, dy: 0}));
  stepMovers(true);
  G.jc = {n: G.lv.jc ? G.lv.jc.n : 0, open: false};
  G.lastW = '';
  Object.values(G.players).forEach(placeAtSpawn);
  { const c = camTarget(); G.camX = c.x; G.camY = c.y; G.zoom = c.z; }
  G.tipT = 7;
  G.deadLock = 0;
  bakeLevel();
  updateHud();
  if(G.host && G.lv.jc){ const n0 = G.lv.jc.n; B.txJc(cur => cur && cur.r === run ? undefined : {r: run, n: n0, open: false}); }
}

// ───────── 받은 데이터 반영 ─────────
function onSt(st){
  st = st || {};
  const prevRun = G.run, prevStage = G.stage;
  G.st = st;
  if(st.stage == null) return;
  if(st.why === 'clear' && st.run > prevRun && prevStage !== st.stage && isTA(prevStage) && st.clr && st.clr[prevStage] != null) taCleared(prevStage, st.clr[prevStage], st.run);
  else if(st.done && !G.done && isTA(G.stage) && st.clr && st.clr[G.stage] != null) taCleared(G.stage, st.clr[G.stage], 'done' + st.run);
  if(st.stage !== G.stage || st.run !== G.run){
    const died = st.stage === G.stage && st.run > prevRun && st.why === 'die';
    loadStage(st.stage, st.run);
    if(died){ G.flash = 0.7; SND.die(); G.flashMsg = st.msg || ''; }
    else { G.flashMsg = ''; if(st.why === 'clear') SND.clear(); if(st.why === 'ticket') toast(`⏭ ${st.tkBy || '친구'}이(가) 스킵권을 썼어요!`); }
    if(st.why === 'clear' && LV[st.stage] && LV[st.stage].diff === '지옥' && stageNo(st.stage) === 1) G.hellT = 5;
  }
  Object.values(G.players).forEach(P => P.inDoor = !!(st.in && st.in[P.id]));
  G.done = !!st.done;
  G.broken = Object.assign({}, st.br || {});
  updateHud(); updateSkipBtn();
  checkAllIn();
}

function onSlots(s){
  G.slots = {}; G.ghosts = {};
  // 2026-12-22: 와이파이가 잠깐 끊기면 서버가 자리를 지워 친구 화면에서 캐릭터가 사라지던 것 → 자리는 두고 off(끊긴 시각)만 표시, 돌아오면 그대로
  let heal = false;
  if(s) Object.keys(s).forEach(k => { const sl = s[k]; if(!sl || !sl.id) return;
    if(!isGhost(sl)) G.slots[k] = sl;
    else if(sl.id === MYID){ G.slots[k] = sl; heal = true; }      // 나는 연결돼 있는데 '끊김'이 붙어 있으면 내 캐릭터는 그대로 두고 표시를 지움
    else G.ghosts[sl.id] = sl; });
  if(heal) healSlot();
  syncPlayers();
  Object.values(G.players).forEach(P => P.inDoor = !!(G.st.in && G.st.in[P.id]));
  updateHud();
  if(G._lobbyDraw && !$('#lobby').hidden) G._lobbyDraw();
  checkAllIn();
}

function onPos(all){
  all = all || {};
  Object.keys(all).forEach(id => {
    const P = G.players[id];
    if(!P || P.local) return;
    const a = String(all[id]).split(',').map(Number);
    if(a[0] < G.run) return;                 // 지난 판 위치는 버림
    P.tx = a[1]; P.ty = a[2]; P.f = a[3] || 1; P.dir = a[4] || 0; P.anim = a[5] || 0;
    P.lift = a.length > 6 && isFinite(a[6]) ? a[6] : null;   // 친구가 자기 화면에서 올라탄 엘리베이터 번호(-1 = 없음)
    P.rvx = a.length > 8 && isFinite(a[7]) ? a[7] : 0; P.rvy = a.length > 8 && isFinite(a[8]) ? a[8] : 0;   // 친구 속도(다음 위치가 올 때까지 예측해서 부드럽게)
    let late = 0;                            // 이 위치가 보내진 지 몇 ms 지났나(서버 시계 기준)
    if(a.length > 9 && isFinite(a[9])){
      let lt = ((now() % 1e6) - a[9] + 1e6) % 1e6; if(lt > 5e5) lt -= 1e6;
      // 받은 위치를 '보낸 시각'과 함께 모아 둠 → 조금 늦게(와이파이가 들쭉날쭉한 만큼) 이어서 그려 부드럽게
      if(P.bufRun !== a[0]){ P.buf = []; P.lates = []; P.bufRun = a[0]; P.delay = null; }
      const B = P.buf || (P.buf = []), L = P.lates || (P.lates = []), ts = now() - lt;
      // 친구 하나가 움직이면 모둠 위치가 한꺼번에 다시 옴 → 멈춰 있던 친구의 옛 위치는 '늦음'으로 세지 않음(새 위치만)
      if(!B.length || ts > B[B.length - 1].t){
        const pv = B[B.length - 1]; if(pv && (pv.vx || pv.air)){ const g = now() - pv.rcv; (P.gaps || (P.gaps = [])).push(g); if(P.gaps.length > 150) P.gaps.shift(); }
        B.push({t: ts, rcv: now(), lt, x: a[1], y: a[2], vx: P.rvx, vy: P.rvy, air: P.anim === 2}); if(B.length > 16) B.shift();
        L.push(lt); if(L.length > 40) L.shift();
      }
      late = Math.max(0, Math.min(250, lt));
    } else P.buf = null;
    P.seen = performance.now() - late;
  });
}

function onWorld(w){
  if(!w || G.host || w.r !== G.run) return;
  const a = String(w.b || '').split(',').filter(s => s !== '').map(Number);
  G.boxes.forEach((b, i) => { if(a.length > i*2+1){ b.tx = a[i*2]; b.ty = a[i*2+1]; } });
  G.groups = {}; G.tog = {};
  String(w.g || '').split(',').forEach(k => { if(k) G.groups[k] = true; });
  String(w.t || '').split(',').forEach(k => { if(k) G.tog[k] = true; });
}

function onJc(j){
  if(!G.lv || !G.lv.jc) return;
  if(!j || j.r !== G.run){ G.jc = {n: G.lv.jc.n, open: false}; return; }
  const was = G.jc.open;
  G.jc = {n: j.n, open: !!j.open};
  if(G.jc.open && !was) SND.door();
  if(was && !G.jc.open && j.n === G.lv.jc.n){ toast('점프가 넘쳐서 다시 ' + j.n + '!'); SND.die(); }
}

// ───────── 행동 (모두 같은 방식으로 기록) ─────────
function die(msg){
  if(G.deadLock > 0) return;
  G.deadLock = 1.2;
  B.txSt(cur => {
    if(!cur || cur.run !== G.run) return;
    cur.run++; cur.why = 'die'; cur.msg = msg || null; cur.deaths = (cur.deaths || 0) + 1;
    cur.key = null; cur.open = null; cur.in = null; cur.br = null;
    return cur;
  });
}
function restart(){
  B.txSt(cur => {
    if(!cur || cur.run !== G.run) return;
    cur.run++; cur.why = 'reset'; cur.key = null; cur.open = null; cur.in = null; cur.br = null;
    return cur;
  });
}
const keyFree = () => !G.st.key || !G.players[G.st.key];
function takeKey(id){
  if(performance.now() - G.keyTry < 400) return;
  G.keyTry = performance.now();
  const stale = G.st.key && !G.players[G.st.key] ? G.st.key : null;
  B.txSt(cur => {
    if(!cur || cur.run !== G.run || (cur.key && cur.key !== stale)) return;
    cur.key = id; cur.kt = now(); return cur;
  });
  SND.key();
}
function openDoor(){
  if(performance.now() - G.doorTry < 400) return;
  G.doorTry = performance.now();
  B.txSt(cur => {
    if(!cur || cur.run !== G.run || cur.open) return;
    cur.open = true; cur.key = null; return cur;
  });
  SND.door();
}
function enterDoor(id, inside){
  if(performance.now() - G.inTry < 250) return;
  G.inTry = performance.now();
  B.txSt(cur => {
    if(!cur || cur.run !== G.run || !cur.open) return;
    cur.in = cur.in || {};
    if(inside) cur.in[id] = true; else delete cur.in[id];
    return cur;
  });
}
function checkAllIn(){
  if(!G.host || !G.lv || !G.st.open || G.done) return;
  const ids = rankList().map(r => r.id);
  if(!ids.length || !ids.every(id => G.st.in && G.st.in[id])) return;
  B.txSt(cur => {
    if(!cur || cur.run !== G.run || !cur.open || cur.done) return;
    if(!ids.every(id => cur.in && cur.in[id])) return;
    const t = now();
    cur.clr = cur.clr || {};
    cur.clr[cur.stage] = Math.max(0, t - (cur.t0 || t));
    const next = nextStage(cur.stage, G.mode === 'class' ? G.courseDiff : LV[cur.stage].diff);
    if(next == null){ cur.done = t; return cur; }
    cur.stage = next; cur.run++; cur.why = 'clear'; cur.t0 = t;
    cur.key = null; cur.open = null; cur.in = null; cur.br = null;
    return cur;
  });
}
// ───────── 🏆 명예의 전당: 지옥 맵은 맵마다 타임어택, 가장 빨리 깬 3등까지 기록 (혼자 연습은 기록 안 함) ─────────
const HOF = {};
const isTA = i => !!(LV[i] && LV[i].diff === '지옥');
const fmtT = ms => { const s = Math.max(0, ms) / 1000, m = Math.floor(s / 60); return `${m}:${(s - m*60).toFixed(1).padStart(4, '0')}`; };
const hofList = v => (Array.isArray(v) ? v : v ? Object.values(v) : []).filter(e => e && e.ms > 0).sort((a, b) => a.ms - b.ms);
function hofWatch(i){
  if(G.mode === 'solo' || !isTA(i) || typeof firebase === 'undefined') return;
  const id = LV[i].id; if(HOF._w === id) return;
  try{ if(HOF._r) HOF._r.off(); HOF._w = id; HOF._r = R('hof/' + id); HOF._r.on('value', s => { HOF[id] = hofList(s.val()); }); }catch(e){ console.warn('hof', e); }
}
function taCleared(i, ms, key){
  const id = LV[i].id, list = HOF[id] || [], rank = list.filter(e => e.ms <= ms).length + 1;
  G.taMsg = {ms, rank: G.mode === 'solo' ? 0 : rank, best: list[0] ? list[0].ms : null, name: LV[i].name, T: 6};
  if(G.mode === 'solo' || !G.host || rank > 3) return;
  const rec = {ms: Math.round(ms), n: rankList().map(r => r.n).join('·').slice(0, 60), at: now(), k: `${G.room}-${G.team || 0}-${key}`};
  try{ R('hof/' + id).transaction(cur => { const a = hofList(cur); if(a.some(e => e.k === rec.k)) return; a.push(rec); return a.sort((x, y) => x.ms - y.ms).slice(0, 3); }); }catch(e){ console.warn('hof', e); }
}
async function hofShow(teacher){
  let box = $('#hofBox'); if(!box){ box = document.createElement('div'); box.id = 'hofBox'; document.body.appendChild(box); }
  box.hidden = false; box.innerHTML = '<div class="hofCard"><h2>🏆 명예의 전당</h2><p class="sub">불러오는 중…</p></div>';
  let all = {};
  try{ all = (await R('hof').once('value')).val() || {}; }catch(e){}
  const hell = LV.map((L, i) => [L, i]).filter(([L]) => L.diff === '지옥');
  const medal = ['🥇', '🥈', '🥉'];
  box.innerHTML = `<div class="hofCard"><button class="hofX" title="닫기">✕</button><h2>🏆 명예의 전당</h2>
    <p class="sub">🔥 지옥 맵을 가장 빨리 깬 모둠 3등까지 (죽은 시간도 포함, 혼자 연습은 빼고)</p>
    <div class="hofGrid">${hell.map(([L], j) => { const a = hofList(all[L.id]);
      return `<div class="hofMap"><b>${j + 1}. ${esc(L.name)}</b>${a.length ? a.map((e, r) => `<div class="hofRow">${medal[r]} <span class="t">${fmtT(e.ms)}</span> <span class="n">${esc(e.n || '')}</span></div>`).join('') : '<div class="hofRow none">아직 기록 없음</div>'}
        ${teacher && a.length ? `<button class="mini" data-hofdel="${L.id}">기록 지우기</button>` : ''}</div>`; }).join('')}</div></div>`;
  box.querySelector('.hofX').onclick = () => { box.hidden = true; };
  box.onclick = e => { if(e.target === box) box.hidden = true; };
  box.querySelectorAll('[data-hofdel]').forEach(b => b.onclick = async () => { if(!confirm('이 맵의 기록을 모두 지울까요? 되돌릴 수 없어요.')) return; await R('hof/' + b.dataset.hofdel).remove(); hofShow(teacher); });
}
function nextStage(i, d){
  const c = course(d);
  const k = c.indexOf(i);
  return k >= 0 && k + 1 < c.length ? c[k+1] : null;
}
// 코스: '본편' = 프롤로그 → 1~30단계 → (다 깨면) 지옥 모드 · '지옥' = 지옥만 · '연습' = 예전 쉬운 맵 · 'all'
const DIFFS = ['프롤로그', '본편', '지옥', '연습'];
function flowOf(d){ return SHORT[d] ? d : d === '프롤로그' || d === '본편' || !DIFFS.includes(d) && d !== 'all' ? '본편' : d; }
// 짧은 본편(수업 시간에 맞게): 2026-12-18 수업 기록에서 대부분 모둠이 깬 맵 위주로, 장치가 골고루·쉬운 것부터
const SHORT = {
  '본편10': ['N01', 'N02', 'H02', 'N03', 'H10', 'H17', 'N05', 'X01', 'N07', 'X05'],
  '본편20': ['N01', 'H04', 'N02', 'H02', 'N03', 'H10', 'N04', 'H17', 'N05', 'H16', 'N06', 'X01', 'N07', 'N08', 'H20', 'N09', 'X04', 'X05', 'X08', 'X10']
};
// 코스 안에서 몇 번째인지 이름으로: 프롤로그 / 본편 3 / 🔥지옥 2
function stepName(i, d){
  const L = LV[i]; if(!L) return '-';
  if(L.diff === '프롤로그') return '프롤로그';
  if(L.diff === '지옥') return '🔥지옥 ' + stageNo(i);
  const c = course(d).filter(j => LV[j].diff === '본편'), k = c.indexOf(i);
  return k >= 0 ? `본편 ${k + 1}` : `${L.diff} ${stageNo(i)}`;
}
const bonN = d => course(d).filter(j => LV[j].diff === '본편').length;
function course(d){
  d = flowOf(d || (G.mode === 'class' ? G.courseDiff : (G.lv && G.lv.def.diff)) || '본편');
  if(SHORT[d]){
    const by = {}; LV.forEach((L, i) => by[L.id] = i);
    const of = df => LV.map((L, i) => [L, i]).filter(([L]) => L.diff === df).map(x => x[1]);
    return of('프롤로그').concat(SHORT[d].map(id => by[id]).filter(i => i != null), of('지옥'));
  }
  const inC = L => d === 'all' || (d === '본편' ? L.diff === '프롤로그' || L.diff === '본편' || L.diff === '지옥' : L.diff === d);
  return LV.map((L, i) => [L, i]).filter(([L]) => inC(L)).map(x => x[1]);
}
const stageNo = i => LV.slice(0, i + 1).filter(L => L.diff === LV[i].diff).length;   // 같은 갈래 안 몇 번째
function jumpCount(){            // 숫자가 딱 0일 때만 열림, 0에서 또 뛰면 다시 처음 숫자
  if(!G.lv || !G.lv.jc) return;
  const n0 = G.lv.jc.n, run = G.run;
  B.txJc(cur => {
    if(!cur || cur.r !== run) cur = {r: run, n: n0, open: false};
    cur.n--;
    if(cur.n < 0) cur.n = n0;
    cur.open = cur.n === 0;
    return cur;
  });
}

// ───────── 충돌 ─────────
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const gateOn = gt => gt.all ? gt.all.every(g => G.groups[g]) : !!G.groups[gt.g];
function whoId(who){ const L = rankList(); return L.length ? L[who % L.length].id : null; }   // 번호(0부터) → 그 번호 친구
function boxInTiles(x, y, P){            // 친구 몸(PW×PH)이 단단한 칸과 겹치나
  const x0 = Math.floor(x / T), x1 = Math.floor((x + PW - 1) / T), y0 = Math.floor(y / T), y1 = Math.floor((y + PH - 1) / T);
  for(let ty = y0; ty <= y1; ty++) for(let tx = x0; tx <= x1; tx++) if(tileSolid(tx, ty, false, P)) return true;
  return false;
}
function tileSolid(tx, ty, forBox, P){
  const lv = G.lv;
  if(tx < 0 || tx >= lv.W) return true;
  if(ty < 0) return true;
  if(ty >= lv.H) return false;
  const k = lv.kind[ty*lv.W + tx];
  if(k === 1 || k === 5 || k === 7 || k === 8 || k === 10) return true;
  if(k === 2 || k === 9) return !!forBox;
  if(k === 6) return !G.broken[ty*lv.W + tx];
  if(k === 3){ const gt = lv.gateAt[ty*lv.W + tx]; const on = gateOn(gt); return gt.show ? on : !on; }
  if(k === 4) return !G.jc.open;
  if(k === 12 || k === 14) return true;
  if(k === 13) return !!forBox;
  if(k === 11) return forBox || !P || whoId(lv.whoAt[ty*lv.W + tx]) !== P.id;   // 번호 전용 벽: 그 번호 친구만 지나감
  if(k === 15) return forBox || !P || (G.st.key === P.id && !G.st.open && !P.nkIn);   // 🔑 벽: 열쇠 든 친구만 막힘(상자도 막힘)
  return false;
}
function solidsFor(o, isBox){
  const out = [];
  const x0 = Math.floor((o.x - T) / T), x1 = Math.floor((o.x + o.w + T) / T);
  const y0 = Math.floor((o.y - T) / T), y1 = Math.floor((o.y + o.h + T) / T);
  for(let ty = y0; ty <= y1; ty++) for(let tx = x0; tx <= x1; tx++)
    if(tileSolid(tx, ty, isBox, o.P)) out.push({x: tx*T, y: ty*T, w: T, h: T, ref: null});
  G.boxes.forEach(b => { if(b !== o) out.push({x: b.x, y: b.y, w: b.w, h: b.h, ref: b}); });
  G.movers.forEach(m => { if(!m.hazard) out.push({x: m.x, y: m.y, w: m.w, h: m.h, ref: m}); });
  (G.lifts || []).forEach(l => { if(l !== o) out.push({x: l.x, y: l.y, w: l.w, h: l.h, ref: l}); });
  if(!isBox) Object.values(G.players).forEach(P => {
    if(P === o.P || P.inDoor) return;
    out.push({x: P.x, y: P.y, w: PW, h: PH, ref: P});
  });
  return out;
}
function moveAxis(o, d, axis, sol){
  o.hitRef = undefined;
  if(!d) return 0;
  const before = o[axis];
  // 이미 겹쳐 있던 친구(인터넷이 늦어 겹쳐 보이는 경우)는 무시 → 서로 튕겨 나가지 않게
  const skip = sol.filter(r => r.ref && r.ref.id && hit(o, r));
  o[axis] += d;
  let hitRef = undefined;
  for(const r of sol){
    if(skip.includes(r) || !hit(o, r)) continue;
    if(axis === 'x') o.x = d > 0 ? r.x - o.w : r.x + r.w;
    else o.y = d > 0 ? r.y - o.h : r.y + r.h;
    hitRef = r.ref;
  }
  o.hitRef = hitRef;
  return o[axis] - before;
}
function tilesFree(x, y, P){           // 이 자리에 찌릿이 몸이 들어갈 수 있나(타일만 봄)
  for(let ty = Math.floor(y / T); ty <= Math.floor((y + PH - 1) / T); ty++)
    for(let tx = Math.floor(x / T); tx <= Math.floor((x + PW - 1) / T); tx++)
      if(tileSolid(tx, ty, false, P)) return false;
  return true;
}
function unstick(o, sol){            // 움직이는 물체에 끼었을 때 밖으로 밀어냄
  for(const r of sol){
    if(!hit(o, r)) continue;
    const up = o.y + o.h - r.y, down = r.y + r.h - o.y, left = o.x + o.w - r.x, right = r.x + r.w - o.x;
    if(r.ref && r.ref.id){ if(up <= 10) o.y -= up; continue; }   // 친구: 발밑에 살짝 겹칠 때만 위로
    const m = Math.min(up, down, left, right);
    if(r.ref && up > 12 && m === down && !tilesFree(o.x, o.y + down + 1, o.P)){
      // 내려오는 발판 밑에 깔림 → 뚫고 올라타지 않고 옆으로 밀려남
      const L = o.x - left, Rx = o.x + right;
      const order = left <= right ? [L, Rx] : [Rx, L];
      const nx = order.find(x => tilesFree(x, o.y, o.P));
      if(nx != null){ o.x = nx; continue; }
    }
    if(up <= 12 || m === up) o.y -= up;
    else if(m === left) o.x -= left;
    else if(m === right) o.x += right;
    else o.y += down;
  }
}

// ───────── 찌릿이 움직임 ─────────
const KEYS = {};
function inputFor(P){
  const idx = G.local.indexOf(P.id);
  const mine = G.mode !== 'solo' || idx === G.active || G.together;
  if(!mine) return {dir: 0, hold: false};
  const L = KEYS.ArrowLeft || KEYS.KeyA, Rr = KEYS.ArrowRight || KEYS.KeyD;
  let dir = (Rr ? 1 : 0) - (L ? 1 : 0);
  if(inRev(P)) dir = -dir;                     // 거꾸로 구역: ← → 가 반대
  return {dir, hold: !!(KEYS.Space || KEYS.ArrowUp || KEYS.KeyW), down: !!(KEYS.ArrowDown || KEYS.KeyS)};
}
function inRev(P){
  const lv = G.lv; if(!lv) return false;
  const tx = Math.floor((P.x + PW/2) / T), ty = Math.floor((P.y + PH/2) / T);
  return !!lv.rev[ty*lv.W + tx];
}
const heavyHolder = P => G.lv && G.lv.def.heavyKey && G.st.key === P.id && !G.st.open;   // 무거운 열쇠: 든 친구는 점프 못 함
function touching(A, B){              // 몸 사이가 10px 이하 (옆·위아래·대각선) → 한 칸 높이 계단 위아래도 닿음
  const dx = Math.max(0, Math.max(A.x, B.x) - Math.min(A.x + PW, B.x + PW));
  const dy = Math.max(0, Math.max(A.y, B.y) - Math.min(A.y + PH, B.y + PH));
  return dx <= 10 && dy <= 10;
}
function nearWall(P){                 // 🔑 벽 바로 옆에 서 있나
  const lv = G.lv; if(!lv.nokey) return false;
  const ty = Math.floor((P.y + PH/2) / T);
  return [Math.floor((P.x - 4) / T), Math.floor((P.x + PW + 4) / T)].some(tx => lv.kind[ty*lv.W + tx] === 15);
}
function inKeyWall(Q){                // 🔑 벽 칸에 몸이 조금이라도 겹쳐 있나
  const lv = G.lv; if(!lv || !lv.nokey) return false;
  for(let ty = Math.floor(Q.y / T); ty <= Math.floor((Q.y + PH - 1) / T); ty++)
    for(let tx = Math.floor(Q.x / T); tx <= Math.floor((Q.x + PW - 1) / T); tx++) if(lv.kind[ty*lv.W + tx] === 15) return true;
  return false;
}
// 2026-12-20: 벽에 겹쳐 선 채 열쇠를 받으면 벽에 끼지 않고 문 쪽으로 저절로 걸어 나옴(다 나오면 그때부터 벽이 막음)
function keyWallExit(P, dt){
  if(!G.lv.nokey) return 0;
  const hold = G.st.key === P.id && !G.st.open, inW = inKeyWall(P);
  if(hold && !P.nkHad && inW){ P.nkIn = true; P.nkT = 0; }
  if(!hold || !inW) P.nkIn = false;
  P.nkHad = hold;
  if(!P.nkIn || (P.nkT += dt) > 1.5) return 0;      // 친구가 막고 있으면 1.5초 뒤엔 직접 움직이게
  const wx = G.lv.nokey[0] % G.lv.W * T;
  return G.lv.door && G.lv.door.x < wx ? -1 : 1;
}
function passKey(P, inp){              // 무거운 열쇠·🔑 벽 맵: 든 친구가 ↓ 를 누르면 붙어 있는 친구에게 넘김
  if(!G.lv || G.st.key !== P.id || G.st.open || !(G.lv.def.heavyKey || G.lv.nokey)) return;
  const wall = nearWall(P);
  if(wall && !P.nkHint){ P.nkHint = true; if(P.local) toast('🔑 열쇠를 들고는 이 벽을 못 지나가요! 벽 너머 친구에게 ↓ 로 건네줘요'); }
  // 🔑 벽 너머(한 칸 떨어진) 친구에게도 건넬 수 있음
  const across = Q => wall && Math.abs((P.y + PH) - (Q.y + PH)) <= 10 && Math.max(0, Math.max(P.x, Q.x) - Math.min(P.x + PW, Q.x + PW)) <= T + 24;
  // 벽에 겹쳐 서 있는 친구도 받을 수 있음(keyWallExit가 문 쪽으로 빼 줌). 벽 앞에서는 같은 쪽 친구보다 벽에 겹치거나 건너편에 있는 친구에게 먼저
  const wx = G.lv.nokey ? G.lv.nokey[0] % G.lv.W * T : 0, beyond = Q => G.lv.nokey && (inKeyWall(Q) || (Q.x > wx) !== (P.x > wx)) ? 1 : 0;
  const near = Object.values(G.players).filter(Q => Q !== P && !Q.inDoor && (touching(P, Q) || across(Q))).sort((a, b) => beyond(b) - beyond(a))[0];
  if(near && !P.passHint && G.st.kt && now() - G.st.kt > 20000){ P.passHint = true; if(P.local) toast('🤔 친구한테 딱 붙어서 ↓ 를 눌러 볼까?'); }   // 20초 동안 못 찾으면 살짝 알려 줌
  if(!near) P.passHint = false;
  if(!inp.down || !near || performance.now() - (G.passT || 0) < 700) return;
  G.passT = performance.now();
  const run = G.run, from = P.id;
  B.txSt(cur => { if(!cur || cur.run !== run || cur.key !== from || cur.open) return; cur.key = near.id; return cur; });
  beep(990, 0.07, 'triangle', 0.06);
}
function buried(x, y, P){              // 몸이 땅·다리·문 같은 단단한 칸 속에 들어가 있나
  for(let ty = Math.floor(y / T); ty <= Math.floor((y + PH - 1) / T); ty++)
    for(let tx = Math.floor(x / T); tx <= Math.floor((x + PW - 1) / T); tx++)
      if(ty >= 0 && tileSolid(tx, ty, false, P)) return true;
  return false;
}
function unbury(P){                  // 땅속에 박히거나 다리·문이 몸 위에 생기면 가장 가까운 빈 곳(위쪽 먼저)으로 꺼냄
  if(!buried(P.x, P.y, P)) return;
  const top = y => Math.floor((y + PH) / T) * T - PH;   // 발이 든 칸 위에 딱 서게
  const tries = [[0, 0]];
  for(let r = 1; r <= 12; r++){ const s = r * 8; tries.push([0, -s], [-s, 0], [s, 0], [-s, -s], [s, -s], [0, s]); }
  for(const [ox, oy] of tries){
    const nx = P.x + ox;
    for(const y of [top(P.y + oy), P.y + oy])
      if(!buried(nx, y, P)){ P.x = nx; P.y = y; P.vx = 0; P.vy = 0; return; }
  }
}
function stepPlayer(P, dt){
  const inp = inputFor(P);
  P.dir = inp.dir;
  if(P.inDoor){
    if(inp.down) enterDoor(P.id, false);
    return;
  }
  const nkDir = keyWallExit(P, dt);
  unbury(P);
  const o = {x: P.x, y: P.y, w: PW, h: PH, P};
  const sol = solidsFor(o, false);
  // 밟고 있는 상자·친구를 따라 움직이기
  if(P.gref && (P.gref.dx || P.gref.dy)){
    moveAxis(o, P.gref.dx, 'x', sol);
    if(P.gref.dy > 0) moveAxis(o, P.gref.dy, 'y', sol);
  }
  unstick(o, sol.filter(r => r.ref));
  const surf = P.ground ? underFeet(P) : {};
  if(surf.conv) moveAxis(o, surf.conv * 75 * dt, 'x', sol);
  const target = (nkDir || inp.dir) * SPD;
  const acc = (P.ground ? (surf.ice ? 320 : ACC_G) : ACC_A) * dt;
  P.vx = Math.abs(target - P.vx) <= acc ? target : P.vx + Math.sign(target - P.vx) * acc;
  if(inp.dir) P.f = inp.dir;
  P.coyote = P.ground ? 0.08 : Math.max(0, P.coyote - dt);
  P.jbuf = Math.max(0, P.jbuf - dt);
  passKey(P, inp);
  if(heavyHolder(P) && P.jbuf > 0){ P.jbuf = 0; if(!P.heavyT || performance.now() - P.heavyT > 1500){ P.heavyT = performance.now(); if(P.local) toast('열쇠가 무거워서 점프를 못 해요!'); } }
  if(P.jbuf > 0 && P.coyote > 0){
    P.vy = -JV; P.jbuf = 0; P.coyote = 0; P.ground = false;
    SND.jump(); jumpCount();
    if(G.lv.def.sync && !P.syncJ) syncJump(P);
    P.fullJ = P.syncJ; P.syncJ = false;     // 따라 뛴 친구는 끝까지 높이 뜀
  }
  if(!inp.hold && !P.fullJ && P.vy < -260) P.vy = -260;
  if(P.vy >= 0) P.fullJ = false;
  P.vy = Math.min(validChar(P.char) === 7 && !heavyHolder(P) ? GLIDE : MAXF, P.vy + GRAV * dt);   // 에몽가는 천천히 떨어짐(활공)
  moveAxis(o, P.vx * dt, 'x', sol);
  if(o.hitRef !== undefined) P.vx = 0;
  moveAxis(o, P.vy * dt, 'y', sol);
  P.ground = false; P.gref = null;
  if(o.hitRef !== undefined){
    if(P.vy > 0){ P.ground = true; P.gref = o.hitRef || null; }
    P.vy = 0;
  }
  // 바닥 확인(바로 아래 1px)
  if(!P.ground){
    const probe = {x: o.x, y: o.y + 1, w: PW, h: PH};
    const r = sol.find(s => hit(probe, s));
    if(r && P.vy >= 0){ P.ground = true; P.gref = r.ref; }
  }
  P.dx = o.x - P.x; P.dy = o.y - P.y;
  P.x = o.x; P.y = o.y;
  P.anim = P.ground ? (Math.abs(P.vx) > 20 ? 1 : 0) : 2;
  if(P.ground) crumbleUnder(P);
  if(P.ground && P.vy >= 0 && feetTiles(P).some(t => t.k === 10)){   // 스프링: 아주 높이 (점프 횟수엔 안 셈)
    P.vy = -880; P.ground = false; P.gref = null; P.fullJ = true; P.anim = 2; beep(300, 0.12, 'triangle', 0.05);
  }
}
function feetTiles(P){
  const lv = G.lv, ty = Math.floor((P.y + PH + 1) / T), out = [];
  if(ty < 0 || ty >= lv.H) return out;
  for(let tx = Math.floor(P.x / T); tx <= Math.floor((P.x + PW - 1) / T); tx++)
    if(tx >= 0 && tx < lv.W) out.push({tx, ty, i: ty*lv.W + tx, k: lv.kind[ty*lv.W + tx]});
  return out;
}
function underFeet(P){
  const f = feetTiles(P), r = {};
  if(f.some(t => t.k === 5)) r.ice = true;
  if(f.some(t => t.k === 7)) r.conv = -1; else if(f.some(t => t.k === 8)) r.conv = 1;
  return r;
}
function crumbleUnder(P){           // 한 번 밟으면 0.45초 뒤 무너짐 (내려와도 무너짐)
  feetTiles(P).forEach(t => { if(t.k === 6 && !G.broken[t.i] && !G.crT[t.i]) G.crT[t.i] = 1e-4; });
}
function stepCrumble(dt){
  Object.keys(G.crT).forEach(i => {
    if(G.broken[i]){ delete G.crT[i]; return; }
    G.crT[i] += dt;
    if(G.crT[i] > 0.45){
      G.broken[i] = true; delete G.crT[i]; beep(200, 0.08, 'square', 0.04);
      const run = G.run;
      B.txSt(cur => { if(!cur || cur.run !== run) return; cur.br = cur.br || {}; cur.br[i] = true; return cur; });
    }
  });
}
function syncJump(P){                // 한 몸 점프: 누가 뛰면 모두 뜀
  if(G.mode === 'solo'){
    G.local.forEach(id => { const Q = G.players[id]; if(Q && Q !== P && !Q.inDoor){ Q.jbuf = 0.12; Q.syncJ = true; } });
  } else B.sendSj({r: G.run, n: Math.random().toString(36).slice(2, 8), by: MYID});
}
function onSj(v){
  if(!v || v.r !== G.run || v.by === MYID || v.n === G.sjN) return;
  G.sjN = v.n;
  const P = G.players[MYID];
  if(P && !P.inDoor){ P.jbuf = 0.12; P.syncJ = true; }
}
function stageTime(){ return Math.max(0, (now() - (G.st.t0 || now())) / 1000); }
function stepMovers(snap){
  const t = stageTime();
  G.movers.forEach(m => {
    const s = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t / m.period + m.phase));
    const nx = m.x0 + m.mx * s, ny = m.y0 + m.my * s;
    m.dx = snap ? 0 : nx - m.x; m.dy = snap ? 0 : ny - m.y;
    m.x = nx; m.y = ny;
  });
}
function lightState(){
  const L = G.lv.def.light; if(!L) return null;
  const g = Math.max(7, L.g);              // 2026-12-18: 초록불은 적어도 7초(아이들이 너무 짧다고 함)
  const c = g + L.y + L.r, m = stageTime() % c;
  return m < g ? {s: 'G', left: g - m} : m < g + L.y ? {s: 'Y', left: g + L.y - m} : {s: 'R', left: c - m, inR: m - g - L.y};
}
function ropeStep(P){                // 밧줄: 친구와 정해진 거리보다 멀어지지 않게
  const L = G.lv.def.rope * T;
  Object.values(G.players).forEach(Q => {
    if(Q === P || Q.inDoor || P.inDoor) return;
    const dx = Q.x - P.x, dy = Q.y - P.y, d = Math.hypot(dx, dy);
    if(d <= L || d === 0) return;
    const share = P.ground && !Q.ground ? 0 : (!P.ground && Q.ground ? 1 : 0.5);
    if(!share) return;
    const ex = (d - L) * share, ux = dx / d, uy = dy / d;
    const o = {x: P.x, y: P.y, w: PW, h: PH, P};
    // 조금씩 나눠 움직여 벽을 뚫지 않게. 벽 모서리에 걸리면 줄을 따라 위로 타고 올라감
    const n = Math.min(20, Math.ceil(ex / 8));
    for(let s = 0; s < n; s++){
      const mx = ux * ex / n, my = uy * ex / n;
      let sol = solidsFor(o, false);
      const gx = moveAxis(o, mx, 'x', sol);
      const blocked = Math.abs(mx - gx);
      if(blocked > 0.01 && o.hitRef === null && uy < 0.3) sol = solidsFor(o, false), moveAxis(o, Math.min(my, 0) - blocked, 'y', sol);
      else moveAxis(o, my, 'y', solidsFor(o, false));
    }
    P.x = o.x; P.y = o.y;
    const vr = P.vx * ux + P.vy * uy;
    if(vr < 0){ P.vx -= vr * ux; P.vy -= vr * uy; }
  });
}

function checkLocal(P){
  if(P.inDoor || G.deadLock > 0) return;
  const lv = G.lv, me = {x: P.x, y: P.y, w: PW, h: PH};
  if(P.y > lv.H * T + 20) return die();
  const x0 = Math.floor(P.x / T), x1 = Math.floor((P.x + PW) / T), y0 = Math.floor(P.y / T), y1 = Math.floor((P.y + PH) / T);
  for(let ty = y0; ty <= y1; ty++) for(let tx = x0; tx <= x1; tx++){
    if(tx < 0 || ty < 0 || tx >= lv.W || ty >= lv.H) continue;
    if((lv.kind[ty*lv.W + tx] === 2 || lv.kind[ty*lv.W + tx] === 13) && hit(me, {x: tx*T + 5, y: ty*T + 14, w: T - 10, h: T - 14})) return die();
    if(lv.kind[ty*lv.W + tx] === 9 && hit(me, {x: tx*T + 5, y: ty*T, w: T - 10, h: T - 14})) return die();
  }
  if(G.movers.some(m => m.hazard && hit(me, {x: m.x + 3, y: m.y + 3, w: m.w - 6, h: m.h - 6}))) return die();
  if((G.beams || []).some(b => b.who === P && !b.guard)) return die('레이저에 닿았어요!');
  if(lv.btns.some(bt => bt.trap && hit(me, {x: bt.x, y: bt.y - 3, w: bt.w, h: bt.h + 3}))) return die('틀린 버튼이에요!');
  const ls = lightState();
  if(ls && ls.s === 'R' && ls.inR > 0.15 && (Math.abs(P.vx) > 8 || !P.ground))return die('빨간불에 움직였어요!');
  if(lv.def.keyTime && G.st.key === P.id && !G.st.open && G.st.kt && now() - G.st.kt > lv.def.keyTime * 1000 && performance.now() - (G.keyDrop || 0) > 600){
    G.keyDrop = performance.now(); const run = G.run;
    B.txSt(cur => { if(!cur || cur.run !== run || cur.key !== P.id || cur.open) return; cur.key = null; cur.kt = null; return cur; });
    beep(180, 0.2, 'sawtooth', 0.04);
  }
  if(lv.key && keyFree() && !G.st.open && hit(me, lv.key)) takeKey(P.id);
  if(lv.door && hit(me, lv.door)){
    if(G.st.key === P.id && !G.st.open) openDoor();
    else if(G.st.open && P.ground && !(G.st.in && G.st.in[P.id])) enterDoor(P.id, true);
  }
}

// ───────── 상자 (방장 화면이 계산) ─────────
const PUSH_GAP = 20;   // 친구 위치가 인터넷 때문에 조금 늦게 보여도 '줄지어 밀기'로 인정하는 간격
function pushers(b, d){
  // 상자 미는 쪽에서, 같은 높이에, 같은 방향을 누르는 친구들을 상자에 가까운 순서로 한 줄로 이어 셈
  const side = d > 0 ? b.x : b.x + b.w;
  const cand = Object.values(G.players).filter(P => !P.inDoor && P.dir === d && P.y + PH > b.y + 3 && P.y < b.y + b.h - 3)
    .map(P => ({P, front: d > 0 ? P.x + PW : P.x, back: d > 0 ? P.x : P.x + PW}))
    .filter(c => (side - c.front) * d >= -6)
    .sort((a, c) => (side - a.front) * d - (side - c.front) * d);
  const members = [];
  let edge = side, prevLocal = true;
  for(const c of cand){
    const gap = (edge - c.front) * d;
    // 친구는 조금 늦게(P.delay) 그려지므로, 그동안 상자가 움직인 만큼 더 떨어져 보여도 같이 미는 걸로 침
    const tol = c.P.local && prevLocal ? 3 : PUSH_GAP + PUSH * Math.min(0.6, (c.P.local ? 0 : c.P.delay || 0) / 1000) + (prevLocal ? 0 : PUSH * 0.3);
    if(gap > tol) break;
    members.push({P: c.P, direct: !members.length});
    edge = c.back; prevLocal = c.P.local;
  }
  return members;
}
function boxOwner(b){
  const list = rankList();
  if(b.col == null || !list.length) return null;
  return list[b.col % list.length];
}
function stepBoxes(dt){
  G.boxes.slice().sort((a, b) => b.y - a.y).forEach(b => {
    const sx = b.x, sy = b.y;
    const sol = solidsFor(b, true);
    b.vy = Math.min(MAXF, b.vy + GRAV * dt);
    moveAxis(b, b.vy * dt, 'y', sol);
    if(b.hitRef !== undefined) b.vy = 0;
    if(b.ball){                       // 공: 누구든 밀면 굴러가고, 천천히 멈춤, 벽에 튕김
      for(const d of [1, -1]) if(pushers(b, d).length){ b.vx = d * 250; break; }
      const f = 160 * dt; b.vx = Math.abs(b.vx) <= f ? 0 : b.vx - Math.sign(b.vx) * f;
      if(b.vx){ const want = b.vx * dt, got = moveAxis(b, want, 'x', solidsFor(b, true)); if(Math.abs(got - want) > 0.01) b.vx = -b.vx * 0.45; }
      b.dx = b.x - sx; b.dy = b.y - sy;
      if(b.y > G.lv.H * T + 64 && G.deadLock <= 0) die('공이 떨어졌어요!');
      return;
    }
    let dir = 0;
    if(Math.abs(b.vy) < 1) for(const d of [1, -1]){
      const m = pushers(b, d);
      if(!m.length) continue;
      if(b.col != null){
        const own = boxOwner(b);
        if(own && m.some(x => x.direct && x.P.id === own.id)){ dir = d; break; }
      } else {
        const need = b.need === 'N' || b.need == null ? teamN() : Math.min(+b.need, teamN());
        if(m.length >= need){ dir = d; break; }
      }
    }
    // 아주 잠깐 줄이 끊겨도(인터넷 지연) 0.25초는 계속 밀림
    if(dir){ b.pdir = dir; b.grace = 0.25; }
    else if(b.grace > 0 && Math.abs(b.vy) < 1){ b.grace -= dt; dir = b.pdir; }
    if(dir) moveAxis(b, dir * PUSH * dt, 'x', solidsFor(b, true));
    b.dx = b.x - sx; b.dy = b.y - sy;
    if(b.y > G.lv.H * T + 64 && G.deadLock <= 0) die();
  });
}
function btnNeed(bt){                 // 정확히 몇 명? 'N' = 모두, 'N-1' = 한 명 빼고
  const n = teamN(), v = bt.n;
  if(v == null) return 0;
  if(typeof v === 'string' && v[0] === 'N') return Math.max(1, n - (+v.slice(2) || 0));
  return Math.max(1, Math.min(+v, n));
}
function btnPress(bt){                // 버튼이 눌렸나 (정확한 인원 · 번호 전용 포함)
  const zone = {x: bt.x, y: bt.y - 3, w: bt.w + 0, h: bt.h + 3}, wide = {x: bt.x - 3, y: bt.y - 6, w: bt.w + 6, h: bt.h + 6};
  const on = Object.values(G.players).filter(P => !P.inDoor && hit({x: P.x, y: P.y, w: PW, h: PH}, bt.n != null ? wide : zone));
  if(bt.who != null) return on.some(P => P.id === whoId(bt.who));
  if(bt.n != null) return on.length === btnNeed(bt);
  return on.length > 0 || G.boxes.some(b => hit(b, zone));
}
function btnLeft(bt, i){              // 잠깐 열리는 버튼: 남은 초
  if(!bt.hold) return 0;
  const t = G.btnT[i]; return t ? Math.max(0, bt.hold - (stageTime() - t)) : 0;
}
function calcGroups(){
  const g = {};
  G.lv.btns.forEach((bt, i) => {
    if(bt.trap) return;
    const on = btnPress(bt);
    if(bt.hold){ if(on) G.btnT[i] = stageTime(); if(on || btnLeft(bt, i) > 0) g[bt.g] = true; }
    else if(on) g[bt.g] = true;
  });
  G.lv.goals.forEach(gl => { if(!G.tog['G' + gl.g] && G.boxes.some(b => b.ball && hit(b, gl))){ G.tog['G' + gl.g] = true; SND.door(); } if(G.tog['G' + gl.g]) g[gl.g] = true; });
  G.lv.togs.forEach(tg => {
    const zone = {x: tg.x, y: tg.y - 3, w: tg.w, h: tg.h + 3};
    const on = Object.values(G.players).some(P => !P.inDoor && hit({x: P.x, y: P.y, w: PW, h: PH}, zone)) || G.boxes.some(b => hit(b, zone));
    if(on && !tg.prev){ tg.flip.forEach(k => { if(tg.once) G.tog[k] = true; else if(G.tog[k]) delete G.tog[k]; else G.tog[k] = true; }); beep(700, 0.06); }
    tg.prev = on;
  });
  Object.keys(G.tog).forEach(k => { if(k[0] !== 'G') g[k] = true; });
  G.groups = g;
}

// ───────── 무게 엘리베이터 (올라탄 친구 수만큼 내려감 · 짝이 있으면 시소) ─────────
function onLift(P, l){
  if(P.inDoor) return false;
  // 다른 친구는 그 친구 화면이 알려 준 대로 셈 → 둘의 화면에서 시소 무게가 똑같아짐(위치가 조금 늦게 와도 어긋나지 않음)
  if(!P.local && P.lift != null) return P.lift >= 0 && G.lifts[P.lift] === l;
  if(P.gref === l) return true;
  return P.x + PW > l.x + 2 && P.x < l.x + l.w - 2 && Math.abs(P.y + PH - l.y) <= 4;
}
function stepLifts(dt){
  if(!G.lifts || !G.lifts.length) return;
  G.lifts.forEach(l => { l.n = Object.values(G.players).filter(P => onLift(P, l)).length + G.boxes.filter(b => b.x + b.w > l.x && b.x < l.x + l.w && Math.abs(b.y + b.h - l.y) <= 4).length; });
  G.lifts.forEach(l => {
    const mate = l.pair ? G.lifts.find(m => m.ch === l.pair) : null;
    let want = mate ? (l.n - mate.n) * l.step : l.n * l.step;
    want = Math.max(mate ? -l.max : 0, Math.min(l.max, want));
    const sp = 80 * dt, ox = l.x, oy = l.y;
    l.off = Math.abs(want - l.off) <= sp ? want : l.off + Math.sign(want - l.off) * sp;
    let ny = l.y0 + l.off;
    if(ny > l.y){                     // 내려가는 중: 밑(빈 구덩이)에 있는 친구·상자 머리 위에서 멈춤
      const hor = o => o.x + (o.w || PW) > l.x + 1 && o.x < l.x + l.w - 1 && o.y >= l.y + l.h - 2;
      Object.values(G.players).forEach(P => { if(!P.inDoor && hor(P) && ny + l.h > P.y) ny = Math.max(l.y, P.y - l.h); });
      G.boxes.forEach(b => { if(hor(b) && ny + l.h > b.y) ny = Math.max(l.y, b.y - l.h); });
      l.off = ny - l.y0;
    }
    l.y = ny;
    l.dx = l.x - ox; l.dy = l.y - oy;
  });
}
// ───────── 레이저: 쏘개 앞 첫 칸(방패 자리)에 선 친구가 막아 주면 안전 ─────────
const LDIR = {r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1]};
function calcBeams(){
  const lv = G.lv; G.beams = [];
  lv.lasers.forEach(L => {
    if(L.g != null && (!!G.groups[L.g]) !== !!L.off) return;    // g번이 켜지면 꺼짐 (off:true면 반대로 켜짐)
    const [ux, uy] = LDIR[L.d] || LDIR.r;
    const cx0 = L.x*T + T/2, cy0 = L.y*T + T/2;
    // 칸을 따라가며 벽에서 멈춤
    let tx = L.x, ty = L.y, len = 0;
    for(let i = 0; i < 80; i++){ tx += ux; ty += uy; if(tx < 0 || ty < 0 || tx >= lv.W || ty >= lv.H || tileSolid(tx, ty, true)) break; len += T; }
    len += T/2;
    const seg = l => ux ? {x: ux > 0 ? cx0 : cx0 - l, y: cy0 - 3, w: l, h: 6} : {x: cx0 - 3, y: uy > 0 ? cy0 : cy0 - l, w: 6, h: l};
    // 상자·발판·친구 중 가장 가까운 것에서 멈춤
    let stop = len, who = null;
    const tryHit = (o, P) => { const full = seg(len); if(!hit(full, o)) return; const d = ux > 0 ? o.x - cx0 : ux < 0 ? cx0 - (o.x + o.w) : uy > 0 ? o.y - cy0 : cy0 - (o.y + o.h); if(d < stop){ stop = Math.max(T/2, d); who = P || null; } };
    G.boxes.forEach(b => tryHit(b));
    G.movers.forEach(m => tryHit(m));
    (G.lifts || []).forEach(l => tryHit(l));
    Object.values(G.players).forEach(P => { if(!P.inDoor) tryHit({x: P.x, y: P.y, w: PW, h: PH}, P); });
    // 위로 쏘는 구덩이 레이저: 구덩이로 내려가는 중(발이 구덩이 입구보다 아래)이어도 막는 친구로 침 (2026-12-18: 들어가다 죽어서 못 깸)
    if(uy < 0 && L.pitTop == null){ let ty2 = L.y - 1; while(ty2 > 0 && !tileSolid(L.x, ty2, true) && tileSolid(L.x - 1, ty2, true) && tileSolid(L.x + 1, ty2, true)) ty2--; L.pitTop = (ty2 + 1) * T; }
    const guard = who && (stop <= T * 1.5 || (uy < 0 && cy0 - stop >= L.pitTop - 1));   // 방패 자리(쏘개 바로 앞 칸·구덩이 안)에서 막은 친구는 안전
    G.beams.push({L, seg: seg(stop), who, guard, ux, uy});
  });
}

// ───────── 한 틱 ─────────
function tick(dt){
  if(!G.lv || G.paused) return;
  if(G.deadLock > 0) G.deadLock -= dt;
  G.tipT = Math.max(0, G.tipT - dt);
  G.flash = Math.max(0, G.flash - dt);
  G.hellT = Math.max(0, (G.hellT || 0) - dt);
  if(G.taMsg) G.taMsg.T -= dt;
  const k = Math.min(1, dt * 14);
  Object.values(G.players).forEach(P => {
    if(P.local) return;
    const ox = P.x, oy = P.y;
    if(P.buf && P.buf.length){
      // 2026-12-18 수업: 늦춰 그리면 부드럽지만 친구가 실제보다 3칸쯤 뒤에 보여 협동이 어긋남 →
      // 가장 최근 위치 + (보낸 뒤 지난 시간 × 속도)로 '지금 있을 자리'를 예측해서 그림(최대 0.25초까지만 예측)
      // 2026-12-18 수업 기록: 기기마다 시계가 몇 초씩 달라 '늦게 온 정도'가 1~4초로 잘못 보임 → 그 친구가 가장 빨리 왔을 때를 기준으로 더 늦은 만큼만 셈
      const nb = P.buf[P.buf.length - 1], minLt = Math.min(...(P.lates || [nb.lt]));
      const skew = minLt > 80 ? minLt - 80 : minLt < 0 ? minLt : 0;     // 시계가 맞으면 0
      const age = Math.min(0.25, Math.max(0, (now() - nb.rcv + nb.lt - skew) / 1000));
      // 걷다가 발이 한 장면만 떨어져도 '떨어지는 중'으로 예측해 땅속에 묻혔다 나오던 것 → 두 번 연속 공중일 때만 위아래 예측, 그것도 짧게
      const pb = P.buf.length > 1 ? P.buf[P.buf.length - 2] : null, air = nb.air && pb && pb.air;
      const ea = air ? Math.min(age, 0.08) : 0;
      let gx = nb.x + nb.vx * age, gy = nb.y + (air ? nb.vy * ea + 0.5 * GRAV * ea * ea * (nb.vy < MAXF ? 1 : 0) : 0);
      // 예측한 자리가 벽·땅 속이면 안 들어가게(떨어지던 친구가 땅속에 들어갔다 올라오는 것처럼 보이던 것)
      const free = !boxInTiles(nb.x, nb.y, P);     // 받은 자리 자체가 벽 속이면(내 화면 문·발판이 조금 다를 때) 건드리지 않음
      if(free && boxInTiles(gx, nb.y, P)) gx = nb.x;
      if(free && boxInTiles(gx, gy, P)){ const st = gy > nb.y ? 2 : -2; let yy = nb.y; while(Math.abs(gy - yy) > 2 && !boxInTiles(gx, yy + st, P)) yy += st; gy = yy; }
      if(Math.abs(gx - P.x) > 160 || Math.abs(gy - P.y) > 160){ P.x = gx; P.y = gy; }
      else { const k3 = Math.min(1, dt * 20); P.x += (gx - P.x) * k3; P.y += (gy - P.y) * k3; }
      const rl = P.lift != null && P.lift >= 0 && G.lifts && G.lifts[P.lift];
      if(rl && Math.abs(P.y + PH - rl.y) < 40) P.y = rl.y - PH;
      P.dx = P.x - ox; P.dy = P.y - oy;
      return;
    }
    // 위치는 0.08초마다 오므로 그 사이는 속도로 앞으로 예측(최대 0.12초) → 뚝뚝 끊기지 않게
    const age = Math.min(0.25, Math.max(0, (performance.now() - (P.seen || 0)) / 1000));
    const ex = P.tx + (P.rvx || 0) * age, ey = P.ty;
    if(Math.abs(P.tx - P.x) > 160 || Math.abs(P.ty - P.y) > 160){ P.x = P.tx; P.y = P.ty; }
    else { const k2 = Math.min(1, dt * 18); P.x += (ex - P.x) * k2; P.y += (ey - P.y) * k2; }
    const rl = P.lift != null && P.lift >= 0 && G.lifts && G.lifts[P.lift];
    if(rl && Math.abs(P.ty + PH - rl.y) < 40) P.y = rl.y - PH;      // 엘리베이터에 탄 친구는 내 화면 엘리베이터 위에 딱 붙여 그림
    P.dx = P.x - ox; P.dy = P.y - oy;
  });
  if(G.host){ stepBoxes(dt); calcGroups(); }
  else G.boxes.forEach(b => {
    const ox = b.x, oy = b.y;
    if(Math.abs(b.tx - b.x) > 200 || Math.abs(b.ty - b.y) > 200){ b.x = b.tx; b.y = b.ty; }
    else { b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k; }
    b.dx = b.x - ox; b.dy = b.y - oy;
  });
  stepMovers(false);
  stepLifts(dt);
  stepCrumble(dt);
  if(!G.host) G.lv.btns.forEach((bt, i) => { if(bt.hold && btnPress(bt)) G.btnT[i] = stageTime(); });   // 남은 초 표시용
  G.local.forEach(id => { const P = G.players[id]; if(P) stepPlayer(P, dt); });
  calcBeams();
  if(G.lv.def.rope) G.local.forEach(id => { const P = G.players[id]; if(P) ropeStep(P); });
  G.local.forEach(id => { const P = G.players[id]; if(P) checkLocal(P); });
  send();
}

function send(){
  const t = performance.now();
  if(G.mode === 'solo') return;
  const P = G.players[MYID];
  if(P){
    const li = G.lifts && G.lifts.length ? G.lifts.findIndex(l => onLift(P, l)) : -1;
    const s = `${G.run},${Math.round(P.x)},${Math.round(P.y)},${P.f},${P.dir},${P.anim},${li},${Math.round(P.vx / 5) * 5},${Math.round(P.vy / 5) * 5}`;
    // 0.066초마다 보냄. 끝에 보낸 시각(서버 시계)을 붙여, 받는 쪽이 들쭉날쭉한 만큼만 조금 늦춰 부드럽게 이어 그림
    // 2026-12-18: '앞 것이 서버에 닿은 뒤에만 보내기'는 느린 와이파이에서 1초 3~5번으로 줄어 더 끊겨서 뺌(5개 넘게 밀릴 때만 잠깐 쉼)
    if(s !== G.lastPos && t - G.lastPosT > 66 && G.posBusy < 5){
      G.lastPos = s; G.lastPosT = t; G.posBusy++; if(!G.waitSince) G.waitSince = t;
      const done = () => { G.posBusy = Math.max(0, G.posBusy - 1); G.waitSince = G.posBusy > 0 ? performance.now() : 0; };
      const p = B.sendPos(s + ',' + (now() % 1e6));
      if(p && p.then) p.then(() => { const rt = performance.now() - t; G.ping = G.ping ? G.ping * .8 + rt * .2 : rt; (G.pings = G.pings || []).push(rt); if(G.pings.length > 60) G.pings.shift(); done(); }, done);
      else done();
    }
  }
  if(G.host){
    const w = {r: G.run, b: G.boxes.map(b => Math.round(b.x) + ',' + Math.round(b.y)).join(','), g: Object.keys(G.groups).join(','), t: Object.keys(G.tog).join(',')};
    const j = JSON.stringify(w);
    if(j !== G.lastW && t - G.lastWT > 100){ G.lastW = j; G.lastWT = t; B.sendWorld(w); }
  }
}

// ───────── 그리기 ─────────
const cv = document.createElement('canvas');
cv.width = VW; cv.height = VH;
const cx = cv.getContext('2d');
let levelImg = null, skyImg = null;
// 난이도별 테마: 배경 그림(GPT) + 지형 색
const THEMES = {
  '중':   {bg: 'mid',  soil: '#c8865a', soil2: '#b5744b', soil3: '#9c6040', top: '#5cc85a', top2: '#43a843', hi: '#94e486', deco: 'meadow'},
  '상':   {bg: 'hard', soil: '#806052', soil2: '#6d4f43', soil3: '#563c33', top: '#4f9a52', top2: '#357a3c', hi: '#86c983', deco: 'forest'},
  '최상': {bg: 'top',  soil: '#6c7a92', soil2: '#5b687f', soil3: '#454f63', top: '#f4f8ff', top2: '#c3d2e8', hi: '#ffffff', deco: 'snow', brick: true},
  '지옥': {bg: 'hell', soil: '#4b3343', soil2: '#3d2937', soil3: '#2a1b26', top: '#6e3b42', top2: '#ff7a3d', hi: '#8c4a52', deco: 'hell', crack: true}
};
const theme = () => THEMES[(G.lv && (G.lv.def.th || G.lv.def.diff)) || '중'] || THEMES['중'];
const BGIMG = {};
Object.values(THEMES).forEach(th => { const im = new Image(); im.src = `bg/${th.bg}.jpg`; BGIMG[th.bg] = im; });
const rnd = (x, y, i) => { const v = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453; return v - Math.floor(v); };
function drawBg(g){
  const im = BGIMG[theme().bg];
  if(!im || !im.complete || !im.naturalWidth){ if(!skyImg) bakeSky(); g.drawImage(skyImg, 0, 0); return; }
  let h = VH * 1.08, w = h * im.naturalWidth / im.naturalHeight;
  if(w < VW){ h *= VW / w; w = VW; }     // 넓은 화면(휴대폰)에서도 배경이 꽉 차게
  const over = Math.max(0, w - VW);
  const maxX = G.lv ? Math.max(1, G.lv.W * T - VW) : 1, prog = G.lv ? Math.max(0, Math.min(1, G.camX / maxX)) : 0;
  g.drawImage(im, -over * prog, -(h - VH) / 2, w, h);
}
const SPR = {};

function makeMouse(col){
  const c = document.createElement('canvas'); c.width = 44; c.height = 44;
  const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  const ink = '#3a2a1a';
  // 꼬리: 전깃줄 + 플러그
  g.strokeStyle = ink; g.lineWidth = 4;
  g.beginPath(); g.moveTo(11, 35); g.bezierCurveTo(2, 36, 2, 26, 7, 24); g.stroke();
  g.strokeStyle = col.d; g.lineWidth = 2;
  g.beginPath(); g.moveTo(11, 35); g.bezierCurveTo(2, 36, 2, 26, 7, 24); g.stroke();
  g.fillStyle = '#f2f2f2'; g.strokeStyle = ink; g.lineWidth = 1.5;
  g.fillRect(3, 18, 8, 6); g.strokeRect(3, 18, 8, 6);
  g.fillStyle = ink; g.fillRect(4, 15, 2, 3); g.fillRect(8, 15, 2, 3);
  // 둥근 귀
  const ear = (x, y) => {
    g.fillStyle = col.c; g.strokeStyle = ink; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, 7, 0, Math.PI*2); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,170,190,.85)';
    g.beginPath(); g.arc(x, y + 0.5, 3.6, 0, Math.PI*2); g.fill();
  };
  ear(12.5, 20); ear(31.5, 20);
  // 몸
  g.fillStyle = col.c; g.strokeStyle = ink; g.lineWidth = 2;
  g.beginPath(); g.ellipse(22, 30.5, 13.5, 11.5, 0, 0, Math.PI*2); g.fill(); g.stroke();
  // 이마 번개 무늬
  g.fillStyle = col.d;
  g.beginPath(); g.moveTo(24, 19.5); g.lineTo(20.5, 24.5); g.lineTo(23, 24.5); g.lineTo(21.5, 28); g.lineTo(26, 22.5); g.lineTo(23.5, 22.5); g.lineTo(25.5, 19.5); g.closePath(); g.fill();
  // 배 (번호 자리)
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.beginPath(); g.ellipse(22, 35.5, 6.5, 5, 0, 0, Math.PI*2); g.fill();
  // 눈 · 볼 · 입 (오른쪽을 봄)
  g.fillStyle = ink;
  g.beginPath(); g.arc(18.5, 28, 2.2, 0, Math.PI*2); g.arc(29.5, 28, 2.2, 0, Math.PI*2); g.fill();
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(19.3, 27.2, 0.8, 0, Math.PI*2); g.arc(30.3, 27.2, 0.8, 0, Math.PI*2); g.fill();
  g.strokeStyle = 'rgba(255,120,140,.8)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(15, 31); g.lineTo(17, 30.5); g.moveTo(32, 30.5); g.lineTo(34, 31); g.stroke();
  g.strokeStyle = ink; g.lineWidth = 1.3;
  g.beginPath(); g.moveTo(22, 31); g.quadraticCurveTo(23, 32.5, 24, 31); g.quadraticCurveTo(25, 32.5, 26, 31); g.stroke();
  return c;
}
function spr(slot){
  const k = slot % COLORS.length;
  return SPR[k] || (SPR[k] = makeMouse(COLORS[k]));
}

function bakeSky(){
  skyImg = document.createElement('canvas'); skyImg.width = VW; skyImg.height = VH;
  const g = skyImg.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, VH);
  gr.addColorStop(0, '#bfe6ff'); gr.addColorStop(1, '#fff3d6');
  g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
  g.fillStyle = 'rgba(255,255,255,.8)';
  [[120, 90], [430, 60], [760, 120]].forEach(([x, y]) => {
    g.beginPath(); g.arc(x, y, 22, 0, 7); g.arc(x + 26, y - 8, 28, 0, 7); g.arc(x + 56, y, 22, 0, 7); g.fill();
  });
}
function drawGround(g, lv, x, y, px, py, solid){
  const th = theme(), r = i => rnd(x, y, i);
  const topOpen = !solid(x, y - 1) && !(y > 0 && lv.kind[(y-1)*lv.W + x] === 2) && y > 0;
  g.fillStyle = th.soil; g.fillRect(px, py, T, T);
  if(th.brick){                                   // 돌벽돌
    g.fillStyle = th.soil2;
    g.fillRect(px, py + 15, T, 2); g.fillRect(px, py + T - 1, T, 1);
    const o = (y % 2) * 16; g.fillRect(px + (o + 8) % T, py, 2, 15); g.fillRect(px + (o + 24) % T, py + 17, 2, 15);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(px + 2, py + 2, 10, 2);
  } else {                                        // 흙 + 자갈
    for(let i = 0; i < 3; i++){
      const w = 4 + r(i) * 6, hh = 3 + r(i + 9) * 3, sx = px + 2 + r(i + 3) * (T - w - 4), sy = py + (topOpen ? 11 : 2) + r(i + 6) * (T - (topOpen ? 16 : 7) - hh);
      g.fillStyle = i ? th.soil2 : th.soil3; roundRect(g, sx, sy, w, hh, 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(sx + 1, sy, w - 2, 1);
    }
  }
  if(th.crack && r(20) < 0.35){                    // 지옥: 빛나는 금
    g.strokeStyle = th.top2; g.lineWidth = 2; g.shadowColor = th.top2; g.shadowBlur = 6;
    g.beginPath(); g.moveTo(px + 4 + r(21) * 8, py + 12); g.lineTo(px + 12 + r(22) * 8, py + 20); g.lineTo(px + 8 + r(23) * 16, py + T - 3); g.stroke();
    g.shadowBlur = 0;
  }
  if(!solid(x - 1, y)){ g.fillStyle = th.soil3; g.fillRect(px, py, 3, T); }
  if(!solid(x + 1, y)){ g.fillStyle = th.soil3; g.fillRect(px + T - 3, py, 3, T); }
  if(y + 1 < lv.H && !solid(x, y + 1)){
    g.fillStyle = th.soil3; g.fillRect(px, py + T - 4, T, 4);
    if(th.deco === 'snow' && r(30) < 0.45){ g.fillStyle = '#dff1ff'; g.beginPath(); const ix = px + 6 + r(31) * 18; g.moveTo(ix, py + T); g.lineTo(ix + 3, py + T + 9 + r(32) * 6); g.lineTo(ix + 6, py + T); g.fill(); }
  }
  if(!topOpen) return;
  // 윗면(풀·이끼·눈·용암 껍질)
  const band = th.deco === 'snow' ? 10 : 8;
  g.fillStyle = th.top2; g.fillRect(px, py, T, band + 2);
  for(let i = 0; i < 4; i++){ g.beginPath(); g.arc(px + 4 + i * 8, py + band + 1, 3 + r(40 + i) * 2, 0, Math.PI); g.fill(); }
  g.fillStyle = th.top; g.fillRect(px, py, T, band);
  g.fillStyle = th.hi; g.fillRect(px, py, T, 2);
  if(th.deco === 'hell'){ for(let i = 0; i < 2; i++){ g.fillStyle = th.top2; g.fillRect(px + 3 + r(50 + i) * 24, py + 3 + r(52 + i) * 4, 2, 2); } }
  // 위 빈칸에 작은 장식 (게임에는 영향 없음)
  if(lv.g[y - 1][x] !== '.' || r(60) > 0.32) return;
  const dx = px + 6 + r(61) * 18, by = py;
  const kind = r(62);
  g.save();
  if(th.deco === 'meadow'){
    if(kind < 0.55){ g.strokeStyle = '#3e9a42'; g.lineWidth = 2; g.beginPath(); g.moveTo(dx, by); g.lineTo(dx - 3, by - 7); g.moveTo(dx + 2, by); g.lineTo(dx + 2, by - 9); g.moveTo(dx + 4, by); g.lineTo(dx + 7, by - 6); g.stroke(); }
    else { g.strokeStyle = '#3e9a42'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(dx, by); g.lineTo(dx, by - 9); g.stroke();
      g.fillStyle = ['#ff7eb6', '#ffd23f', '#ffffff', '#a78bfa'][Math.floor(r(63) * 4)];
      for(let a = 0; a < 5; a++){ g.beginPath(); g.arc(dx + Math.cos(a * 1.257) * 3, by - 11 + Math.sin(a * 1.257) * 3, 2.2, 0, 7); g.fill(); }
      g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(dx, by - 11, 1.6, 0, 7); g.fill(); }
  } else if(th.deco === 'forest'){
    if(kind < 0.5){ g.fillStyle = '#f1e4d0'; g.fillRect(dx - 1.5, by - 6, 3, 6);
      g.fillStyle = '#d9483b'; g.beginPath(); g.arc(dx, by - 6, 5, Math.PI, 0); g.fill();
      g.fillStyle = '#fff'; g.fillRect(dx - 3, by - 9, 1.5, 1.5); g.fillRect(dx + 1, by - 8, 1.5, 1.5); }
    else { g.strokeStyle = '#2f6b35'; g.lineWidth = 2; g.beginPath(); g.moveTo(dx, by); g.quadraticCurveTo(dx - 6, by - 6, dx - 8, by - 12); g.moveTo(dx, by); g.quadraticCurveTo(dx + 5, by - 7, dx + 8, by - 11); g.moveTo(dx, by); g.lineTo(dx + 1, by - 13); g.stroke(); }
  } else if(th.deco === 'snow'){
    if(kind < 0.5){ g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(dx, by, 7, 4, 0, Math.PI, 0); g.fill(); }
    else { g.fillStyle = '#3f6e63'; g.beginPath(); g.moveTo(dx - 5, by); g.lineTo(dx, by - 13); g.lineTo(dx + 5, by); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(dx - 3, by - 6); g.lineTo(dx, by - 13); g.lineTo(dx + 3, by - 6); g.fill(); }
  } else {
    if(kind < 0.5){ g.fillStyle = '#2a1b26'; g.beginPath(); g.moveTo(dx - 6, by); g.lineTo(dx - 2, by - 8); g.lineTo(dx + 3, by - 5); g.lineTo(dx + 6, by); g.fill(); g.fillStyle = th.top2; g.fillRect(dx - 1, by - 4, 2, 2); }
    else { g.shadowColor = '#ff7a3d'; g.shadowBlur = 8; g.fillStyle = '#ffb020'; g.beginPath(); g.moveTo(dx - 3, by); g.quadraticCurveTo(dx - 4, by - 6, dx, by - 10); g.quadraticCurveTo(dx + 4, by - 6, dx + 3, by); g.fill(); }
  }
  g.restore();
}
function bakeLevel(){
  const lv = G.lv;
  levelImg = document.createElement('canvas');
  levelImg.width = lv.W * T; levelImg.height = lv.H * T;
  const g = levelImg.getContext('2d');
  const solid = (x, y) => x < 0 || x >= lv.W || y < 0 || (y < lv.H && lv.kind[y*lv.W + x] === 1);
  bakeRev(g, lv);
  for(let y = 0; y < lv.H; y++) for(let x = 0; x < lv.W; x++){
    const k = lv.kind[y*lv.W + x], px = x*T, py = y*T;
    if(k === 1){
      drawGround(g, lv, x, y, px, py, solid);
    } else if(k === 2){
      g.fillStyle = '#9aa3ad'; g.strokeStyle = '#5d6670'; g.lineWidth = 1.5;
      for(let i = 0; i < 4; i++){
        g.beginPath(); g.moveTo(px + i*8, py + T); g.lineTo(px + i*8 + 4, py + 14); g.lineTo(px + i*8 + 8, py + T); g.closePath(); g.fill(); g.stroke();
      }
    } else if(k === 9){
      g.fillStyle = '#9aa3ad'; g.strokeStyle = '#5d6670'; g.lineWidth = 1.5;
      for(let i = 0; i < 4; i++){
        g.beginPath(); g.moveTo(px + i*8, py); g.lineTo(px + i*8 + 4, py + T - 14); g.lineTo(px + i*8 + 8, py); g.closePath(); g.fill(); g.stroke();
      }
    } else if(k === 5){
      g.fillStyle = '#bfeaff'; g.fillRect(px, py, T, T);
      g.fillStyle = '#e9f8ff'; g.fillRect(px + 3, py + 3, 12, 4); g.fillRect(px + 20, py + 16, 8, 3);
      g.strokeStyle = '#7cc3e6'; g.lineWidth = 2; g.strokeRect(px + 1, py + 1, T - 2, T - 2);
    } else if(k === 10){
      g.fillStyle = '#8b8f99'; g.fillRect(px, py + T - 8, T, 8);
      g.strokeStyle = '#555'; g.lineWidth = 3; g.beginPath();
      for(let i = 0; i < 4; i++){ g.moveTo(px + 6, py + T - 10 - i*4); g.lineTo(px + T - 6, py + T - 12 - i*4); }
      g.stroke();
      g.fillStyle = '#ef4444'; g.fillRect(px + 2, py + 6, T - 4, 6); g.fillStyle = '#fca5a5'; g.fillRect(px + 4, py + 7, T - 8, 2);
    } else if(k === 14){
      drawGround(g, lv, x, y, px, py, solid);
    } else if(k === 7 || k === 8){
      g.fillStyle = '#4a4f5c'; g.fillRect(px, py, T, T);
      g.fillStyle = '#2f333c'; g.fillRect(px, py + 10, T, 2);
      g.fillStyle = '#ffd23f';
      const d = k === 8 ? 1 : -1, cxp = px + T/2;
      g.beginPath(); g.moveTo(cxp + 7*d, py + 5); g.lineTo(cxp - 4*d, py); g.lineTo(cxp - 4*d, py + 10); g.closePath(); g.fill();
    }
  }
}

function bakeRev(g, lv){               // 거꾸로 구역: 보라색 띠 + ⇄
  Object.keys(lv.rev).forEach(i => {
    const x = i % lv.W, y = Math.floor(i / lv.W), px = x*T, py = y*T;
    g.fillStyle = 'rgba(168,85,247,.20)'; g.fillRect(px, py, T, T);
    if(!lv.rev[i - lv.W]){ g.fillStyle = 'rgba(168,85,247,.55)'; g.fillRect(px, py, T, 3); }
    if((x + y) % 3 === 0){ g.fillStyle = 'rgba(126,34,206,.55)'; g.font = 'bold 16px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⇄', px + T/2, py + T/2); }
  });
}
// 카메라: 화면이 작으면(휴대폰) 캐릭터 쪽으로 다가가서 크게 보여 줌. 친구들이 멀어지면 다시 멀어짐.
const ZOOM_GOAL = 1.3;   // 한 칸이 화면에 보였으면 하는 크기(데스크톱 기본 크기쯤)
let viewScale = 1, zoomPref = (() => { try { return localStorage.getItem('ppZoom') !== '0'; } catch(e){ return true; } })();
function zoomMax(){ return zoomPref ? Math.max(1, Math.min(1.9, ZOOM_GOAL / viewScale)) : 1; }
function camTarget(){
  const lv = G.lv;
  if(!lv) return {x: 0, y: 0, z: 1};
  const vis = Object.values(G.players).filter(P => !P.inDoor);
  let cxp, cyp;
  if(G.mode === 'solo'){ const P = G.players[G.local[G.active]]; cxp = P ? P.x : 0; cyp = P ? P.y : lv.spawn.y * T; }
  else if(vis.length){ cxp = vis.reduce((s, P) => s + P.x, 0) / vis.length; cyp = vis.reduce((s, P) => s + P.y, 0) / vis.length; }
  else { cxp = lv.spawn.x * T; cyp = lv.spawn.y * T; }
  let z = zoomMax();
  if(z > 1 && vis.length > 1){
    const xs = vis.map(P => P.x), ys = vis.map(P => P.y);
    const spX = Math.max(...xs) - Math.min(...xs) + 8 * T, spY = Math.max(...ys) - Math.min(...ys) + 6 * T;
    z = Math.max(1, Math.min(z, VW / spX, VH / spY));
  }
  const vw = VW / z, vh = VH / z, maxX = lv.W * T - vw;
  const x = maxX <= 0 ? maxX / 2 : Math.max(0, Math.min(maxX, cxp + PW/2 - vw/2));
  const y = Math.max(0, Math.min(VH - vh, cyp + PH/2 - vh * 0.55));
  return {x, y, z};
}

function roundRect(g, x, y, w, h, r){
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function render(t){
  const g = cx;
  if(G.done && window.PPMotion){
    const done = $('#doneBox');
    if(done && !done.hidden){
      let cc = done.querySelector('canvas.ppClearSprites');
      if(!cc){cc=document.createElement('canvas');cc.className='ppClearSprites';cc.width=360;cc.height=64;cc.style.cssText='display:block;width:min(360px,90%);height:auto;margin:4px auto;pointer-events:none';done.appendChild(cc);}
      window.PPMotion.celebrate(cc.getContext('2d'),G.players,t,cc.width,cc.height);
    }
  }
  drawBg(g);
  if(!G.lv){ return; }
  const lv = G.lv;
  const tgt = camTarget();
  G.zoom += (tgt.z - G.zoom) * 0.06; if(Math.abs(G.zoom - tgt.z) < 0.002) G.zoom = tgt.z;
  const Z = G.zoom, vwZ = VW / Z, vhZ = VH / Z;
  G.camX += (tgt.x - G.camX) * 0.12; G.camY += (tgt.y - G.camY) * 0.12;
  if(lv.W * T - vwZ > 0) G.camX = Math.max(0, Math.min(lv.W * T - vwZ, G.camX));
  G.camY = Math.max(0, Math.min(VH - vhZ, G.camY));
  g.save(); g.translate(Math.round(-G.camX * Z), Math.round(-G.camY * Z)); if(Z !== 1) g.scale(Z, Z);
  g.drawImage(levelImg, 0, 0);
  // 다리·문 벽
  lv.gates.forEach(gt => {
    const on = gateOn(gt), sol = gt.show ? on : !on, px = gt.x*T, py = gt.y*T;
    if(sol){
      g.fillStyle = '#e9b44c'; g.fillRect(px, py + 2, T, T - 8);
      g.fillStyle = '#b8862c'; g.fillRect(px + 15, py + 2, 2, T - 8); g.fillRect(px, py + T - 8, T, 2);
    } else {
      g.strokeStyle = 'rgba(233,180,76,.55)'; g.setLineDash([4, 4]); g.lineWidth = 2;
      g.strokeRect(px + 2, py + 4, T - 4, T - 12); g.setLineDash([]);
    }
  });
  if(lv.jc){
    lv.jc.cells.forEach(c => {
      const px = c.x*T, py = c.y*T;
      if(!G.jc.open){
        g.fillStyle = '#6c5ce7'; g.fillRect(px + 4, py, T - 8, T);
        g.fillStyle = '#a29bfe'; g.fillRect(px + 8, py, 4, T); g.fillRect(px + 20, py, 4, T);
      } else {
        g.strokeStyle = 'rgba(108,92,231,.35)'; g.setLineDash([4, 4]); g.lineWidth = 2;
        g.strokeRect(px + 4, py, T - 8, T); g.setLineDash([]);
      }
    });
    const top = lv.jc.cells.reduce((m, c) => c.y < m.y ? c : m, lv.jc.cells[0]);
    const bx = top.x*T + T/2, by = Math.max(60, (top.y + 4)*T);
    g.fillStyle = G.jc.open ? '#2fb36d' : '#fff'; g.strokeStyle = '#3d2b8f'; g.lineWidth = 4;
    roundRect(g, bx - 34, by - 30, 68, 52, 12); g.fill(); g.stroke();
    g.fillStyle = G.jc.open ? '#fff' : '#3d2b8f'; g.font = 'bold 34px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(G.jc.open ? '열림' : String(G.jc.n), bx, by - 3);
    g.font = '11px Galmuri, sans-serif'; g.fillText('점프', bx, by + 17);
  }
  // 무너지는 발판
  for(let i = 0; i < lv.kind.length; i++){
    if(lv.kind[i] !== 6 || G.broken[i]) continue;
    const px = (i % lv.W) * T, py = Math.floor(i / lv.W) * T, sh = G.crT[i] ? Math.sin(t / 25) * 1.5 : 0;
    g.fillStyle = '#d9a05b'; g.fillRect(px + sh, py, T, T - 6);
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 2; g.strokeRect(px + 1 + sh, py + 1, T - 2, T - 8);
    g.beginPath(); g.moveTo(px + 8 + sh, py + 2); g.lineTo(px + 14 + sh, py + 12); g.lineTo(px + 10 + sh, py + 22); g.moveTo(px + 22 + sh, py + 4); g.lineTo(px + 18 + sh, py + 14); g.stroke();
  }
  // 움직이는 발판
  G.movers.forEach(m => {
    if(m.hazard){
      g.fillStyle = '#6b7280'; roundRect(g, m.x, m.y, m.w, m.h, 4); g.fill();
      g.fillStyle = '#d1d5db';
      for(let x = m.x + 2; x < m.x + m.w - 4; x += 8){ g.beginPath(); g.moveTo(x, m.y + m.h); g.lineTo(x + 4, m.y + m.h + 8); g.lineTo(x + 8, m.y + m.h); g.fill(); }
      g.fillStyle = '#ef4444'; g.fillRect(m.x + 4, m.y + 6, m.w - 8, 4);
    } else {
      g.fillStyle = '#8b5cf6'; roundRect(g, m.x, m.y, m.w, Math.min(m.h, 14), 5); g.fill();
      g.fillStyle = '#c4b5fd'; g.fillRect(m.x + 4, m.y + 3, m.w - 8, 3);
      if(m.h > 14){ g.fillStyle = '#7c3aed'; g.fillRect(m.x, m.y + 14, m.w, m.h - 14); }
    }
  });
  // 토글 스위치 (밟을 때마다 켜짐↔꺼짐)
  lv.togs.forEach(tg => {
    g.fillStyle = '#555'; g.fillRect(tg.x - 2, tg.y + tg.h - 3, tg.w + 4, 3);
    const on = tg.flip.every(k => G.tog[k]);
    g.fillStyle = '#3b82f6'; roundRect(g, tg.x, tg.y, tg.w, tg.h, 4); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 9px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(tg.flip.join(''), tg.x + tg.w/2, tg.y + tg.h/2);
    void on;
  });
  // 버튼 번호 등불 (토글이 있는 맵)
  if(lv.togs.length){
    const gs = [...new Set(lv.togs.flatMap(tg => tg.flip))].sort();
    const lx = lv.door ? lv.door.x + lv.door.w/2 - gs.length * 9 : 40, ly = lv.door ? lv.door.y - 40 : 40;
    gs.forEach((k, i) => {
      g.fillStyle = G.groups[k] ? '#ffd23f' : '#374151'; g.strokeStyle = '#111'; g.lineWidth = 2;
      g.beginPath(); g.arc(lx + i*18 + 9, ly, 7, 0, Math.PI*2); g.fill(); g.stroke();
      g.fillStyle = G.groups[k] ? '#111' : '#9ca3af'; g.font = 'bold 9px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(k, lx + i*18 + 9, ly + 0.5);
    });
  }
  drawNew(g, t);
  // 버튼
  lv.btns.forEach((bt, i) => {
    const on = bt.trap ? false : !!G.groups[bt.g] && (bt.hold || bt.n != null || bt.who != null ? btnPress(bt) || btnLeft(bt, i) > 0 : true);
    g.fillStyle = '#555'; g.fillRect(bt.x - 2, bt.y + bt.h - 3, bt.w + 4, 3);
    const own = bt.who != null ? rankList().find(r => r.id === whoId(bt.who)) : null;
    g.fillStyle = on ? '#2fb36d' : own ? COLORS[own.slot % COLORS.length].c : '#e5484d';
    roundRect(g, bt.x, on ? bt.y + 3 : bt.y, bt.w, on ? bt.h - 3 : bt.h, 3); g.fill();
    const tag = bt.n != null ? btnNeed(bt) + '명' : own ? (own.slot + 1) + '번' : bt.hold ? '⏱' + bt.hold : '';
    if(tag){
      g.font = 'bold 12px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(tag).width + 10, bx = bt.x + bt.w/2, by = bt.y + 18;
      g.fillStyle = 'rgba(31,35,64,.85)'; roundRect(g, bx - w/2, by - 8, w, 16, 6); g.fill();
      g.fillStyle = '#fff'; g.fillText(tag, bx, by + 0.5);
    }
    const left = btnLeft(bt, i);
    if(left > 0 && !btnPress(bt)){
      const bx = bt.x + bt.w/2, by = bt.y - 26;
      g.fillStyle = 'rgba(31,35,64,.85)'; g.beginPath(); g.arc(bx, by, 13, 0, 7); g.fill();
      g.strokeStyle = left < 1 ? '#e5484d' : '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 10, -Math.PI/2, -Math.PI/2 + Math.PI*2*left/bt.hold); g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 11px Galmuri, sans-serif'; g.fillText(left.toFixed(1), bx, by + 1);
    }
  });
  // 문
  if(lv.door){
    const d = lv.door;
    g.fillStyle = G.st.open ? '#2b1d14' : '#8a5a3b';
    roundRect(g, d.x, d.y, d.w, d.h, 10); g.fill();
    g.strokeStyle = '#4a2e1c'; g.lineWidth = 3; roundRect(g, d.x, d.y, d.w, d.h, 10); g.stroke();
    if(!G.st.open){
      g.fillStyle = '#f5c542'; g.fillRect(d.x + d.w/2 - 5, d.y + 26, 10, 9);
      g.strokeStyle = '#f5c542'; g.lineWidth = 2; g.beginPath(); g.arc(d.x + d.w/2, d.y + 26, 4, Math.PI, 0); g.stroke();
    } else {
      const ins = Object.values(G.players).filter(P => P.inDoor).length;
      g.fillStyle = '#ffe28a'; g.font = 'bold 12px Galmuri, sans-serif'; g.textAlign = 'center';
      g.fillText(ins + '/' + teamN(), d.x + d.w/2, d.y + d.h/2 + 4);
    }
  }
  // 상자
  G.boxes.forEach(b => {
    if(b.ball){
      const r = b.w/2, bx = b.x + r, by = b.y + r;
      g.save(); g.translate(bx, by); g.rotate(b.x / 13);
      g.fillStyle = '#fff'; g.strokeStyle = '#1f2937'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r - 1, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#1f2937'; for(let a = 0; a < 5; a++){ g.beginPath(); g.arc(Math.cos(a * 1.257) * 8, Math.sin(a * 1.257) * 8, 3.2, 0, 7); g.fill(); }
      g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
      g.restore();
      return;
    }
    let fill = '#c58b4b', edge = '#7a4f22', label = '';
    if(b.col != null){
      const own = boxOwner(b);
      if(own){ const C = COLORS[own.slot % COLORS.length]; fill = C.c; edge = C.d; label = String(own.slot + 1); }
    } else label = String(b.need === 'N' || b.need == null ? teamN() : Math.min(+b.need, teamN()));
    g.fillStyle = fill; g.fillRect(b.x, b.y, b.w, b.h);
    g.strokeStyle = edge; g.lineWidth = 3; g.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3);
    if(b.col == null){
      g.beginPath(); g.moveTo(b.x + 4, b.y + 4); g.lineTo(b.x + b.w - 4, b.y + b.h - 4); g.moveTo(b.x + b.w - 4, b.y + 4); g.lineTo(b.x + 4, b.y + b.h - 4); g.stroke();
    }
    g.fillStyle = '#fff'; g.strokeStyle = edge; g.lineWidth = 3;
    g.font = `bold ${Math.min(26, b.h - 8)}px Galmuri, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeText(label, b.x + b.w/2, b.y + b.h/2 + 1); g.fillText(label, b.x + b.w/2, b.y + b.h/2 + 1);
  });
  // 열쇠
  const keyAt = () => {
    if(G.st.open) return null;
    if(G.st.key && G.players[G.st.key] && !G.players[G.st.key].inDoor){ const P = G.players[G.st.key]; return {x: P.x + PW/2, y: P.y - 22}; }
    if(keyFree() && lv.key) return {x: lv.key.x + 10, y: lv.key.y + 10 + Math.sin(t / 300) * 3};
    return null;
  };
  const kp = keyAt();
  if(kp) drawKey(g, kp.x, kp.y);
  if(kp && lv.def.keyTime && G.st.key && G.st.kt){
    const left = Math.max(0, lv.def.keyTime - (now() - G.st.kt) / 1000);
    g.font = 'bold 14px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3;
    g.strokeStyle = '#fff'; g.fillStyle = left < 3 ? '#e5484d' : '#1f2340';
    g.strokeText(left.toFixed(1), kp.x, kp.y - 18); g.fillText(left.toFixed(1), kp.x, kp.y - 18);
  }
  // 찌릿이
  const sorted = Object.values(G.players).filter(P => !P.inDoor).sort((a, b) => a.slot - b.slot);
  if(lv.def.rope && sorted.length > 1){
    g.strokeStyle = '#8b5a2b'; g.lineWidth = 3;
    for(let i = 1; i < sorted.length; i++){
      const a = sorted[i-1], b = sorted[i], ax = a.x + PW/2, ay = a.y + PH/2, bx = b.x + PW/2, by = b.y + PH/2;
      const sag = Math.max(0, lv.def.rope * T - Math.hypot(bx - ax, by - ay)) * 0.35;
      g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx)/2, (ay + by)/2 + sag, bx, by); g.stroke();
    }
  }
  Object.keys(G.ghosts || {}).forEach(id => { const Q = G.gone && G.gone[id]; if(!Q || Q.run !== G.run || Q.inDoor || now() - ghostAt(G.ghosts[id]) > 90000) return;
    g.globalAlpha = .45; g.font = 'bold 13px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#1f2340'; g.fillText('📡 ' + (Q.name || '') + ' 연결 중…', Q.x + PW/2, Q.y - 10);
    g.fillStyle = '#9ca3af'; roundRect(g, Q.x, Q.y, PW, PH, 6); g.fill(); g.globalAlpha = 1; });
  const ppPush = new Set();
  if(window.PPMotion) G.boxes.forEach(b => { for(const d of [1,-1]) pushers(b,d).forEach(x => ppPush.add(x.P)); });
  sorted.forEach(P => {
    const s = P.char == null ? null : CHAR_IMAGES[validChar(P.char)];
    const bob = P.anim === 1 ? Math.abs(Math.sin(t / 70)) * 2 : 0;
    const sx = Math.round(P.x + PW/2), sy = Math.round(P.y + PH - 42 - bob);
    const remastered = window.PPMotion && window.PPMotion.draw(g,P,G,t,ppPush.has(P),sx,P.y+PH);
    if(!remastered){
      g.save(); g.translate(sx, sy); if(P.f < 0) g.scale(-1, 1);
      if(s && s.complete && s.naturalWidth){
        const scale = Math.min(40/s.naturalWidth, 38/s.naturalHeight);
        const w = s.naturalWidth*scale, h = s.naturalHeight*scale;
        g.drawImage(s, -w/2, 42-h, w, h);
      } else g.drawImage(spr(P.slot), -22, 0);
      g.restore();
    }
    g.fillStyle = '#3a2a1a'; g.font = 'bold 10px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.beginPath(); g.arc(sx, P.y + PH - 5 - bob, 7, 0, Math.PI*2); g.fillStyle = COLORS[P.slot % COLORS.length].c; g.fill(); g.strokeStyle='#333'; g.lineWidth=1; g.stroke(); g.fillStyle='#222';
    g.fillText(String(P.slot + 1), sx, Math.round(P.y + PH - 5 - bob));
    {
      const nm = P.name || '';
      g.font = '11px Galmuri, sans-serif';
      const w = g.measureText(nm).width + 8;
      g.fillStyle = P.id === MYID || (G.mode === 'solo' && P.id === G.local[G.active]) ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.7)';
      roundRect(g, sx - w/2, P.y - 34, w, 14, 5); g.fill();
      g.fillStyle = '#333'; g.fillText(nm, sx, P.y - 27);
      if(G.mode === 'solo' && P.id === G.local[G.active]){
        g.fillStyle = '#e5484d'; g.beginPath(); g.moveTo(sx - 5, P.y - 44); g.lineTo(sx + 5, P.y - 44); g.lineTo(sx, P.y - 38); g.fill();
      }
    }
  });
  if(window.PPMotion && window.PPMotion.top) window.PPMotion.top(g, t);   // 용성군 등 모두 위에 그리는 효과
  g.restore();
  // 화면 밖 친구 화살표
  sorted.forEach(P => {
    const sx = (P.x + PW/2 - G.camX) * Z, sy = (P.y + PH/2 - G.camY) * Z;
    if(sx > -10 && sx < VW + 10 && sy > -10 && sy < VH + 10) return;
    g.fillStyle = COLORS[P.slot % COLORS.length].c; g.strokeStyle = '#333'; g.lineWidth = 2;
    g.beginPath();
    if(sx < 0 || sx > VW){
      const y = Math.max(20, Math.min(VH - 20, sy));
      if(sx < 0){ g.moveTo(6, y); g.lineTo(22, y - 10); g.lineTo(22, y + 10); }
      else { g.moveTo(VW - 6, y); g.lineTo(VW - 22, y - 10); g.lineTo(VW - 22, y + 10); }
    } else {
      const x = Math.max(20, Math.min(VW - 20, sx));
      if(sy < 0){ g.moveTo(x, 6); g.lineTo(x - 10, 22); g.lineTo(x + 10, 22); }
      else { g.moveTo(x, VH - 6); g.lineTo(x - 10, VH - 22); g.lineTo(x + 10, VH - 22); }
    }
    g.closePath(); g.fill(); g.stroke();
  });
  if(lv.def.dark) drawDark(g, Z, sorted);
  const ls = lightState();
  if(ls){                                   // 신호등: 가운데 위에 크게 + 남은 초
    const W = 290, H = 66, x = VW/2 - W/2, y = isTA(G.stage) && !G.done ? 46 : 8;
    const col = {G: '#22c55e', Y: '#facc15', R: '#ef4444'}[ls.s];
    g.fillStyle = 'rgba(20,20,30,.92)'; roundRect(g, x, y, W, H, 18); g.fill();
    g.lineWidth = 4; g.strokeStyle = col; roundRect(g, x, y, W, H, 18); g.stroke();
    [['G', '#22c55e'], ['Y', '#facc15'], ['R', '#ef4444']].forEach(([k, c], i) => {
      const cx = x + 38 + i*58, on = ls.s === k;
      if(on){ g.fillStyle = c; g.globalAlpha = .35; g.beginPath(); g.arc(cx, y + H/2, 30, 0, Math.PI*2); g.fill(); g.globalAlpha = 1; }
      g.fillStyle = on ? c : '#3f3f46';
      g.beginPath(); g.arc(cx, y + H/2, 23, 0, Math.PI*2); g.fill();
    });
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.font = 'bold 26px Galmuri, sans-serif';
    g.fillText(ls.s === 'R' ? '멈춰!' : Math.ceil(ls.left) + '초', x + W - 52, y + H/2 + 1);
    if(ls.s === 'R'){ g.fillStyle = 'rgba(239,68,68,.18)'; g.fillRect(0, 0, VW, VH); }
  }
  // 안내 띠
  // 맵 시작 안내 글자: 실패하며 알아 가도록 프롤로그와 꼭 필요한 맵(keepTip)만 보여 줌
  if(G.tipT > 0 && lv.def.tip && (lv.def.diff === '프롤로그' || lv.def.keepTip)){
    g.globalAlpha = Math.min(1, G.tipT);
    g.font = 'bold 16px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = Math.min(VW - 40, g.measureText(lv.def.tip).width + 40);
    const ty = ls ? 128 : 48;
    g.fillStyle = 'rgba(31,35,64,.85)'; roundRect(g, VW/2 - w/2, ty, w, 36, 12); g.fill();
    g.fillStyle = '#fff'; g.fillText(lv.def.tip, VW/2, ty + 19);
    g.globalAlpha = 1;
  }
  if(isTA(G.stage) && !G.done && G.st.t0){
    const ms = now() - G.st.t0, best = (HOF[lv.def.id] || [])[0];
    const txt = `⏱ ${fmtT(ms)}` + (best ? `   🏆 1등 ${fmtT(best.ms)}` : G.mode === 'solo' ? '   (연습은 기록 안 됨)' : '   🏆 첫 기록에 도전!');
    g.font = 'bold 17px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(txt).width + 30;
    g.fillStyle = 'rgba(40,0,10,.72)'; roundRect(g, VW/2 - w/2, 8, w, 32, 12); g.fill();
    g.fillStyle = best && ms > best.ms ? '#ffb4a2' : '#fff'; g.fillText(txt, VW/2, 25);
  }
  if(G.taMsg && G.taMsg.T > 0){
    const m = G.taMsg; g.globalAlpha = Math.min(1, m.T);
    g.fillStyle = 'rgba(40,0,10,.8)'; g.fillRect(0, VH/2 - 150, VW, 110);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#ffd23f'; g.font = 'bold 36px Galmuri, sans-serif';
    g.fillText(`⏱ ${fmtT(m.ms)}` + (m.rank && m.rank <= 3 ? `  ${['🥇', '🥈', '🥉'][m.rank - 1]} ${m.rank}등!` : ''), VW/2, VH/2 - 112);
    g.fillStyle = '#fff'; g.font = 'bold 17px Galmuri, sans-serif';
    g.fillText(!m.rank ? '혼자 연습은 명예의 전당에 안 올라가요' : m.rank <= 3 ? `'${m.name}' 명예의 전당에 올랐어요!` : `1등 기록 ${fmtT(m.best)} · 다음엔 더 빨리!`, VW/2, VH/2 - 70);
    g.globalAlpha = 1;
  }
  if(G.mode !== 'solo' && G.ping){                 // 📶 인터넷 빠르기(위치가 서버에 닿기까지 걸린 시간: 평균 · 최근 가장 느린 것)
    const pg = Math.round(G.ping), mx = Math.round(Math.max(...(G.pings || [pg]))), col = pg < 200 ? '#2fbf71' : pg < 500 ? '#ffb020' : '#e5484d';
    // 🐢 = 학교 방화벽 등으로 빠른 연결(웹소켓)이 막혀 느린 방식(롱폴링)으로 연결됨
    if(!G.lpChk || performance.now() - G.lpChk > 5000){ G.lpChk = performance.now(); try{ G.lp = performance.getEntriesByType('resource').some(e => e.name.includes('/.lp')); }catch(e){} }
    const txt = `📶 ${pg}ms (최대 ${mx})${G.lp ? ' 🐢' : ''}`;
    g.font = 'bold 13px Galmuri, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'top';
    const w = g.measureText(txt).width + 14;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(VW - w - 6, VH - 24, w, 20);
    g.fillStyle = col; g.fillText(txt, VW - 10, VH - 21);
  }
  if(G.hellT > 0){
    g.globalAlpha = Math.min(1, G.hellT);
    g.fillStyle = 'rgba(40,0,10,.75)'; g.fillRect(0, VH/2 - 70, VW, 140);
    g.fillStyle = '#ff7a3d'; g.font = 'bold 44px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('🔥 본편 클리어! 지옥 모드 🔥', VW/2, VH/2 - 18);
    g.fillStyle = '#fff'; g.font = 'bold 18px Galmuri, sans-serif'; g.fillText('여기부터는 진짜 어려워요. 끝까지 가 볼까요?', VW/2, VH/2 + 30);
    g.globalAlpha = 1;
  }
  if(G.flash > 0){
    g.fillStyle = `rgba(229,72,77,${G.flash * 0.6})`; g.fillRect(0, 0, VW, VH);
    g.fillStyle = '#fff'; g.font = 'bold 40px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('찌릿! 다시!', VW/2, VH/2);
    if(G.flashMsg){ g.font = 'bold 20px Galmuri, sans-serif'; g.fillText(G.flashMsg, VW/2, VH/2 + 40); }
  }
}
function viewerId(){ return G.mode === 'solo' ? G.local[G.active] : MYID; }
function drawNew(g, t){                   // 새 장치 그리기
  const lv = G.lv, me = viewerId();
  // 번호 전용 벽 · 내 눈에만 보이는 발판/가시
  for(const i in lv.whoAt){
    const k = lv.kind[i], x = i % lv.W, y = Math.floor(i / lv.W), px = x*T, py = y*T, oid = whoId(lv.whoAt[i]);
    const own = rankList().find(r => r.id === oid), C = COLORS[(own ? own.slot : 0) % COLORS.length];
    if(k === 11){
      g.globalAlpha = oid === me ? 0.45 : 0.9;
      g.fillStyle = C.c; g.fillRect(px + 2, py, T - 4, T);
      g.fillStyle = C.d; for(let yy = py + 4; yy < py + T; yy += 9) g.fillRect(px + 2, yy, T - 4, 3);
      g.globalAlpha = 1;
      if((y + x) % 2 === 0){ g.fillStyle = '#fff'; g.strokeStyle = C.d; g.lineWidth = 3; g.font = 'bold 14px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const lb = own ? String(own.slot + 1) : '?'; g.strokeText(lb, px + T/2, py + T/2); g.fillText(lb, px + T/2, py + T/2); }
    } else if((k === 12 || k === 13) && oid === me){
      const a = 0.65 + 0.2 * Math.sin(t / 250);
      g.globalAlpha = a;
      if(k === 12){ g.fillStyle = '#7dd3fc'; roundRect(g, px + 1, py + 1, T - 2, T - 10, 5); g.fill(); g.strokeStyle = '#0284c7'; g.lineWidth = 2; g.stroke(); }
      else { g.fillStyle = '#fb7185'; for(let j = 0; j < 4; j++){ g.beginPath(); g.moveTo(px + j*8, py + T); g.lineTo(px + j*8 + 4, py + 14); g.lineTo(px + j*8 + 8, py + T); g.fill(); } }
      g.globalAlpha = 1;
      g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText('👁', px + T/2, py + (k === 12 ? 12 : 8));
    }
  }
  // 🔑 벽: 열쇠 든 친구만 못 지나감 (든 친구 화면에선 빨갛게)
  (lv.nokey || []).forEach(i => {
    const x = i % lv.W, y = Math.floor(i / lv.W), px = x*T, py = y*T, mine = G.st.key && G.st.key === me && !G.st.open;
    g.globalAlpha = mine ? 0.85 : 0.45;
    g.fillStyle = mine ? '#e5484d' : '#ffb347'; g.fillRect(px + 8, py, T - 16, T);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(px + 12, py, 3, T);
    g.globalAlpha = 1;
    if(y % 3 === 1){ g.font = '16px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🔑', px + T/2, py + T/2); g.strokeStyle = '#e5484d'; g.lineWidth = 3; g.beginPath(); g.moveTo(px + 6, py + 6); g.lineTo(px + T - 6, py + T - 6); g.stroke(); }
  });
  // 나만 보이는 쪽지
  lv.notes.forEach(n => {
    const all = n.who === 'all';
    if(!all && whoId(n.who) !== me) return;
    g.font = 'bold 13px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const txt = (all ? '' : '👁 ') + n.text, w = g.measureText(txt).width + 20, bx = n.x*T + T/2, by = n.y*T + T/2;
    g.fillStyle = all ? 'rgba(31,35,64,.82)' : 'rgba(14,116,144,.92)'; roundRect(g, bx - w/2, by - 12, w, 24, 8); g.fill();
    g.fillStyle = all ? '#ffe28a' : '#fff'; g.fillText(txt, bx, by + 1);
  });
  // 골대
  lv.goals.forEach(gl => {
    const ok = !!G.groups[gl.g];
    g.strokeStyle = ok ? '#2fb36d' : '#f8fafc'; g.lineWidth = 3;
    g.strokeRect(gl.x + 2, gl.y + 2, gl.w - 4, gl.h - 2);
    g.strokeStyle = ok ? 'rgba(47,179,109,.6)' : 'rgba(248,250,252,.55)'; g.lineWidth = 1;
    for(let k = 8; k < gl.w; k += 8){ g.beginPath(); g.moveTo(gl.x + k, gl.y + 2); g.lineTo(gl.x + k, gl.y + gl.h); g.stroke(); g.beginPath(); g.moveTo(gl.x + 2, gl.y + k); g.lineTo(gl.x + gl.w - 2, gl.y + k); g.stroke(); }
    if(ok){ g.font = '16px sans-serif'; g.textAlign = 'center'; g.fillText('⭐', gl.x + gl.w/2, gl.y - 8); }
  });
  // 무게 엘리베이터
  (G.lifts || []).forEach(l => {
    g.strokeStyle = '#6b7280'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(l.x + 6, 0); g.lineTo(l.x + 6, l.y); g.moveTo(l.x + l.w - 6, 0); g.lineTo(l.x + l.w - 6, l.y); g.stroke();
    g.fillStyle = '#0ea5e9'; roundRect(g, l.x, l.y, l.w, l.h, 5); g.fill();
    g.fillStyle = '#bae6fd'; g.fillRect(l.x + 4, l.y + 3, l.w - 8, 3);
    g.fillStyle = '#fff'; g.font = 'bold 10px Galmuri, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('⚖ ' + l.n, l.x + l.w/2, l.y + l.h/2 + 2);
  });
  // 레이저 쏘개 + 빛줄기
  lv.lasers.forEach(L => {
    const px = L.x*T, py = L.y*T, [ux, uy] = LDIR[L.d] || LDIR.r;
    g.fillStyle = '#374151'; roundRect(g, px + 3, py + 3, T - 6, T - 6, 6); g.fill();
    g.fillStyle = '#ef4444'; g.beginPath(); g.arc(px + T/2 + ux * 9, py + T/2 + uy * 9, 5, 0, 7); g.fill();
    // 방패 자리 표시
    const gx = (L.x + ux) * T, gy = (L.y + uy) * T;
    g.strokeStyle = 'rgba(96,165,250,.8)'; g.setLineDash([4, 3]); g.lineWidth = 2; g.strokeRect(gx + 2, gy + 2, T - 4, T - 4); g.setLineDash([]);
    g.font = '13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🛡', gx + T/2, gy + 9);
  });
  (G.beams || []).forEach(b => {
    const s = b.seg;
    g.fillStyle = 'rgba(239,68,68,.25)'; g.fillRect(s.x - (b.uy ? 3 : 0), s.y - (b.ux ? 3 : 0), s.w + (b.uy ? 6 : 0), s.h + (b.ux ? 6 : 0));
    g.fillStyle = `rgba(255,${120 + 60 * Math.sin(t / 60)},120,.95)`; g.fillRect(s.x + (b.uy ? 1.5 : 0), s.y + (b.ux ? 1.5 : 0), s.w - (b.uy ? 3 : 0), s.h - (b.ux ? 3 : 0));
    if(b.guard && b.who){ g.font = '18px sans-serif'; g.textAlign = 'center'; g.fillText('🛡', b.who.x + PW/2 - b.ux * 10, b.who.y + PH/2 + 6); }
  });
}
let darkCv = null;
function drawDark(g, Z, sorted){     // 어둠: 1번 친구 등불 주변만 보임
  if(!darkCv){ darkCv = document.createElement('canvas'); darkCv.width = VW; darkCv.height = VH; }
  const d = darkCv.getContext('2d');
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, VW, VH);
  d.fillStyle = 'rgba(5,5,15,.97)'; d.fillRect(0, 0, VW, VH);
  d.globalCompositeOperation = 'destination-out';
  const holder = sorted[0], R = G.lv.def.dark * T;
  const hole = (x, y, r) => { const gr = d.createRadialGradient(x, y, r * 0.55, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr; d.beginPath(); d.arc(x, y, r, 0, Math.PI*2); d.fill(); };
  const sx = x => (x - G.camX) * Z, sy = y => (y - G.camY) * Z;
  sorted.forEach(P => hole(sx(P.x + PW/2), sy(P.y + PH/2), (P === holder ? R : 26) * Z));
  g.drawImage(darkCv, 0, 0);
  if(holder){ g.font = '16px sans-serif'; g.textAlign = 'center'; g.fillText('🏮', sx(holder.x + PW/2), sy(holder.y) - 40 * Z); }
}
function drawKey(g, x, y){
  g.save(); g.translate(x, y);
  g.fillStyle = '#ffcc33'; g.strokeStyle = '#a87400'; g.lineWidth = 2;
  g.beginPath(); g.arc(-5, 0, 6, 0, Math.PI*2); g.fill(); g.stroke();
  g.fillRect(0, -2, 14, 4); g.strokeRect(0, -2, 14, 4);
  g.fillRect(9, 2, 3, 5); g.fillRect(4, 2, 3, 4);
  g.fillStyle = '#fff6c2'; g.beginPath(); g.arc(-5, 0, 2.2, 0, Math.PI*2); g.fill();
  g.restore();
}

// ───────── 반복 ─────────
let lastT = 0, acc = 0, running = false;
function loop(t){
  if(!running) return;
  const dt = Math.min(0.1, (t - lastT) / 1000 || 0);
  lastT = t; acc += dt;
  netStat(dt);
  let n = 0;
  while(acc >= STEP && n < 6){ tick(STEP); acc -= STEP; n++; }
  if(n >= 6) acc = 0;
  render(t);
  requestAnimationFrame(loop);
}
// 📊 렉 원인 찾기용: 10초마다 내 기기 상태를 서버에 남김(인터넷 속도·화면 속도·느린 연결·친구 위치가 늦게 온 정도)
const NS = {fr: [], at: 0, dc: 0, dcMax: 0, kick: 0};
// ───────── 빨리 다시 연결하기(2026-12-22) ─────────
// Firebase는 다시 붙다 실패할수록 다음 시도를 점점 늦게(최대 몇 분) 하고, 반쯤 죽은 와이파이는 끊긴 걸 알아채는 데 수십 초 걸림
// → ① 끊긴 지 2초 넘으면 5초마다 바로 다시 시도 ② 보낸 위치가 6초 넘게 서버에 안 닿으면 연결을 새로 맺음 ③ 와이파이가 돌아오면 바로
let kickT = 0;
function kickConn(){
  if(!fdb || performance.now() - kickT < 5000) return;
  kickT = performance.now(); NS.kick++;
  try{ fdb.goOffline(); setTimeout(() => { try{ fdb.goOnline(); }catch(e){} }, 150); }catch(e){}
}
setInterval(() => {
  if(!fdb || G.mode === 'solo' || !G.room) return;
  const t = performance.now();
  if(G.offAt && t - G.offAt > 2000) kickConn();
  else if(!G.offAt && G.waitSince && t - G.waitSince > 6000){ G.waitSince = t; kickConn(); }
}, 1000);
window.addEventListener('online', () => { if(G.room && G.mode !== 'solo' && (G.offAt || G.posBusy)) kickConn(); });
function netStat(dt){
  if(dt > 0) { NS.fr.push(dt); if(NS.fr.length > 600) NS.fr.shift(); }
  const t = performance.now();
  if(G.mode === 'solo' || !G.room || !fdb || t - NS.at < 10000) return;
  NS.at = t;
  try{
    const fr = NS.fr.slice().sort((a, b) => a - b), avg = fr.reduce((a, b) => a + b, 0) / (fr.length || 1);
    const slow = fr.length ? fr[Math.floor(fr.length * 0.95)] : 0;      // 느린 쪽 5% 장면
    // late: 친구 위치가 늦게 온 정도(시계 차이 뺌, 가장 늦은 친구의 중간값) · gap: 친구 새 위치 사이 간격(움직일 때만, 0.07초면 정상) 중간/나쁠 때(95%)/최대
    let late = 0, gaps = [];
    Object.values(G.players).forEach(P => { if(P.local || !P.lates || !P.lates.length) return;
      const ls = P.lates.slice().sort((a, b) => a - b), mn = ls[0], md = ls[ls.length >> 1] - (mn > 80 ? mn - 80 : mn < 0 ? mn : 0); late = Math.max(late, md);
      if(P.gaps) gaps = gaps.concat(P.gaps.filter(g => g < 3000)); P.gaps = []; });
    gaps.sort((a, b) => a - b);
    const gq = q => gaps.length ? Math.round(gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * q))]) : null;
    const me = rankList().find(r => r.id === MYID);
    R(`rooms/${G.room}/net/${MYID}`).set({team: G.team || 0, n: me ? me.n || '' : '', ping: Math.round(G.ping || 0), pmax: Math.round(Math.max(0, ...(G.pings || [0]))),
      fps: Math.round(1 / (avg || 1/60)), fps5: Math.round(1 / (slow || 1/60)), lp: G.lp ? 1 : 0, late: Math.round(late), gap: gq(0.5), gap95: gq(0.95), gmax: gq(1), dc: NS.dc, dcMax: Math.round(NS.dcMax), kick: NS.kick, v: 'rm52', lod: window.PPMotion && PPMotion._lod ? PPMotion._lod() : null,
      stage: G.stage, at: now(), ua: (navigator.userAgent.match(/(CrOS|Windows NT [\d.]+|Android [\d.]+|iPad|iPhone|Mac OS X)/) || ['?'])[0]});
    NS.fr.length = 0;
  }catch(e){}
}
function startLoop(){
  if(running) return;
  running = true; lastT = performance.now();
  requestAnimationFrame(loop);
}

// ───────── 키보드 ─────────
const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'Tab'];
addEventListener('keydown', e => {
  if(!$('#game') || $('#game').hidden) return;
  if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if(GAME_KEYS.includes(e.code)) e.preventDefault();
  if(e.repeat){ KEYS[e.code] = true; return; }
  KEYS[e.code] = true;
  if(e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') pressJump();
  if(e.code === 'KeyR'){
    if(performance.now() - (G.rArm || 0) < 1500){ G.rArm = 0; restart(); }
    else { G.rArm = performance.now(); toast('R을 한 번 더 누르면 모두 처음부터'); }
  }
  if(G.mode === 'solo' && e.code === 'Tab'){ G.active = (G.active + 1) % G.local.length; updateHud(); }
  if(G.mode === 'solo' && e.code === 'KeyG'){ G.together = !G.together; updateHud(); }
  if(e.code === 'KeyH') toggleHint();
});
function pressJump(){
  G.local.forEach((id, i) => {
    if(G.mode === 'solo' && !G.together && i !== G.active) return;
    const P = G.players[id]; if(P && !P.inDoor) P.jbuf = 0.12;
  });
}
// ───────── 휴대폰·태블릿 터치 버튼 ─────────
function setupTouch(){
  const pad = document.createElement('div'); pad.id = 'touchPad';
  pad.innerHTML = `<div class="tpL"><button data-k="ArrowLeft">◀</button><button data-k="ArrowRight">▶</button></div>
    <div class="tpR"><button data-k="ArrowDown" class="small">▼</button><button data-k="Space" class="jump">점프</button></div>
    <div class="tpTop"><button class="tpZoom"></button><button class="tpTog" hidden>👥 같이 꺼짐</button><button class="tpSwap" hidden>🔄 바꾸기</button></div>`;
  $('#cvWrap').appendChild(pad);
  const on = (b, v) => {
    const k = b.dataset.k; if(!k) return;
    b.classList.toggle('on', v); KEYS[k] = v;
    if(v && k === 'Space') pressJump();
  };
  pad.querySelectorAll('button[data-k]').forEach(b => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture && b.setPointerCapture(e.pointerId); on(b, true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, () => on(b, false)));
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  pad.querySelector('.tpSwap').onclick = () => { if(G.mode === 'solo'){ G.active = (G.active + 1) % G.local.length; updateHud(); } };
  const zb = pad.querySelector('.tpZoom'), zl = () => zb.textContent = zoomPref ? '🔍 넓게 보기' : '🔍 크게 보기';
  zl(); zb.onclick = () => { zoomPref = !zoomPref; try { localStorage.setItem('ppZoom', zoomPref ? '1' : '0'); } catch(e){} zl(); };
  pad.querySelector('.tpTog').onclick = () => { if(G.mode === 'solo'){ G.together = !G.together; updateHud(); } };
  const show = () => { document.body.classList.add('touch'); fit(); };
  if(matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) show();
  addEventListener('touchstart', show, {once: true, passive: true});
}
addEventListener('keyup', e => { KEYS[e.code] = false; });
addEventListener('blur', () => Object.keys(KEYS).forEach(k => KEYS[k] = false));

// ───────── 연결 방식 (온라인 / 혼자 연습) ─────────
let B = null;
function onlineBackend(room, team){
  const base = `rooms/${room}/t/${team}/`;
  const offs = [];
  const on = (p, cb) => { const r = R(base + p); r.on('value', s => cb(s.val())); offs.push(r); };
  return {
    start(){
      on('st', onSt); on('s', onSlots); on('p', onPos); on('w', onWorld); on('jc', onJc); on('sj', onSj);
      R(base + 'st/in/' + MYID).onDisconnect().remove();
    },
    stop(){ offs.forEach(r => r.off()); },
    txSt: fn => R(base + 'st').transaction(fn),
    txJc: fn => R(base + 'jc').transaction(fn),
    sendSj: v => R(base + 'sj').set(v),
    setJc: v => R(base + 'jc').set(v),
    sendPos: s => R(base + 'p/' + MYID).set(s),
    sendWorld: w => R(base + 'w').set(w)
  };
}
function soloBackend(n){
  let st = {stage: 0, run: 1, t0: Date.now()}, jc = null;
  const clone = v => v == null ? null : JSON.parse(JSON.stringify(v));
  return {
    start(){
      const s = {};
      for(let i = 0; i < n; i++) s[i] = {id: 'solo' + i, n: (i + 1) + '번', char: validChar(SOLO_CHARS[i], (chosenChar + i) % CHAR_NAMES.length)};
      onSlots(s); onSt(st);
    },
    stop(){},
    txSt(fn){ const v = fn(clone(st)); if(v !== undefined){ st = v; setTimeout(() => onSt(clone(st)), 0); } },
    txJc(fn){ const v = fn(clone(jc)); if(v !== undefined){ jc = v; onJc(clone(jc)); } },
    sendSj(){},
    setJc(v){ jc = v; onJc(clone(jc)); },
    sendPos(){}, sendWorld(){},
    pick(i){ st = {stage: i, run: (st.run || 0) + 1, t0: Date.now(), deaths: st.deaths || 0}; onSt(clone(st)); }
  };
}

// ───────── 게임 화면 열기 ─────────
function showOnly(id){
  ['#home', '#lobby', '#game', '#teacher'].forEach(s => { const el = $(s); if(el) el.hidden = s !== id; });
}
function openGame(){
  showOnly('#game');
  const wrap = $('#cvWrap');
  if(!wrap.contains(cv)) wrap.appendChild(cv);
  fit();
  startLoop();
}
function fit(){
  const wrap = $('#cvWrap');
  if(!wrap) return;
  const W = wrap.clientWidth, H = wrap.clientHeight;
  const wide = document.body.classList.contains('touch') && H > 0 ? Math.round(Math.max(960, Math.min(1400, VH * W / H))) : 960;
  if(wide !== VW){ VW = wide; cv.width = VW; skyImg = null; darkCv = null; }
  const s = Math.min(W / VW, H / VH);
  if(s > 0) viewScale = s;
  cv.style.width = Math.floor(VW * s) + 'px'; cv.style.height = Math.floor(VH * s) + 'px';
}
addEventListener('resize', fit);

function stageLabel(){
  if(!G.lv) return '';
  const L = G.lv.def, cls = G.mode === 'class' && SHORT[G.courseDiff], n = cls ? bonN(G.courseDiff) : LV.filter(x => x.diff === L.diff).length;
  const k = cls && L.diff === '본편' ? +stepName(G.stage, G.courseDiff).replace(/\D/g, '') || stageNo(G.stage) : stageNo(G.stage);
  const head = L.diff === '프롤로그' ? '<b>프롤로그</b>' : L.diff === '본편' ? `<b>${k}단계</b>/${n}` : L.diff === '지옥' ? `<b>🔥 지옥 ${k}</b>/${n}` : `<b>${esc(L.diff)}</b> ${k}/${n}`;
  return `${head} · ${esc(L.name)}`;
}
function updateHud(){
  const h = $('#hudStage'); if(!h) return;
  h.innerHTML = stageLabel();
  $('#hudDeath').textContent = '💥 ' + (G.st.deaths || 0);
  $('#hudTeam').innerHTML = rankList().map(r => {
    const C = COLORS[r.slot % COLORS.length], me = r.id === MYID || (G.mode === 'solo' && r.id === G.local[G.active]);
    return `<span class="chip${me ? ' me' : ''}" style="--c:${C.c}">${r.slot + 1} ${esc(r.n)}</span>`;
  }).join('');
  $('#btnPick').hidden = G.mode === 'class';
  const sw = document.querySelector('.tpSwap'); if(sw) sw.hidden = G.mode !== 'solo';
  const tg = document.querySelector('.tpTog'); if(tg){ tg.hidden = G.mode !== 'solo'; tg.textContent = G.together ? '👥 같이 켜짐' : '👥 같이 꺼짐'; tg.classList.toggle('on', G.together); }
  $('#btnInvite').hidden = G.mode !== 'friend';
  $('#soloHelp').hidden = G.mode !== 'solo';
  if(G.mode === 'solo') $('#soloHelp').innerHTML = `Tab 캐릭터 바꾸기 · G 같이 움직이기 <b>${G.together ? '켜짐' : '꺼짐'}</b>`;
  const hl = $('#hintList');
  if(hl && G.lv) hl.innerHTML = (G.lv.def.hint || []).map((s, i) => `<li><b>${i + 1}.</b> ${esc(s)}</li>`).join('');
  const done = $('#doneBox');
  if(done){
    done.hidden = !G.done || G.mode === 'class' && G.paused;
    if(G.done) done.innerHTML = G.mode === 'class'
      ? `<div class="big">🎉 모든 맵 클리어!</div><p>💥 다시 한 횟수 ${G.st.deaths || 0}번 · 선생님 화면을 봐 주세요</p>`
      : `<div class="big">🎉 마지막 맵까지 클리어!</div><p>🗺 맵 고르기로 다른 맵을 더 해 볼 수 있어요</p>`;
  }
}
function toast(s){
  const el = $('#toast'); if(!el) return;
  el.textContent = s; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => el.hidden = true, 1500);
}
function hintWait(){            // 공략이 열리기까지 남은 초 (0이면 열림, -1이면 안 열림)
  if(G.mode !== 'class') return 0;
  if(G.st && G.st.hu === G.stage) return 0;            // 선생님이 이 맵 공략을 열어 줌
  const lim = G.hintAfter == null ? 0 : G.hintAfter;
  if(lim < 0) return -1;
  return Math.max(0, lim - stageTime());
}
function toggleHint(){
  const h = $('#hint'), w = hintWait();
  if(h.hidden && w !== 0){ toast(w < 0 ? '이번 수업은 공략이 없어요' : `공략은 ${fmtWait(w)} 뒤에 열려요`); return; }
  h.hidden = !h.hidden;
}
const fmtWait = w => `${Math.floor(w / 60)}:${String(Math.ceil(w % 60) === 60 ? 59 : Math.ceil(w % 60)).padStart(2, '0')}`;
function hintBtn(){
  const b = $('#btnHint'); if(!b || $('#game').hidden) return;
  const w = hintWait(), txt = w < 0 ? '💡 공략 없음' : w > 0 ? `🔒 공략 ${fmtWait(w)}` : '💡 공략(H)';
  if(b.textContent !== txt){ b.textContent = txt; b.classList.toggle('locked', w !== 0); }
  if(w !== 0 && !$('#hint').hidden) $('#hint').hidden = true;
  if(G.mode === 'class' && G.st && G.st.hu === G.stage && G._huSeen !== G.stage){   // 선생님이 방금 열어 줌 → 알려 주고 펼침
    G._huSeen = G.stage; toast('💡 선생님이 공략을 열어 줬어요!'); $('#hint').hidden = false;
  }
}
setInterval(hintBtn, 500);

// ───────── 맵 고르기 (친구방·혼자 연습) ─────────
function openPicker(){
  const box = $('#picker');
  const tabs = DIFFS;
  const render = d => {
    box.innerHTML = `<div class="pk"><div class="pkHead"><b>🗺 맵 고르기</b><button class="x" id="pkClose">✕</button></div>
      <div class="tabs">${tabs.map(t => `<button class="tab${t === d ? ' on' : ''}" data-d="${t}">${t}</button>`).join('')}</div>
      <div class="pkList">${LV.map((L, i) => L.diff === d ? `<button class="pkItem${i === G.stage ? ' on' : ''}" data-i="${i}"><b>${L.diff === '본편' ? stageNo(i) + '단계' : L.diff === '지옥' ? '🔥' + stageNo(i) : esc(L.id)}</b> ${esc(L.name)}</button>` : '').join('') || '<p class="sub">준비 중이에요</p>'}</div></div>`;
    box.querySelectorAll('.tab').forEach(b => b.onclick = () => render(b.dataset.d));
    box.querySelectorAll('.pkItem').forEach(b => b.onclick = () => { pickStage(+b.dataset.i); box.hidden = true; });
    $('#pkClose').onclick = () => box.hidden = true;
  };
  render(G.lv && DIFFS.includes(G.lv.def.diff) ? G.lv.def.diff : '본편');
  box.hidden = false;
}
function pickStage(i){
  if(G.mode === 'solo') return B.pick(i);
  B.txSt(cur => {
    cur = cur || {};
    return {stage: i, run: (cur.run || 0) + 1, why: 'pick', t0: now(), deaths: cur.deaths || 0, clr: cur.clr || null};
  });
}

// ───────── 학생: 반 수업 ─────────
function nameVal(){ return ($('#inName').value || '').trim().slice(0, 8); }
function homeClass(){
  showOnly('#home');
  $('#home').innerHTML = `
    <div class="card">
      <h1 class="tl"><img class="titleLogo" src="logo.png?v=mascot2" alt="피카파크"></h1>
      <label>방 번호<input id="inRoom" inputmode="numeric" maxlength="6" value="${esc(Q.get('room') || localStorage.pp_room || '')}"></label>
      <label>내 이름(별명)<input id="inName" maxlength="8" value="${esc(localStorage.pp_name || '')}" placeholder="8글자까지"></label>
      ${charGrid()}
      <button class="go" id="btnFind">들어가기</button>
      <div id="teamPick"></div>
      <p class="msg" id="msg"></p>
      <p class="foot"><a href="#" id="hofBtn">🏆 명예의 전당</a> · <a href="?teacher">📺 모둠 방 만들기 (선생님)</a></p>
    </div>`;
  bindChars();
  $('#btnFind').onclick = findRoom;
  $('#hofBtn').onclick = e => { e.preventDefault(); hofShow(false); };
}
async function findRoom(){
  const code = ($('#inRoom').value || '').trim().toUpperCase(), name = nameVal();
  if(!code) return msg('방 번호를 써 주세요');
  if(!name) return msg('이름을 써 주세요');
  localStorage.pp_name = name;
  msg('찾는 중…');
  const info = (await R(`rooms/${code}/info`).once('value')).val();
  if(!info) return msg('그런 방이 없어요. 번호를 다시 확인해 주세요');
  if(info.mode === 'friend') return joinRoom(code, 1, info);
  const at = +Q.get('team') || 0;      // 연수 응워포인트: 배정된 모둠으로 바로 입장 (2026-12-22)
  if(at && !Q.has('edit')){
    const k = (at - 1) % info.teams + 1, lt = await lockTeam(code, k, name);
    msg('');
    return joinRoom(code, lt && !lt.name ? lt : k, info);
  }
  const counts = {};
  const t = (await R(`rooms/${code}/t`).once('value')).val() || {};
  for(let k = 1; k <= info.teams; k++) counts[k] = Object.keys((t[k] && t[k].s) || {}).length;
  msg('');
  $('#teamPick').innerHTML = `<p class="sub">우리 모둠을 골라요</p><div class="teams">${
    Array.from({length: info.teams}, (_, i) => i + 1).map(k => `<button class="teamBtn" data-k="${k}" style="--c:${TEAM_COL[(k-1) % TEAM_COL.length]}">${k}모둠<small>${counts[k]}명</small></button>`).join('')}</div>`;
  $('#teamPick').querySelectorAll('.teamBtn').forEach(b => b.onclick = () => joinRoom(code, +b.dataset.k, info));
  const mine = (await R(`rooms/${code}/lock/${MYID}`).once('value')).val();
  if(mine){ showTeamOnly(mine); msg(`${mine}모둠으로 들어가요 (모둠은 선생님만 바꿀 수 있어요)`); }
}
function msg(s){ const m = $('#msg'); if(m) m.textContent = s; }

async function claimSlot(code, team, name, max){
  let mine = null;
  G.conn = G.conn || 'c' + Math.random().toString(36).slice(2, 9);
  const res = await R(`rooms/${code}/t/${team}/s`).transaction(cur => {
    cur = cur || {};
    for(const k of Object.keys(cur)) if(cur[k] && cur[k].id === MYID){ mine = +k; cur[k].n = name; cur[k].char = chosenChar; cur[k].c = G.conn; delete cur[k].off; return cur; }
    const free = k => !cur[k] || !cur[k].id || (isGhost(cur[k]) && now() - ghostAt(cur[k]) > 90000);    // 끊긴 지 1분 반 넘은 자리는 빈자리
    for(let k = 0; k < (max || MAX_SLOTS); k++) if(free(k)){ mine = k; cur[k] = {id: MYID, n: name, char: chosenChar, c: G.conn}; return cur; }
    mine = null; return;
  });
  if(!res || !res.committed || mine == null) return null;
  R(`rooms/${code}/t/${team}/s/${mine}/off/${G.conn}`).onDisconnect().set(TS());
  return mine;
}

let infoRef = null;
// 2026-12-22: 수업 방은 처음 고른 모둠에 묶임(선생님이 옮겨 줄 때만 바뀜). 기기(MYID)와 이름 둘 다로 기억
const nameKey = n => 'n' + Array.from(String(n).trim()).map(c => c.codePointAt(0).toString(36)).join('_').slice(0, 300);
async function lockTeam(code, team, name){     // 들어갈 수 있는 모둠 번호(team이면 통과) 또는 {name: 막힌 이름의 모둠}
  // 2026-12-22 고침: 예전엔 다른 모둠 친구 이름을 쓰면 내 기기 잠금이 풀려서, 이름만 바꿔 다른 모둠에 들어갈 수 있었음
  const dev = (await R(`rooms/${code}/lock/${MYID}`).once('value')).val();
  if(dev && dev !== team) return dev;
  const nk = nameKey(name), nl = (await R(`rooms/${code}/lockN/${nk}`).once('value')).val();
  if(nl && nl.id !== MYID && nl.t !== team) return dev ? {name: nl.t} : nl.t;   // 다른 기기가 다른 모둠에서 쓰는 이름
  let got = null;
  await R(`rooms/${code}/lock/${MYID}`).transaction(cur => { if(cur && cur !== team){ got = cur; return; } return team; });
  if(got) return got;
  R(`rooms/${code}/lockN/${nk}`).set({t: team, id: MYID});
  return team;
}
async function joinRoom(code, team, info){
  const name = nameVal() || localStorage.pp_name || '친구';
  const friend = info.mode === 'friend', max = friend ? 4 : MAX_SLOTS;
  if(!friend){
    const lt = await lockTeam(code, team, name);
    if(lt && lt.name) return msg(`'${name}'은(는) ${lt.name}모둠 친구가 쓰는 이름이에요. 내 이름으로 바꿔 주세요`);
    if(lt !== team){ msg(`${lt}모둠에 이미 들어갔어요. 모둠은 선생님만 바꿀 수 있어요 🙏`); return showTeamOnly(lt); }
  }
  const slot = await claimSlot(code, team, name, max);
  if(slot == null) return msg(friend ? '친구 방이 꽉 찼어요(4명)' : `이 모둠은 자리가 꽉 찼어요(${MAX_SLOTS}명)`);
  localStorage.pp_room = code; localStorage.pp_team = team;
  G.slotK = slot;
  G.mode = info.mode === 'friend' ? 'friend' : 'class';
  G.room = code; G.team = team; G.local = [MYID];
  B = onlineBackend(code, team);
  B.start();
  if(infoRef) infoRef.off();
  infoRef = R(`rooms/${code}/info`);
  infoRef.on('value', s => onInfo(s.val()));
  watchConn(code, team, name, max);
  if(!friend) watchMove(code, info);
}
function showTeamOnly(k){
  const tp = $('#teamPick'); if(!tp) return;
  tp.querySelectorAll('.teamBtn').forEach(b => { if(+b.dataset.k !== k){ b.disabled = true; b.style.opacity = .3; } });
}
// 선생님이 다른 모둠으로 옮기면 저절로 그 모둠으로
let moveRef = null;
function watchMove(code, info){
  if(moveRef) moveRef.off();
  moveRef = R(`rooms/${code}/lock/${MYID}`);
  moveRef.on('value', async s => {
    const k = s.val();
    if(!k || G.room !== code || k === G.team || G._moving) return;
    G._moving = true;
    try{
      R(`rooms/${code}/t/${G.team}/s/${G.slotK}/off/${G.conn}`).onDisconnect().cancel();
      await Promise.all([R(`rooms/${code}/t/${G.team}/s/${G.slotK}`).remove(), R(`rooms/${code}/t/${G.team}/p/${MYID}`).remove(), R(`rooms/${code}/t/${G.team}/st/in/${MYID}`).remove()]);
      if(B) B.stop();
      G.players = {}; G.gone = {}; G._mine = null; G.run = -1; G.stage = null;
      await joinRoom(code, k, info);
      toast(`선생님이 ${k}모둠으로 옮겨 줬어요`);
    } finally { G._moving = false; }
  });
}
// 인터넷이 잠깐 끊기면 서버가 내 자리를 지움 → 다시 연결되면 자리를 되찾아 캐릭터가 사라지지 않게
let connRef = null;
function watchConn(code, team, name, max){
  if(connRef) connRef.off();
  let lost = false;
  connRef = db().ref('.info/connected');
  connRef.on('value', async s => {
    if(!s.val()){ lost = true; if(!G.offAt){ G.offAt = performance.now(); NS.dc++; } return; }
    if(G.offAt){ NS.dcMax = Math.max(NS.dcMax, performance.now() - G.offAt); G.offAt = 0; }
    if(!lost || G.room !== code) return;
    lost = false;
    G.conn = 'c' + Math.random().toString(36).slice(2, 9);   // 새 연결번호(예전 연결이 늦게 남기는 끊김 표시는 무시됨)
    const slot = await claimSlot(code, team, name, max);
    if(slot == null){ toast('다시 연결됐지만 자리가 꽉 찼어요'); return; }
    G.slotK = slot;
    const base = `rooms/${code}/t/${team}/`;
    R(base + 'st/in/' + MYID).onDisconnect().remove();
    G.lastPos = null;                      // 내 위치 바로 다시 보내기(친구 화면에서 제자리로)
    toast('다시 연결됐어요');
  });
}
function onInfo(info){
  window.PP_FX_LOD = info && info.lite ? -1 : null;    // 선생님이 '효과 끄기'를 누르면 모든 학생 캐릭터 효과를 끔(느린 기기용)
  if(!info){
    showOnly('#home');
    $('#home').innerHTML = `<div class="card"><h1 class="tl"><img class="titleLogo" src="logo.png?v=mascot2" alt="피카파크"></h1><p>선생님이 방을 정리했어요.</p><button class="go" onclick="location.href=location.pathname">처음으로</button></div>`;
    running = false;
    return;
  }
  G.infoPause = !!info.pause; pauseTick();
  G.hintAfter = info.hint == null ? 0 : info.hint;
  G.skips = info.skips || 0; updateSkipBtn();
  G.courseDiff = flowOf(info.course || '본편');
  if(info.state === 'lobby'){ showLobby(info); return; }
  if(info.state === 'end'){ openGame(); showEnd(); return; }
  $('#endBox').hidden = true;
  openGame();
  updateHud();
}
function showLobby(info){
  showOnly('#lobby');
  const draw = () => {
    const list = rankList();
    $('#lobby').innerHTML = `<div class="card"><h1 class="tl"><img class="titleLogo" src="logo.png?v=mascot2" alt="피카파크"></h1>
      <p class="big">${G.team}모둠 · 선생님이 시작하면 바로 열려요</p>
      <div class="lobbyMice">${list.map(r => `<div class="lm"><img src="${charSrc(r.char, r.slot)}"><span style="border-bottom:4px solid ${COLORS[r.slot % COLORS.length].c}">${r.slot + 1}. ${esc(r.n)}</span></div>`).join('')}</div>
      <p class="sub">조작: ← → 이동 · 스페이스(↑) 점프 · ↓ 문에서 나오기 · R 다시 하기 · H 공략</p>
      <button class="go small ghost" id="btnRedo">✏️ 모둠·이름 바꾸기</button></div>`;
    $('#btnRedo').onclick = leaveRoom;
  };
  draw();
  G._lobbyDraw = draw;
}
// 모둠·이름 잘못 골랐을 때: 내 자리 비우고 처음 화면(방 번호·이름 그대로, 다시 고르기)
async function leaveRoom(){
  if(G.room != null && G.slotK != null){
    try{
      R(`rooms/${G.room}/t/${G.team}/s/${G.slotK}/off/${G.conn}`).onDisconnect().cancel();
      await Promise.all([
        R(`rooms/${G.room}/t/${G.team}/s/${G.slotK}`).remove(),
        R(`rooms/${G.room}/t/${G.team}/p/${MYID}`).remove(),
        R(`rooms/${G.room}/t/${G.team}/st/in/${MYID}`).remove(),
      ]);
    }catch(e){}
  }
  location.href = location.pathname + (G.mode === 'friend' ? '?play' : '?room=' + encodeURIComponent(G.room || '') + '&edit=1');
}
async function showEnd(){
  const box = $('#endBox');
  box.hidden = false;
  box.innerHTML = '<div class="big">🏁 오늘 수업 끝!</div><p class="sub">순위를 불러오는 중…</p>';
  const [info, t] = await Promise.all([R(`rooms/${G.room}/info`).once('value'), R(`rooms/${G.room}/t`).once('value')]);
  box.innerHTML = '<div class="big">🏁 오늘 수업 끝!</div>' + rankingHtml(info.val() || {}, t.val() || {}, G.team);
}

// ───────── 순위 ─────────
function teamScore(k, tk, d){
  const st = (tk && tk.st) || {};
  const c = course(d);
  const cleared = st.done ? c.length : Math.max(0, c.indexOf(st.stage));
  const lastAt = st.done || st.t0 || 0;
  return {k, cleared, lastAt, deaths: st.deaths || 0, done: !!st.done, members: Object.values((tk && tk.s) || {}).map(x => x.n)};
}
function ranking(info, t){
  const arr = [];
  for(let k = 1; k <= (info.teams || 1); k++) arr.push(teamScore(k, t[k], info.course || '본편'));
  return arr.sort((a, b) => b.cleared - a.cleared || (a.lastAt || 9e15) - (b.lastAt || 9e15) || a.deaths - b.deaths);
}
function rankingHtml(info, t, mine){
  const c = course(info.course || '본편').length;
  return `<ol class="rank">${ranking(info, t).map((r, i) => `<li class="${r.k === mine ? 'mine' : ''}"><span class="medal">${['🥇','🥈','🥉'][i] || (i + 1) + '등'}</span>
    <b style="color:${TEAM_COL[(r.k-1) % TEAM_COL.length]}">${r.k}모둠</b> ${r.cleared}/${c}맵 ${r.done ? '✅' : ''} · 💥${r.deaths}</li>`).join('')}</ol>`;
}

// ───────── 공유 링크(?play): 친구방 · 혼자 연습 ─────────
function inviteUrl(code){ return location.origin + location.pathname + '?play&room=' + code; }
function homeInvited(code){
  showOnly('#home');
  $('#home').innerHTML = `
    <div class="card">
      <h1 class="tl"><img class="titleLogo" src="logo.png?v=mascot2" alt="피카파크"></h1>
      <p class="sub">👫 친구 방 <b>${esc(code)}</b>에 초대받았어요</p>
      <label>내 이름(별명)<input id="inName" maxlength="8" value="${esc(localStorage.pp_name || '')}" placeholder="8글자까지"></label>
      ${charGrid()}
      <button class="go" id="btnJoinF">들어가기</button>
      <p class="msg" id="msg"></p>
      <p class="foot"><a href="?play">혼자 연습 · 방 만들기</a></p>
    </div>`;
  bindChars();
  $('#btnJoinF').onclick = async () => {
    const name = nameVal(); if(!name) return msg('이름을 써 주세요');
    localStorage.pp_name = name; msg('찾는 중…');
    const info = (await R(`rooms/${code}/info`).once('value')).val();
    if(!info || info.mode !== 'friend') return msg('방이 없어졌어요. 친구에게 새 링크를 받아 주세요');
    joinRoom(code, 1, info);
  };
}
function homePlay(){
  const inv = (Q.get('room') || '').toUpperCase();
  if(inv) return homeInvited(inv);
  showOnly('#home');
  $('#home').innerHTML = `
    <div class="card">
      <h1 class="tl"><img class="titleLogo" src="logo.png?v=mascot2" alt="피카파크"></h1>
      <div class="ptabs"><button class="ptab on" data-v="solo">🧪 혼자 연습</button><button class="ptab" data-v="friend">👫 친구랑 하기</button></div>
      <div class="pv" data-v="friend" hidden>
        <p class="sub">방을 만들면 QR·링크로 친구를 부를 수 있어요 (4명까지)</p>
        <label>내 이름(별명)<input id="inName" maxlength="8" value="${esc(localStorage.pp_name || '')}" placeholder="8글자까지"></label>
        ${charGrid()}
        <button class="go" id="btnFriend">방 만들기</button>
      </div>
      <div class="pv" data-v="solo">
      <div class="solo"><span>🧪 몇 명이서?</span>${[2,3,4].map(n => `<button class="go small ghost" data-n="${n}">${n}명</button>`).join('')}</div>
      <div id="soloChars"></div>
      <button class="go" id="btnSoloStart" disabled>시작</button>
      <p class="sub tiny">Tab(휴대폰은 🔄)으로 조종할 찌릿이를 바꾸고, G(휴대폰은 👥)를 누르면 모두 같이 움직여요</p>
      </div>
      <p class="foot"><a href="#" id="hofBtn">🏆 명예의 전당</a> · <a href="./">모둠 방 들어가기</a></p>
      <p class="msg" id="msg"></p>
    </div>`;
  $('#hofBtn').onclick = e => { e.preventDefault(); hofShow(false); };
  let n = 0;
  const pick = SOLO_CHARS;
  const draw = () => {
    $('#home').querySelectorAll('.solo button').forEach(b => b.classList.toggle('sel', +b.dataset.n === n));
    $('#btnSoloStart').disabled = !n;
    const any = CHAR_IMAGES.some((_, i) => charOk(i));
    $('#soloChars').innerHTML = !n || !any ? '' : Array.from({length: n}, (_, p) => `<div class="soloRow"><b style="color:${COLORS[p % COLORS.length].c}">${p + 1}번</b>
      <div class="charGrid mini">${CHAR_ORDER.map(i => [CHAR_NAMES[i], i]).map(([nm, i]) => charOk(i) && !HIDDEN_CHARS.includes(i) ? `<button type="button" class="charBtn${pick[p] === i ? ' selected' : ''}" data-p="${p}" data-char="${i}" title="${esc(nm)}"><img src="characters/c${i}.png?v=rm11" alt=""></button>` : '').join('')}</div></div>`).join('');
    $('#soloChars').querySelectorAll('.charBtn').forEach(b => b.onclick = () => { pick[+b.dataset.p] = +b.dataset.char; localStorage.pp_solo = JSON.stringify(pick); draw(); });
  };
  $('#home').querySelectorAll('.solo button').forEach(b => b.onclick = () => { n = +b.dataset.n; for(let p = 0; p < n; p++) if(pick[p] == null) pick[p] = (chosenChar + p) % CHAR_NAMES.length; draw(); });
  $('#btnSoloStart').onclick = () => n && startSolo(n);
  $('#home').querySelectorAll('.ptab').forEach(b => b.onclick = () => {
    $('#home').querySelectorAll('.ptab').forEach(x => x.classList.toggle('on', x === b));
    $('#home').querySelectorAll('.pv').forEach(v => v.hidden = v.dataset.v !== b.dataset.v);
  });
  bindChars();
  $('#btnFriend').onclick = makeFriendRoom;
  CHAR_IMAGES.forEach(im => im.addEventListener('load', () => { if(n && !$('#home').hidden) draw(); }));
}
async function makeFriendRoom(){
  const name = nameVal();
  if(!name) return msg('이름을 써 주세요');
  localStorage.pp_name = name;
  let code = null;
  for(let i = 0; i < 8 && !code; i++){
    const c = 'F' + Math.floor(1000 + Math.random() * 9000);
    const ex = (await R(`rooms/${c}/info`).once('value')).val();
    if(!ex) code = c;
  }
  if(!code) return msg('방을 만들지 못했어요. 다시 눌러 주세요');
  const info = {mode: 'friend', teams: 1, state: 'play', created: TS()};
  await R(`rooms/${code}`).set({info, t: {1: {st: {stage: 0, run: 1, t0: now()}}}});
  R(`index/${code}`).set(TS());
  await joinRoom(code, 1, {mode: 'friend'});
  showInvite();
}
function showInvite(){
  const url = inviteUrl(G.room), big = $('#qrBig');
  let img = '';
  try{ const qr = qrcode(0, 'M'); qr.addData(url); qr.make(); img = qr.createImgTag(8, 8); }catch(e){}
  big.innerHTML = `<div class="invBox">${img}<div class="bigCode">친구 방 <b>${esc(G.room)}</b></div><div class="url">${esc(url)}</div>
    <p class="invBtns"><button class="go small" id="invCopy">🔗 링크 보내기</button> <button class="go small ghost" id="invClose">닫고 시작</button></p>
    <p class="sub tiny">친구가 휴대폰 카메라로 QR을 찍거나, 링크를 받아 들어와요</p></div>`;
  big.hidden = false;
  big.onclick = e => { if(e.target === big) big.hidden = true; };
  $('#invClose').onclick = () => big.hidden = true;
  $('#invCopy').onclick = () => {
    const done = () => { $('#invCopy').textContent = '복사됨!'; };
    if(navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({title: '피카파크', text: '피카파크 같이 하자!', url}).catch(() => {});
    else if(navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => {});
  };
}
function startSolo(n){
  G.mode = 'solo'; G.local = []; G.active = 0; G.together = false;
  for(let i = 0; i < n; i++) G.local.push('solo' + i);
  B = soloBackend(n);
  G.players = {};
  B.start();
  openGame(); updateHud();
}

// ───────── 선생님 TV (?teacher) ─────────
const TC = {room: null, info: null, t: {}, refs: [], pos: {}, mini: localStorage.pp_tmini === '1', big: 0};
const HINT_OPTS = [[0, '바로 볼 수 있음'], [30, '맵 시작 30초 뒤'], [60, '1분 뒤'], [120, '2분 뒤'], [180, '3분 뒤'], [300, '5분 뒤'], [-1, '안 보여 줌 (선생님 버튼으로만)']];
function teacherHome(){
  showOnly('#teacher');
  const last = localStorage.pp_troom;
  $('#teacher').innerHTML = `<div class="card">
    <h1 class="tl"><img class="titleLogo" src="logo.png?v=mascot2" alt="피카파크"><small>선생님</small></h1>
    <label>모둠 수<select id="tTeams">${[2,3,4,5,6,7,8,9,10].map(n => `<option${n === 6 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>코스<select id="tCourse"><option value="본편">본편 ${LV.filter(L => L.diff === '본편').length}단계 → 🔥지옥 ${LV.filter(L => L.diff === '지옥').length}맵</option><option value="본편20">본편 20단계 → 🔥지옥 ${LV.filter(L => L.diff === '지옥').length}맵 (본편 40~60분)</option><option value="본편10">본편 10단계 → 🔥지옥 ${LV.filter(L => L.diff === '지옥').length}맵 (본편 20~30분)</option><option value="지옥">🔥 지옥만 (${LV.filter(L => L.diff === '지옥').length}맵)</option><option value="연습">예전 쉬운 맵 (${LV.filter(L => L.diff === '연습').length}맵)</option><option value="all">전체 (${LV.length}맵)</option></select></label>
    <label>스킵권(모둠마다)<select id="tSkips">${[0,1,2,3,5,10].map(n => `<option value="${n}"${n === 3 ? ' selected' : ''}>${n ? n + '장' : '없음'}</option>`).join('')}</select></label>
    <label>공략 보기<select id="tHint">${HINT_OPTS.map(([v, t]) => `<option value="${v}"${v === 120 ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    <p class="sub">수업 중에도 선생님 화면의 💡 버튼으로 언제든 공략을 열어 줄 수 있어요.</p>
    <button class="go" id="tMake">방 만들기</button>
    ${last ? `<button class="go ghost" id="tLast">지난 방 ${esc(last)} 다시 열기</button>` : ''}
    <button class="go ghost" id="tClean">🧹 지난 수업 데이터 지우기</button>
    <button class="go ghost" id="tHof">🏆 명예의 전당 (기록 지우기)</button>
    <p class="msg" id="msg"></p></div>`;
  $('#tMake').onclick = teacherMake;
  if(last) $('#tLast').onclick = () => teacherOpen(last);
  $('#tClean').onclick = cleanRooms;
  $('#tHof').onclick = () => hofShow(true);
}
async function teacherMake(){
  const teams = +$('#tTeams').value, crs = $('#tCourse').value, hint = +$('#tHint').value, skips = +$('#tSkips').value;
  let code = null;
  for(let i = 0; i < 10 && !code; i++){
    const c = String(Math.floor(1000 + Math.random() * 9000));
    if(!(await R(`rooms/${c}/info`).once('value')).val()) code = c;
  }
  if(!code) return msg('방을 만들지 못했어요');
  await R(`rooms/${code}/info`).set({mode: 'class', teams, course: crs, hint, skips, state: 'lobby', created: TS()});
  R(`index/${code}`).set(TS());
  teacherOpen(code);
}
function teacherOpen(code){
  TC.refs.forEach(r => r.off()); TC.refs = [];
  TC.room = code; localStorage.pp_troom = code; TC.t = {};
  const ir = R(`rooms/${code}/info`); TC.refs.push(ir);
  ir.on('value', s => {
    TC.info = s.val();
    if(!TC.info){ localStorage.removeItem('pp_troom'); return teacherHome(); }
    for(let k = 1; k <= TC.info.teams; k++){ if(!TC.refs.some(r => r._k === k)) watchTeam(k); if(TC.mini && !TC.refs.some(r => r._pk === k)) watchPos(k); }
    drawTeacher();
  });
}
function watchTeam(k){
  TC.t[k] = TC.t[k] || {};
  ['s', 'st'].forEach(p => {
    const r = R(`rooms/${TC.room}/t/${k}/${p}`); r._k = k; TC.refs.push(r);
    r.on('value', s => { TC.t[k][p] = s.val(); drawTeacher(); });
  });
}
// 모둠 화면 미리보기: 친구들 위치(p)를 받아 작은 지도로 그림. 켰을 때만 받음(데이터 아끼기)
function watchPos(k){
  const r = R(`rooms/${TC.room}/t/${k}/p`); r._pk = k; TC.refs.push(r);
  r.on('value', s => { TC.pos[k] = s.val() || {}; });
}
function setMini(on){
  TC.mini = on; localStorage.pp_tmini = on ? '1' : '0';
  if(on){ for(let k = 1; k <= (TC.info ? TC.info.teams : 0); k++) if(!TC.refs.some(r => r._pk === k)) watchPos(k); }
  else { TC.refs.filter(r => r._pk).forEach(r => r.off()); TC.refs = TC.refs.filter(r => !r._pk); TC.pos = {}; TC.big = 0; }
  drawTeacher();
}
const miniCache = {};
function miniLevel(stage){
  if(miniCache[stage]) return miniCache[stage];
  const L = LV[stage]; if(!L) return null;
  const lv = parseLevel(L), S = 10, th = THEMES[L.th || L.diff] || THEMES['중'];
  const c = document.createElement('canvas'); c.width = lv.W * S; c.height = lv.H * S;
  const g = c.getContext('2d');
  for(let y = 0; y < lv.H; y++) for(let x = 0; x < lv.W; x++){
    const k = lv.kind[y*lv.W + x], px = x*S, py = y*S;
    if(k === 1){ g.fillStyle = th.soil; g.fillRect(px, py, S, S); if(y === 0 || lv.kind[(y-1)*lv.W + x] !== 1){ g.fillStyle = th.top; g.fillRect(px, py, S, 3); } }
    else if(k === 2 || k === 9 || k === 13){ g.fillStyle = '#8a929c'; g.beginPath(); const up = k !== 9; g.moveTo(px, up ? py + S : py); g.lineTo(px + S/2, up ? py + 3 : py + S - 3); g.lineTo(px + S, up ? py + S : py); g.fill(); }
    else if(k === 5){ g.fillStyle = '#bfe9ff'; g.fillRect(px, py, S, S); }
    else if(k === 6){ g.fillStyle = '#d9b27a'; g.fillRect(px, py, S, S/2); }
    else if(k === 7 || k === 8){ g.fillStyle = '#555c66'; g.fillRect(px, py, S, S); }
    else if(k === 11){ g.fillStyle = 'rgba(166,108,255,.75)'; g.fillRect(px, py, S, S); }
    else if(k === 15){ g.fillStyle = 'rgba(255,150,60,.6)'; g.fillRect(px + 3, py, S - 6, S); }
    else if(k === 3 || k === 4 || k === 12){ g.fillStyle = 'rgba(233,180,76,.55)'; g.fillRect(px, py, S, S); }
    else if(k === 14){ g.fillStyle = '#e5484d'; g.fillRect(px + 2, py + 2, S - 4, S - 4); }
  }
  return miniCache[stage] = {lv, c, S};
}
function drawMinis(){
  if(!TC.mini) return;
  document.querySelectorAll('#teacher canvas.tMini').forEach(cv => {
    const k = +cv.dataset.k, tk = TC.t[k] || {}, st = tk.st || {}, ML = miniLevel(st.stage);
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    g.fillStyle = '#bfe6ff'; g.fillRect(0, 0, W, H);
    if(!ML || st.done){ g.fillStyle = '#1f2340'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText(st.done ? '🎉 모두 클리어!' : '기다리는 중', W/2, H/2); return; }
    const {lv, c, S} = ML, z = H / (lv.H * S), slots = tk.s || {}, pos = TC.pos[k] || {}, who = {};
    Object.keys(slots).forEach(sk => { const v = slots[sk]; if(v && v.id) who[v.id] = {slot: +sk, char: v.char, n: v.n}; });
    const ps = Object.keys(pos).map(id => { const a = String(pos[id]).split(','); return {id, x: +a[1], y: +a[2], f: +a[3], w: who[id]}; }).filter(P => P.w && isFinite(P.x));
    const viewW = W / z, cx = ps.length ? ps.reduce((s, P) => s + P.x, 0) / ps.length * S / T : lv.spawn.x * S;
    const vx = Math.max(0, Math.min(lv.W * S - viewW, cx - viewW / 2));
    g.save(); g.scale(z, z); g.translate(-vx, 0);
    g.drawImage(c, 0, 0);
    const sc = S / T;
    if(lv.door){ const d = lv.door; g.fillStyle = st.open ? '#4cc764' : '#8d5a3b'; g.fillRect(d.x*sc, d.y*sc, d.w*sc, d.h*sc); g.strokeStyle = '#1f2340'; g.lineWidth = 1; g.strokeRect(d.x*sc, d.y*sc, d.w*sc, d.h*sc); }
    g.font = `${Math.round(S * 1.4)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if(lv.key && !st.key && !st.open) g.fillText('🔑', (lv.key.x + 10) * sc, (lv.key.y + 10) * sc);
    ps.forEach(P => {
      const im = CHAR_IMAGES[validChar(P.w.char, P.w.slot % CHAR_NAMES.length)], px = (P.x + PW/2) * sc, py = (P.y + PH) * sc, sz = S * 1.9;
      if(st.in && st.in[P.id]) g.globalAlpha = .35;
      if(im && im.complete && im.naturalWidth){ g.save(); g.translate(px, py); if(P.f < 0) g.scale(-1, 1); g.drawImage(im, -sz/2, -sz, sz, sz); g.restore(); }
      else { g.fillStyle = COLORS[P.w.slot % COLORS.length].c; g.beginPath(); g.arc(px, py - S*.7, S*.7, 0, Math.PI*2); g.fill(); }
      g.globalAlpha = 1;
      g.fillStyle = COLORS[P.w.slot % COLORS.length].c; g.strokeStyle = '#1f2340'; g.lineWidth = 1;
      g.beginPath(); g.arc(px, py - sz - S*.5, S*.55, 0, Math.PI*2); g.fill(); g.stroke();
      g.fillStyle = '#1f2340'; g.font = `bold ${Math.round(S*.8)}px sans-serif`; g.fillText(P.w.slot + 1, px, py - sz - S*.45);
      if(st.key === P.id){ g.font = `${Math.round(S * 1.2)}px sans-serif`; g.fillText('🔑', px + S, py - sz); }
    });
    g.restore();
  });
}
setInterval(drawMinis, 150);
// 선생님: 지금 맵에서 몇 분째인지 · 5분 넘으면 카드가 깜빡여 '도움 필요?' 알려 줌
function tickTimes(){
  document.querySelectorAll('#teacher .tTime').forEach(el => {
    const m = Math.floor((now() - +el.dataset.t0) / 60000), card = el.closest('.tCard');
    el.textContent = `⏱ ${m < 1 ? '1분 안' : m + '분째'}`;
    if(card) card.classList.toggle('tStuck', m >= 5);
  });
}
setInterval(tickTimes, 5000);
setInterval(() => {                    // 모둠 멈춤 남은 초 · 다 되면 버튼 되돌림
  let redraw = false;
  document.querySelectorAll('#teacher .pzLeft').forEach(el => { const l = Math.ceil((+el.dataset.pu - now()) / 1000); if(l <= 0) redraw = true; else el.textContent = l + '초'; });
  if(redraw && TC.info) drawTeacher();
}, 1000);
function studentUrl(){ return location.origin + location.pathname + '?room=' + TC.room; }
function drawTeacher(){
  const I = TC.info; if(!I) return;
  showOnly('#teacher');
  const c = course(I.course || '본편');
  const state = I.state;
  $('#teacher').innerHTML = `<div class="tv">
    <div class="tvHead">
      <div class="code"><small>방 번호</small><b>${esc(TC.room)}</b></div>
      <div class="url">${esc(studentUrl())}</div>
      <div id="qrSmall" class="qr" title="크게 보기"></div>
      <div class="tvBtns">
        ${state === 'lobby' ? '<button class="go" id="tStart">▶ 시작</button>' : ''}
        ${state === 'play' ? `<button class="go ${I.pause ? '' : 'ghost'}" id="tPause">${I.pause ? '▶ 다시 시작' : '⏸ 잠깐 멈춤'}</button><button class="go ghost" id="tEnd">⏹ 끝내기</button>` : ''}<button class="go ${I.lite ? '' : 'ghost'}" id="tLite">${I.lite ? '✨ 효과 다시 켜기' : '✨ 효과 끄기(가볍게)'}</button>
        ${state === 'end' ? '<button class="go ghost" id="tBack">↩ 다시 진행</button>' : ''}
        ${state === 'play' ? '<button class="go ghost" id="tHintAll">💡 모두 공략 열기</button>' : ''}
        ${state === 'play' ? '<button class="go ghost" id="tSkipAll">⏭ 모두 다음 맵</button>' : ''}
        <button class="go ghost" id="tTicket" title="모든 모둠에 스킵권 1장씩 더 주기">🎟 스킵권 ${I.skips || 0}장 · 모두 +1</button>
        <button class="go ghost" id="tHof">🏆 명예의 전당</button>
        ${state === 'play' ? `<button class="go ${TC.mini ? '' : 'ghost'}" id="tMini">👀 모둠 화면 ${TC.mini ? '끄기' : '보기'}</button>` : ''}
        <select id="tHintLive" title="공략이 저절로 열리는 때">${HINT_OPTS.map(([v, t]) => `<option value="${v}"${v === (I.hint == null ? 0 : I.hint) ? ' selected' : ''}>💡 ${t}</option>`).join('')}</select>
        <button class="go ghost" id="tNew">🆕 새 방</button>
      </div>
    </div>
    ${state === 'end' ? `<div class="endTv"><div class="big">🏁 최종 순위</div>${rankingHtml(I, TC.t, 0)}</div>` : ''}
    <div class="tGrid">${Array.from({length: I.teams}, (_, i) => i + 1).map(k => {
      const tk = TC.t[k] || {}, st = tk.st || {}, mem = Object.keys(tk.s || {}).filter(sk => tk.s[sk] && tk.s[sk].id && !(isGhost(tk.s[sk]) && now() - ghostAt(tk.s[sk]) > 90000)).sort((a, b) => a - b).map(sk => ({slot: +sk, n: tk.s[sk].n, id: tk.s[sk].id, off: isGhost(tk.s[sk])}));
      const idx = c.indexOf(st.stage), L = LV[st.stage];
      const where = state === 'lobby' ? '기다리는 중' : st.done ? '🎉 모두 클리어!' : L ? `<b>${stepName(st.stage, I.course || '본편')}</b>${L.diff === '프롤로그' ? '' : '/' + (L.diff === '본편' ? bonN(I.course || '본편') : c.filter(j => LV[j].diff === L.diff).length)} · ${esc(L.name)}` : '-';
      const inN = Object.keys(st.in || {}).length;
      return `<div class="tCard${TC.mini && TC.big === k ? ' tBig' : ''}" style="--c:${TEAM_COL[(k-1) % TEAM_COL.length]}">
        <div class="tTop"><b>${k}모둠</b><span>${mem.length}명</span></div>
        <div class="tMem">${mem.map(m => `<span class="chip" data-mv="${esc(m.id)}" data-from="${k}" title="누르면 다른 모둠으로 옮기기" style="cursor:pointer;--c:${COLORS[m.slot % COLORS.length].c}${m.off ? ';opacity:.45' : ''}">${m.off ? '📡 ' : ''}${m.slot + 1} ${esc(m.n)}</span>`).join('') || '<span class="sub">아직 없음</span>'}</div>
        ${TC.mini && state === 'play' ? `<canvas class="tMini" data-k="${k}" width="${TC.big === k ? 720 : 300}" height="${TC.big === k ? 408 : 170}" title="누르면 크게·작게"></canvas>` : ''}
        <div class="tWhere">${where}</div>
        <div class="tMeta">💥 ${st.deaths || 0} · 🎟 ${skipLeft(st, I.skips)}장${state === 'play' ? ` <button class="mini" data-tb="${k}" title="이 모둠에 스킵권 1장 더">+1</button>` : ''}${st.key ? ' · 🔑' : ''}${st.open ? ` · 🚪 ${inN}/${mem.length}` : ''}${state === 'play' && !st.done && st.t0 ? ` · <span class="tTime" data-t0="${st.t0}"></span>` : ''}</div>
        ${state === 'play' && !st.done ? `<button class="mini" data-pz="${k}">${st.pu === true || (st.pu && now() < st.pu) ? `▶ 멈춤 풀기${st.pu === true ? '' : ' (<span class="pzLeft" data-pu="' + st.pu + '"></span>)'}` : '⏸ 멈춤'}</button> <button class="mini" data-skip="${k}">⏭ 다음 맵</button> ${st.hu === st.stage ? '<span class="sub">💡 공략 열림</span>' : `<button class="mini" data-hint="${k}">💡 공략 열기</button>`}` : ''}
      </div>`;
    }).join('')}</div></div>`;
  const q = $('#qrSmall');
  try{
    const qr = qrcode(0, 'M'); qr.addData(studentUrl()); qr.make();
    q.innerHTML = qr.createImgTag(3, 4);
  }catch(e){ q.textContent = 'QR'; }
  q.onclick = () => {
    const big = $('#qrBig');
    let img = '';
    try{ const qr = qrcode(0, 'M'); qr.addData(studentUrl()); qr.make(); img = qr.createImgTag(10, 8); }catch(e){}
    big.innerHTML = `<div>${img}<div class="bigCode">방 번호 <b>${esc(TC.room)}</b></div><div class="url">${esc(studentUrl())}</div></div>`;
    big.hidden = false; big.onclick = () => big.hidden = true;
  };
  const on = (id, fn) => { const b = $(id); if(b) b.onclick = fn; };
  on('#tStart', teacherStart);
  on('#tPause', () => R(`rooms/${TC.room}/info/pause`).set(I.pause ? null : true));
  on('#tLite', () => R(`rooms/${TC.room}/info/lite`).set(I.lite ? null : true));
  on('#tEnd', () => { if(confirm('수업을 끝내고 순위를 보여 줄까요?')) R(`rooms/${TC.room}/info`).update({state: 'end', pause: null}); });
  on('#tBack', () => R(`rooms/${TC.room}/info/state`).set('play'));
  on('#tNew', () => { localStorage.removeItem('pp_troom'); TC.refs.forEach(r => r.off()); TC.refs = []; teacherHome(); });
  $('#teacher').querySelectorAll('[data-skip]').forEach(b => b.onclick = () => teacherSkip(+b.dataset.skip));
  $('#teacher').querySelectorAll('[data-pz]').forEach(b => b.onclick = () => teacherPause(+b.dataset.pz));
  $('#teacher').querySelectorAll('[data-mv]').forEach(b => b.onclick = () => teacherMove(b.dataset.mv, +b.dataset.from, b.textContent.trim()));
  $('#teacher').querySelectorAll('[data-tb]').forEach(b => b.onclick = () => R(`rooms/${TC.room}/t/${b.dataset.tb}/st/tb`).transaction(v => (v || 0) + 1));
  on('#tTicket', () => R(`rooms/${TC.room}/info/skips`).transaction(v => (v || 0) + 1));
  $('#teacher').querySelectorAll('[data-hint]').forEach(b => b.onclick = () => teacherHint(+b.dataset.hint));
  on('#tHintAll', () => { for(let k = 1; k <= I.teams; k++) teacherHint(k); });
  on('#tSkipAll', () => { if(confirm('모든 모둠을 다음 맵으로 넘길까요?')) for(let k = 1; k <= I.teams; k++) if(!(TC.t[k] && TC.t[k].st && TC.t[k].st.done)) teacherSkip(k); });
  on('#tHof', () => hofShow(true));
  on('#tMini', () => setMini(!TC.mini));
  $('#teacher').querySelectorAll('canvas.tMini').forEach(cv => cv.onclick = () => { TC.big = TC.big === +cv.dataset.k ? 0 : +cv.dataset.k; drawTeacher(); });
  drawMinis(); tickTimes();
  const hl = $('#tHintLive'); if(hl) hl.onchange = () => R(`rooms/${TC.room}/info/hint`).set(+hl.value);
}
async function teacherStart(){
  const I = TC.info, up = {};
  for(let k = 1; k <= I.teams; k++) up[`t/${k}/st`] = {stage: course(I.course || '본편')[0], run: 1, t0: now(), deaths: 0};
  up['info/state'] = 'play'; up['info/started'] = TS();
  await R(`rooms/${TC.room}`).update(up);
}
// ───────── 스킵권: 모둠마다 몇 장(선생님이 방 만들 때 정하고, 게임 중에도 더 줄 수 있음) ─────────
const skipLeft = (st, skips) => Math.max(0, (skips || 0) + ((st && st.tb) || 0) - ((st && st.tk) || 0));
function updateSkipBtn(){
  const b = $('#btnSkip'); if(!b) return;
  const n = G.mode === 'class' ? skipLeft(G.st, G.skips) : 0;
  b.hidden = !(G.mode === 'class' && (G.skips || (G.st && G.st.tb)) && !G.done);
  b.textContent = `⏭ 스킵권 ${n}장`; b.disabled = n <= 0; b.classList.toggle('locked', n <= 0);
}
function useSkip(){
  if(G.mode !== 'class' || G.done) return;
  const n = skipLeft(G.st, G.skips);
  if(n <= 0) return toast('스킵권이 없어요');
  if(!confirm(`스킵권을 써서 이 맵을 건너뛸까요? (남은 스킵권 ${n}장 → ${n - 1}장)\n모둠 친구 모두 다음 맵으로 가요.`)) return;
  const seen = G.stage, me = rankList().find(r => r.id === MYID) || {};
  R(`rooms/${G.room}/t/${G.team}/st`).transaction(cur => {
    if(!cur || cur.done || cur.stage !== seen || skipLeft(cur, G.skips) <= 0) return;   // 친구가 먼저 눌렀으면 한 번만
    const nx = nextStage(cur.stage, G.courseDiff), t = now();
    cur.tk = (cur.tk || 0) + 1;
    if(nx == null){ cur.done = t; return cur; }
    cur.stage = nx; cur.run = (cur.run || 0) + 1; cur.why = 'ticket'; cur.tkBy = me.n || ''; cur.t0 = t; cur.key = null; cur.open = null; cur.in = null; cur.br = null;
    return cur;
  });
}
function teacherHint(k){              // 이 모둠의 지금 맵 공략을 바로 열어 줌
  const st = (TC.t[k] || {}).st;
  if(!st || st.done || st.stage == null) return;
  R(`rooms/${TC.room}/t/${k}/st/hu`).set(st.stage);
}
async function teacherMove(id, from, label){
  const v = prompt(`${label} 학생을 몇 모둠으로 옮길까요? (1~${TC.info.teams})`, '');
  const k = parseInt(v, 10); if(!k || k < 1 || k > TC.info.teams || k === from) return;
  const s = (TC.t[from] && TC.t[from].s) || {}, sk = Object.keys(s).find(x => s[x] && s[x].id === id), n = sk != null ? s[sk].n : '';
  const up = {};
  up[`lock/${id}`] = k;
  if(n) up[`lockN/${nameKey(n)}`] = {t: k, id};
  if(sk != null && isGhost(s[sk])){ up[`t/${from}/s/${sk}`] = null; up[`t/${from}/p/${id}`] = null; }   // 끊긴 학생은 자리만 비워 둠(돌아오면 새 모둠으로)
  await R(`rooms/${TC.room}`).update(up);
}
// ───────── 모둠별 일시정지(2026-12-22): st.pu = 풀리는 시각(서버 시계) 또는 true(선생님이 풀 때까지) ─────────
function pauseTick(){
  const pu = G.mode === 'class' && G.st && G.st.pu, team = pu === true || (pu && now() < pu);
  G.paused = !!G.infoPause || !!team;
  const box = $('#pauseBox'); if(!box) return;
  box.hidden = !G.paused; if(!G.paused) return;
  const txt = G.infoPause ? '⏸ 선생님이 잠깐 멈췄어요' : pu === true ? '⏸ 선생님이 우리 모둠을 멈췄어요' : `⏸ 우리 모둠 ${Math.ceil((pu - now()) / 1000)}초 멈춤`;
  const b = box.querySelector('.big'); if(b && b.textContent !== txt) b.textContent = txt;
}
setInterval(pauseTick, 250);
function teacherPause(k){
  const st = (TC.t[k] || {}).st; if(!st) return;
  const pu = st.pu, on = pu === true || (pu && now() < pu);
  if(on) return R(`rooms/${TC.room}/t/${k}/st/pu`).remove();
  const v = prompt(`${k}모둠을 몇 초 멈출까요? (비우면 다시 누를 때까지)`, '30');
  if(v === null) return;
  const n = parseInt(v, 10);
  R(`rooms/${TC.room}/t/${k}/st/pu`).set(n > 0 ? now() + n * 1000 : true);
}
function teacherSkip(k){
  R(`rooms/${TC.room}/t/${k}/st`).transaction(cur => {
    if(!cur) return;
    const n = nextStage(cur.stage, TC.info.course || '본편'), t = now();
    if(n == null){ cur.done = t; return cur; }
    cur.stage = n; cur.run = (cur.run || 0) + 1; cur.why = 'skip'; cur.t0 = t; cur.key = null; cur.open = null; cur.in = null; cur.br = null;
    return cur;
  });
}
async function cleanRooms(){
  if(!confirm('지난 수업 방과 하루 지난 친구방을 모두 지울까요?')) return;
  msg('지우는 중…');
  try{
    const idx = (await R('index').once('value')).val() || {};
    const t = now(), up = {};
    Object.keys(idx).forEach(code => {
      const friend = code[0] === 'F';
      if(!friend || t - (idx[code] || 0) > 864e5){ up['rooms/' + code] = null; up['index/' + code] = null; }
    });
    if(Object.keys(up).length) await R('').update(up);
    localStorage.removeItem('pp_troom');
    msg(`지웠어요 (${Object.keys(up).length / 2}개 방)`);
    setTimeout(teacherHome, 900);
  }catch(e){ msg('지우지 못했어요: ' + e.message); }
}

// ───────── 시작 ─────────
function boot(){
  $('#btnHint').onclick = toggleHint;
  $('#btnSkip').onclick = useSkip;
  $('#btnReset').onclick = () => {
    const b = $('#btnReset');
    if(b.dataset.arm){ restart(); b.dataset.arm = ''; b.textContent = '↺ 다시'; return; }
    b.dataset.arm = '1'; b.textContent = '정말 다시?';
    setTimeout(() => { b.dataset.arm = ''; b.textContent = '↺ 다시'; }, 2000);
  };
  $('#btnPick').onclick = openPicker;
  $('#btnInvite').onclick = showInvite;
  $('#btnExit').onclick = () => { if(G.mode === 'solo') location.href = location.pathname + '?play'; else leaveRoom(); };
  setupTouch();
  if(Q.has('teacher')) return teacherHome();
  if(Q.has('play')) return homePlay();
  if(Q.get('team') && Q.get('name')){
    localStorage.pp_name = Q.get('name').trim().slice(0, 8);
    if(localStorage.pp_char == null) localStorage.pp_char = chosenChar = validChar(Math.floor(Math.random() * CHAR_NAMES.length));
  }
  homeClass();
  if(Q.get('room') && localStorage.pp_name && !Q.has('edit')) findRoom();
  if(Q.has('edit')){ msg('이름을 고치고 들어가기 → 모둠을 다시 골라요'); const n = $('#inName'); n && n.focus(); n && n.select(); }
}
window.PP = {G, TC, B: () => B, LV, parseLevel, startSolo, KEYS, spr, me: MYID, tick, boxInTiles};
boot();
