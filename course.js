/* Lesson page: captions, lazy practice frames, the quick check, and the completion list. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const state = { watch: false, tryDone: false, doScore: null, doPass: false, quiz: {}, seen: {} };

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
    const d = e.data; if (!d || d.source !== 'uu-practice' || !d.done) return;
    if (d.mode === 'try') { state.tryDone = true; const s = $('#stTry'); s.textContent = 'Practice complete. The scored practice is next.'; s.className = 'status ok'; }
    if (d.mode === 'do') {
      if (state.doScore == null || d.score > state.doScore) state.doScore = d.score;
      state.doPass = state.doPass || d.passed;
      const s = $('#stDo'); s.textContent = d.passed ? `You passed with ${d.score}%.` : `You scored ${d.score}%. You need 90% to pass. Choose Try again in the practice above.`; s.className = 'status ' + (d.passed ? 'ok' : 'no');
    }
    draw();
  });

  /* quick check */
  const QS = [
    { q: 'Right after you save the record, Unite Us asks for the member\'s consent. You haven\'t called the member yet. What do you choose?',
      a: [['Skip for now', 1, 'You haven\'t spoken to the member, so there\'s no consent to record yet.'],
          ['Go To Form', 0, 'That form records consent the member has already given. You haven\'t spoken to the member yet, so choose Skip for now.'],
          ['Upload signed paper form', 0, 'That\'s for a form the member has already signed. You haven\'t spoken to the member yet, so choose Skip for now.']] },
    { q: 'You open a member\'s Profile tab. Nothing is listed under Enhanced Populations. What does that tell you?',
      a: [['The profile is incomplete.', 0, 'The profile is fine. When nothing is listed under Enhanced Populations, the member is a standard member.'],
          ['The member is a standard member.', 1, 'When nothing is listed under Enhanced Populations, the member is a standard member.'],
          ['The member can\'t be screened.', 0, 'You can still screen the member. When nothing is listed under Enhanced Populations, the member is a standard member.']] },
    { q: 'A member has two plans under Insurance. The first ended on 8/31/2025. The second started on 9/1/2025, and its end date is 12/31/9999. Is the coverage active?',
      a: [['No, one plan has ended.', 0, 'The plan that ended is the old one. Read the current plan, which started on 9/1/2025. Its end date of 12/31/9999 means it has no end date.'],
          ['No, 12/31/9999 is an error.', 0, 'It isn\'t an error. An end date of 12/31/9999 means the plan has no end date, so the coverage is active.'],
          ['Yes, the coverage is active.', 1, 'The current plan\'s end date is 12/31/9999. That means the plan has no end date, so the coverage is active.']] },
    { q: 'Another member has one plan under Insurance. Its end date is 6/30/2025. Is the coverage active?',
      a: [['Yes, the plan is still listed.', 0, 'A plan stays on the profile after it ends. This one ended on 6/30/2025, so the coverage isn\'t active.'],
          ['No, the plan has ended.', 1, 'The end date has passed, so the coverage isn\'t active. You need active coverage to serve a member.'],
          ['Yes, the member has a Member ID.', 0, 'The Member ID doesn\'t tell you. Read the End Date. This plan ended on 6/30/2025, so the coverage isn\'t active.']] }
  ];
  const qs = $('#qs');
  QS.forEach((Q, i) => {
    const d = document.createElement('div'); d.className = 'q';
    d.innerHTML = `<p class="n">Question ${i + 1} of ${QS.length}</p><h3 id="q${i}">${Q.q}</h3><div role="group" aria-labelledby="q${i}">${Q.a.map((a, k) => `<button type="button" data-k="${k}" aria-pressed="false">${a[0]}</button>`).join('')}</div><div class="fb" role="status" hidden></div>`;
    d.querySelectorAll('button').forEach((b) => (b.onclick = () => {
      const a = Q.a[+b.dataset.k], fb = d.querySelector('.fb');
      d.querySelectorAll('button').forEach((x) => { x.className = ''; x.setAttribute('aria-pressed', 'false'); });
      b.className = 'sel ' + (a[1] ? 'ok' : 'no'); b.setAttribute('aria-pressed', 'true');
      fb.hidden = false; fb.className = 'fb ' + (a[1] ? 'ok' : 'no'); fb.innerHTML = `<b>${a[1] ? 'That\'s right.' : 'Not quite.'}</b>${a[2]}`;
      state.quiz[i] = !!a[1]; draw();
    }));
    qs.appendChild(d);
  });

  $('#print').onclick = () => window.print();

  /* completion list and the section links */
  const links = Array.from(document.querySelectorAll('.steps a'));
  function draw() {
    const right = QS.filter((q, i) => state.quiz[i]).length, answered = Object.keys(state.quiz).length;
    const rows = [
      [state.watch, 'Watched the video'],
      [state.tryDone, 'Finished the guided practice'],
      [state.doPass, state.doScore == null ? 'Passed the scored practice' : `Scored practice: ${state.doScore}%${state.doPass ? ', passed' : ', not passed yet'}`],
      [right === QS.length, answered ? `Quick check: ${right} of ${QS.length} right` : 'Answered the quick check']
    ];
    $('#done').innerHTML = rows.map((r) => `<li class="${r[0] ? 'ok' : ''}">${r[1]}</li>`).join('');
    const all = rows.every((r) => r[0]);
    $('#endT').textContent = all ? 'You\'re ready to set up a real screening' : 'That\'s the setup';
    $('#endP').textContent = all ? 'You\'ve passed the scored practice and the quick check. Keep the job aid beside you for your first few screenings.' : 'Once you\'ve passed the scored practice and answered the four questions, you\'re ready to set up a real screening.';
    const ok = { watch: state.watch, checks: state.seen.checks, try: state.tryDone, do: state.doPass, quiz: right === QS.length, jobaid: state.seen.jobaid };
    links.forEach((a) => a.classList.toggle('ok', !!ok[a.getAttribute('href').slice(1)]));
  }
  draw();
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); if ((e.target.id === 'checks' || e.target.id === 'jobaid') && !state.seen[e.target.id]) { state.seen[e.target.id] = true; draw(); } } }), { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach((s) => so.observe(s));
  }
})();
