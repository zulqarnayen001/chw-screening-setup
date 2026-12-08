/* Lesson page: Continue buttons, captions, lazy practice frames, the four-case quick check, and the completion list. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s), byId = (id) => document.getElementById(id);
  const state = { watch: false, tryDone: false, doScore: null, doPass: false, seen: {} };

  /* ---------- Continue buttons: one section at a time, the way a Rise lesson opens. All unlocked in this sample. ---------- */
  const SECS = ['start', 'watch', 'checks', 'try', 'do', 'quiz', 'jobaid', 'end'];
  let open = 1;
  try { open = Math.max(1, Math.min(SECS.length, +(sessionStorage.getItem('uuLessonOpen') || 1))); } catch (e) { /* private mode */ }
  if (location.hash) { const k = SECS.indexOf(location.hash.slice(1)); if (k >= 0) open = Math.max(open, k + 1); }
  SECS.slice(0, -1).forEach((id, i) => {
    const c = document.createElement('div'); c.className = 'cont';
    c.innerHTML = '<button type="button" class="btn big">Continue</button>' + (i === 0 ? '<p class="rv">Reviewing this sample? Every Continue button is unlocked. <button type="button" class="lnk" id="showAll">Show the whole lesson</button></p>' : '');
    c.querySelector('.btn').onclick = () => reveal(i + 2, true);
    byId(id).appendChild(c);
  });
  function reveal(n, go) {
    const was = open; open = Math.max(open, Math.min(n, SECS.length));
    try { sessionStorage.setItem('uuLessonOpen', String(open)); } catch (e) { /* private mode */ }
    SECS.forEach((id, i) => { const s = byId(id); s.hidden = i >= open; const c = s.querySelector('.cont'); if (c) c.hidden = i < open - 1; });
    if (open > was && vid && !vid.paused && open > 2) vid.pause();
    if (go) { const s = byId(SECS[Math.min(n, SECS.length) - 1]), h = s.querySelector('h2'); s.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (h) h.focus({ preventScroll: true }); }
    draw();
  }

  /* captions: added from captions.js so they also work when the page is opened from a folder */
  const vid = $('#vid');
  if (vid && window.CAPTIONS && vid.addTextTrack) {
    const tr = vid.addTextTrack('captions', 'English', 'en');
    window.CAPTIONS.forEach((c) => { try { tr.addCue(new (window.VTTCue || window.TextTrackCue)(c[0], c[1], c[2])); } catch (e) { /* older browsers */ } });
    tr.mode = 'hidden';
  }
  if (vid) vid.addEventListener('timeupdate', () => { if (!state.watch && vid.duration && vid.currentTime > vid.duration * 0.9) { state.watch = true; draw(); } });

  /* practice frames load when they come near the screen */
  const frames = document.querySelectorAll('iframe[data-src]');
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !e.target.src) { e.target.src = e.target.dataset.src; io.unobserve(e.target); } }), { rootMargin: '500px' }) : null;
  frames.forEach((f) => (io ? io.observe(f) : (f.src = f.dataset.src)));
  window.addEventListener('message', (e) => {
    const d = e.data; if (!d || d.source !== 'uu-practice') return;
    const frame = byId(d.mode === 'do' ? 'simDo' : 'simTry');
    if (d.started && frame) return frame.parentNode.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (d.next) return reveal(d.mode === 'do' ? 6 : 5, true);
    if (!d.done) return;
    if (d.mode === 'try') { state.tryDone = true; const s = $('#stTry'); s.textContent = 'Practice complete. The scored practice is next.'; s.className = 'status ok'; }
    if (d.mode === 'do') {
      if (state.doScore == null || d.score > state.doScore) state.doScore = d.score;
      state.doPass = state.doPass || d.passed;
      const s = $('#stDo'); s.textContent = d.passed ? `You passed with ${d.score}%.` : `You scored ${d.score}%. You need 90% to pass. Choose Try again in the practice above.`; s.className = 'status ' + (d.passed ? 'ok' : 'no');
    }
    draw();
  });

  /* ---------- quick check: four short cases, one at a time ---------- */
  const rec = (n, dob, tel) => `<div class="mini"><span>Record ${n}</span><b>Amira Haddad</b><dl><dt>Date of Birth</dt><dd>${dob}</dd><dt>Phone</dt><dd>${tel}</dd></dl></div>`;
  const QS = [
    { who: 'Marcus Reed', ini: 'MR',
      s: 'You\'ve just saved Marcus Reed\'s record, and Unite Us is asking for his consent. You haven\'t called him yet. A coworker leans over and says, "Go to the form and fill it in now. It\'ll save you a step when he picks up."',
      q: 'What do you do?',
      a: [['Choose Skip for now, because he hasn\'t given consent yet.', 1, 'You haven\'t spoken to Marcus, so there\'s no consent to record. Skip for now lets you keep going with the setup.'],
          ['Go to the form now, so it\'s done before he picks up.', 0, 'That form records consent a member has already given. Marcus hasn\'t spoken to you yet, so there\'s nothing to record. Choose Skip for now.'],
          ['Stop here, and come back to this page once you\'ve reached him.', 0, 'You don\'t have to stop. Skip for now lets you keep going, so the screening is open and ready when he answers.']] },
    { who: 'Amira Haddad', ini: 'AH',
      s: 'You search for Amira Haddad, born 05/09/1971. Two records come up.',
      v: `<div class="minis"><div class="mini list"><span>From your list</span><b>Amira Haddad</b><dl><dt>Date of birth</dt><dd>05/09/1971</dd><dt>Phone</dt><dd>(646) 555-0133</dd></dl></div>${rec(1, '9/5/1971', '(646) 555-0178')}${rec(2, '5/9/1971', '(646) 555-0133')}</div>`,
      q: 'Which record do you use?',
      a: [['Record 1. It\'s the same date of birth, written day first.', 0, 'Unite Us shows the month first, so 9/5/1971 is September 5. Your list says May 9, and the phone number is different too. Record 2 matches on both.'],
          ['Record 2. Its date of birth and phone number match your list.', 1, 'Both records have her name, so the date of birth and the phone number settle it. Record 2 matches your list on both.'],
          ['Neither. Click Create New Client, so you can\'t pick the wrong one.', 0, 'Amira already has a record, and Record 2 matches your list. A new one would leave her with two records.']] },
    { who: 'Dana Whitfield', ini: 'DW',
      s: 'On Dana Whitfield\'s Profile tab, nothing is listed under Enhanced Populations. Under Insurance, you see two plans.',
      v: '<table class="plans"><thead><tr><th>Plan Name</th><th>Start Date</th><th>End Date</th></tr></thead><tbody><tr><td>Sample Health Plan (NY)</td><td>1/1/2024</td><td>12/31/2024</td></tr><tr><td>Sample Care Plan (NY)</td><td>1/1/2025</td><td>6/30/2025</td></tr></tbody></table>',
      q: 'Is Dana\'s coverage active?',
      a: [['No. Her first plan ended on 12/31/2024.', 0, 'You\'re right that it isn\'t active, but that\'s her old plan. The one to read is the plan with the latest start date, and it ended on 6/30/2025.'],
          ['Yes. The second plan is her current one.', 0, 'It is her latest plan, but read its End Date. 6/30/2025 has already passed, so her coverage isn\'t active.'],
          ['No. Her latest plan ended on 6/30/2025.', 1, 'The plan with the latest start date ended on 6/30/2025, so her coverage isn\'t active. You need active coverage to serve a member.']] },
    { who: 'Luis Romero', ini: 'LR',
      s: 'You clicked Accept, and Luis Romero\'s screening is open. You call the number on your list. He doesn\'t pick up.',
      q: 'What do you do with the open screening?',
      a: [['Leave it open, so it\'s ready when you call again.', 0, 'Accept put a consent on this screening, and Luis hasn\'t spoken to you. Back out of the screening. That cancels the consent.'],
          ['Back out of the screening, which cancels the consent.', 1, 'You couldn\'t reach Luis, so you back out. That cancels the consent you accepted when you opened the screening.'],
          ['Answer what you can from his profile, then save it.', 0, 'The questions are for your conversation with Luis, so there\'s nothing to answer without him. Back out of the screening. That cancels the consent.']] }
  ];
  const qs = $('#qs'), N = QS.length;
  let cur = 0, ans = [], pick = null, showResult = false;
  const right = () => QS.filter((Q, i) => ans[i] != null && Q.a[ans[i]][1]).length;
  const answered = () => ans.filter((a) => a != null).length;
  function drawQuiz(focus) {
    if (showResult) {
      const r = right();
      qs.innerHTML = `<div class="qz"><div class="qz-card res"><p class="n">Your result</p><h3 tabindex="-1">${r === N ? 'All four right.' : `You got ${r} of ${N} right.`}</h3>
        <p>${r === N ? 'You\'ll make the same decisions on real records. The job aid in the next section has the steps, for when you want them beside you.' : 'Open the ones you missed to see why. Then try the four cases again.'}</p>
        <ul class="rl">${QS.map((Q, i) => `<li class="${Q.a[ans[i]][1] ? 'ok' : 'no'}"><i>${Q.a[ans[i]][1] ? '✓' : '!'}</i><span><b>${Q.who}</b>${Q.q}</span><button type="button" class="lnk" data-go="${i}">Review</button></li>`).join('')}</ul>
        <div class="qz-nav"><span></span><button type="button" class="btn ${r === N ? 'ghost' : ''}" id="qAgain">Try the four cases again</button></div></div></div>`;
      qs.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => { showResult = false; cur = +b.dataset.go; pick = null; drawQuiz(true); }));
      byId('qAgain').onclick = () => { ans = []; cur = 0; pick = null; showResult = false; drawQuiz(true); draw(); };
      if (focus) { qs.querySelector('h3').focus({ preventScroll: true }); qs.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return;
    }
    const Q = QS[cur], done = ans[cur] != null, sel = done ? ans[cur] : pick, all = answered() === N;
    const dots = QS.map((q, i) => `<i class="${i === cur ? 'on' : ''} ${ans[i] != null ? (q.a[ans[i]][1] ? 'ok' : 'no') : ''}"></i>`).join('');
    qs.innerHTML = `<div class="qz"><div class="qz-card">
      <div class="qz-top"><p class="n">Case ${cur + 1} of ${N}</p><div class="dots" aria-hidden="true">${dots}</div></div>
      <div class="case"><span class="av" aria-hidden="true">${Q.ini}</span><p>${Q.s}</p></div>${Q.v || ''}
      <h3 id="qh" tabindex="-1">${Q.q}</h3>
      <div class="opts" role="group" aria-labelledby="qh">${Q.a.map((a, k) => `<button type="button" data-k="${k}" aria-pressed="${sel === k}" class="${sel === k ? 'sel' : ''} ${done ? (a[1] ? 'ok' : sel === k ? 'no' : '') : ''}" ${done ? 'disabled' : ''}>${a[0]}</button>`).join('')}</div>
      <div class="fb ${done ? (Q.a[sel][1] ? 'ok' : 'no') : ''}" role="status" ${done ? '' : 'hidden'}>${done ? `<b>${Q.a[sel][1] ? 'That\'s right.' : 'Not quite.'}</b>${Q.a[sel][2]}` : ''}</div>
      <div class="qz-nav"><button type="button" class="btn ghost" id="qPrev" ${cur === 0 ? 'disabled' : ''}>Previous</button>
        ${!done ? `<button type="button" class="btn" id="qCheck" ${pick == null ? 'disabled' : ''}>Check my answer</button>` : cur < N - 1 ? '<button type="button" class="btn" id="qNext">Next case</button>' : all ? '<button type="button" class="btn" id="qRes">See how you did</button>' : '<span></span>'}</div>
    </div></div>`;
    qs.querySelectorAll('.opts button').forEach((b) => (b.onclick = () => { pick = +b.dataset.k; drawQuiz(); const n = qs.querySelector(`.opts button[data-k="${pick}"]`); if (n) n.focus({ preventScroll: true }); }));
    byId('qPrev').onclick = () => { cur--; pick = null; drawQuiz(true); };
    const c = byId('qCheck'), nx = byId('qNext'), rs = byId('qRes');
    if (c) c.onclick = () => { ans[cur] = pick; pick = null; drawQuiz(); const f = qs.querySelector('.fb'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); const b = byId('qNext') || byId('qRes'); if (b) b.focus({ preventScroll: true }); draw(); };
    if (nx) nx.onclick = () => { cur++; pick = null; drawQuiz(true); };
    if (rs) rs.onclick = () => { showResult = true; drawQuiz(true); };
    if (focus) { byId('qh').focus({ preventScroll: true }); qs.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  $('#print').onclick = () => window.print();

  /* ---------- completion list and the section links ---------- */
  const links = Array.from(document.querySelectorAll('.steps a'));
  links.forEach((a) => a.addEventListener('click', (e) => { const k = SECS.indexOf(a.getAttribute('href').slice(1)); if (k >= open) { e.preventDefault(); reveal(k + 1, true); } }));
  function draw() {
    const r = right(), n = answered();
    const rows = [
      [state.watch, 'Watched the video'],
      [state.tryDone, 'Finished the guided practice'],
      [state.doPass, state.doScore == null ? 'Passed the scored practice' : `Scored practice: ${state.doScore}%${state.doPass ? ', passed' : ', not passed yet'}`],
      [r === N, n ? `Quick check: ${r} of ${N} right` : 'Got all four quick-check cases right']
    ];
    $('#done').innerHTML = rows.map((x) => `<li class="${x[0] ? 'ok' : ''}">${x[1]}</li>`).join('');
    const all = rows.every((x) => x[0]);
    $('#endT').textContent = all ? 'You\'re ready to set up a real screening' : 'That\'s the setup';
    $('#endP').textContent = all ? 'You\'ve passed the scored practice and the quick check. Keep the job aid beside you for your first few screenings.' : 'Once you\'ve passed the scored practice and got all four cases right, you\'re ready to set up a real screening.';
    const ok = { watch: state.watch, checks: state.seen.checks, try: state.tryDone, do: state.doPass, quiz: r === N, jobaid: state.seen.jobaid };
    links.forEach((a) => { const id = a.getAttribute('href').slice(1); a.classList.toggle('ok', !!ok[id]); a.classList.toggle('later', SECS.indexOf(id) >= open); });
  }
  drawQuiz(); reveal(open, false);
  byId('showAll').onclick = () => reveal(SECS.length, false);
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); if ((e.target.id === 'checks' || e.target.id === 'jobaid') && !state.seen[e.target.id]) { state.seen[e.target.id] = true; draw(); } } }), { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach((s) => so.observe(s));
  }
})();
