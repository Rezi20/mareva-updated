(() => {
  'use strict';

  // site-data.js loads first; data-page selects the About, pricing, or project renderer.
  const { T, PROJ, STEPS, PKG } = window.MAREVA_DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
  const localize = value => Array.isArray(value) ? value[language === 'sq' ? 1 : 0] : value;
  let language = 'en';
  try {
    language = localStorage.getItem('mareva-lang') === 'sq' ? 'sq' : 'en';
  } catch (error) {
    // The page can still be used with English when storage is unavailable.
  }

  const copy = {
    about: {
      eyebrow: ['About MAREVA', 'Rreth MAREVA'],
      title: ['Thoughtful digital work, built around your business.', 'Punë dixhitale e menduar, e ndërtuar rreth biznesit tënd.'],
      lead: ['We bring design and practical technology together to make the way your business works feel clearer, more useful and ready to grow.', 'Bashkojmë dizajnin dhe teknologjinë praktike për ta bërë punën e biznesit më të qartë, më të dobishme dhe gati për t’u zhvilluar.'],
      who: ['Who we are', 'Kush jemi'],
      what: ['What we do', 'Çfarë bëjmë'],
      whatFirst: ['We design and build responsive websites, digital platforms and online stores; create brand identities; and help teams organise customer relationships and automate repetitive work.', 'Dizajnojmë dhe ndërtojmë faqe web responsive, platforma dixhitale e dyqane online; krijojmë identitete brandi; dhe ndihmojmë ekipet të organizojnë marrëdhëniet me klientët e të automatizojnë punët që përsëriten.'],
      whatSecond: ['The right solution depends on the way your business works. We start with the needs of your customers and team, then bring together the design, tools and integrations that support those needs.', 'Zgjidhja e duhur varet nga mënyra si funksionon biznesi yt. Nisim nga nevojat e klientëve dhe ekipit, pastaj bashkojmë dizajnin, mjetet dhe integrimet që i mbështesin ato.'],
      how: ['How we work', 'Si punojmë'],
      howHeading: ['A clear, collaborative process', 'Proces i qartë dhe bashkëpunues'],
      howFirst: ['We begin by listening and understanding your goals, current processes and the experience you want customers to have. Together, we define priorities and agree on a realistic scope before work begins.', 'Nisim duke dëgjuar dhe kuptuar qëllimet, proceset aktuale dhe përvojën që dëshiron t’u ofrosh klientëve. Së bashku përcaktojmë prioritetet dhe biem dakord për shtrirjen e projektit para se të fillojë puna.'],
      howSecond: ['During design and development, we share progress and use your feedback to refine the result. Before launch, we test the agreed scope and explain how to use the finished solution; support can continue as your needs evolve.', 'Gjatë dizajnit dhe zhvillimit ndajmë ecurinë dhe përdorim komentet e tua për ta përmirësuar rezultatin. Para publikimit testojmë shtrirjen e dakordësuar dhe shpjegojmë si përdoret zgjidhja; mbështetja mund të vazhdojë ndërsa nevojat ndryshojnë.'],
      cta: ['Have a project in mind? Let’s talk. ', 'Ke një projekt në mendje? Të flasim. ↗'],
      contact: ['Contact us', 'Na kontakto']
    },
    work: {
      eyebrow: ['Selected concept', 'Koncept i zgjedhur'],
      work: ['Our work', 'Punët tona'],
      back: ['← Back to all concepts', '← Kthehu te të gjitha konceptet'],
      imageAlt: ['Concept preview for', 'Pamje paraprake e konceptit për'],
      visual: ['Concept preview', 'Pamje paraprake e konceptit'],
      thinking: ['The thinking behind the concept', 'Mendimi pas konceptit'],
      experience: ['Experience overview', 'Përmbledhje e përvojës'],
      priorities: ['Design priorities', 'Prioritetet e dizajnit'],
      approach: ['How we would shape it', 'Si do ta formësonim'],
      includes: ['What the concept explores', 'Çfarë eksploron koncepti'],
      visit: ['Visit this project', 'Vizito këtë projekt'],
      more: ['Explore other concepts', 'Shiko koncepte të tjera']
    },
    pricing: {
      eyebrow: ['Plan comparison', 'Krahasimi i paketave'],
      title: ['Choose a starting point that fits your next step.', 'Zgjidh një pikënisje që i përshtatet hapit tënd të radhës.'],
      lead: ['Compare the focus and included starting scope of each plan. We confirm the final scope and quote after learning about your needs.', 'Krahaso fokusin dhe shtrirjen fillestare të secilës paketë. Shtrirjen dhe ofertën përfundimtare i konfirmojmë pasi të kuptojmë nevojat e tua.'],
      fit: ['A good fit if…', 'E përshtatshme nëse…'],
      includes: ['Starting scope', 'Shtrirja fillestare'],
      choose: ['Choose this starting point', 'Zgjidh këtë pikënisje'],
      note: ['These are flexible starting plans, not fixed-price or one-size-fits-all packages. Features, content, integrations and project goals can change the final scope.', 'Këto janë pika nisjeje fleksibël, jo paketa me çmim fiks apo zgjidhje të njëjta për të gjithë. Funksionalitetet, përmbajtja, integrimet dhe qëllimet mund të ndryshojnë shtrirjen përfundimtare.'],
      help: ['Still unsure?', 'Ende nuk je i sigurt?'],
      helpLead: ['Tell us what you want to improve. We can recommend a practical scope together.', 'Na trego çfarë dëshiron të përmirësosh. Së bashku mund të rekomandojmë shtrirjen e duhur.'],
      contact: ['Talk through your project', 'Diskuto projektin tënd'],
      detailTitle: ['How the plans differ in practice', 'Si ndryshojnë paketat në praktikë'],
      detailHeading: ['Three clear starting points.', 'Tri pika nisjeje të qarta.'],
      detailLead: ['The plans reflect three different starting needs: a stronger online presence, better-connected day-to-day operations, or a digital product shaped around a specific process.', 'Paketat pasqyrojnë tri nevoja të ndryshme fillestare: prani më të fortë online, operacione të përditshme më të lidhura, ose produkt dixhital të ndërtuar sipas një procesi të caktuar.'],
      scopeTitle: ['What shapes your final scope?', 'Çfarë përcakton shtrirjen përfundimtare?'],
      scopeHeading: ['A clear scope starts with the details.', 'Një shtrirje e qartë nis nga hollësitë.'],
      scopeText: ['We confirm the pages or workflows involved, content and languages, integrations with existing tools, access requirements, and the support needed after launch. These details help us recommend the right plan and prepare a clear proposal.', 'Konfirmojmë faqet ose proceset që nevojiten, përmbajtjen dhe gjuhët, integrimet me mjetet ekzistuese, kërkesat e aksesit dhe mbështetjen pas publikimit. Këto hollësi na ndihmojnë të rekomandojmë paketën e duhur dhe të përgatisim një propozim të qartë.'],
      processTitle: ['From first conversation to launch', 'Nga biseda e parë deri te publikimi']
    }
  };
  const planFit = {
    Launch: ['You need a professional website and a clear way for customers to get in touch.', 'Të duhet një faqe profesionale dhe një mënyrë e qartë që klientët të të kontaktojnë.'],
    Connect: ['You want to organise customer enquiries or reduce repetitive work by connecting tools.', 'Dëshiron të organizosh kërkesat e klientëve ose të ulësh punën e përsëritur duke lidhur mjetet.'],
    Platform: ['You need a tailored application, portal or digital product built around your process.', 'Të duhet një aplikacion, portal ose produkt dixhital i përshtatur sipas proceseve të tua.']
  };
  const planDetails = {
    Launch: ['Launch focuses on a professional web presence: clear core pages, a responsive layout and a straightforward way for customers to make contact. It is a practical starting point when a business needs to explain its services clearly online.', 'Launch përqendrohet te prania profesionale në web: faqe kryesore të qarta, dizajn responsive dhe mënyrë të thjeshtë kontakti për klientët. Është pikënisje praktike kur biznesi duhet t’i shpjegojë qartë shërbimet online.'],
    Connect: ['Connect is for improving the links between customer enquiries, business data and routine tasks. Depending on the agreed scope, this may combine a website with CRM setup, workflow automation, forms or dashboards.', 'Connect synon të përmirësojë lidhjet mes kërkesave të klientëve, të dhënave të biznesit dhe detyrave të përditshme. Sipas shtrirjes së dakordësuar, mund të bashkojë një faqe web me CRM, automatizim procesesh, formularë ose panele.'],
    Platform: ['Platform is for a tailored web application or digital product where users, permissions and workflows need to fit a particular operation. The first step is to define the essential user journeys and build only what supports them.', 'Platform është për aplikacion web ose produkt dixhital të përshtatur, ku përdoruesit, lejet dhe proceset duhet t’i përshtaten një operacioni të caktuar. Hapi i parë është përcaktimi i rrugëve kryesore të përdoruesve dhe ndërtimi i asaj që i mbështet.']
  };

  const linkToContact = '../index.html#contact';

  function hero(eyebrow, title, lead, actions = '') {
    return `<section class="marketing-hero"><div class="wrap marketing-hero-inner"><div class="kicker">${escapeHtml(localize(eyebrow))}</div><h1>${escapeHtml(localize(title))}</h1><p>${escapeHtml(localize(lead))}</p>${actions ? `<div class="actions">${actions}</div>` : ''}<span class="marketing-hero-orbit" aria-hidden="true"></span></div></section>`;
  }

  function renderAbout(root) {
    const page = copy.about;
    root.innerHTML = `${hero(page.eyebrow, page.title, page.lead, `<a class="btn btn-gold" href="${linkToContact}">${escapeHtml(localize(page.contact))}</a>`)}
      <section class="marketing-section"><div class="wrap about-prose">
        <div class="about-prose-block"><div class="kicker">${escapeHtml(localize(page.who))}</div><h2>${escapeHtml(localize(T.ab_h2))}</h2><p>${escapeHtml(localize(T.ab_p2))}</p><p>${escapeHtml(localize(T.ab_p3))}</p></div>
        <div class="about-prose-block"><div class="kicker">${escapeHtml(localize(page.what))}</div><h2>${escapeHtml(localize(T.sv_h))}</h2><p>${escapeHtml(localize(page.whatFirst))}</p><p>${escapeHtml(localize(page.whatSecond))}</p></div>
        <div class="about-prose-block"><div class="kicker">${escapeHtml(localize(page.how))}</div><h2>${escapeHtml(localize(page.howHeading))}</h2><p>${escapeHtml(localize(page.howFirst))}</p><p>${escapeHtml(localize(page.howSecond))}</p></div>
      </div></section>
      <section class="marketing-cta"><div class="wrap"><h2>${escapeHtml(localize(page.cta))}</h2><a class="btn btn-gold" href="${linkToContact}">${escapeHtml(localize(page.contact))}</a></div></section>`;
  }

  function renderWork(root) {
    const query = new URLSearchParams(location.search);
    const id = query.get('project');
    const project = PROJ.find(item => item.id === id);
    if (!project) {
      const page = copy.work;
      root.innerHTML = `<section class="service-detail"><div class="wrap"><div class="kicker">${escapeHtml(localize(page.work))}</div><h1>${escapeHtml(language === 'sq' ? 'Nuk u gjet ky koncept.' : 'That concept could not be found.')}</h1><p class="service-detail-lead">${escapeHtml(language === 'sq' ? 'Zgjidh një koncept nga portofoli për të parë hollësitë.' : 'Choose a concept from the portfolio to view its details.')}</p><a class="btn btn-gold" href="../index.html#work">${escapeHtml(localize(page.more))}</a></div></section>`;
      return;
    }

    const title = localize(project.t);
    const image = project.image
      ? `<img src="${escapeHtml(project.image)}" alt="${escapeHtml(localize(copy.work.imageAlt))} ${escapeHtml(title)}" loading="eager">`
      : `<div class="work-detail-placeholder"><span>${escapeHtml(localize(project.tag))}</span><strong>${escapeHtml(localize(project.m))}</strong><small>${escapeHtml(localize(copy.work.visual))}</small></div>`;
    const projectContact = `../index.html?project=${encodeURIComponent(project.id)}#contact`;
    const discussLabel = escapeHtml(localize(T.proj_cta));
    root.innerHTML = `${hero(copy.work.eyebrow, project.t, project.d, `<a class="btn btn-gold" href="${projectContact}">${discussLabel}</a><a class="btn btn-light" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(localize(copy.work.visit))}</a><a class="btn btn-light" href="../index.html#work">${escapeHtml(localize(copy.work.back))}</a>`)}
      <section class="marketing-section"><div class="wrap work-detail-grid"><div class="work-detail-visual">${image}</div><div class="work-detail-copy"><div class="kicker">${escapeHtml(localize(copy.work.thinking))}</div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(localize(project.approach))}</p><div class="work-detail-narrative"><div><h3>${escapeHtml(localize(copy.work.experience))}</h3><p>${escapeHtml(localize(project.journey))}</p></div><div><h3>${escapeHtml(localize(copy.work.priorities))}</h3><p>${escapeHtml(localize(project.priorities))}</p></div></div></div></div></section>
      <section class="marketing-section marketing-section-tint"><div class="wrap"><div class="section-head"><div><div class="kicker">${escapeHtml(localize(copy.work.includes))}</div><h2>${escapeHtml(title)}</h2></div><p>${escapeHtml(localize(copy.work.approach))}</p></div>
        <h3 class="work-detail-subtitle">${escapeHtml(localize(project.s))}</h3><ul class="marketing-feature-list">${localize(project.f).map(feature => `<li>${escapeHtml(feature)}</li>`).join('')}</ul>
        <div class="marketing-bottom-actions"><a class="btn btn-gold" href="${projectContact}">${discussLabel}</a><a class="btn btn-ghost" href="../index.html#work">${escapeHtml(localize(copy.work.more))}</a></div>
      </div></section>`;
    document.title = `${title} — MAREVA`;
    const description = $('meta[name="description"]');
    if (description) description.content = localize(project.d);
  }

  function renderPricing(root) {
    const page = copy.pricing;
    root.innerHTML = `${hero(page.eyebrow, page.title, page.lead)}
      <section class="marketing-section"><div class="wrap"><div class="marketing-plan-grid">${PKG.map(plan => `<article class="marketing-plan-card ${plan.feat ? 'featured' : ''}"><div class="price-label">${escapeHtml(localize(plan.l))}</div><h2>${escapeHtml(plan.id)}</h2><p class="marketing-plan-description">${escapeHtml(localize(plan.d))}</p><h3>${escapeHtml(localize(page.includes))}</h3><ul>${localize(plan.f).map(feature => `<li>${escapeHtml(feature)}</li>`).join('')}</ul><div class="marketing-plan-fit"><b>${escapeHtml(localize(page.fit))}</b><p>${escapeHtml(localize(planFit[plan.id]))}</p></div><a class="btn ${plan.feat ? 'btn-gold' : 'btn-ghost'}" href="../index.html?plan=${encodeURIComponent(plan.id)}#quote">${escapeHtml(localize(page.choose))}</a></article>`).join('')}</div>
        <p class="concept-disclaimer marketing-plan-note">${escapeHtml(localize(page.note))}</p>
      </div></section>
      <section class="marketing-section marketing-section-tint"><div class="wrap pricing-detail-copy">
        <div class="section-head"><div><div class="kicker">${escapeHtml(localize(page.detailTitle))}</div><h2>${escapeHtml(localize(page.detailHeading))}</h2></div><p>${escapeHtml(localize(page.detailLead))}</p></div>
        <div class="pricing-detail-plans">${PKG.map(plan => `<article><h3>${escapeHtml(plan.id)}</h3><p>${escapeHtml(localize(planDetails[plan.id]))}</p></article>`).join('')}</div>
        <div class="pricing-scope"><div><div class="kicker">${escapeHtml(localize(page.scopeTitle))}</div><h2>${escapeHtml(localize(page.scopeHeading))}</h2></div><p>${escapeHtml(localize(page.scopeText))}</p></div>
        <div class="pricing-process"><h3>${escapeHtml(localize(page.processTitle))}</h3>${STEPS.map(step => `<p><strong>${escapeHtml(localize(step.t))}:</strong> ${escapeHtml(localize(step.d))}</p>`).join('')}</div>
      </div></section>
      <section class="marketing-cta"><div class="wrap"><div><h2>${escapeHtml(localize(page.help))}</h2><p>${escapeHtml(localize(page.helpLead))}</p></div><a class="btn btn-gold" href="${linkToContact}">${escapeHtml(localize(page.contact))}</a></div></section>`;
  }

  const pageRoot = $('#marketingContent');
  const page = pageRoot.dataset.page;
  let renderer;
  if (page === 'about') renderer = renderAbout;
  else if (page === 'work') renderer = renderWork;
  else if (page === 'pricing') renderer = renderPricing;
  else throw new Error(`Unknown marketing page: ${page}`);

  function render() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-en][data-sq]').forEach(element => {
      element.textContent = element.dataset[language];
    });
    document.querySelectorAll('[data-lang]').forEach(button => {
      button.classList.toggle('on', button.dataset.lang === language);
    });
    $('#detailYear').textContent = new Date().getFullYear();
    renderer(pageRoot);
    if (page === 'about') {
      document.title = language === 'sq'
        ? 'Rreth MAREVA — Dixhital, me qëllim.'
        : 'About MAREVA — Digital, made purposeful.';
    } else if (page === 'pricing') {
      document.title = language === 'sq' ? 'Krahaso paketat — MAREVA' : 'Compare plans — MAREVA';
    }
  }

  const menu = $('#detailNav');
  const menuButton = $('#detailMenuBtn');
  menuButton.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menuButton.textContent = open ? '×' : '☰';
  });
  menu.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    menu.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    menuButton.textContent = '☰';
  });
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
  $('#detailToTop').addEventListener('click', () => animateScrollTo(0, 2000));
  function updateToTop() {
    $('#detailToTop').classList.toggle('show', window.scrollY > 700);
  }
  addEventListener('scroll', updateToTop, { passive: true });
  document.querySelectorAll('[data-lang]').forEach(button => {
    button.addEventListener('click', () => {
      language = button.dataset.lang;
      try {
        localStorage.setItem('mareva-lang', language);
      } catch (error) {
        // The selected language still applies for this page when storage is unavailable.
      }
      render();
    });
  });
  render();
  updateToTop();
})();


