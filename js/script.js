
(() => {
  'use strict';
  /* ============ SETTINGS — edit these before publishing ============ */
  const CONFIG = {
    email: 'hello@mareva.al',      // where enquiries go (mailto fallback)
    whatsapp: '355673969737',                  // international number, digits only, e.g. '355XXXXXXXXX'. Empty = WhatsApp buttons hidden
    formEndpoint: '',              // optional: Formspree / Getform / your API URL. Empty = opens the visitor's email app
    translationEndpoint: '',     // optional server-side batch translation endpoint; see README
    currency: '€',
    slots: ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00'], // booking times (Albania time)
    bookingDays: 7
  };
  /* Indicative price ranges used by the calculator (in CONFIG.currency). Replace with your real numbers. */
  const PRICE = { web: [500, 1500], shop: [1500, 4000], crm: [1200, 3500], auto: [400, 1500], plat: [3000, 9000], brand: [300, 1200] };
  const ADD = { booking: [150, 400], pay: [200, 500], blog: [100, 300], integ: [200, 800] };
  const EXTRA_PAGE = [30, 60], EXTRA_LANG = 0.15, RUSH = 0.2, CARE = [60, 150];

  /* ============ helpers ============ */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let lang = 'en'; try { const s = localStorage.getItem('mareva-lang'); if (s === 'sq' || s === 'en') lang = s } catch (e) { }
  const L = a => a[lang === 'sq' ? 1 : 0];
  let ready = false; const rv = () => ready ? 'reveal visible' : 'reveal';

  const { T, SVC, SVCQ, FEATS, SEL, IND, PROJ, STEPS, PKG, FAQ } = window.MAREVA_DATA;
  const tx = k => { const v = T[k]; return v ? v[lang === 'sq' ? 1 : 0] : k };

  /* ============ static text ============ */
  function applyStatic() {
    $$('[data-i18n]').forEach(e => { e.textContent = tx(e.dataset.i18n) });
    $$('[data-i18n-html]').forEach(e => { e.innerHTML = tx(e.dataset.i18nHtml) });
    $$('[data-i18n-ph]').forEach(e => { e.placeholder = tx(e.dataset.i18nPh) });
    document.title = tx('title'); document.documentElement.lang = lang;
    $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    $('#formNote').textContent = CONFIG.formEndpoint ? tx('note_api') : tx('note_mail');
  }

  function renderMarquee() { const g = ['tr1', 'tr2', 'tr3', 'tr4', 'tr5', 'ft_tag'].map(k => `<span>${tx(k).toUpperCase()}</span>`).join(''); $('#marquee').innerHTML = g + g + g + g }

  /* ============ rotating hero word ============ */
  let rotTimer, rotI = 0;
  function startRot() {
    clearInterval(rotTimer); const el = $('#rot'), words = L(T.rot); rotI = 0; el.textContent = words[0];
    rotTimer = setInterval(() => {
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
        rotI = (rotI + 1) % words.length; el.textContent = words[rotI];
        return;
      }
      el.classList.add('out'); setTimeout(() => { rotI = (rotI + 1) % words.length; el.textContent = words[rotI]; el.classList.remove('out') }, 300);
    }, 2600);
  }

  /* ============ modal / toast ============ */
  let lastFocus = null;
  function openModal(html) { lastFocus = document.activeElement; $('#modalBody').innerHTML = html; $('#modal').classList.add('open'); document.body.style.overflow = 'hidden'; $('#modalX').focus() }
  function closeModal() { $('#modal').classList.remove('open'); document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus() }
  let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3800) }
  $('#modalX').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal() });
  document.addEventListener('keydown', e => {
    if (!$('#modal').classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') { const f = $$('button,a[href],input,select,textarea', $('#modal')).filter(x => !x.disabled); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } }
  });

  /* ============ services ============ */
  function renderServices() {
    $('#serviceGrid').innerHTML = SVC.map((s, i) => `<article class="service ${rv()}" tabindex="0" role="button" data-svc="${s.id}"><span class="service-no">0${i + 1}</span><div class="service-icon">${s.ic}</div><h3>${L(s.t)}</h3><p>${L(s.d)}</p><span class="more">${tx('more')} +</span></article>`).join('');
    observe($('#serviceGrid'));
  }
  function openService(id) {
    const s = SVC.find(x => x.id === id); if (!s) return;
    openModal(`<div class="kicker">${tx('svc_k')}</div><h3>${L(s.t)}</h3><p>${L(s.d)}</p><h4>${tx('incl')}</h4><ul class="ind-list">${L(s.f).map(x => `<li>${x}</li>`).join('')}</ul><div class="actions"><a class="btn btn-ghost" href="html/service.html?service=${encodeURIComponent(s.id)}">${tx('svc_info')}</a></div>`);
  }
  $('#serviceGrid').addEventListener('click', e => { const c = e.target.closest('[data-svc]'); if (c) openService(c.dataset.svc) });
  $('#serviceGrid').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const c = e.target.closest('[data-svc]'); if (c) { e.preventDefault(); openService(c.dataset.svc) } } });

  /* ============ industries ============ */
  let indActive = 'hotel';
  function renderInd() {
    $('#indTabs').innerHTML = IND.map(i => `<button type="button" role="tab" aria-selected="${i.id === indActive}" class="filter ${i.id === indActive ? 'active' : ''}" data-ind="${i.id}">${L(i.t)}</button>`).join('');
    const i = IND.find(x => x.id === indActive);
    $('#indPanel').innerHTML = `<div class="ind-panel" role="tabpanel"><div><div class="kicker">${L(i.t)}</div><h3 style="margin-top:14px">${L(i.h)}</h3><p>${L(i.d)}</p><button class="btn btn-gold" type="button" data-indcta="${i.id}">${tx('ind_cta')}</button></div><ul class="ind-list">${L(i.f).map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  }
  $('#indTabs').addEventListener('click', e => { const b = e.target.closest('[data-ind]'); if (b) { indActive = b.dataset.ind; renderInd() } });
  $('#indPanel').addEventListener('click', e => {
    const b = e.target.closest('[data-indcta]'); if (!b) return; const i = IND.find(x => x.id === b.dataset.indcta);
    const map = { hotel: 'web', clinic: 'plat', estate: 'crm', car: 'plat', shop: 'shop', pro: 'web' };
    prefill(map[i.id], lang === 'sq' ? `Jam i interesuar për një zgjidhje për: ${L(i.t)}.` : `I'm interested in a solution for: ${L(i.t)}.`)
  });

  /* ============ work / concepts ============ */
  let workF = 'all';
  function renderProjects() {
    const fs = [['all', 'f_all'], ['website', 'f_web'], ['platform', 'f_plat'], ['brand', 'f_brand']];
    $('#workFilters').innerHTML = fs.map(([k, t]) => `<button class="filter ${k === workF ? 'active' : ''}" data-filter="${k}">${tx(t)}</button>`).join('');
    $('#workGrid').innerHTML = PROJ.map((p, i) => `<article class="project ${rv()} ${workF !== 'all' && p.cat !== workF ? 'hidden' : ''}" data-proj="${i}" tabindex="0" role="button" aria-label="${L(p.t)}">
          <div class="project-art ${p.image ? 'has-project-image' : ''}">
            ${p.image ? `<img class="project-image" src="${p.image}" alt="${L(p.t)}" loading="lazy">` : `<div class="browser"><div class="browser-bar"><i></i><i></i><i></i></div><div class="site-mock"><div class="mock-copy"><b>${L(p.m)}</b><span></span><span></span><em></em></div><div class="mock-photo"></div></div></div>`}
          </div>
          <div class="project-info"><div><h3>${L(p.t)}</h3><p>${L(p.s)}</p></div><span class="project-tag">${L(p.tag)}</span></div></article>`).join('');
    observe($('#workGrid'));
  }
  $('#workFilters').addEventListener('click', e => { const b = e.target.closest('[data-filter]'); if (b) { workF = b.dataset.filter; renderProjects() } });
  function openProject(i) {
    const p = PROJ[i];
    openModal(`${p.image ? `<img class="project-modal-image" src="${p.image}" alt="${L(p.t)}">` : ''}<div class="kicker">${tx('proj_k')}</div><h3>${L(p.t)}</h3><p>${L(p.d)}</p><h4>${tx('feat')}</h4><ul class="ind-list">${L(p.f).map(x => `<li>${x}</li>`).join('')}</ul><div class="actions"><button class="btn btn-gold" data-cta="proj:${i}">${tx('proj_cta')}</button><a class="btn btn-ghost" href="html/work-detail.html?project=${encodeURIComponent(p.id)}">${tx('proj_learn')}</a></div>`);
  }
  $('#workGrid').addEventListener('click', e => { const c = e.target.closest('[data-proj]'); if (c) openProject(+c.dataset.proj) });
  $('#workGrid').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const c = e.target.closest('[data-proj]'); if (c) { e.preventDefault(); openProject(+c.dataset.proj) } } });

  /* modal call-to-actions */
  $('#modalBody').addEventListener('click', e => {
    const c = e.target.closest('[data-cta]'); if (!c) return; const [kind, v] = c.dataset.cta.split(':'); closeModal();
    if (kind === 'svc') { const s = SVC.find(x => x.id === v); if (s.q) presetQuote([s.q]); else prefill('support', '') }
    if (kind === 'proj') discussProject(PROJ[+v]);
  });

  /* ============ process steps ============ */
  let stepOpen = 0;
  function renderSteps() {
    $('#steps').innerHTML = STEPS.map((s, i) => `<button type="button" class="step ${i === stepOpen ? 'open' : ''}" data-step="${i}" aria-expanded="${i === stepOpen}"><div class="step-no">0${i + 1}</div><div><h3>${L(s.t)}</h3><p>${L(s.d)}</p><div class="get">${L(s.g)}</div></div></button>`).join('');
  }
  $('#steps').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) { stepOpen = +b.dataset.step; renderSteps() } });

  /* ============ pricing packages ============ */
  function renderPricing() {
    $('#priceGrid').innerHTML = PKG.map(p => `<article class="price-card ${p.feat ? 'featured' : ''}"><div class="price-label">${L(p.l)}</div><h3>${p.id}</h3><p>${L(p.d)}</p><ul>${L(p.f).map(x => `<li>${x}</li>`).join('')}</ul><a class="btn ${p.feat ? 'btn-gold' : ''}" href="#quote" data-plan="${p.id}">${tx('pc_btn')} ${p.id}</a></article>`).join('');
  }
  $('#priceGrid').addEventListener('click', e => { const a = e.target.closest('[data-plan]'); if (!a) return; e.preventDefault(); const p = PKG.find(p => p.id === a.dataset.plan); presetQuote(p.p, p.id) });

  /* ============ FAQ with search ============ */
  let faqOpen = -1;
  function renderFaq() {
    const q = ($('#faqSearch').value || '').trim().toLowerCase();
    const items = FAQ.map((f, i) => ({ f, i })).filter(({ f }) => !q || (L(f.q) + ' ' + L(f.a)).toLowerCase().includes(q));
    $('#faqList').innerHTML = items.length ? items.map(({ f, i }) => `<div class="faq-item ${i === faqOpen ? 'open' : ''}"><button class="faq-q" data-faq="${i}" aria-expanded="${i === faqOpen}"><span>${L(f.q)}</span><span>＋</span></button><div class="faq-a"><div><p>${L(f.a)}</p></div></div></div>`).join('') : `<div class="faq-none">${tx('fq_none')} <a href="#contact">${tx('fq_ask')}</a></div>`;
  }
  $('#faqList').addEventListener('click', e => { const b = e.target.closest('[data-faq]'); if (!b) return; const i = +b.dataset.faq; faqOpen = faqOpen === i ? -1 : i; renderFaq() });
  $('#faqSearch').addEventListener('input', renderFaq);

  /* ============ package finder quiz ============ */
  const QZ = [
    {
      t: ["What is your main goal right now?", "Cili është qëllimi yt kryesor tani?"], o: [
        { l: ["Get a professional website", "Të kem një faqe web profesionale"], s: { Launch: 2 } },
        { l: ["Sell products online", "Të shes produkte online"], s: { Launch: 1, Connect: 1 }, sv: 'shop' },
        { l: ["Organise customers and leads", "Të organizoj klientët dhe kontaktet"], s: { Connect: 2 } },
        { l: ["Save time on repetitive work", "Të kursej kohë nga puna përsëritëse"], s: { Connect: 2 } },
        { l: ["Build a custom tool or platform", "Të ndërtoj një mjet ose platformë të personalizuar"], s: { Platform: 3 } },
        { l: ["Refresh my brand and design", "Të rifreskoj brandin dhe dizajnin"], s: { Launch: 1 }, sv: 'brand' }]
    },
    {
      t: ["Where are you starting from?", "Nga ku po nisni?"], o: [
        { l: ["From scratch", "Nga zero"], s: { Launch: 1 } },
        { l: ["I have a website that needs improving", "Kam një faqe që duhet përmirësuar"], s: { Launch: 1, Connect: 1 } },
        { l: ["I use several disconnected tools", "Përdor disa mjete të palidhura"], s: { Connect: 2 } }]
    },
    {
      t: ["How big is your team?", "Sa i madh është ekipi yt?"], o: [
        { l: ["Just me", "Vetëm unë"], s: { Launch: 1 } },
        { l: ["2–10 people", "2–10 persona"], s: { Connect: 1 } },
        { l: ["More than 10", "Mbi 10 persona"], s: { Connect: 1, Platform: 1 } }]
    },
    {
      t: ["How tailored should it be?", "Sa e personalizuar duhet të jetë?"], o: [
        { l: ["A ready-made structure is fine", "Një strukturë e gatshme më mjafton"], s: { Launch: 1 } },
        { l: ["Some customisation", "Pak personalizim"], s: { Connect: 1 } },
        { l: ["Fully custom, built around us", "Plotësisht e personalizuar, rreth nesh"], s: { Platform: 2 } }]
    }
  ];
  const PKGWHY = {
    Launch: ["A polished, professional website is the right first step: clear, fast and ready to bring in enquiries.", "Një faqe web profesionale dhe e kujdesshme është hapi i duhur i parë: e qartë, e shpejtë dhe gati të sjellë kërkesa."],
    Connect: ["You would benefit most from connecting your website, customers and daily workflows, so less work is done by hand.", "Do të përfitosh më shumë duke lidhur faqen, klientët dhe punën e përditshme, që më pak punë të bëhet me dorë."],
    Platform: ["Your needs point to a tailored product: a custom platform built around your processes and users.", "Nevojat e tua tregojnë për një produkt të personalizuar: një platformë e ndërtuar rreth proceseve dhe përdoruesve të tu."]
  };
  const F = { a: [] };
  function scoreFinder() { const s = { Launch: 0, Connect: 0, Platform: 0 }; F.a.forEach((ai, qi) => { const sc = QZ[qi].o[ai].s; for (const k in sc) s[k] += sc[k] }); return ['Launch', 'Platform'].reduce((b, k) => s[k] > s[b] ? k : b, 'Connect') }
  function finderMsg(pk) { const ans = F.a.map((ai, qi) => L(QZ[qi].o[ai].l)).join('; '); return lang === 'sq' ? `Përshëndetje MAREVA! Kuizi i paketave më rekomandoi: ${pk}. Përgjigjet e mia: ${ans}.` : `Hi MAREVA! The package quiz recommended: ${pk}. My answers: ${ans}.` }
  function renderFinder() {
    const box = $('#finderBox'), n = QZ.length, k = F.a.length;
    const bars = `<div class="wiz-steps">${QZ.map((_, i) => `<span class="wiz-step ${i <= k ? 'done' : ''}"></span>`).join('')}</div>`;
    if (k < n) {
      const q = QZ[k];
      box.innerHTML = bars + `<div class="fd-count">${tx('fd_q')} ${k + 1} ${tx('fd_of')} ${n}</div><h3 class="wiz-title">${L(q.t)}</h3><div class="choice-grid" style="margin-top:18px">${q.o.map((o, i) => `<button type="button" class="choice" data-f="${i}"><b>${L(o.l)}</b></button>`).join('')}</div>${k ? `<div class="wiz-nav"><button type="button" class="btn btn-ghost" data-fd="back">← ${tx('back')}</button><span></span></div>` : ''}`;
      return;
    }
    const pk = scoreFinder(), p = PKG.find(x => x.id === pk);
    box.innerHTML = bars + `<div class="fd-result"><div class="kicker">${tx('fd_rec')}</div><h3>${pk}</h3><p class="fd-why">${L(PKGWHY[pk])}</p><ul class="ind-list">${L(p.f).map(x => `<li>${x}</li>`).join('')}</ul><div class="fd-based"><small>${tx('fd_based')}</small><div class="fd-chips">${F.a.map((ai, qi) => `<span>${L(QZ[qi].o[ai].l)}</span>`).join('')}</div></div><div class="actions"><button type="button" class="btn btn-navy" data-fd="talk">${tx('fd_talk')}</button>${CONFIG.whatsapp ? `<button type="button" class="btn btn-ghost" data-fd="wa"><svg class="wa-i"><use href="#waI"/></svg>${tx('wa_chat')}</button>` : ''}<button type="button" class="btn btn-ghost" data-fd="redo">↺ ${tx('fd_redo')}</button></div></div>`;
  }
  $('#finderBox').addEventListener('click', e => {
    const c = e.target.closest('[data-f]'); if (c) { F.a.push(+c.dataset.f); renderFinder(); return }
    const b = e.target.closest('[data-fd]'); if (!b) return; const k = b.dataset.fd;
    if (k === 'back') { F.a.pop(); renderFinder() }
    else if (k === 'redo') { F.a = []; renderFinder() }
    else if (k === 'talk') prefill('unsure', finderMsg(scoreFinder()));
    else if (k === 'wa') waOpen(finderMsg(scoreFinder()));
  });

  /* ============ quote calculator ============ */
  const Q = { step: 0, svc: new Set(), plan: '', pages: 3, langs: 1, feat: new Set(), rush: false, care: true, c: { name: '', email: '', phone: '', business: '', notes: '' } };
  const hasSite = () => Q.svc.has('web') || Q.svc.has('shop');
  function calc() {
    let lo = 0, hi = 0; Q.svc.forEach(s => { lo += PRICE[s][0]; hi += PRICE[s][1] });
    if (hasSite() && Q.pages > 5) { lo += (Q.pages - 5) * EXTRA_PAGE[0]; hi += (Q.pages - 5) * EXTRA_PAGE[1] }
    Q.feat.forEach(f => { lo += ADD[f][0]; hi += ADD[f][1] });
    if (hasSite() || Q.svc.has('plat')) { const m = 1 + EXTRA_LANG * (Q.langs - 1); lo *= m; hi *= m }
    if (Q.rush) { lo *= 1 + RUSH; hi *= 1 + RUSH }
    const r = n => Math.round(n / 50) * 50; return { lo: r(lo), hi: r(hi) };
  }
  const svcName = id => L(SVCQ.find(s => s.id === id).t);
  function summaryLines() {
    const out = []; if (Q.svc.size) out.push([...Q.svc].map(svcName).join(', '));
    if (hasSite()) out.push(`${Q.pages} ${tx('pages_u')}`);
    if ((hasSite() || Q.svc.has('plat')) && Q.langs > 1) out.push(`${Q.langs} ${tx('q_langs').toLowerCase()}`);
    FEATS.filter(([k]) => Q.feat.has(k)).forEach(([, t]) => out.push(L(t)));
    if (Q.rush) out.push(tx('q_rush')); if (Q.care) out.push(tx('q_care')); return out;
  }
  function updateEstimate() {
    const has = Q.svc.size > 0, { lo, hi } = calc();
    const level = !has ? 'none' : hi < 2200 ? 'starter' : hi < 6000 ? 'growth' : 'advanced';
    const hint = level === 'starter' ? tx('hint_starter') : level === 'growth' ? tx('hint_growth') : level === 'advanced' ? tx('hint_advanced') : tx('est_none');
    $('#estimate').innerHTML = `<small>${tx('est_t')}</small><div class="est-amt ${has ? '' : 'empty'}">${hint}</div><div class="est-sub">${has && Q.care ? tx('est_month') : ''}</div><h4 class="est-list-heading">${tx('hint_factors')}</h4><ul class="est-list">${summaryLines().map(l => `<li>${l}</li>`).join('')}</ul><p class="est-note">${has ? tx('hint_features') + ' ' : ''}${tx('est_note')}</p>${has ? `<button type="button" class="est-reset" id="estReset">↺ ${tx('est_reset')}</button>` : ''}`;
  }
  function resetQ() { Q.step = 0; Q.svc = new Set(); Q.plan = ''; Q.pages = 5; Q.langs = 1; Q.feat = new Set(); Q.rush = false; Q.care = false; renderQuote() }
  function presetQuote(list, planName = '') { resetQ(); Q.plan = planName; list.forEach(s => Q.svc.add(s)); Q.step = 1; renderQuote(); $('#quote').scrollIntoView({ behavior: 'smooth' }) }
  function renderQuote() {
    const m = $('#wizMain');
    let h = `<div class="wiz-steps">${[0, 1, 2].map(i => `<span class="wiz-step ${i <= Q.step ? 'done' : ''}"></span>`).join('')}</div>`;
    if (Q.plan) h += `<div class="selected-plan-note"><div><span>${tx('plan_selected')}</span><strong>${Q.plan}</strong></div><p>${tx('plan_adjust')}</p></div>`;
    if (Q.step === 0) {
      h += `<h3 class="wiz-title">${tx('q1t')}</h3><p class="wiz-sub">${tx('q1s')}</p><div class="choice-grid">${SVCQ.map(s => `<button type="button" class="choice ${Q.svc.has(s.id) ? 'sel' : ''}" data-q="svc" data-v="${s.id}" aria-pressed="${Q.svc.has(s.id)}"><b>${s.ic} ${L(s.t)}</b><span>${L(s.h)}</span></button>`).join('')}</div><div class="wiz-nav"><span></span><button type="button" class="btn btn-gold" data-q="next" ${Q.svc.size ? '' : 'disabled'}>${tx('next')} →</button></div>`;
    } else if (Q.step === 1) {
      h += `<h3 class="wiz-title">${tx('q2t')}</h3><p class="wiz-sub">${tx('q2s')}</p>`;
      if (hasSite()) h += `<div class="opt-label"><span>${tx('q_pages')}</span><output id="pagesOut">${Q.pages} ${tx('pages_u')}</output></div><input type="range" id="pagesRange" min="3" max="20" value="${Q.pages}" aria-label="${tx('q_pages')}">`;
      if (hasSite() || Q.svc.has('plat')) h += `<div class="opt-label"><span>${tx('q_langs')}</span></div><div class="seg">${[1, 2, 3].map(n => `<button type="button" class="choice ${Q.langs === n ? 'sel' : ''}" data-q="langs" data-v="${n}" aria-pressed="${Q.langs === n}"><b>${n}</b></button>`).join('')}</div>`;
      h += `<div class="opt-label"><span>${tx('q_feat')}</span></div><div class="choice-grid">${FEATS.map(([k, t]) => `<button type="button" class="choice ${Q.feat.has(k) ? 'sel' : ''}" data-q="feat" data-v="${k}" aria-pressed="${Q.feat.has(k)}"><b>${L(t)}</b></button>`).join('')}</div>`;
      h += `<div class="opt-label"><span>${tx('q_time')}</span></div><div class="seg"><button type="button" class="choice ${!Q.rush ? 'sel' : ''}" data-q="rush" data-v="0"><b>${tx('q_std')}</b></button><button type="button" class="choice ${Q.rush ? 'sel' : ''}" data-q="rush" data-v="1"><b>${tx('q_rush')}</b></button></div>`;
      h += `<div class="opt-label"><span>${tx('q_care')}</span></div><button type="button" class="choice ${Q.care ? 'sel' : ''}" data-q="care" aria-pressed="${Q.care}" style="width:100%"><b>${tx('q_care')}</b><span>${tx('q_care_h')}</span></button>`;
      h += `<div class="wiz-nav"><button type="button" class="btn btn-ghost" data-q="back">← ${tx('back')}</button><button type="button" class="btn btn-gold" data-q="next">${tx('next')} →</button></div>`;
    } else {
      const c = Q.c;
      h += `<h3 class="wiz-title">${tx('q3t')}</h3><p class="wiz-sub">${tx('q3s')}</p><form id="quoteForm" class="contact-form" novalidate><div class="field"><label for="qn">${tx('l_name')}</label><input id="qn" name="name" value="" autocomplete="name" required></div><div class="field"><label for="qe">${tx('l_email')}</label><input id="qe" name="email" type="email" autocomplete="email" required></div><div class="field"><label for="qp">${tx('l_phone')}</label><input id="qp" name="phone" type="tel" autocomplete="tel"></div><div class="field"><label for="qb">${tx('l_biz')}</label><input id="qb" name="business" autocomplete="organization"></div><div class="field full"><label for="qm">${tx('m_notes')}</label><textarea id="qm" name="notes" placeholder="${tx('ph_msg')}"></textarea></div><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="field full btn-row"><button type="button" class="btn btn-ghost" data-q="back">← ${tx('back')}</button><button type="submit" class="btn btn-gold">${tx('btn_email')}</button>${CONFIG.whatsapp ? `<button type="button" class="btn btn-navy" id="quoteWa">${tx('btn_wa')}</button>` : ''}</div></form>`;
    }
    m.innerHTML = h;
    if (Q.step === 2) { const f = $('#quoteForm'); const el = f.elements; el.name.value = Q.c.name; el.email.value = Q.c.email; el.phone.value = Q.c.phone; el.business.value = Q.c.business; el.notes.value = Q.c.notes }
    updateEstimate();
  }
  $('#wizMain').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return; const k = b.dataset.q, v = b.dataset.v;
    if (k === 'svc') { Q.svc.has(v) ? Q.svc.delete(v) : Q.svc.add(v) }
    else if (k === 'langs') Q.langs = +v;
    else if (k === 'feat') { Q.feat.has(v) ? Q.feat.delete(v) : Q.feat.add(v) }
    else if (k === 'rush') Q.rush = v === '1';
    else if (k === 'care') Q.care = !Q.care;
    else if (k === 'next' && Q.svc.size) Q.step = Math.min(2, Q.step + 1);
    else if (k === 'back') Q.step = Math.max(0, Q.step - 1);
    renderQuote();
    if (k === 'next' || k === 'back') $('#quote').scrollIntoView({ behavior: 'smooth' });
  });
  $('#wizMain').addEventListener('input', e => {
    if (e.target.id === 'pagesRange') { Q.pages = +e.target.value; $('#pagesOut').textContent = `${Q.pages} ${tx('pages_u')}`; updateEstimate() }
    else if (e.target.form && e.target.form.id === 'quoteForm' && e.target.name in Q.c) Q.c[e.target.name] = e.target.value;
  });
  $('#estimate').addEventListener('click', e => { if (e.target.id === 'estReset') resetQ() });
  function quoteMessage() {
    const c = Q.c;
    return [`${tx('m_quote')}`, '', ...(Q.plan ? [`${tx('m_plan')}: ${Q.plan}`, ''] : []), `${tx('m_name')}: ${c.name}`, `${tx('m_email')}: ${c.email}`, `${tx('m_phone')}: ${c.phone || tx('m_none')}`, `${tx('m_biz')}: ${c.business || tx('m_none')}`, '', ...summaryLines().map(l => `- ${l}`), c.notes ? `\n${tx('m_notes')}: ${c.notes}` : ''].join('\n');
  }
  function quoteValid() { const f = $('#quoteForm'); if (!f) return false; if (f.elements.website.value) return false; if (!f.reportValidity()) { return false } return true }

  $('#wizMain').addEventListener('submit', async e => {
    if (e.target.id !== 'quoteForm') return;

    e.preventDefault();
    if (!quoteValid()) return;

    const f = e.target;
    const button = f.querySelector('button[type="submit"]');
    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = lang === 'sq' ? 'Duke dërguar...' : 'Sending...';

    try {
      const firebase = await window.marevaFirebaseReady;

      await firebase.saveProjectRequest({
        name: Q.c.name.trim(),
        email: Q.c.email.trim(),
        phone: Q.c.phone.trim(),
        business: Q.c.business.trim(),

        plan: Q.plan || '',
        services: [...Q.svc].map(svcName),
        features: FEATS
          .filter(([k]) => Q.feat.has(k))
          .map(([, t]) => L(t)),

        pages: hasSite() ? Q.pages : 0,
        languages: (hasSite() || Q.svc.has('plat')) ? Q.langs : 0,

        rush: Q.rush,
        care: Q.care,
        notes: Q.c.notes.trim()
      });

      toast(lang === 'sq'
        ? 'Kërkesa u dërgua me sukses!'
        : 'Your project request was submitted successfully!');

      Q.c = {
        name: '',
        email: '',
        phone: '',
        business: '',
        notes: ''
      };

      resetQ();

    } catch (error) {
      console.error('Project request error:', error);

      toast(lang === 'sq'
        ? 'Dërgimi dështoi. Ju lutemi provoni përsëri.'
        : 'Submission failed. Please try again.');

    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  });

  $('#wizMain').addEventListener('click', e => { if (e.target.id === 'quoteWa' && quoteValid()) waOpen(quoteMessage()) });

  /* ============ sending (endpoint → mailto fallback / WhatsApp) ============ */
  async function deliver(subject, body, fields) {
    if (CONFIG.formEndpoint) {
      try { const r = await fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ subject, message: body, ...fields }) }); if (r.ok) { toast(tx('t_sent')); return } } catch (err) { }
    }
    toast(tx('t_open'));
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  function waOpen(text) { window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener') }

  /* ============ contact form ============ */
  function fillSelects() {
    $$('.sel-service').forEach(s => { const v = s.value; s.innerHTML = SEL.map(([k, t]) => `<option value="${k}">${L(t)}</option>`).join(''); s.value = v || 'web' });
  }
  const selLabel = k => L(SEL.find(s => s[0] === k)[1]);
  function contactMessage(f) {
    const d = new FormData(f);
    return [`${tx('m_name')}: ${d.get('name')}`, `${tx('m_email')}: ${d.get('email')}`, `${tx('m_phone')}: ${d.get('phone') || tx('m_none')}`, `${tx('m_biz')}: ${d.get('business') || tx('m_none')}`, `${tx('m_service')}: ${selLabel(d.get('service'))}`, '', `${tx('m_msg')}:`, d.get('message')].join('\n');
  }
  function contactValid(f) { if (f.elements.website.value) return false; if (!f.reportValidity()) { return false } return true }

  $('#contactForm').addEventListener('submit', async e => {
    e.preventDefault();

    const f = e.target;
    if (!contactValid(f)) return;

    const d = new FormData(f);
    const button = f.querySelector('button[type="submit"]');
    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = lang === 'sq' ? 'Duke dërguar...' : 'Sending...';

    try {
      const firebase = await window.marevaFirebaseReady;

      await firebase.saveInquiry({
        name: d.get('name').trim(),
        email: d.get('email').trim(),
        phone: d.get('phone').trim(),
        business: d.get('business').trim(),
        service: selLabel(d.get('service')),
        message: d.get('message').trim()
      });

      toast(tx('t_sent'));
      f.reset();
      fillSelects();

    } catch (error) {
      console.error('Firestore submission error:', error);

      toast(lang === 'sq'
        ? 'Dërgimi dështoi. Ju lutemi provoni përsëri.'
        : 'Submission failed. Please try again.');

    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  });
  $('#waSend').addEventListener('click', () => { const f = $('#contactForm'); if (contactValid(f)) waOpen(contactMessage(f)) });
  function setTab(t) { $$('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === t)); $('#contactForm').hidden = t !== 'msg'; $('#bookForm').hidden = t !== 'book' }
  $$('[data-tab]').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  function prefill(svc, msg) { setTab('msg'); $('#service').value = svc || 'unsure'; if (msg) $('#message').value = msg; $('#contact').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#message').focus({ preventScroll: true }), 700) }
  function discussProject(project) {
    const service = project.cat === 'brand' ? 'brand' : project.cat === 'platform' ? 'plat' : 'web';
    const message = lang === 'sq'
      ? `Do të doja një koncept të ngjashëm me: ${L(project.t)}.`
      : `I'd like a concept similar to: ${L(project.t)}.`;
    prefill(service, message);
  }
  function renderDirect() {
    const links = [`<a href="mailto:${CONFIG.email}">${CONFIG.email}</a>`];
    if (CONFIG.whatsapp) links.push(`<a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`);
    $('#direct').innerHTML = links.join('');
  }

  /* ============ booking ============ */
  const B = { day: null, slot: null };
  function nextDays(n) { const out = [], d = new Date(); while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) out.push(new Date(d)) } return out }
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const loc = () => lang === 'sq' ? 'sq-AL' : 'en-GB';
  function renderBooking() {
    const days = nextDays(CONFIG.bookingDays);
    $('#dayChips').innerHTML = days.map(d => { const k = iso(d); return `<button type="button" class="filter ${B.day === k ? 'active' : ''}" data-day="${k}">${d.toLocaleDateString(loc(), { weekday: 'short' })}<small>${d.toLocaleDateString(loc(), { day: 'numeric', month: 'short' })}</small></button>` }).join('');
    $('#slotChips').innerHTML = CONFIG.slots.map(s => `<button type="button" class="filter ${B.slot === s ? 'active' : ''}" data-slot="${s}">${s}</button>`).join('');
  }
  $('#dayChips').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) { B.day = b.dataset.day; renderBooking() } });
  $('#slotChips').addEventListener('click', e => { const b = e.target.closest('[data-slot]'); if (b) { B.slot = b.dataset.slot; renderBooking() } });
  function bookMessage(f) {
    const d = new FormData(f), dt = new Date(B.day + 'T12:00:00');
    return [tx('m_book'), '', `${tx('m_date')}: ${dt.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} (${B.day})`, `${tx('m_time')}: ${B.slot} (Europe/Tirane)`, `${tx('m_name')}: ${d.get('name')}`, `${tx('m_email')}: ${d.get('email')}`, `${tx('m_service')}: ${selLabel(d.get('service'))}`].join('\n');
  }
  function bookValid(f) { if (f.elements.website.value) return false; if (!B.day || !B.slot) { toast(tx('t_pick')); return false } return f.reportValidity() }
  $('#bookForm').addEventListener('submit', async e => {
    e.preventDefault();

    const f = e.target;
    if (!bookValid(f)) return;

    const d = new FormData(f);
    const button = f.querySelector('button[type="submit"]');
    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = lang === 'sq' ? 'Duke dërguar...' : 'Sending...';

    try {
      const firebase = await window.marevaFirebaseReady;

      await firebase.saveBooking({
        name: d.get('name').trim(),
        email: d.get('email').trim(),
        date: B.day,
        time: B.slot,
        service: $('#btopic').selectedOptions[0]?.textContent.trim() || '',
        message: ''
      });

      toast(lang === 'sq'
        ? 'Rezervimi u dërgua me sukses!'
        : 'Your booking was submitted successfully!');

      f.reset();

    } catch (error) {
      console.error('Firebase booking error:', error);

      toast(lang === 'sq'
        ? 'Rezervimi dështoi. Ju lutemi provoni përsëri.'
        : 'Booking failed. Please try again.');

    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  });
  $('#waBook').addEventListener('click', () => { const f = $('#bookForm'); if (bookValid(f)) waOpen(bookMessage(f)) });

  /* ============ reveal on scroll ============ */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { let n = 0; es.forEach(e => { if (e.isIntersecting) { const t = e.target, d = n++ * 90; t.style.transitionDelay = d + 'ms'; t.classList.add('visible'); io.unobserve(t); setTimeout(() => { t.style.transitionDelay = '' }, 900 + d) } }) }, { threshold: .12 }) : null;
  function observe(root) { $$('.reveal:not(.visible)', root).forEach(el => io ? io.observe(el) : el.classList.add('visible')) }

  /* ============ nav, scroll, language ============ */
  const menuBtn = $('.menu-btn'), nav = $('#mainNav');
  menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); menuBtn.textContent = o ? '×' : '☰'; menuBtn.setAttribute('aria-label', o ? 'Close navigation' : 'Open navigation') });
  nav.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href');
    const target = href && href.charAt(0) === '#' ? document.getElementById(href.slice(1)) : null;
    if (target) {
      e.preventDefault();
      const root = document.documentElement;
      const scrollPadding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const targetY = target.getBoundingClientRect().top + (window.scrollY || root.scrollTop) - scrollPadding;
      if (window.location.hash !== href) history.pushState(null, '', href);
      animateScrollTo(targetY, 3000);
    }
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = '☰';
    menuBtn.setAttribute('aria-label', 'Open navigation');
  });
  
