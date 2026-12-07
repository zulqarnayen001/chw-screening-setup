/* Try (guided) and Do (scored) modes for the practice copy. Wording follows the client's own walkthrough. */
(function () {
  'use strict';
  const A = window.App, $ = (s) => document.querySelector(s);
  const q = new URLSearchParams(location.search);
  const MODE = q.get('mode') || 'try';
  const stage = $('#stage'), hud = $('#hud');
  const PASS = 90;

  /* ---------- shared helpers ---------- */
  const scale = () => stage.getBoundingClientRect().width / 1280;
  function rectOf(el) { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(), k = scale(); return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k }; }
  function viewOf() { const c = $('#content'); return c ? rectOf(c) : { x: 0, y: 100, w: 980, h: 620 }; }
  let ringSel = '', ringEl = null, chip = null, coach = null;
  function showRing(sel) { ringSel = sel || ''; }
  function tick() {
    const el = ringSel ? $(ringSel) : null;
    if (!ringEl) { ringEl = document.createElement('div'); ringEl.className = 'ring'; hud.appendChild(ringEl); chip = document.createElement('div'); chip.className = 'chip'; hud.appendChild(chip); }
    let vis = false, dir = '';
    if (el) {
      const r = rectOf(el), v = viewOf(), inNav = !el.closest('#content');
      if (inNav || (r.y + r.h > v.y + 6 && r.y < v.y + v.h - 6)) {
        vis = true;
        const top = inNav ? r.y : Math.max(r.y, v.y), bot = inNav ? r.y + r.h : Math.min(r.y + r.h, v.y + v.h);
        Object.assign(ringEl.style, { left: r.x - 6 + 'px', top: top - 6 + 'px', width: r.w + 12 + 'px', height: bot - top + 12 + 'px' });
      } else dir = r.y >= v.y + v.h - 6 ? 'down' : 'up';
    }
    ringEl.style.display = vis ? 'block' : 'none';
    chip.style.display = dir ? 'flex' : 'none';
    if (dir) { const c = viewOf(); if (chip.dataset.d !== dir) { chip.dataset.d = dir; chip.className = 'chip ' + dir; chip.innerHTML = `<span>${dir === 'down' ? 'Scroll down ↓' : 'Scroll up ↑'}</span>`; } Object.assign(chip.style, { left: c.x + 'px', width: c.w - 10 + 'px', top: (dir === 'down' ? c.y + c.h - 84 : c.y) + 'px' }); }
    requestAnimationFrame(tick);
  }
  function listTable(m) { return `<p class="list-h">From your list</p><table><tr><td>First name</td><td>${m.first}</td></tr><tr><td>Last name</td><td>${m.last}</td></tr><tr><td>Date of birth</td><td>${m.dob}</td></tr><tr><td>Phone</td><td>${m.phone}</td></tr></table>`; }
  function overlay(html) { const o = document.createElement('div'); o.className = 'ov'; o.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; stage.appendChild(o); const b = o.querySelector('button'); if (b) b.focus(); return o; }
  function bar(tag, title, phases, on) {
    $('#bar').innerHTML = `<span class="tag">Practice copy &middot; sample data</span><span class="t">${title}</span><div class="ph">${phases.map((p, i) => `<span class="${i < on ? 'done' : i === on ? 'on' : ''}">${p}</span>`).join('')}</div>
      <button id="bRestart" title="Start again">Restart</button><button id="bFull" title="Full screen">Full screen</button>`;
    $('#bRestart').onclick = () => location.reload();
    $('#bFull').onclick = () => { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(() => {}); };
  }
  const report = (data) => { try { window.parent.postMessage(Object.assign({ source: 'uu-practice' }, data), '*'); } catch (e) { /* standalone */ } };
  const TARGET = {
    plus: () => (A.st.menu ? '#miScreening' : '#btnPlus'), menu: () => (A.st.menu ? '#miScreening' : '#btnPlus'),
    enter: () => { const m = A.member, f = A.st.f; return f.first.trim().toLowerCase() !== m.first.toLowerCase() ? '#inFirst' : f.last.trim().toLowerCase() !== m.last.toLowerCase() ? '#inLast' : '#inDob'; },
    search: () => '#btnSearch', use: () => '#btnUse', save: () => '#btnSave', skip: () => '#lnkSkip', profile: () => '#tab-profile',
    enhanced: () => (A.st.tab === 'profile' ? '#secEnhanced' : '#tab-profile'), insurance: () => (A.st.tab === 'profile' ? '#insCurrent' : '#tab-profile'),
    screenings: () => '#tab-screenings', add: () => (A.st.tab === 'screenings' ? '#btnAddScreening' : '#tab-screenings'), accept: () => '#btnAccept', tel: () => '#tel'
  };
  const WRONG = {
    'menu:referral': 'That starts a referral. For a screening, choose New Screening.',
    'menu:client': 'That only creates a client record. For a screening, choose New Screening.',
    'menu:task': 'That creates a task. For a screening, choose New Screening.',
    createNew: (m) => `${m.first} already has a record, and it matches your list. A second record would split the history, so use the one that's there.`,
    goBack: 'No need to go back. Nothing on this page needs changing.',
    goForm: (m) => `Not yet. That form records consent the member has given, and you haven't spoken to ${m.first}. Use Skip for now.`,
    decline: 'For this task, click Accept. You can still back out of the screening if you can\'t reach the member.',
    tel: 'You\'ll need that number at the end. First, finish setting up the screening.'
  };

  /* =====================  TRY  ===================== */
  function runTry() {
    A.setMember('rosa'); const m = A.member, n = m.first;
    const PH = ['Find the member', 'Save the record', 'Check the profile', 'Open the screening', 'Call'];
    const S = [
      { id: 'plus', ph: 0, exp: 'plus', act: 'Click the plus sign at the top right.', why: 'Every new screening starts with the plus sign.' },
      { id: 'menu', ph: 0, exp: 'menu:screening', act: 'Choose New Screening.', why: 'The other options start a referral, a client record or a task.' },
      { id: 'enter', ph: 0, exp: null, act: `Type ${n}'s first name, last name and date of birth.`, why: 'Copy them from your list. Every field with a red asterisk is required.', list: 1 },
      { id: 'search', ph: 0, exp: 'search', act: 'Click Search Our Records.', why: `If ${n} is already in the system, her record shows up next.` },
      { id: 'use', ph: 0, exp: 'use', act: `Check it's the right ${n}, then click Use This Record.`, why: 'Compare the date of birth and phone number with your list. The button is at the bottom of the record.', list: 1 },
      { id: 'save', ph: 1, exp: 'save', act: 'Scroll to the bottom and click Save Client.', why: 'The state has already provided everything on this page, so you don\'t change anything. Unite Us calls a member a client.' },
      { id: 'skip', ph: 1, exp: 'skip', act: 'Click Skip for now.', why: `You haven't spoken to ${n} yet, so there's no consent to record.` },
      { id: 'profile', ph: 2, exp: 'tab:profile', act: 'Open the Profile tab.', why: 'You check two things on the profile before you call.' },
      { id: 'enhanced', ph: 2, ask: `Find Enhanced Populations. Is ${n} a standard or an enhanced member?`, opts: [['standard', 'Standard'], ['enhanced', 'Enhanced']], ok: 'standard',
        why: 'Enhanced members have more complex needs, and the state has made them eligible for enhanced services.',
        good: `Right. The section is empty, so ${n} is a standard member.`, bad: 'Look at the section again. Nothing is listed under Enhanced Populations, and an empty section means standard.' },
      { id: 'insurance', ph: 2, ask: `Scroll down to Insurance. Is ${n}'s coverage active?`, opts: [['active', 'Active'], ['inactive', 'Not active']], ok: 'active',
        why: 'Find the current plan and read its end date. You need active coverage to serve the member.',
        good: 'Right. The current plan ends in the year 9999, which means it has no end date.', bad: 'Look at the second plan, the one that started 9/1/2025. Its end date is 12/31/9999, so the coverage is active. The first plan is an old one.' },
      { id: 'screenings', ph: 3, exp: 'tab:screenings', act: 'Open the Screenings tab.', why: 'Both checks are done, so you can open the screening.' },
      { id: 'add', ph: 3, exp: 'addScreening', act: 'Click Add New Screening.', why: 'This opens the social needs screening for this member.' },
      { id: 'accept', ph: 3, exp: 'accept', act: 'Click Accept.', why: `This is the screening's own consent message. It's separate from the consent form you skipped. You accept it before you call, and if you can't reach ${n}, you back out of the screening, which cancels it.` },
      { id: 'tel', ph: 4, exp: 'tel', act: 'Last one. Click the phone number you\'ll call.', why: 'It\'s at the top of the member\'s page, and on your list.' }
    ];
    let i = 0, fb = '', fbGood = false, idle = 0, slips = 0, answered = false;
    coach = document.createElement('div'); coach.className = 'coach'; coach.setAttribute('aria-live', 'polite'); hud.appendChild(coach);

    function draw() {
      const s = S[i];
      bar('', `Try it: set up ${n}'s screening`, PH, s.ph);
      coach.innerHTML = `<p class="k"><span>Part ${s.ph + 1} of 5</span><span>${PH[s.ph]}</span></p>
        <p class="do">${s.ask || s.act}</p><p class="why">${s.why || ''}</p>${s.list ? listTable(m) : ''}
        ${fb ? `<div class="fb ${fbGood ? 'good' : ''}" role="status">${fb}</div>` : ''}
        <div class="rowb">${answered ? '<button class="pri" data-next="1">Continue</button>' : (s.ask ? s.opts.map((o) => `<button class="pri" data-ans="${o[0]}">${o[1]}</button>`).join('') : '') + '<button data-show="1">Show me where</button>'}</div>`;
      const nx = coach.querySelector('[data-next]'); if (nx) { nx.onclick = () => go(i + 1); nx.focus(); return; }
      coach.querySelectorAll('[data-ans]').forEach((b) => (b.onclick = () => answer(b.dataset.ans)));
      coach.querySelector('[data-show]').onclick = () => { showRing(TARGET[s.id]()); const t = $(TARGET[s.id]()); if (t && t.closest('#content')) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    }
    function go(k) {
      i = k; fb = ''; fbGood = false; answered = false; showRing('');
      A.st.askTel = S[i] && S[i].id === 'tel';
      clearTimeout(idle); idle = setTimeout(() => showRing(TARGET[S[i].id]()), 7000);
      if (i >= S.length) return finish();
      draw();
    }
    function slip(msg) { slips++; fb = msg; fbGood = false; draw(); showRing(TARGET[S[i].id]()); }
    function answer(a) {
      const s = S[i];
      if (a === s.ok) { fb = s.good; fbGood = true; answered = true; clearTimeout(idle); draw(); showRing(TARGET[s.id]()); }
      else slip(s.bad);
    }
    A.onRender = () => { if (S[i]) { /* targets may have moved */ } };
    A.onInput = () => {
      if (S[i].id !== 'enter') return;
      const f = A.st.f, ok = f.first.trim().toLowerCase() === m.first.toLowerCase() && f.last.trim().toLowerCase() === m.last.toLowerCase() && f.dob === m.dob;
      if (ringSel) showRing(TARGET.enter());
      if (ok) go(i + 1);
    };
    A.onAct = (act, el) => {
      const s = S[i]; if (!s) return;
      if (act === 'plus') { A.exec(act); if (s.id === 'plus' && A.st.menu) go(i + 1); else if (s.id === 'menu' && !A.st.menu) go(i - 1); else if (ringSel) showRing(TARGET[s.id]()); return; }
      if (s.id === 'enter' && act === 'search') return slip('Not quite yet. Check the first name, last name and date of birth against your list.');
      if (act === s.exp) {
        if (act === 'save' && Object.keys(A.st.edits).length) { A.st.edits = {}; A.render(true); return slip('You changed something on the page. I\'ve put it back, because the state provides this record. Click Save Client again.'); }
        if (act === 'search' && !A.exec(act)) return slip('No match. Check the spelling and the date against your list.');
        if (act !== 'search') A.exec(act);
        if (act === 'tel') return finish();
        return go(i + 1);
      }
      if (act.startsWith('tab:') && (s.id === 'enhanced' || s.id === 'insurance' || s.id === 'add' || s.id === 'screenings' || s.id === 'profile')) {
        if (act === 'tab:profile' || act === 'tab:screenings') { A.exec(act); if (ringSel) showRing(TARGET[s.id]()); return; }
        return slip('That tab isn\'t part of this task. You need Profile and Screenings.');
      }
      if (answered) return;
      if (act === 'addScreening' && s.id === 'profile') return slip('Not yet. Open the Profile tab first. You check two things before you open the screening.');
      if (act === 'addScreening' && (s.id === 'enhanced' || s.id === 'insurance')) return slip('Not yet. Answer the question first.');
      const w = WRONG[act];
      if (w) return slip(typeof w === 'function' ? w(m) : w);
      if (act.startsWith('nav:')) return slip('That\'s a different part of Unite Us. Stay with the screening.');
      if (act.startsWith('question:')) return slip(`Hold on. The questions are for your conversation with ${n}.`);
      if (act.startsWith('tab:')) return slip('Not that tab yet.');
      slip('Not that one. Have another look at the step.');
    };
    function finish() {
      clearTimeout(idle); showRing(''); coach.style.display = 'none'; bar('', `Try it: set up ${n}'s screening`, PH, 5);
      report({ mode: 'try', done: true, slips });
      const o = overlay(`<p class="eyebrow">Practice complete</p><h2>${n}'s screening is ready</h2>
        <p>You found her record, saved it as it was, checked her profile and opened the screening. ${slips ? `You needed a nudge ${slips === 1 ? 'once' : slips + ' times'}, which is what practice is for.` : 'You did it without a single nudge.'}</p>
        <p>Next, you'll do the same task on your own, with a different member and no coach.</p>
        <button class="go" id="again">Run it again</button>`);
      o.querySelector('#again').onclick = () => location.reload();
    }
    A.reset(); A.render(); draw();
    const o = overlay(`<p class="eyebrow">Try it &middot; guided practice</p><h2>Set up ${n} ${m.last}'s screening</h2>
      <p>${n} is on your list today. Before you call her, set up her screening in this practice copy of Unite Us. I'll tell you each step and why it matters.</p>
      <p>Take your time. If you get stuck, choose <b>Show me where</b>.</p><button class="go" id="start">Start</button><p class="fine">Practice copy, made-up member data. Nothing here touches a real record.</p>`);
    o.querySelector('#start').onclick = () => { o.remove(); go(0); };
  }

  /* =====================  DO  ===================== */
  function runDo() {
    let tries = 0; try { tries = +(sessionStorage.getItem('uuDoN') || 0); } catch (e) { /* private mode */ }
    A.setMember(q.get('member') || (tries % 2 ? 'lena' : 'samuel'));
    const m = A.member, n = m.first, he = m.pro[0], his = m.pro[2], His = his[0].toUpperCase() + his.slice(1), enh = m.enhanced.length > 0;
    const PH = ['Find the member', 'Save the record', 'Check the profile', 'Open the screening', 'Call'];
    const C = [
      ['start', 'Start with the plus sign and New Screening', 'Every screening starts with the plus sign and New Screening.'],
      ['find', `Find ${n} with the right name and date of birth`, 'Copy the name and date of birth from your list exactly.'],
      ['use', 'Use the record that was already there', `${n} already had a record. A new one would split ${his} history.`],
      ['save', 'Save the client without changing anything', 'The state provides this information, so it stays as it is.'],
      ['skip', 'Skip consent for now', `You hadn't spoken to ${n} yet, so there was no consent to record.`],
      ['order', 'Check the profile before you open the screening', 'Open the Profile tab first. You check whether the member is standard or enhanced, and whether the coverage is active.'],
      ['enh', `Tell whether ${he} is standard or enhanced`, enh ? `${His} Enhanced Populations section has an entry, so ${he} is an enhanced member.` : `${His} Enhanced Populations section is empty, so ${he} is a standard member.`],
      ['ins', `Confirm that ${his} coverage is active`, `${His} current plan ends 12/31/9999, which means it has no end date. You need active coverage to serve the member.`],
      ['accept', 'Accept the screening consent', 'Accept lets you start. If you can\'t reach the member, backing out cancels it.'],
      ['call', 'Find the phone number before you open a question', `Call ${n} first. The questions are for the conversation.`]
    ];
    const miss = {}, ans = {}; let msg = '', streak = 0, startedAt = 0, sawProfile = false, gate = false;
    const correct = { enh: enh ? 'enhanced' : 'standard', ins: 'active' };
    coach = document.createElement('div'); coach.className = 'coach'; coach.setAttribute('aria-live', 'polite'); hud.appendChild(coach);
    const phase = () => (A.st.screen === 'dashboard' || A.st.screen === 'search' || A.st.screen === 'results' ? 0 : A.st.screen === 'update' || A.st.screen === 'consent' ? 1 : A.st.scr === 'screen' ? 4 : A.st.scr === 'consent' || (ans.enh && ans.ins) ? 3 : 2);
    const stageId = () => (A.st.screen === 'dashboard' ? 'plus' : A.st.screen === 'search' ? 'search' : A.st.screen === 'results' ? 'use' : A.st.screen === 'update' ? 'save' : A.st.screen === 'consent' ? 'skip'
      : A.st.scr === 'screen' ? 'tel' : A.st.scr === 'consent' ? 'accept' : !sawProfile ? 'profile' : gate && !ans.enh ? 'enhanced' : gate && !ans.ins ? 'insurance' : 'add');
    function draw() {
      bar('', `Your turn: ${n} ${m.last}`, PH, phase());
      const askRow = (k, label, opts) => `<div class="ask"><p>${label}</p><div class="rowb" style="margin-top:0">${opts.map((o) => `<button class="${ans[k] === o[0] ? 'pri' : ''}" data-k="${k}" data-ans="${o[0]}" ${ans[k] ? 'disabled' : ''}>${o[1]}</button>`).join('')}</div></div>`;
      const asking = gate && A.st.screen === 'face' && A.st.scr === 'list';
      coach.innerHTML = `<p class="k"><span>Your task</span><span>No coach</span></p><p class="do" style="font-size:15.5px">Set up the screening for ${n} ${m.last}. Then click the number you'd call.</p>
        ${listTable(m)}
        ${msg ? `<div class="fb ${msg.good ? 'good' : ''}" role="status">${msg.t || msg}</div>` : ''}
        ${asking ? askRow('enh', `Is ${n} a standard or an enhanced member?`, [['standard', 'Standard'], ['enhanced', 'Enhanced']]) + askRow('ins', `Is ${his} coverage active?`, [['active', 'Active'], ['inactive', 'Not active']]) : ''}
        ${streak >= 3 ? '<div class="rowb"><button data-show="1">Show me where</button></div>' : ''}`;
      coach.querySelectorAll('[data-ans]').forEach((b) => (b.onclick = () => {
        ans[b.dataset.k] = b.dataset.ans; if (b.dataset.ans !== correct[b.dataset.k]) miss[b.dataset.k] = 1;
        msg = ans.enh && ans.ins ? { t: 'Both answers are saved. Carry on with the screening.', good: 1 } : ''; draw();
      }));
      const sh = coach.querySelector('[data-show]'); if (sh) sh.onclick = () => { const t = TARGET[stageId()](); showRing(t); const e = $(t); if (e && e.closest('#content')) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => showRing(''), 5000); };
    }
    function wrong(k, text) { if (k) miss[k] = 1; streak++; msg = text || 'That isn\'t the next step. Think back to the video, then try again.'; draw(); }
    function ok() { streak = 0; msg = ''; showRing(''); }
    A.onInput = () => {};
    A.onAct = (act) => {
      const scr = A.st.screen;
      if (act === 'plus') { A.exec(act); return; }
      if (act === 'menu:screening') { ok(); A.exec(act); return draw(); }
      if (act.startsWith('menu:')) return wrong('start');
      if (act === 'search') { const f = A.st.f; if (!f.first.trim() || !f.last.trim() || f.dob.length < 10) { msg = 'Fill in every field with a red asterisk first.'; return draw(); } if (A.exec(act)) { ok(); draw(); } else wrong('find', 'No matching record. Check what you typed against your list.'); return; }
      if (act === 'use') { ok(); A.exec(act); return draw(); }
      if (act === 'createNew') return wrong('use');
      if (act === 'save') { if (Object.keys(A.st.edits).length) { A.st.edits = {}; A.render(true); return wrong('save', 'You changed a field on this page. It\'s been put back.'); } ok(); A.exec(act); return setTimeout(draw, 1200); }
      if (act === 'goBack') return wrong('save');
      if (act === 'skip') { ok(); A.exec(act); return draw(); }
      if (act === 'goForm') return wrong('skip');
      if (act.startsWith('tab:')) { if (act === 'tab:profile') sawProfile = true; A.exec(act); if (typeof msg === 'string') msg = ''; return draw(); }
      if (act === 'addScreening') {
        if (ans.enh && ans.ins) { ok(); A.exec(act); return draw(); }
        if (!gate) { gate = true; if (!sawProfile) { miss.order = 1; streak++; msg = 'Before you open a screening, you check two things on the member\'s profile. Find them, then answer below.'; } else msg = { t: 'Before you open it, tell me what you found on the profile.', good: 1 }; return draw(); }
        msg = 'Answer both questions first. The answers are on the member\'s record.'; return draw();
      }
      if (act === 'accept') { ok(); A.exec(act); return draw(); }
      if (act === 'decline') return wrong('accept');
      if (act.startsWith('question:')) return wrong('call');
      if (act === 'tel') { if (scr === 'face' && A.st.scr === 'screen') { ok(); return finish(); } msg = 'You\'ll need that number later.'; return draw(); }
      streak++; msg = 'That isn\'t part of this task.'; draw();
    };
    A.onRender = () => {};
    function finish() {
      showRing(''); coach.style.display = 'none';
      const got = C.filter((c) => !miss[c[0]]).length, pct = Math.round((got / C.length) * 100), pass = pct >= PASS;
      bar('', `Your turn: ${n} ${m.last}`, PH, 5);
      try { sessionStorage.setItem('uuDoN', String(tries + 1)); } catch (e) { /* private mode */ }
      report({ mode: 'do', done: true, score: pct, passed: pass, missed: Object.keys(miss), seconds: Math.round((Date.now() - startedAt) / 1000) });
      const o = overlay(`<p class="eyebrow">Your result</p><div class="score"><div class="pct ${pass ? '' : 'no'}">${pct}%</div><div><h2 style="margin:0 0 6px">${pass ? 'You passed' : 'You haven\'t passed yet. Try it once more.'}</h2>
        <p style="margin:0 0 12px">${got} of ${C.length} checks right the first time. You need ${PASS}% to pass.</p><button class="go" id="again">${pass ? 'Run it again' : 'Try again'}</button></div></div>
        <ul class="rev">${C.map((c) => `<li class="${miss[c[0]] ? 'miss' : ''}"><i>${miss[c[0]] ? '!' : '✓'}</i><span>${c[1]}${miss[c[0]] ? `<small>${c[2]}</small>` : ''}</span></li>`).join('')}</ul>
        <p class="fine">Each new attempt gives you a different member.</p>`);
      o.querySelector('.box').classList.add('wide');
      o.querySelector('#again').onclick = () => location.reload();
    }
    A.reset(); A.render(); draw();
    const o = overlay(`<p class="eyebrow">Scored practice</p><h2>Your turn: ${n} ${m.last}</h2>
      <p>${n} is next on your list. Set up ${his} screening the way you practiced, then click the number you'd call.</p>
      <p>There's no coach this time. Each check counts only if you get it right the first time. You need <b>${PASS}%</b> to pass, and you can try again.</p>
      <button class="go" id="start">Start</button><p class="fine">Practice copy, made-up member data. Nothing here touches a real record.</p>`);
    o.querySelector('#start').onclick = () => { o.remove(); startedAt = Date.now(); };
  }

  /* ---------- boot ---------- */
  window.addEventListener('resize', A.fit); A.fit(); A.wire();
  if (MODE === 'film') { document.body.classList.add('film'); return; }
  stage.classList.add('with-bar');
  if (MODE === 'free') { A.setMember(q.get('member') || 'rosa'); $('#bar').innerHTML = '<span class="tag">Practice copy &middot; sample data</span>'; A.render(); return; }
  requestAnimationFrame(tick);
  if (MODE === 'do') runDo(); else runTry();
})();
