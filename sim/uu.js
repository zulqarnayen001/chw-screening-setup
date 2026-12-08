/* Practice copy of the Unite Us "start a screening" screens. Made-up member data only.
   App holds the platform state and draws the screens. sim.js (Try / Do) and film.js (Watch) drive it. */
(function () {
  'use strict';

  /* ---------- sample data: every person, ID, phone number and plan below is made up ---------- */
  const MEMBERS = {
    rosa: {
      first: 'Rosa', last: 'Mendes', pro: ['she', 'her', 'her'], dob: '03/14/1988', dobShort: '3/14/1988', age: 38, gender: 'Female',
      medicaid: 'AB12345C', phone: '(212) 555-0142',
      addr: [
        { type: 'mailing', l1: '410 EXAMPLE AVE', l2: 'APT 2', city: 'BROOKLYN', st: 'NY', zip: '11201', county: 'Kings County' },
        { type: 'home', primary: true, l1: '410 EXAMPLE AVE', l2: 'APT 2', city: 'BROOKLYN', st: 'NY', zip: '11201', county: 'Kings County' }
      ],
      enhanced: [],
      ins: [
        { plan: 'Sample Health Plan (NY)', start: '9/1/2024', end: '8/31/2025' },
        { plan: 'Sample Health Plan (NY)', start: '9/1/2025', end: '12/31/9999', current: true, upd: 'Last updated via roster ingestion on September 5, 2026 at 11:21 pm' }
      ],
      scc: { plan: 'Sample Care Coalition - NY1115 MCO Screening and Navigation', start: '9/1/2024', end: '8/31/2025' }
    },
    samuel: {
      first: 'Samuel', last: 'Ortiz', pro: ['he', 'him', 'his'], dob: '11/02/1959', dobShort: '11/2/1959', age: 67, gender: 'Male',
      medicaid: 'CD67890E', phone: '(718) 555-0167',
      addr: [
        { type: 'mailing', l1: '95 SAMPLE ST', l2: 'APT 5C', city: 'BRONX', st: 'NY', zip: '10451', county: 'Bronx County' },
        { type: 'home', primary: true, l1: '95 SAMPLE ST', l2: 'APT 5C', city: 'BRONX', st: 'NY', zip: '10451', county: 'Bronx County' }
      ],
      enhanced: ['Medicaid High Utilizer'],
      /* a second person with the same name, so the learner has to compare the records with the list (scored practice) */
      also: { before: true, dobShort: '11/2/1995', medicaid: 'GH13579J', phone: '(718) 555-0190',
        addr: [{ type: 'home', primary: true, l1: '212 PRACTICE RD', l2: 'APT 3A', city: 'BRONX', st: 'NY', zip: '10458', county: 'Bronx County' }] },
      ins: [
        { plan: 'Sample Health Plan (NY)', start: '1/1/2023', end: '12/31/2024' },
        { plan: 'Sample Health Plan (NY)', start: '1/1/2025', end: '12/31/9999', current: true, upd: 'Last updated via roster ingestion on September 5, 2026 at 11:21 pm' }
      ],
      scc: { plan: 'Sample Care Coalition - NY1115 MCO Screening and Navigation', start: '1/1/2025', end: '12/31/2025' }
    },
    lena: {
      first: 'Lena', last: 'Brooks', pro: ['she', 'her', 'her'], dob: '07/22/1994', dobShort: '7/22/1994', age: 32, gender: 'Female',
      medicaid: 'EF24680G', phone: '(347) 555-0119',
      addr: [
        { type: 'mailing', l1: '28 DEMO BLVD', l2: 'APT 11', city: 'JAMAICA', st: 'NY', zip: '11432', county: 'Queens County' },
        { type: 'home', primary: true, l1: '28 DEMO BLVD', l2: 'APT 11', city: 'JAMAICA', st: 'NY', zip: '11432', county: 'Queens County' }
      ],
      enhanced: [],
      also: { before: false, dobShort: '7/12/1994', medicaid: 'JK97531L', phone: '(347) 555-0186',
        addr: [{ type: 'home', primary: true, l1: '71 TRIAL CT', l2: 'APT 6', city: 'JAMAICA', st: 'NY', zip: '11435', county: 'Queens County' }] },
      ins: [
        { plan: 'Sample Health Plan (NY)', start: '4/1/2024', end: '3/31/2025' },
        { plan: 'Sample Health Plan (NY)', start: '4/1/2025', end: '12/31/9999', current: true, upd: 'Last updated via roster ingestion on September 5, 2026 at 11:21 pm' }
      ],
      scc: { plan: 'Sample Care Coalition - NY1115 MCO Screening and Navigation', start: '4/1/2025', end: '3/31/2026' }
    }
  };

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const U = (s) => String(s).toUpperCase();
  const IC = {
    mail: '<svg viewBox="0 0 24 24"><path d="M3 5h18a1 1 0 0 1 1 1v.4l-10 6.3L2 6.4V6a1 1 0 0 1 1-1zm19 3.8V18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8.800l10 6.300z"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M12 2.500a1.300 1.300 0 0 1 1.300 1.300v.500A6 6 0 0 1 18 10v4l2 3v1H4v-1l2-3v-4a6 6 0 0 1 4.700-5.700v-.500A1.300 1.300 0 0 1 12 2.500zM9.800 19.500h4.400a2.200 2.200 0 0 1-4.400 0z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><path d="M10.500 3a7.500 7.500 0 0 1 5.900 12.100l4.300 4.300-1.800 1.800-4.300-4.300A7.500 7.500 0 1 1 10.500 3zm0 2.500a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1.300 5v3.700H7v2.600h3.700V17h2.600v-3.700H17v-2.600h-3.700V7z"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><path d="M7 2h2v2h6V2h2v2h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3zm12 7H5v10h14zM7 11h3v3H7zm4 0h3v3h-3zm4 0h2v3h-2z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" width="15" height="15" style="fill:#6e8197;vertical-align:-3px"><path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1 2.100A8 8 0 0 0 4.100 11H7c.5 0 1 .500 1 1v2l3 3v2.900zM16 6h-2v2l-2 1v2h4l2 2v2.500A8 8 0 0 0 16 6z"/></svg>',
    logo: '<svg viewBox="0 0 22 26"><path fill="#fff" d="M1 3.500 5 1v15.500L1 14zm6.500-1L11 0v19l-3.500-2.200zM13 0l3.500 2.500v14.300L13 19zm5 1 4 2.500V14l-4 2.500z"/><path fill="#fff" d="M3 18.500 11 24l8-5.500V21l-8 5-8-5z"/></svg>'
  };

  const st = { screen: 'dashboard', tab: 'screenings', scr: 'list', menu: false, updating: false, searchErr: '',
    f: { first: '', last: '', dob: '', medicaid: '' }, edits: {}, hover: '', focus: '', askTel: false };
  let M = MEMBERS.rosa;
  let lastKey = '';

  /* ---------- pieces ---------- */
  const sel = (v, cls, x) => `<div class="fake-sel ${cls || ''}"><span>${esc(v)}</span>${x ? '<span class="x">&times;</span>' : ''}<span class="chev"></span></div>`;
  const stepper = (items, on) => `<div class="stepper">${items.map((t, i) => `${i ? '<span class="ln"></span>' : ''}<span class="st ${i === on ? 'on' : ''}"><span class="n">${i + 1}</span>${t}</span>`).join('')}</div>`;

  function nav() {
    const items = ['Dashboard', 'Clients', 'Exports', 'Insights', 'Browse Resources', 'Tasks', 'Invoices'];
    return `<div class="uu-nav"><div class="uu-logo" aria-label="Practice copy of Unite Us">${IC.logo}<span>UNITE US</span></div>
      <div class="uu-menu">${items.map((t) => `<span class="${t === 'Dashboard' && st.screen === 'dashboard' ? 'on' : ''}" data-act="nav:${t}">${t}${t === 'Invoices' ? '<sup>i</sup>' : ''}</span>`).join('')}</div>
      <div class="uu-right"><span class="uu-ic" data-act="nav:Messages">${IC.mail}</span><span class="uu-ic" data-act="nav:Notifications">${IC.bell}</span><span class="uu-ic" data-act="nav:Search">${IC.search}</span>
        <button class="uu-ic icb" id="btnPlus" data-act="plus" aria-label="Create new" aria-expanded="${st.menu}">${IC.plus}</button>
        <div class="uu-user">Jordan Lee <i>&#9660;</i></div></div>
      ${st.menu ? `<div class="uu-plusmenu" role="menu"><button data-act="menu:referral" role="menuitem">New Referral</button><button data-act="menu:client" role="menuitem">New Client</button><button id="miScreening" data-act="menu:screening" role="menuitem">New Screening</button><button data-act="menu:task" role="menuitem">New Task</button></div>` : ''}</div>`;
  }

  function dashboard() {
    const grp = (h, rows) => `<h6>${h}</h6><ul>${rows.map((r) => `<li class="${r[2] ? 'on' : ''}"><span>${r[0]}</span>${r[1] ? `<b>${r[1]}</b>` : ''}</li>`).join('')}</ul>`;
    return `<div class="uu-side">${grp('INBOUND REFERRALS', [['Needs Action', '', 1], ['In Review']])}${grp('INTERNAL CASES', [['Open'], ['Closed'], ['All']])}
      ${grp('OUTBOUND REFERRALS', [['Drafts', '4'], ['Rejected', '12'], ['Recalled', '3'], ['All']])}${grp('EXTERNAL CASES', [['Open'], ['Closed'], ['All']])}${grp('OFF-PLATFORM CASES', [['Open'], ['Closed'], ['All']])}</div>
      <div id="content"><div class="dash-filters">${sel('Care Coordinator')}${sel('Program')}${sel('Service Type')}</div><div class="dash-panel">There are no new referrals.</div></div>`;
  }

  function search() {
    return `<div id="content"><div class="wrap"><div class="card c-pad">${stepper(['Search Records', 'Contact Information', 'Screening'], 0)}
      <h2 class="ttl">Create Client</h2><p class="sub">If your client has an existing record, we can use it to expedite the creation process.</p>
      <p class="req"><i>*</i> indicates a required field</p>
      <div class="row2"><div class="fld"><label class="f" for="inFirst">First Name <span class="ast">*</span></label><input class="in" id="inFirst" data-f="first" autocomplete="off" value="${esc(st.f.first)}"></div>
        <div class="fld"><label class="f" for="inLast">Last Name <span class="ast">*</span></label><input class="in" id="inLast" data-f="last" autocomplete="off" value="${esc(st.f.last)}"></div></div>
      <div class="fld"><label class="f" for="inDob">Date Of Birth <span class="ast">*</span></label><div class="dob"><input class="in" id="inDob" data-f="dob" inputmode="numeric" placeholder="mm/dd/yyyy" autocomplete="off" value="${esc(st.f.dob)}">${IC.cal}</div></div>
      <div class="fld" style="width:340px"><label class="f" for="inMed">Medicaid ID</label><input class="in" id="inMed" data-f="medicaid" autocomplete="off" value="${esc(st.f.medicaid)}"></div>
      ${st.searchErr ? `<p class="msg-bad" role="alert">${esc(st.searchErr)}</p>` : ''}
      <div class="right" style="margin-top:8px"><button class="btn" id="btnSearch" data-act="search">Search Our Records</button></div></div></div></div>`;
  }

  const addrBlock = (a) => `<div class="grp"><em>${a.type}${a.primary ? ' (primary)' : ''}</em><br>${a.l1}<br>${a.l2}<br>${a.city}, ${a.st} ${a.zip}<br><em style="display:inline-block;margin-top:6px">county</em><br>${a.county}</div>`;

  function results() {
    const rec = (r, n, own) => `<div class="rec" ${own ? 'id="recCard"' : 'id="recOther"'}><div class="hd">${n}: ${esc(M.first)} ${esc(M.last)}</div><div class="bd"><dl style="margin:0">
        <dt>Date of Birth</dt><dd><b ${own ? 'id="recDob"' : ''}>${r.dobShort}</b></dd><dt>Medicaid ID</dt><dd>${r.medicaid}</dd>
        <dt>Phone</dt><dd><b ${own ? 'id="recPhone"' : ''}>${r.phone}</b> <em>mobile (primary)</em></dd><dt>Address</dt><dd>${r.addr.map(addrBlock).join('')}</dd></dl>
        <div class="use"><button class="btn" ${own ? 'id="btnUse" data-act="use"' : 'id="btnUseOther" data-act="useOther"'}>Use This Record</button></div></div></div>`;
    const two = M.also, first = two && two.before;
    const cards = !two ? rec(M, 1, true) : `<div class="recs">${first ? rec(two, 1, false) + rec(M, 2, true) : rec(M, 1, true) + rec(two, 2, false)}</div>`;
    return `<div id="content"><div class="wrap" style="padding-top:0"><div class="card c-pad" style="border-top:0;padding-top:12px">
      <p class="found">You searched for ${esc(M.first)} ${esc(M.last)}, born ${M.dob}.<br>We found ${two ? 2 : 1} records that might be a match. If one of the existing records is your client, click Use This Record.<br>Click Create New Client to create a new record.</p>
      <h3 class="ex">Existing Records</h3>
      ${cards}
      <p class="none">If none of the client records are your client, create a new one.</p>
      <div style="text-align:center"><button class="btn sec" id="btnCreateNew" data-act="createNew">Create New Client</button></div></div></div></div>`;
  }

  function update() {
    const v = (k, d) => esc(k in st.edits ? st.edits[k] : d);
    const inp = (k, d, w) => `<input class="in" data-k="${k}" autocomplete="off" value="${v(k, d)}" ${w ? `style="width:${w}px"` : ''}>`;
    const addr = (a, i) => `<div class="fld" style="width:50%"><label class="f up">Address Type</label><div style="display:flex;align-items:center;gap:30px">${sel(a.type[0].toUpperCase() + a.type.slice(1), '', 1).replace('fake-sel', 'fake-sel" style="flex:1')}<span class="ck"><i class="${a.primary ? 'on' : ''}"></i>Primary</span></div></div>
      <div class="fld"><label class="f up">Address Line 1</label>${inp('a' + i + 'l1', `${a.l1}, ${a.city}, ${a.st} ${a.zip}`)}</div>
      <div class="fld"><label class="f">Address Line 2</label>${inp('a' + i + 'l2', a.l2)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 30px"><div class="fld"><label class="f">City</label>${inp('a' + i + 'c', a.city)}</div><div class="fld"><label class="f up">State</label>${sel('New York')}</div><div class="fld"><label class="f">Zip Code</label>${inp('a' + i + 'z', a.zip)}</div></div>
      ${i ? '<div class="right" style="margin:2px 0 18px"><span class="addl" style="color:#506784">&#128465; Delete Address</span></div>' : ''}<div class="hr"></div>`;
    const ins = (p, i) => `<div class="fld"><label class="f up">Plan Type <span class="ast">*</span></label>${sel('Medicaid', 'dis')}</div><div class="fld"><label class="f up">Insurance Plan <span class="ast">*</span></label>${sel(p.plan, 'dis')}</div>
      <div class="fld"><label class="f">Member Id <span class="ast">*</span></label>${inp('i' + i + 'm', M.medicaid, 176)}</div><div class="fld"><label class="f">Insurance Group Id</label>${inp('i' + i + 'g', '')}</div>
      <div class="row2"><div class="fld"><label class="f up">Coverage Start</label>${inp('i' + i + 's', pad(p.start))}</div><div class="fld"><label class="f up">Coverage End</label>${inp('i' + i + 'e', pad(p.end))}</div></div>
      ${i ? '<div class="right" style="margin:4px 0 18px"><span class="addl" style="color:#506784">&#128465; Delete Insurance</span></div>' : ''}<div class="hr"></div>`;
    return `<div id="content"><div class="wrap" style="padding-top:0"><div class="card c-pad" style="border-top:0;position:relative">
      ${stepper(['Search Records', 'Contact Information', 'Screening'], 1)}
      <h2 class="ttl" style="margin-top:44px">Update Client</h2><p class="sub">Please fill out your client's basic contact information below.</p>
      <h4 class="sec">Personal Information</h4><p class="req"><i>*</i> indicates a required field</p><div class="hr"></div>
      <div class="row2"><div class="fld"><label class="f">First Name <span class="ast">*</span></label>${inp('first', U(M.first))}</div><div class="fld"><label class="f">Last Name <span class="ast">*</span></label>${inp('last', U(M.last))}</div></div>
      <div class="fld"><label class="f">Date Of Birth <span class="ast">*</span></label><div class="dob">${inp('dob', M.dob)}${IC.cal}</div></div>
      <div class="fld" style="width:50%"><label class="f">Social Security Number</label><input class="in" placeholder="*** - ** - ***" disabled></div>
      <div class="fld"><label class="f up">Gender <span class="ast">*</span></label>${sel(M.gender, '', 1)}</div><div class="fld"><label class="f up">Sexual Orientation</label>${sel('Select...', 'ph')}</div>
      <div class="fld"><label class="f up">Marital Status <span class="ast">*</span></label>${sel('Undisclosed', '', 1)}</div><div class="fld"><label class="f up">Race <span class="ast">*</span></label>${sel('Undisclosed', '', 1)}</div>
      <div class="fld" style="margin-bottom:34px"><label class="f up">Ethnicity <span class="ast">*</span></label>${sel('Undisclosed', '', 1)}</div>
      <h4 class="sec">Contact Information</h4><div class="hr"></div>
      <p class="sm">Emails</p><div style="display:flex;justify-content:space-between;align-items:center"><div class="inl"><label class="f">Email</label>${inp('email', '', 176)}</div><span class="addl"><b>+</b>Add Email</span></div>
      <p style="margin:10px 0 26px"><span class="ck"><i></i>Message</span><span class="ck"><i></i>Notification</span></p>
      <p class="sm">Phone Numbers</p><div style="display:flex;justify-content:space-between;align-items:center"><div class="inl"><label class="f">Phone Number</label>${inp('phone', M.phone + ' x ____', 200)}<label class="f up" style="margin-left:120px">Phone Type</label><div style="width:150px">${sel('Mobile')}</div><span class="ck" style="margin-left:24px"><i class="on"></i>Primary</span></div><span class="addl"><b>+</b>Add Phone</span></div>
      <p style="margin:10px 0 26px"><span class="ck"><i></i>Call</span><span class="ck"><i></i>Message</span><span class="ck"><i></i>Notification</span></p>
      <p class="sm">Addresses</p>${M.addr.map(addr).join('')}
      <h4 class="sec" style="margin-top:26px">Insurance Information</h4><div class="hr"></div>${M.ins.map(ins).join('')}
      <h4 class="sec" style="font-weight:400;font-size:15px;margin-top:26px">Military Information</h4><div class="fld"><label class="f up">Affiliation</label>${sel('Select...', 'ph')}</div>
      <div class="right" style="margin-top:22px"><button class="btn sec" id="btnBack" data-act="goBack">Go Back</button><button class="btn" id="btnSave" data-act="save">Save Client</button></div>
      ${st.updating ? '<div class="updating" role="status"><span>Updating Client...</span></div>' : ''}</div></div></div>`;
  }
  const pad = (d) => d.split('/').map((p, i) => (i < 2 ? p.padStart(2, '0') : p)).join('/');

  function consent() {
    const rad = (t, on) => `<div class="rad"><i class="${on ? 'on' : ''}"></i>${t}</div>`;
    return `<div id="content"><div style="padding:48px 76px 40px"><div class="card consent"><h3>Informed Consent</h3><div class="bd">
      <p style="margin:6px 0 20px">If you will be servicing this client or sending referrals on their behalf, you will need to obtain their consent to do so. You may request consent from the client via email or SMS, or you may upload a signed consent document below.</p>
      <p style="margin:0 0 14px">Please choose your client's preferred language</p>
      <div class="inl" style="color:#8a9bb0;font-size:11.500px;font-weight:700">${IC.globe} Language: <div style="width:210px">${sel('', 'dis')}</div></div>
      <h5>User Attestation</h5><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:30px"><div class="rad" style="margin:0"><i class="on"></i>On-Screen Consent by Attestation (Client Consented Verbally)</div><button class="btn" id="btnGoForm" data-act="goForm" style="margin-right:40px">Go To Form</button></div>
      <h5>Digital Consent</h5>${rad('Send request for signature by text message (SMS)')}${rad('Send request for signature by Email')}${rad('On-Screen Consent')}
      <h5>Paper And Verbal Consent</h5>${rad('Upload signed paper form')}${rad('Upload audio file (client consented verbally)')}
      <div class="right"><button class="skip" id="lnkSkip" data-act="skip">Skip for now</button></div></div></div></div></div>`;
  }

  function face() {
    const NAME = U(M.first + ' ' + M.last), home = M.addr.find((a) => a.primary) || M.addr[0];
    const tabs = [['overview', 'Overview'], ['profile', 'Profile<sup>i</sup>'], ['cases', 'Cases'], ['screenings', 'Screenings'], ['eligibility', 'Eligibility Assessments'], ['forms', 'Forms'], ['uploads', 'Uploads']];
    let pane = '';
    if (st.tab === 'profile') pane = profile(NAME);
    else if (st.tab === 'screenings') pane = screenings(NAME);
    else pane = `<div class="pane"><div class="card" style="padding:40px;text-align:center;color:#506784;font-size:14px">This tab isn't part of the practice copy. The screening task uses Profile and Screenings.</div></div>`;
    return `<div id="content"><div class="face" style="position:relative"><div class="nm"><h1>${esc(NAME)}</h1><span class="badge"><b>!</b>NO CONSENT</span></div>
      <p class="meta"><span><b>DOB</b> ${M.dobShort} (Age ${M.age})</span><span id="tel" data-act="tel" class="${st.askTel ? 'asked' : ''}"><b>TEL</b> ${M.phone}</span><span><b>ADDRESS</b> ${home.l1}, ${home.city}, ${home.st} ${home.zip}</span></p>
      <div class="act"><span class="ck" style="margin:0"><i></i>Client requires action</span><button class="btn" data-act="misc:Find Resources">Find Resources for ${esc(U(M.first))}</button></div>
      <div class="tabs" role="tablist">${tabs.map((t) => `<button role="tab" id="tab-${t[0]}" data-act="tab:${t[0]}" class="${st.tab === t[0] ? 'on' : ''}" aria-selected="${st.tab === t[0]}">${t[1]}</button>`).join('')}</div></div>${pane}</div>`;
  }

  function profile(NAME) {
    const a = (x) => `<div class="v" style="margin-bottom:22px"><em>${x.type}${x.primary ? ' (primary)' : ''}</em>${x.l1}<br>${x.l2}<br>${x.city}, ${x.st} ${x.zip}<em style="margin-top:6px">county</em>${x.county}</div>`;
    const home = M.addr.filter((x) => x.type === 'home'), mail = M.addr.filter((x) => x.type === 'mailing');
    const it = (h, body, id, cls) => `<div class="it ${cls || ''}" ${id ? `id="${id}"` : ''}><h5>${h}</h5>${body || ''}</div>`;
    const ins = (p, i) => `<div class="ins" id="${p.current ? 'insCurrent' : 'insOld'}"><h5>Insurance</h5>
      <div class="c3"><div class="v"><em>Plan Name</em>${p.plan}</div><div class="v"><em>Start Date</em>${p.start}</div><div class="v"><em>End Date</em><span ${p.current ? 'id="insEnd"' : ''}>${p.end}</span></div></div>
      <div class="c3" style="margin-top:10px"><div class="v"><em>Member ID</em>${M.medicaid}</div><div class="v"><em>Group ID</em>&nbsp;</div><div></div></div>
      <p class="vi">Verify Insurance</p><p class="ivt">Insurance Verification</p><p class="ivs">Click Verify Insurance to confirm the client's current insurance coverage.</p>${p.upd ? `<p class="upd">${p.upd}</p>` : ''}</div>`;
    return `<div class="pane"><div class="card prof"><h3>${esc(NAME)}'s Profile</h3>
      <div class="blk"><h4>Contact Information</h4>${it('Phone', `<div class="v"><em>mobile (primary)</em><span style="color:#36558f">${M.phone}</span></div>`)}
        ${it('Address', `<div class="cols"><div>${home.map(a).join('')}</div><div>${mail.map(a).join('')}</div></div>`)}${it('Email')}${it('Contact Notes')}</div>
      <div class="blk"><h4>Personal Information</h4>${it('Name', `<div class="c3"><div class="v"><em>First</em>${U(M.first)}<em style="margin-top:6px">Title</em></div><div class="v"><em>Last</em>${U(M.last)}<em style="margin-top:6px">Suffix</em></div><div class="v"><em>Middle Initial</em>&nbsp;<em style="margin-top:6px">Nicknames</em>--</div></div>`)}
        ${it('Other Names')}${it('Date of Birth', `<div class="v">${M.dobShort}</div>`)}
        ${it('Enhanced Populations', M.enhanced.length ? M.enhanced.map((e) => `<span class="enh-tag">${esc(e)}</span>`).join(' ') : '', 'secEnhanced')}
        ${it('Clinical Conditions')}${it('Service Duplication')}${it('Citizenship')}${it('SSN')}${it('Gender', `<div class="v">${M.gender}</div>`)}${it('Marital Status', '<div class="v">Undisclosed</div>')}${it('Race', '<div class="v">Undisclosed</div>')}${it('Ethnicity', '<div class="v">Undisclosed</div>')}</div>
      <div class="blk" id="secInsurance"><h4>Insurance</h4>${M.ins.map(ins).join('')}<p style="margin:12px 0 14px;color:#9aa9ba;font-size:13px"><span class="ck"><i style="border-color:#c5d0dc"></i>Client is uninsured</span></p></div>
      <div class="blk" style="border-bottom:0"><h4>Social Care Coverage</h4>${it('Social Care Coverage', `<div class="c3"><div class="v"><em>Plan Name</em>${M.scc.plan}</div><div class="v"><em>Start Date</em>${M.scc.start}</div><div class="v"><em>End Date</em>${M.scc.end} &nbsp; <span class="pill">Not enrolled</span></div></div>`)}</div></div></div>`;
  }

  function screenings(NAME) {
    const who = `NY1115 - AHC Screening for <a>${esc(NAME)} &rsaquo;</a>`;
    if (st.scr === 'consent') return `<div class="pane"><div class="scr-wrap">${stepper(['Consent', 'Screen'], 0)}<div class="card scr-card" style="margin-top:18px"><h3>${who}</h3><div class="bd">
      <div class="inl" style="font-size:11.500px;font-weight:700;color:#506784;margin-bottom:18px">${IC.globe} Language: <div style="width:180px">${sel('English')}</div></div>
      <p style="margin:0 0 16px">We use this survey to understand needs our [Members / patients / clients] have which could interfere with good health. We may share your answers with your other healthcare providers, and with your health plan and social services organizations, so they can determine if you qualify for any free non-medical services that could be helpful. Please check this box if you agree to continue. You can choose not to answer this survey, but we can only check for services if you do answer.</p>
      <p style="margin:0 0 14px">You can choose to be screened later and may be eligible for extra services at that time. None of this will affect your ongoing Medicaid eligibility.</p>
      <div class="right"><button class="btn sec" id="btnDecline" data-act="decline" style="font-weight:400;color:#506784">Decline</button><button class="btn" id="btnAccept" data-act="accept">Accept</button></div></div></div></div></div>`;
    if (st.scr === 'screen') {
      const q = (t, ph, n) => `<div class="q"><p>${t}</p><div data-act="question:${n}" tabindex="0" role="button">${sel(ph, 'ph')}</div></div>`;
      return `<div class="pane"><div class="scr-wrap">${stepper(['Consent', 'Screen'], 1)}<div class="card scr-card" style="margin-top:18px"><h3>${who}</h3><div class="bd">
        <p class="req" style="margin:6px 0 12px"><i>*</i> indicates a required field</p><div class="hr" style="margin:0"></div>
        <div class="tool">Accountable health communities (AHC) health-related social needs screening (HRSN) tool</div>
        ${q('What is your living situation today?', 'Choose...', 1)}${q('Think about the place you live. Do you have problems with any of the following?', 'Search...', 2)}
        ${q('In the past 12 months has the electric, gas, oil, or water company threatened to shut off services in your home?', 'Choose...', 3)}
        ${q('Within the past 12 months, you worried that your food would run out before you got money to buy more.', 'Choose...', 4)}
        ${q('Within the past 12 months, the food you bought just didn\'t last and you didn\'t have money to get more.', 'Choose...', 5)}</div></div></div></div>`;
    }
    return `<div class="pane" style="padding-top:28px"><div class="scr-top"><h4>0 Screening Submission</h4><div style="margin-left:auto;display:flex;align-items:center;gap:40px"><div style="width:230px">${sel('Screening Type')}</div><span style="color:#b9c6d6;letter-spacing:22px;font-size:17px">&lsaquo;&rsaquo;</span>
      <button class="btn" id="btnAddScreening" data-act="addScreening"><span style="display:inline-grid;place-items:center;width:15px;height:15px;border-radius:50%;background:#fff;color:#4467ab;font-size:14px;line-height:1;margin-right:7px;vertical-align:-1px">+</span>Add New Screening</button></div></div>
      <div class="tbl"><div class="th"><span>FORM</span><span>SUBMITTER</span><span>STATUS</span><span>ORGANIZATION</span><span>LAST UPDATED</span></div><div class="td">There are no screening submissions for ${esc(NAME)}</div></div></div>`;
  }

  /* ---------- draw ---------- */
  const VIEWS = { dashboard, search, results, update, consent, face };
  function render(keepScroll) {
    const app = document.getElementById('app');
    const old = document.getElementById('content');
    const y = old ? old.scrollTop : 0;
    const key = st.screen + '|' + (st.screen === 'face' ? st.tab + '|' + st.scr : '');
    app.innerHTML = nav() + `<div class="uu-body">${VIEWS[st.screen]()}</div>`;
    const c = document.getElementById('content');
    if (c) c.scrollTop = (keepScroll || key === lastKey) ? y : 0;
    lastKey = key;
    if (st.hover) { const h = document.querySelector(st.hover); if (h) h.classList.add('hover'); }
    if (st.focus) { const h = document.querySelector(st.focus); if (h) h.classList.add('focus'); }
    if (App.onRender) App.onRender();
  }

  /* what each control does in the real platform (for this task only) */
  function exec(act) {
    const [a, b] = act.split(':');
    if (a === 'plus') st.menu = !st.menu;
    else if (act === 'menu:screening') { st.menu = false; st.screen = 'search'; st.f = { first: '', last: '', dob: '', medicaid: '' }; st.searchErr = ''; }
    else if (a === 'search') {
      const ok = norm(st.f.first) === norm(M.first) && norm(st.f.last) === norm(M.last) && st.f.dob === M.dob;
      if (ok) { st.screen = 'results'; st.searchErr = ''; } else st.searchErr = 'We couldn\'t find a matching record. Check the name and the date of birth against your list.';
      render(true); return ok;
    }
    else if (a === 'use') { st.screen = 'update'; st.edits = {}; }
    else if (a === 'save') { st.updating = true; render(true); setTimeout(() => { st.updating = false; st.screen = 'consent'; render(); }, 1100); return true; }
    else if (a === 'skip') { st.screen = 'face'; st.tab = 'screenings'; st.scr = 'list'; }
    else if (a === 'tab') { st.tab = b; if (b === 'screenings' && st.scr !== 'screen') st.scr = 'list'; }
    else if (a === 'addScreening') st.scr = 'consent';
    else if (a === 'accept') st.scr = 'screen';
    render(a === 'plus');
    return true;
  }
  const norm = (s) => String(s).trim().toLowerCase();

  function maskDob(v) { const d = v.replace(/\D/g, '').slice(0, 8); return d.length > 4 ? d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4) : d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; }

  function wire() {
    const app = document.getElementById('app');
    app.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (!el) { if (st.menu && !e.target.closest('.uu-plusmenu')) { st.menu = false; render(true); } return; }
      if (App.onAct) App.onAct(el.dataset.act, el); else exec(el.dataset.act);
    });
    app.addEventListener('keydown', (e) => {
      const el = e.target.closest('[data-act]');
      if (el && el.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); }
      if (e.key === 'Enter' && e.target.matches('#inFirst,#inLast,#inDob,#inMed')) { e.preventDefault(); const b = document.getElementById('btnSearch'); if (b) b.click(); }
    });
    app.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.f) { if (t.dataset.f === 'dob') t.value = maskDob(t.value); st.f[t.dataset.f] = t.value; if (App.onInput) App.onInput(); }
      if (t.dataset.k) { st.edits[t.dataset.k] = t.value; if (t.value === t.defaultValue) delete st.edits[t.dataset.k]; }
    });
  }

  function fit() {
    const s = document.getElementById('stage'), k = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    s.style.transform = `scale(${k})`;
  }

  const App = { st, MEMBERS, render, exec, wire, fit, esc, setMember(id) { M = MEMBERS[id]; App.member = M; }, member: M, onAct: null, onInput: null, onRender: null,
    reset() { Object.assign(st, { screen: 'dashboard', tab: 'screenings', scr: 'list', menu: false, updating: false, searchErr: '', f: { first: '', last: '', dob: '', medicaid: '' }, edits: {}, hover: '', focus: '', askTel: false }); lastKey = ''; } };
  window.App = App;
})();