const aboutFlipCard = $('#aboutFlipCard');

if (aboutFlipCard) {
  let aboutPointerOver = false;
  let aboutCardFocused = false;
  let aboutAutoFlipped = false;

  function updateAboutFlip() {
    const flipped =
      aboutPointerOver || aboutCardFocused || aboutAutoFlipped;

    aboutFlipCard.classList.toggle('is-flipped', flipped);

    $('#aboutPanelFront').setAttribute('aria-hidden', String(flipped));
    $('#aboutPanelBack').setAttribute('aria-hidden', String(!flipped));
  }

  // Automatic flip every 7 seconds
  const aboutFlipInterval = setInterval(() => {
    if (aboutPointerOver || aboutCardFocused) return;

    aboutAutoFlipped = !aboutAutoFlipped;
    updateAboutFlip();
  }, 4000);

  aboutFlipCard.addEventListener('mouseenter', () => {
    aboutPointerOver = true;
    updateAboutFlip();
  });

  aboutFlipCard.addEventListener('mouseleave', () => {
    aboutPointerOver = false;
    updateAboutFlip();
  });

  aboutFlipCard.addEventListener('focusin', () => {
    aboutCardFocused = true;
    updateAboutFlip();
  });

  aboutFlipCard.addEventListener('focusout', e => {
    if (aboutFlipCard.contains(e.relatedTarget)) return;

    aboutCardFocused = false;
    updateAboutFlip();
  });
}

  const SECS = ['services', 'industries', 'work', 'pricing', 'finder', 'quote', 'about', 'faq', 'contact'];
  let tick = false;
  function onScroll() {
    tick = false; const h = document.documentElement;
    $('#progress').style.width = (h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1) * 100) + '%';
    $('#toTop').classList.toggle('show', h.scrollTop > 700);
    if (h.scrollTop < 900) $('.hero-art').style.setProperty('--sy', (h.scrollTop * .12) + 'px');
    let cur = ''; SECS.forEach(id => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= 140) cur = id });
    $$('.links a:not(.nav-cta)').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll) } }, { passive: true });
  let scrollFrame = 0, savedScrollBehavior = '';
  function animateScrollTo(targetY, duration) {
    const root = document.documentElement;
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    else savedScrollBehavior = root.style.scrollBehavior;
    const startY = window.scrollY || root.scrollTop;
    const endY = Math.max(0, Math.min(targetY, root.scrollHeight - root.clientHeight));
    if (Math.abs(startY - endY) < 1) {
      scrollFrame = 0;
      root.style.scrollBehavior = savedScrollBehavior;
      return;
    }
    const startedAt = performance.now();
    root.style.scrollBehavior = 'auto';
    const animateScroll = now => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      window.scrollTo(0, startY + (endY - startY) * eased);
      if (progress < 1) scrollFrame = requestAnimationFrame(animateScroll);
      else {
        scrollFrame = 0;
        root.style.scrollBehavior = savedScrollBehavior;
      }
    };
    scrollFrame = requestAnimationFrame(animateScroll);
  }
  $('#toTop').addEventListener('click', () => animateScrollTo(0, 2000));
  $$('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; try { localStorage.setItem('mareva-lang', lang) } catch (e) { } renderAll() }));

  function renderAll() {
    applyStatic(); renderMarquee(); renderServices(); renderInd(); renderProjects(); renderSteps(); renderPricing(); renderFaq(); renderFinder(); renderQuote(); fillSelects(); renderBooking(); renderDirect(); renderWa(); startRot();
  }
  $('#year').textContent = new Date().getFullYear();
  function renderWa() { if (!CONFIG.whatsapp) return; const u = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(tx('wa_msg'))}`; $$('.wa-link').forEach(a => { a.href = u }) }
  if (CONFIG.whatsapp) {
    $$('.wa-only').forEach(e => { e.hidden = false }); document.body.classList.add('has-fab'); $('#waSend').hidden = false; $('#waBook').hidden = false;
    let gone = false; try { gone = sessionStorage.getItem('mareva-wa-x') === '1' } catch (e) { }
    if (!gone) setTimeout(() => { $('#waPop').hidden = false }, 8000);
    $('#waPopX').addEventListener('click', () => { $('#waPop').hidden = true; try { sessionStorage.setItem('mareva-wa-x', '1') } catch (e) { } });
  }
  /* hover tilt + hero parallax (mouse devices only, skipped with reduced motion) */
  const motionOK = matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (motionOK) {
    [['#serviceGrid', '.service'], ['#priceGrid', '.price-card']].forEach(([sel, cls]) => {
      const g = $(sel);
      g.addEventListener('pointermove', e => {
        const c = e.target.closest(cls); if (!c) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%'); c.style.transition = 'transform .12s ease-out';
        c.style.transform = `perspective(900px) rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 8}deg) translateY(-6px)`
      });
      g.addEventListener('pointerout', e => { const c = e.target.closest(cls); if (c && !c.contains(e.relatedTarget)) { c.style.transition = 'transform .4s ease'; c.style.transform = '' } });
    });
  }
  $$('.section-head,.intro,.about-copy,.contact-copy,.cta-inner,.faq-search').forEach(e => e.classList.add('reveal'));

  // Show the offer once per browser tab session, not on every refresh.
  const promo = $('#promoPopup');
  const promoClose = $('#promoClose');
  function closePromo() {
    if (promo) promo.hidden = true;
    try { sessionStorage.setItem('mareva-promo-seen', '1'); } catch (e) { }
  }
  if (promoClose) promoClose.addEventListener('click', closePromo);
  if (promo) {
    const countdown = $('#promoCountdown');
    const countdownUnits = {
      days: $('#promoDays'),
      hours: $('#promoHours'),
      minutes: $('#promoMinutes'),
      seconds: $('#promoSeconds')
    };
    const now = new Date();
    const countdownTarget = new Date(now.getFullYear(), 11, 25);
    if (countdownTarget <= now) countdownTarget.setFullYear(countdownTarget.getFullYear() + 1);
    function updateCountdown() {
      if (!countdown) return;
      const totalSeconds = Math.max(0, Math.floor((countdownTarget.getTime() - Date.now()) / 1000));
      countdownUnits.days.textContent = String(Math.floor(totalSeconds / 86400));
      countdownUnits.hours.textContent = String(Math.floor((totalSeconds % 86400) / 3600));
      countdownUnits.minutes.textContent = String(Math.floor((totalSeconds % 3600) / 60));
      countdownUnits.seconds.textContent = String(totalSeconds % 60);
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);

    let seen = false;
    try { seen = sessionStorage.getItem('mareva-promo-seen') === '1'; } catch (e) { }
    if (!seen) setTimeout(() => {
      promo.hidden = false;
      try { sessionStorage.setItem('mareva-promo-seen', '1'); } catch (e) { }
    }, 650);
    const promoCta = $('#promoCta');
    if (promoCta) promoCta.addEventListener('click', closePromo);
  }

  // Optional batch translation service. It scans all bilingual content data,
  // including services, portfolio entries, FAQs, industries and static UI labels.
  // Provider credentials stay on your server.
  async function loadAutomaticTranslations() {
    if (!CONFIG.translationEndpoint) return;
    const roots = { T, SVC, SVCQ, FEATS, SEL, IND, PROJ, STEPS, PKG, FAQ, QZ, PKGWHY };
    const pairs = [];
    function walk(value, rootName, path = []) {
      if (Array.isArray(value)) {
        if (value.length === 2 && typeof value[0] === 'string' && typeof value[1] === 'string') {
          pairs.push({ rootName, path: path.concat(1), source: value[0] });
          return;
        }
        if (value.length === 2 && Array.isArray(value[0]) && Array.isArray(value[1]) &&
          value[0].every(x => typeof x === 'string') && value[1].every(x => typeof x === 'string')) {
          for (let i = 0; i < Math.min(value[0].length, value[1].length); i++) {
            pairs.push({ rootName, path: path.concat(1, i), source: value[0][i] });
          }
          return;
        }
        value.forEach((child, index) => walk(child, rootName, path.concat(index)));
        return;
      }
      if (value && typeof value === 'object') {
        Object.keys(value).forEach(key => walk(value[key], rootName, path.concat(key)));
      }
    }
    Object.entries(roots).forEach(([name, value]) => walk(value, name));
    if (!pairs.length) return;
    try {
      const response = await fetch(CONFIG.translationEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'en', target: 'sq', texts: pairs.map(item => item.source) })
      });
      if (!response.ok) return;
      const result = await response.json();
      if (!Array.isArray(result.translations) || result.translations.length !== pairs.length) return;
      pairs.forEach((item, index) => {
        const translated = result.translations[index];
        if (typeof translated !== 'string' || !translated.trim()) return;
        let parent = roots[item.rootName];
        item.path.slice(0, -1).forEach(part => { parent = parent[part]; });
        parent[item.path[item.path.length - 1]] = translated;
      });
    } catch (error) {
      console.warn('Automatic translation unavailable; using built-in translations.', error);
    }
  }
  const requestedPlan = new URLSearchParams(location.search).get('plan');
  const initialPlan = PKG.find(p => p.id === requestedPlan);
  
  // Project-detail links carry their slug so the homepage can reuse the card's prefilled contact flow.
  const requestedProject = new URLSearchParams(location.search).get('project');
  const initialProject = PROJ.find(project => project.id === requestedProject);
  if (initialPlan) {
    Q.plan = initialPlan.id;
    initialPlan.p.forEach(service => Q.svc.add(service));
    Q.step = 1;
  }
  loadAutomaticTranslations().finally(() => {
    renderAll(); ready = true; observe(document); onScroll();
    if (initialProject) discussProject(initialProject);
  });
})();
