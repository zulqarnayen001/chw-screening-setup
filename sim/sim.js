/* Guided (Try) and scored (Do) practice for the practice copy. Wording follows the client's own walkthrough.
   The platform copy sits in a window on the left. The coach card (Try) or task card (Do) sits on the right.
   One step asks for one thing in one place: "Do this in Unite Us" or "Answer here". */
(function () {
  'use strict';
  const A = window.App, $ = (s) => document.querySelector(s);
  const q = new URLSearchParams(location.search);
  const MODE = q.get('mode') || 'try';
  const stage = $('#stage'), hud = $('#hud');
  const PASS = 90, W = 1350, MINH = 600, MAXH = 820;
  const EMBED = window.parent !== window, MUTE = q.get('mute') === '1';
  const PH = ['Find the member', 'Save the record', 'Check the profile', 'Open the screening', 'Call'];
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const IC = {
    on: svg('M3 9v6h4l5 4V5L7 9H3zm13.500 3a4.500 4.500 0 0 0-2.500-4v8a4.500 4.500 0 0 0 2.500-4zM14 3.200v2.100a7 7 0 0 1 0 13.400v2.100a9 9 0 0 0 0-17.600z'),
    off: svg('M3 9v6h4l5 4V5L7 9H3zm13.600-.700-1.400 1.400 2.300 2.300-2.300 2.300 1.400 1.400 2.300-2.300 2.300 2.300 1.400-1.400-2.300-2.300 2.300-2.300-1.400-1.400-2.300 2.300z'),
    replay: svg('M12 5V1.500L7 6l5 4.500V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z'),
    left: svg('M10 5l1.400 1.400L6.800 11H21v2H6.800l4.600 4.600L10 19l-7-7z'),
    down: svg('M19 10l-1.400-1.400L13 13.200V3h-2v10.200L6.400 8.600 5 10l7 7z'),
    task: svg('M9 2h6a1 1 0 0 1 1 1v1h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2V3a1 1 0 0 1 1-1zm1 2v2h4V4zM7 10v2h10v-2zm0 4v2h7v-2z'),
    phone: svg('M6.600 10.800a15.100 15.100 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.250 11.400 11.400 0 0 0 3.600.570 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1 11.400 11.400 0 0 0 .570 3.600 1 1 0 0 1-.250 1z')
  };
  const el = (cls, html) => { const e = document.createElement('div'); e.className = cls; if (html) e.innerHTML = html; return e; };

  /* ---------- layout: the stage is 1350 wide and as tall as the frame allows, so it fills a laptop screen without scrolling the page ---------- */
  function fit() {
    const f = document.getElementById('fit'), vw = f.clientWidth, vh = f.clientHeight;      // the frame itself: a phone can report a wider window than it shows
    const k = Math.min(vw / W, vh / MINH), H = Math.max(MINH, Math.min(MAXH, vh / k));
    stage.style.width = W + 'px'; stage.style.height = Math.round(H) + 'px'; stage.style.transform = `scale(${k}) translate(-50%, -50%)`;
  }
  const scale = () => stage.getBoundingClientRect().width / W;
  function rectOf(e) { const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(), k = scale(); return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k }; }
  function viewOf() { const c = $('#content'); return c ? rectOf(c) : { x: 10, y: 136, w: 980, h: 460 }; }

  /* ---------- highlight rings, the scroll hint and the wrong-click marker ---------- */
  let rings = [], chip = null, watch = null, lastClick = null;
  const ringEls = [];
  const setRings = (list) => { rings = list || []; };
  function tick() {
    if (!chip) { chip = el('chip'); hud.appendChild(chip); }
    while (ringEls.length < rings.length) { const e = el('ring', '<span class="tg"></span>'); hud.appendChild(e); ringEls.push(e); }
    let dir = '';
    ringEls.forEach((e, i) => {
      const r0 = rings[i], t = r0 ? $(r0.sel) : null; let vis = false;
      if (t) {
        const r = rectOf(t), v = viewOf(), inNav = !t.closest('#content');
        if (inNav || (r.y + r.h > v.y + 6 && r.y < v.y + v.h - 6)) {
          vis = true;
          const top = inNav ? r.y : Math.max(r.y, v.y), bot = inNav ? r.y + r.h : Math.min(r.y + r.h, v.y + v.h);
          Object.assign(e.style, { left: r.x - 6 + 'px', top: top - 6 + 'px', width: r.w + 12 + 'px', height: bot - top + 12 + 'px' });
          const tg = e.firstChild, txt = r0.tag || '';
          if (tg.textContent !== txt) tg.textContent = txt;
          tg.style.display = txt ? 'block' : 'none'; tg.className = 'tg ' + (r0.pos || (!inNav && top - 38 < v.y ? 'below' : ''));
        } else if (!dir) dir = r.y >= v.y + v.h - 6 ? 'down' : 'up';
      }
      e.style.display = vis ? 'block' : 'none';
    });
    chip.style.display = dir ? 'flex' : 'none';
    if (dir) { const c = viewOf(); if (chip.dataset.d !== dir) { chip.dataset.d = dir; chip.className = 'chip ' + dir; chip.innerHTML = `<span>${dir === 'down' ? 'Scroll down ↓' : 'Scroll up ↑'}</span>`; } Object.assign(chip.style, { left: c.x + 'px', width: c.w - 10 + 'px', top: (dir === 'down' ? c.y + c.h - 84 : c.y) + 'px' }); }
    if (watch) watch();
    requestAnimationFrame(tick);
  }
  stage.addEventListener('pointerdown', (e) => { const s = stage.getBoundingClientRect(), k = scale(); lastClick = { x: (e.clientX - s.left) / k, y: (e.clientY - s.top) / k, t: Date.now() }; }, true);
  function missAt() { if (!lastClick || Date.now() - lastClick.t > 600 || lastClick.x > 992) return; const m = el('missdot'); m.style.left = lastClick.x + 'px'; m.style.top = lastClick.y + 'px'; hud.appendChild(m); setTimeout(() => m.remove(), 800); }
  function pulse(card, n) { card.classList.remove('pulse', 'pulse2'); void card.offsetWidth; card.classList.add(n === 2 ? 'pulse2' : 'pulse'); }

  /* ---------- the coach's voice: one clip at a time, never queued, text always on the card ---------- */
  const Voice = (() => {
    let on = true; try { on = localStorage.getItem('uuSound') !== 'off'; } catch (e) { /* private mode */ }
    let cur = null, last = ''; const played = {}, warm = {};
    function stop() { const a = cur; cur = null; if (!a) return; let v = a.volume; const t = setInterval(() => { v -= 0.25; if (v <= 0) { clearInterval(t); a.pause(); } else a.volume = v; }, 25); }
    function say(id, o) {
      if (!id) return; o = o || {}; last = id;
      if (o.once && played[id]) return stop();
      played[id] = 1; stop();
      if (!on || MUTE) return;
      const a = new Audio('audio/' + id + '.mp3'); cur = a; const p = a.play(); if (p && p.catch) p.catch(() => {});
    }
    return { say, stop, get on() { return on; }, get last() { return last; },
      warm(id) { if (id && !warm[id] && on && !MUTE) { warm[id] = new Audio('audio/' + id + '.mp3'); warm[id].preload = 'auto'; } },
      replay() { if (last) { played[last] = 0; say(last); } },
      set(v) { on = v; try { localStorage.setItem('uuSound', v ? 'on' : 'off'); } catch (e) { /* private mode */ } if (!v) stop(); } };
  })();
  function ringback() {                     // two seconds of a soft ringing tone for the call beat
    if (!Voice.on || MUTE) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext, c = new C(), g = c.createGain(); g.connect(c.destination);
      g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.07, c.currentTime + 0.05); g.gain.setValueAtTime(0.07, c.currentTime + 1.9); g.gain.linearRampToValueAtTime(0, c.currentTime + 2.0);
      [440, 480].forEach((f) => { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(); o.stop(c.currentTime + 2.05); });
      setTimeout(() => c.close(), 2400);
    } catch (e) { /* no audio */ }
  }

  let actx = null, blipAt = 0;
  function blip(good) {                     // a soft two-note chime for a first-try check, one low note for a miss
    if (!Voice.on || MUTE || Date.now() - blipAt < 220) return; blipAt = Date.now();
    try {
      const C = window.AudioContext || window.webkitAudioContext; actx = actx || new C(); if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime;
      (good ? [[660, 0], [880, 0.09]] : [[233, 0]]).forEach(([f, d]) => {
        const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(0.055, t + d + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d + (good ? 0.24 : 0.3));
        o.connect(g); g.connect(actx.destination); o.start(t + d); o.stop(t + d + 0.34);
      });
    } catch (e) { /* no audio */ }
  }

  /* ---------- shared pieces ---------- */
  function listCard(m, id, short) {      // short: the name is in the header, so only the two details to compare
    const row = (k, label, v) => `<tr data-k="${k}"><td>${label}</td><td class="v">${v}<i>✓</i></td></tr>`;
    return `<div class="lcard"><div class="lc-h"><img src="img/${id}.jpg" alt=""><div><span>From your list</span><b>${m.first} ${m.last}</b></div></div>
      <table>${short ? '' : row('first', 'First name', m.first) + row('last', 'Last name', m.last)}${row('dob', 'Date of birth', m.dob)}${row('phone', 'Phone', m.phone)}</table></div>`;
  }
  function overlay(html) { const o = el('ov', `<div class="box" role="dialog" aria-modal="true">${html}</div>`); stage.appendChild(o); const b = o.querySelector('button'); if (b) b.focus({ preventScroll: true }); return o; }      // a long result list opens at the top, on the score
  const canFs = !!(document.documentElement.requestFullscreen && document.fullscreenEnabled !== false);
  const goFs = () => { try { const p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* not allowed */ } };
  function bar(title, scored) {      // scored: the stage names would give the order away, so the bar shows the live score instead
    $('#bar').innerHTML = `<span class="t">${title}</span>${scored ? `<div class="sc" id="sc" role="img"><span class="sc-l">First-try score</span><div class="pips">${'<i></i>'.repeat(10)}</div><span class="sc-n"><b id="scN">0</b> / 100</span><span class="sc-p" id="scP"></span></div>` : `<div class="ph">${PH.map((p) => `<span>${p}</span>`).join('')}</div>`}
      <button id="bRestart" title="Start this practice again">Restart</button>${canFs ? '<button id="bFull">Full screen</button>' : ''}`;
    $('#bRestart').onclick = () => location.reload();
    const f = $('#bFull'); if (!f) return;
    f.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else goFs(); };
    document.addEventListener('fullscreenchange', () => { f.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
  }
  function setPhase(on) { document.querySelectorAll('#bar .ph span').forEach((s, i) => { s.className = i < on ? 'done' : i === on ? 'on' : ''; }); }
  const report = (data) => { try { window.parent.postMessage(Object.assign({ source: 'uu-practice' }, data), '*'); } catch (e) { /* standalone */ } };
  const soundBtn = (plain) => `<button class="c-ic ${Voice.on ? '' : 'off'}" id="cSound" aria-pressed="${Voice.on}" aria-label="${plain ? 'Sound' : 'Coach voice'}" title="${plain ? (Voice.on ? 'Turn the sound off' : 'Turn the sound on') : (Voice.on ? 'Turn my voice off' : 'Turn my voice on')}">${Voice.on ? IC.on : IC.off}</button>`;
  function wireSound(card) {
    card.querySelector('#cSound').onclick = () => { Voice.set(!Voice.on); const b = card.querySelector('#cSound'); b.outerHTML = soundBtn(); wireSound(card); if (Voice.on) Voice.replay(); card.querySelector('#cSound').focus(); };
    const r = card.querySelector('#cReplay'); if (r) r.onclick = () => { if (!Voice.on) { Voice.set(true); card.querySelector('#cSound').outerHTML = soundBtn(); wireSound(card); } Voice.replay(); };
  }
  const startBtns = () => `<div class="btns"><button class="go" id="start">Start</button>${canFs ? '<button class="go alt" id="startFs">Start in full screen</button>' : ''}</div>`;
  function wireStart(o, fn) { const run = (fs) => { if (fs) goFs(); o.remove(); report({ mode: MODE, started: true }); fn(); }; o.querySelector('#start').onclick = () => run(false); const f = o.querySelector('#startFs'); if (f) f.onclick = () => run(true); }

  /* =====================  TRY: guided, with the coach  ===================== */
  function runTry() {
    A.setMember('rosa'); const m = A.member, n = m.first;
    const S = [
      { id: 'plus', ph: 0, kind: 'do', exp: 'plus', act: 'Click the plus sign at the top right.', why: 'Every new screening starts there.', say: 't_plus' },
      { id: 'menu', ph: 0, kind: 'do', exp: 'menu:screening', act: 'Choose New Screening.', why: 'The other three start a referral, a client record or a task.', say: 't_menu' },
      { id: 'enter', ph: 0, kind: 'do', exp: null, act: `Type ${n}'s first name, last name and date of birth.`, why: 'Copy them exactly as they are on your list. Every field with a red asterisk is required.', list: 1, say: 't_enter' },
      { id: 'search', ph: 0, kind: 'do', exp: 'search', act: 'Click Search Our Records.', why: `If ${n} is already in the system, her record comes up.`, list: 1, say: 't_search' },
      { id: 'match', ph: 0, kind: 'ask', read: [['#recDob', 'Compare with your list', 'right'], ['#recPhone']], ask: `Is this your ${n}?`, why: 'One record came up. Before you use it, compare its date of birth and phone number with your list.', list: 1,
        opts: [['yes', 'Yes, it matches'], ['no', 'No, it\'s someone else']], ok: 'yes', say: 't_match', sayGood: 't_match_good', sayBad: 't_match_bad',
        good: 'Right. The date of birth and the phone number both match.', bad: 'Have another look. The date of birth and the phone number on the record are the same as on your list, so this is her.' },
      { id: 'use', ph: 0, kind: 'do', exp: 'use', act: 'Click Use This Record.', why: 'It\'s at the bottom of the record.', say: 't_use' },
      { id: 'save', ph: 1, kind: 'do', exp: 'save', act: 'Scroll to the bottom and click Save Client.', why: 'The state has already filled in this page, so you leave it as it is. In Unite Us, a member is called a client.', say: 't_save' },
      { id: 'skip', ph: 1, kind: 'do', exp: 'skip', act: 'Click Skip for now.', why: `You haven't spoken to ${n} yet, so there's no consent to record.`, say: 't_skip' },
      { id: 'profile', ph: 2, kind: 'do', exp: 'tab:profile', act: 'Open the Profile tab.', why: 'There are two things to check here before you call.', say: 't_profile' },
      { id: 'findEnh', ph: 2, kind: 'find', sel: '#secEnhanced', see: '#secEnhanced', act: 'Scroll down to Enhanced Populations.', why: 'It\'s under Personal Information. Once it\'s on your screen, I\'ll ask you about it.', say: 't_findenh' },
      { id: 'askEnh', ph: 2, kind: 'ask', read: [['#secEnhanced', 'Read this', 'in']], ask: `Is ${n} a standard or an enhanced member?`, why: 'An enhanced member would have an entry in this section. They have more complex needs, and the state has made them eligible for enhanced services.',
        opts: [['standard', 'Standard'], ['enhanced', 'Enhanced']], ok: 'standard', say: 't_askenh', sayGood: 't_askenh_good', sayBad: 't_askenh_bad',
        good: `Right. Nothing is listed, so ${n} is a standard member.`, bad: 'Have another look at the section. Nothing is listed there, and that means standard.' },
      { id: 'findIns', ph: 2, kind: 'find', sel: '#insCurrent', see: '#insEnd', room: 90, act: 'Scroll down to Insurance and find the current plan.', why: 'It\'s the one with the latest start date.', say: 't_findins' },
      { id: 'askIns', ph: 2, kind: 'ask', read: [['#insEnd', 'Read this', 'right']], ask: `Is ${n}'s coverage active?`, why: 'Read the current plan\'s End Date. You need active coverage to serve a member.',
        opts: [['active', 'Active'], ['inactive', 'Not active']], ok: 'active', say: 't_askins', sayGood: 't_askins_good', sayBad: 't_askins_bad',
        good: 'Right. An end date in the year 9999 means the plan has no end date, so her coverage is active.', bad: 'Look at the second plan, the one that started on 9/1/2025. Its end date is 12/31/9999, so the coverage is active. The first plan is an old one.' },
      { id: 'screenings', ph: 3, kind: 'do', exp: 'tab:screenings', act: 'Scroll back to the top and open the Screenings tab.', why: 'Both checks are done, so you can open the screening.', say: 't_screenings' },
      { id: 'add', ph: 3, kind: 'do', exp: 'addScreening', act: 'Click Add New Screening.', why: `This opens the social needs screening for ${n}.`, say: 't_add' },
      { id: 'accept', ph: 3, kind: 'do', exp: 'accept', act: 'Click Accept.', why: `This message belongs to the screening itself, and it's separate from the consent form you skipped. If you can't reach ${n}, you back out of the screening, and that cancels the consent.`, say: 't_accept' },
      { id: 'call', ph: 4, kind: 'call', act: 'The screening is open. All that\'s left is the call.', why: `${n}'s number is at the top of her page, and on your list.`, list: 1, say: 't_call' }
    ];
    const WRONG = {
      'menu:referral': ['That one starts a referral. For a screening, choose New Screening.', 's_referral'],
      'menu:client': ['That one only creates a client record. For a screening, choose New Screening.', 's_client'],
      'menu:task': ['That one creates a task. For a screening, choose New Screening.', 's_task'],
      createNew: [`${n} already has a record, and it matches your list. Use that one, so she doesn't end up with two.`, 's_createnew'],
      goBack: ['No need to go back. Nothing on this page needs changing.', 's_goback'],
      goForm: [`Not yet. That form is for consent ${n} has already given, and you haven't spoken to her. Choose Skip for now.`, 's_goform'],
      decline: [`For this task, click Accept. You can still back out of the screening if you can't reach ${n}.`, 's_decline']
    };
    const idx = (id) => S.findIndex((s) => s.id === id);
    const target = (s) => {
      const tab = A.st.tab;
      if (s.id === 'plus' || s.id === 'menu') return A.st.menu ? '#miScreening' : '#btnPlus';
      if (s.id === 'enter') { const f = A.st.f; return f.first.trim().toLowerCase() !== m.first.toLowerCase() ? '#inFirst' : f.last.trim().toLowerCase() !== m.last.toLowerCase() ? '#inLast' : '#inDob'; }
      if (s.kind === 'find') return tab === 'profile' ? s.sel : '#tab-profile';
      if (s.id === 'add') return tab === 'screenings' ? '#btnAddScreening' : '#tab-screenings';
      return { search: '#btnSearch', use: '#btnUse', save: '#btnSave', skip: '#lnkSkip', profile: '#tab-profile', screenings: '#tab-screenings', accept: tab === 'screenings' ? '#btnAccept' : '#tab-screenings' }[s.id];
    };
    let i = -1, slips = 0, answered = false, hint = false, t1 = 0, t2 = 0, seenAt = 0, stepAt = 0, done = false;

    const card = el('coach try', `<div class="c-head"><img src="img/maya.jpg" alt=""><div class="who"><b>Maya</b><span>Your coach</span></div>${soundBtn()}
      <button class="c-ic" id="cReplay" aria-label="Hear it again" title="Hear it again">${IC.replay}</button></div><div class="c-body" aria-live="polite"></div>`);
    hud.appendChild(card); wireSound(card);
    const body = card.querySelector('.c-body');
    const setFb = (msg, cls) => { const b = body.querySelector('.fbx'); if (b) b.innerHTML = msg ? `<div class="fb ${cls || ''}" role="status">${msg}</div>` : ''; };
    const setBtns = (html) => { const b = body.querySelector('.rowb'); if (b) b.innerHTML = html; };
    function ticks() {
      const f = A.st.f, ok = { first: f.first.trim().toLowerCase() === m.first.toLowerCase(), last: f.last.trim().toLowerCase() === m.last.toLowerCase(), dob: f.dob === m.dob };
      body.querySelectorAll('.lcard tr').forEach((r) => r.classList.toggle('ok', S[i].id === 'enter' && !!ok[r.dataset.k]));
      return ok.first && ok.last && ok.dob;
    }
    function draw() {
      const s = S[i]; setPhase(s.ph);
      const mode = s.kind === 'ask' ? `<p class="c-mode ans">${IC.down}Answer here</p>` : s.kind === 'call' ? `<p class="c-mode ans">${IC.down}Here, on this card</p>` : `<p class="c-mode app">${IC.left}Do this in Unite Us</p>`;
      const btns = s.kind === 'ask' ? s.opts.map((o) => `<button data-ans="${o[0]}">${o[1]}</button>`).join('') : s.kind === 'call' ? `<button class="pri full" data-call="1">${IC.phone}Call ${n}</button>` : '<button data-show="1">Show me where</button>';
      body.className = 'c-body'; void body.offsetWidth;
      body.innerHTML = `<p class="c-part">Part ${s.ph + 1} of 5 &middot; ${PH[s.ph]}</p>${mode}<h3 class="c-do">${s.ask || s.act}</h3><p class="c-why">${s.why || ''}</p>${s.list ? listCard(m, 'rosa') : ''}<div class="fbx"></div><div class="rowb">${btns}</div><p class="c-nudge" hidden>Stuck? Choose <b>Show me where</b> and I'll point to it.</p>`;
      body.classList.add('enter'); body.scrollTop = 0;
      if (s.list) ticks();
    }
    function arm() {
      clearTimeout(t1); clearTimeout(t2); const s = S[i]; if (!s || done || (s.kind !== 'do' && s.kind !== 'find')) return;
      t1 = setTimeout(() => { const b = body.querySelector('[data-show]'), p = body.querySelector('.c-nudge'); if (b) b.classList.add('nudge'); if (p) p.hidden = false; }, 14000);
      t2 = setTimeout(() => { hint = true; }, 34000);
    }
    function go(k, quiet) {
      clearTimeout(t1); clearTimeout(t2); i = k; answered = false; hint = false; seenAt = 0; stepAt = performance.now();
      if (i >= S.length) return finish();
      const s = S[i];
      if (A.st.askTel !== (s.kind === 'call')) { A.st.askTel = s.kind === 'call'; A.render(true); }
      draw(); pulse(card, s.kind === 'do' || s.kind === 'find' ? 1 : 2);
      if (!quiet) Voice.say(s.say);
      if (S[i + 1]) Voice.warm(S[i + 1].say);
      setRings(s.kind === 'ask' ? s.read.map((r) => ({ sel: r[0], tag: r[1], pos: r[2] })) : s.kind === 'call' ? [{ sel: '#tel', tag: `${n}'s number`, pos: 'below' }] : []);
      arm();
    }
    function slip(msg, say) { slips++; setFb(msg, ''); pulse(card, 1); missAt(); if (S[i].kind !== 'ask') hint = true; Voice.say(say || 's_generic', { once: true }); body.scrollTop = body.scrollHeight; arm(); }
    function answer(a) {
      const s = S[i];
      if (a === s.ok) { answered = true; setFb(s.good, 'good'); setBtns('<button class="pri" data-next="1">Continue</button>'); Voice.say(s.sayGood); const b = body.querySelector('[data-next]'); if (b) b.focus(); body.scrollTop = body.scrollHeight; }
      else { slips++; setFb(s.bad, ''); pulse(card, 1); Voice.say(s.sayBad, { once: true }); const b = body.querySelector(`[data-ans="${a}"]`); if (b) b.disabled = true; body.scrollTop = body.scrollHeight; }
    }
    function show() { const s = S[i]; hint = true; const t = $(target(s)); if (t && t.closest('#content')) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    function call() {
      if (done) return; done = true; clearTimeout(t1); clearTimeout(t2); setRings([]); Voice.stop();
      const c = el('calling', `<div class="box" role="status"><img src="img/rosa.jpg" alt=""><b>Calling ${n} ${m.last}</b><span>${m.phone}</span></div>`); stage.appendChild(c);
      ringback(); setTimeout(() => { c.remove(); finish(); }, 2600);
    }
    body.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.next) go(i + 1); else if (b.dataset.ans) answer(b.dataset.ans); else if (b.dataset.show) show(); else if (b.dataset.call) call();
    });
    document.getElementById('app').addEventListener('click', (e) => { const s = S[i]; if (s && s.kind === 'find' && A.st.tab === 'profile' && e.target.closest(s.sel)) go(i + 1); });
    watch = () => {
      const s = S[i]; if (!s || done) return;
      if (hint && (s.kind === 'do' || s.kind === 'find')) { const t = target(s); if (!rings[0] || rings[0].sel !== t) setRings([{ sel: t }]); }
      if (s.kind === 'find' && A.st.tab === 'profile') {
        const t = $(s.see), now = performance.now(); if (!t) return;
        const r = rectOf(t), v = viewOf();
        if (r.y >= v.y && r.y + r.h <= v.y + v.h - (s.room || 0)) { if (!seenAt) seenAt = now; else if (now - seenAt > 500 && now - stepAt > 3200) go(i + 1); } else seenAt = 0;
      }
    };
    A.onInput = () => { const s = S[i]; if (!s || s.id !== 'enter') return; arm(); if (ticks()) go(i + 1); };
    A.onAct = (act) => {
      const s = S[i]; if (!s || done) return;
      if (act === 'plus') { A.exec(act); if (s.id === 'plus' && A.st.menu) go(i + 1); else if (s.id === 'menu' && !A.st.menu) go(i - 1, true); return; }
      if (act === 'tel') { if (s.kind === 'call') call(); return; }               // the number is not a control; it only counts on the last step
      if (s.id === 'enter' && act === 'search') return slip('Not quite yet. Check the first name, last name and date of birth against your list.', 's_early');
      if (s.id === 'match' && act === 'use') { A.exec(act); return go(idx('save')); }   // using the record is a valid way to say "yes, it matches"
      if (s.kind === 'do' && act === s.exp) {
        if (act === 'save' && Object.keys(A.st.edits).length) { A.st.edits = {}; A.render(true); return slip('You changed something on the page, so I\'ve put it back. The state provides this record. Click Save Client again.', 's_edit'); }
        if (act === 'search' && !A.exec(act)) return slip('No match. Check the spelling and the date against your list.', 's_nomatch');
        if (act !== 'search') A.exec(act);
        return go(i + 1);
      }
      if (act.startsWith('tab:') && A.st.screen === 'face') {
        if (act === 'tab:profile' || act === 'tab:screenings') { A.exec(act); if (s.id === 'accept' && A.st.scr !== 'consent') go(idx('add'), true); return; }      // leaving the tab closes the message, so the card steps back with it
        return slip('That tab isn\'t part of this task. You only need Profile and Screenings.', 's_othertab');
      }
      if (answered) return;
      if (act === 'addScreening') {
        if (i >= idx('screenings')) { A.exec(act); return go(idx('accept')); }      // both checks are done: it opens, whichever step the card is on
        return slip('Not yet. Check the profile first. There are two things to look at before you open the screening.', 's_addearly');
      }
      const w = WRONG[act]; if (w) return slip(w[0], w[1]);
      if (act.startsWith('nav:') || act.startsWith('misc:')) return slip('That\'s a different part of Unite Us. Let\'s stay with the screening.', 's_nav');
      if (act.startsWith('question:')) return slip(`Hold on. Those questions are for your conversation with ${n}.`, 's_question');
      slip('Not that one. Have another look at the step.', 's_generic');
    };
    function finish() {
      done = true; clearTimeout(t1); clearTimeout(t2); setRings([]); setPhase(5);
      report({ mode: 'try', done: true, slips }); Voice.say('t_done');
      const o = overlay(`<div class="hello"><img src="img/maya.jpg" alt=""><div><p class="eyebrow">Practice complete</p><h2>That's the whole setup</h2>
        <p>You found ${n}'s record, left it the way the state sent it, checked her profile and opened the screening. ${slips ? `I stepped in ${slips === 1 ? 'once' : slips + ' times'} along the way, which is fine in a practice run.` : 'And you did it without a single wrong click.'}</p>
        <p>Next, you'll set one up on your own, with a different member.</p>
        <div class="btns"><button class="go" id="next">Go to the scored practice</button><button class="go alt" id="again">Run it again</button></div></div></div>`);
      o.querySelector('#again').onclick = () => location.reload();
      o.querySelector('#next').onclick = () => { Voice.stop(); if (EMBED) { if (document.fullscreenElement) document.exitFullscreen(); report({ mode: 'try', next: true }); } else location.search = '?mode=do'; };
    }
    A.reset(); A.render(); bar(`Guided practice: ${n} ${m.last}`); setPhase(0);
    body.innerHTML = `<p class="c-part">Before you start</p><h3 class="c-do">I'll be right here.</h3><p class="c-why">Each step shows up on this card, with the reason for it.</p>`;
    const o = overlay(`<div class="hello"><img src="img/maya.jpg" alt=""><div><p class="eyebrow">Guided practice</p><h2>Let's set up ${n}'s screening</h2>
      <p>Hi, I'm Maya. ${n} ${m.last} is next on your list, so we'll set up her screening together before you call her.</p>
      <p>You work in the Unite Us window on the left. I'll be on the right with each step and the reason for it. I'll say the steps out loud too. If you'd rather read, switch my voice off with the speaker button next to my name.</p>
      ${startBtns()}<p class="fine">This is a practice copy with made-up member details. Nothing here touches a real record.</p></div></div>`);
    wireStart(o, () => {
      const a = el('otag'); a.textContent = 'You work here'; a.style.left = '500px'; a.style.top = '46%'; hud.appendChild(a);
      const b = el('otag'); b.textContent = 'Your steps are here'; b.style.left = (W - 180) + 'px'; b.style.bottom = '40px'; hud.appendChild(b);
      setTimeout(() => { a.remove(); b.remove(); }, 5400);
      go(0);
    });
  }

  /* =====================  DO: scored, no coach  ===================== */
  function runDo() {
    let tries = 0; try { tries = +(sessionStorage.getItem('uuDoN') || 0); } catch (e) { /* private mode */ }
    const id = q.get('member') || (tries % 2 ? 'lena' : 'samuel');
    A.setMember(id);
    const m = A.member, n = m.first, he = m.pro[0], his = m.pro[2], His = his[0].toUpperCase() + his.slice(1), enh = m.enhanced.length > 0;
    const swap = m.phone.slice(0, -2) + m.phone.slice(-1) + m.phone.slice(-2, -1);
    const PHONES = id === 'samuel' ? [m.also.phone, swap, m.phone] : [swap, m.phone, m.also.phone];
    const C = [
      ['start', 'Start with the plus sign and New Screening', 'Every screening starts with the plus sign, then New Screening.'],
      ['find', `Search for ${n} with the right name and date of birth`, 'Copy the name and the date of birth from your list exactly.'],
      ['use', 'Use the record that matches your list', `Two people named ${n} ${m.last} came up. The right one has the date of birth and the phone number on your list.`],
      ['save', 'Save the record without changing anything', 'The state provides this information, so it stays as it is.'],
      ['skip', 'Skip consent for now', `You hadn't spoken to ${n} yet, so there was no consent to record.`],
      ['order', 'Check the profile before you open the screening', 'Open the Profile tab first. That\'s where you see whether the member is standard or enhanced, and whether the coverage is active.'],
      ['enh', `Tell whether ${he} is standard or enhanced`, enh ? `${His} Enhanced Populations section has an entry, so ${he} is an enhanced member.` : `${His} Enhanced Populations section is empty, so ${he} is a standard member.`],
      ['ins', `Confirm that ${his} coverage is active`, `${His} current plan ends 12/31/9999, which means it has no end date.`],
      ['accept', 'Accept the screening\'s consent message', 'Accept opens the screening. If you can\'t reach the member, backing out of the screening cancels the consent.'],
      ['call', 'Pick the right number, and leave the questions for the call', `${His} number is at the top of ${his} page and on your list. The questions are for your conversation with ${his === 'his' ? 'him' : 'her'}.`]
    ];
    const miss = {}, ans = {}, hit = {}; let msg = null, streak = 0, startedAt = 0, sawProfile = false, gate = false, asked = '', latest = [], shown = '', showAll = false, gnote = '';
    const correct = { enh: enh ? 'enhanced' : 'standard', ins: 'active' }, PTS = 100 / C.length;
    const SHORT = { start: 'Starting the screening', find: 'Searching for the member', use: 'Choosing the record', save: 'Saving the record as it is', skip: 'Skipping consent for now',
      order: 'Checking the profile first', enh: 'Standard or enhanced', ins: 'Coverage active or not', accept: 'Accepting the consent message', call: 'Choosing the number to call' };
    const card = el('coach do', `<div class="c-head"><div class="ico">${IC.task}</div><div class="who"><b>Your task</b><span>Scored &middot; no coach</span></div>${soundBtn(true)}</div><div class="c-body" aria-live="polite"></div>`);
    hud.appendChild(card);
    const wireSnd = () => { card.querySelector('#cSound').onclick = () => { Voice.set(!Voice.on); card.querySelector('#cSound').outerHTML = soundBtn(true); wireSnd(); card.querySelector('#cSound').focus(); }; };
    wireSnd();
    const body = card.querySelector('.c-body');
    const phase = () => (A.st.screen === 'dashboard' || A.st.screen === 'search' || A.st.screen === 'results' ? 0 : A.st.screen === 'update' || A.st.screen === 'consent' ? 1 : A.st.scr === 'screen' ? 4 : A.st.scr === 'consent' || (ans.enh && ans.ins) ? 3 : 2);
    const stageSel = () => (A.st.screen === 'dashboard' ? (A.st.menu ? '#miScreening' : '#btnPlus') : A.st.screen === 'search' ? '#btnSearch' : A.st.screen === 'results' ? '#btnUse' : A.st.screen === 'update' ? '#btnSave' : A.st.screen === 'consent' ? '#lnkSkip'
      : A.st.scr === 'screen' ? '' : A.st.scr === 'consent' ? '#btnAccept' : !sawProfile ? '#tab-profile' : gate && !ans.enh ? (A.st.tab === 'profile' ? '#secEnhanced' : '#tab-profile') : gate && !ans.ins ? (A.st.tab === 'profile' ? '#insCurrent' : '#tab-profile') : A.st.tab === 'screenings' ? '#btnAddScreening' : '#tab-screenings');

    /* the live score: ten checks, ten points each, and a check earns its points only on the first try */
    const lostPts = () => Object.keys(miss).length * PTS, canPass = () => 100 - lostPts() >= PASS;
    function score(changed) {
      const pips = document.querySelectorAll('#bar .pips i'); let pts = 0;
      C.forEach((c, j) => {
        const k = c[0], st = miss[k] ? 'no' : hit[k] ? 'ok' : ''; if (st === 'ok') pts += PTS;
        const e = pips[j]; if (!e) return;
        e.className = st + (changed && changed.includes(k) ? ' pop' : ''); e.textContent = st === 'ok' ? '✓' : st === 'no' ? '!' : '';
      });
      pts = Math.round(pts);
      const nEl = $('#scN'), pEl = $('#scP'), sc = $('#sc');
      if (nEl) nEl.textContent = pts;
      if (pEl) { pEl.textContent = canPass() ? `${PASS} to pass` : `Under ${PASS} this run`; pEl.className = 'sc-p' + (canPass() ? '' : ' under'); }
      if (sc) sc.setAttribute('aria-label', `First-try score: ${pts} of 100. ${canPass() ? `You need ${PASS} to pass.` : `This run can't reach ${PASS}.`}`);
    }
    function lose(k) { if (miss[k]) return; miss[k] = 1; latest = [k]; blip(false); score([k]); }
    function mark(ids) { ids.forEach((k) => { hit[k] = 1; }); latest = ids; if (!ids.some((k) => miss[k])) blip(true); score(ids); }
    function checks() {
      const touched = C.map((c) => c[0]).filter((k) => hit[k] || miss[k]), lost = Object.keys(miss).length;
      const row = (k, full) => `<div class="chk ${miss[k] ? 'no' : 'ok'}"><i>${miss[k] ? '!' : '✓'}</i><span>${SHORT[k]}${full ? `<small>${miss[k] ? 'Not the first time' : 'Right the first time'}</small>` : ''}</span><em>${miss[k] ? '0' : '+' + PTS}</em></div>`;
      const key = latest.join() + showAll, fresh = key !== shown; shown = key;
      return `<div class="chk-box${fresh ? ' new' : ''}"><div class="chk-h"><span>Your checks</span>${touched.length > 1 ? `<button data-all="1" aria-expanded="${showAll}">${showAll ? 'Show the latest' : `Show all ${touched.length}`}</button>` : ''}</div>
        ${!touched.length ? `<p class="chk-idle">Ten checks, ten points each. A check counts only when you get it right the first time.</p>` : showAll ? touched.map((k) => row(k)).join('') : latest.map((k) => row(k, 1)).join('')}
        ${canPass() ? '' : `<p class="chk-note">You've missed ${lost} checks, so this run can't reach ${PASS}. Finish it for the practice, or choose Restart.</p>`}</div>`;
    }
    function draw() {
      setPhase(phase());
      const row = (k, label, opts) => `<p>${label}</p><div class="rowb" style="margin-bottom:12px">${opts.map((o) => `<button class="${ans[k] === o[0] ? 'sel' : ''}" data-k="${k}" data-ans="${o[0]}">${o[1]}</button>`).join('')}</div>`;
      const final = A.st.screen === 'face' && A.st.scr === 'screen', gating = gate && !final && A.st.screen === 'face' && A.st.scr === 'list';
      const now = final ? 'final' : gating ? 'gate' : '';
      const both = ans.enh && ans.ins;      // the note sits where the "answer here" label was, so the card never needs to scroll for it
      const head = both ? '<div class="fb quiet" role="status" style="margin:0 0 12px">Both answers are in. Click Add New Screening again to open it.</div>'
        : gnote === 'need' ? '<div class="fb" role="status" style="margin:0 0 12px">Answer both questions first. The answers are on the member\'s profile.</div>'
        : `<p class="c-mode ans">${IC.down}Answer these two first</p>`;
      body.innerHTML = `<p class="c-task">Set up ${n}'s screening.</p>${listCard(m, id, true)}${checks()}
        ${msg ? `<div class="fb ${msg.cls || ''}" role="status">${msg.t}</div>` : ''}
        ${gating ? `<div class="ask">${head}${row('enh', `Is ${n} standard or enhanced?`, [['standard', 'Standard'], ['enhanced', 'Enhanced']])}${row('ins', `Is ${his} coverage active?`, [['active', 'Active'], ['inactive', 'Not active']])}</div>` : ''}
        ${final ? `<div class="ask"><p class="c-mode ans">${IC.down}Answer here</p><p>Which number will you call?</p><div class="rowb">${PHONES.map((p) => `<button class="full" data-phone="${p}">${p}</button>`).join('')}</div></div>` : ''}
        ${streak >= 3 && stageSel() ? '<div class="rowb"><button data-show="1">Show me where</button></div>' : ''}`;
      if (now && now !== asked) { pulse(card, 2); body.scrollTop = body.scrollHeight; }
      asked = now;
    }
    body.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.all) { showAll = !showAll; return draw(); }
      if (b.dataset.phone) { if (b.dataset.phone !== m.phone) lose('call'); mark(['call']); return finish(); }
      if (b.dataset.ans) { ans[b.dataset.k] = b.dataset.ans; msg = null; gnote = ''; return draw(); }      // answers can change until the screening opens
      if (b.dataset.show) { const t = stageSel(); setRings(t ? [{ sel: t }] : []); const e2 = t && $(t); if (e2 && e2.closest('#content')) e2.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => setRings([]), 5000); }
    });
    function wrong(k, text) { if (k) lose(k); streak++; missAt(); msg = { t: text || 'That isn\'t the next step. Think back to how you set up Rosa\'s screening, then try again.' }; draw(); }
    function ok() { streak = 0; msg = null; setRings([]); }
    A.onInput = () => {};
    A.onAct = (act) => {
      if (act === 'plus') { A.exec(act); return; }
      if (act === 'menu:screening') { ok(); mark(['start']); A.exec(act); return draw(); }
      if (act.startsWith('menu:')) return wrong('start');
      if (act === 'search') { const f = A.st.f; if (!f.first.trim() || !f.last.trim() || f.dob.length < 10) { msg = { t: f.first.trim() && f.last.trim() ? 'Type the full date of birth, as mm/dd/yyyy.' : 'Fill in every field with a red asterisk first.', cls: 'quiet' }; return draw(); } if (A.exec(act)) { ok(); mark(['find']); draw(); } else wrong('find', 'No matching record. Check what you typed against your list.'); return; }
      if (act === 'use') { ok(); mark(['use']); A.exec(act); return draw(); }
      if (act === 'useOther') return wrong('use', `That ${n} ${m.last} has a different date of birth. Compare both records with your list.`);
      if (act === 'createNew') return wrong('use', `${n} already has a record here. Compare the records with your list.`);
      if (act === 'save') { if (Object.keys(A.st.edits).length) { A.st.edits = {}; A.render(true); return wrong('save', 'You changed a field on this page, so it\'s been put back. The state provides this record.'); } ok(); mark(['save']); A.exec(act); return setTimeout(draw, 1200); }
      if (act === 'goBack') return wrong('save');
      if (act === 'skip') { ok(); mark(['skip']); A.exec(act); return draw(); }
      if (act === 'goForm') return wrong('skip', `You haven't spoken to ${n} yet, so there's no consent to record.`);
      if (act.startsWith('tab:')) { if (act === 'tab:profile') sawProfile = true; A.exec(act); if (msg && !msg.cls) msg = null; return draw(); }
      if (act === 'addScreening') {
        if (ans.enh && ans.ins) { ['enh', 'ins'].forEach((k) => { if (ans[k] !== correct[k]) lose(k); }); ok(); mark(['enh', 'ins']); A.exec(act); return draw(); }
        if (!gate) {
          gate = true;
          if (!sawProfile) { lose('order'); streak++; msg = { t: 'Before you open a screening, you check two things on the member\'s profile. Find them, then answer below.' }; }
          else msg = null;
          mark(['order']); return draw();
        }
        gnote = 'need'; msg = null; return draw();
      }
      if (act === 'accept') { ok(); mark(['accept']); A.exec(act); return draw(); }
      if (act === 'decline') return wrong('accept', 'Declining closes the screening before you\'ve called.');
      if (act.startsWith('question:')) return wrong('call', 'Those questions are for the call. First, answer the question on this card.');
      if (act === 'tel') return;
      streak++; msg = { t: 'That isn\'t part of this task.', cls: 'quiet' }; draw();
    };
    function finish() {
      setRings([]);
      const got = C.filter((c) => !miss[c[0]]).length, pct = Math.round((got / C.length) * 100), pass = pct >= PASS;
      setPhase(5); body.innerHTML = `<p class="c-task">${pass ? 'Screening set up.' : 'Not passed yet.'}</p>`;
      const pEl = $('#scP'); if (pEl) { pEl.textContent = pass ? 'Passed' : `Under ${PASS} this run`; pEl.className = 'sc-p ' + (pass ? 'won' : 'under'); }
      try { sessionStorage.setItem('uuDoN', String(tries + 1)); } catch (e) { /* private mode */ }
      report({ mode: 'do', done: true, score: pct, passed: pass, missed: Object.keys(miss), seconds: Math.round((Date.now() - startedAt) / 1000) });
      Voice.say(pass ? 'd_pass' : 'd_retry');
      const o = overlay(`<p class="eyebrow">Your result</p><div class="score"><div class="pct ${pass ? '' : 'no'}">${pct}%</div><div><h2 style="margin:0 0 6px">${pass ? 'You passed' : 'Not there yet'}</h2>
        <p style="margin:0">${got} of ${C.length} checks right the first time. You need ${PASS}% to pass${pass ? '.' : ', so try it again.'}</p></div></div>
        <ul class="rev">${C.map((c) => `<li class="${miss[c[0]] ? 'miss' : ''}"><i>${miss[c[0]] ? '!' : '✓'}</i><span>${c[1]}${miss[c[0]] ? `<small>${c[2]}</small>` : ''}</span></li>`).join('')}</ul>
        <div class="btns">${pass && EMBED ? '<button class="go" id="next">Go to the quick check</button>' : ''}<button class="go ${pass && EMBED ? 'alt' : ''}" id="again">${pass ? 'Run it again' : 'Try again'}</button></div>
        <p class="fine">Each new attempt gives you a different member.</p>`);
      o.querySelector('.box').classList.add('wide');
      o.querySelector('#again').onclick = () => location.reload();
      const nx = o.querySelector('#next'); if (nx) nx.onclick = () => { Voice.stop(); if (document.fullscreenElement) document.exitFullscreen(); report({ mode: 'do', next: true }); };
    }
    A.reset(); A.render(); bar(`Scored practice: ${n} ${m.last}`, true); score(); draw();
    const o = overlay(`<div class="hello"><img src="img/${id}.jpg" alt=""><div><p class="eyebrow">Scored practice</p><h2>Your turn: ${n} ${m.last}</h2>
      <p>${n} is next on your list. Set up ${his} screening the way you just practiced, so it's ready when you call.</p>
      <p>There's no coach this time. The setup has ten checks, and each one is worth ten points if you get it right the first time. You need <b>${PASS}</b> to pass, so there's room for one slip.</p>
      <p>Your score is at the top of the screen and updates as you go. You can try as many times as you like.</p>
      ${startBtns()}<p class="fine">This is a practice copy with made-up member details. Nothing here touches a real record.</p></div></div>`);
    wireStart(o, () => { startedAt = Date.now(); Voice.say('d_intro_' + id); });
  }

  /* ---------- boot ---------- */
  if (MODE === 'film' || MODE === 'free') {
    window.addEventListener('resize', A.fit); A.fit(); A.wire();
    if (MODE === 'film') { document.body.classList.add('film'); return; }
    stage.classList.add('with-bar'); A.setMember(q.get('member') || 'rosa'); $('#bar').innerHTML = '<span class="tag">Practice copy &middot; sample data</span>'; A.render(); return;
  }
  document.body.classList.add('prac'); stage.classList.add('prac');
  stage.insertBefore(el('winbar', '<i></i><i></i><i></i><span>Unite Us &middot; practice copy with made-up members</span>'), hud);
  document.body.appendChild(el('rot', '<p><b>Turn your phone sideways</b>This practice copies the full Unite Us page, so it needs a wide screen. A computer or a tablet works best.</p>'));
  window.addEventListener('resize', fit); fit(); A.wire();
  requestAnimationFrame(tick);
  if (MODE === 'do') runDo(); else runTry();
})();
