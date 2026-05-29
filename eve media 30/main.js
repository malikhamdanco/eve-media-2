/* =============================================================
   EVE MEDIA — interaction script (v4)
   ============================================================= */

(() => {
  const isTouchDevice = !window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ============ TWO-LAYER CURSOR (desktop only) ============
  // outer ring trails behind, inner dot leads — both gold so visible everywhere
  if (!isTouchDevice) {
    const cursorOuter = document.createElement('div');
    cursorOuter.className = 'cursor cursor--outer';
    document.body.appendChild(cursorOuter);

    const cursorInner = document.createElement('div');
    cursorInner.className = 'cursor cursor--inner';
    document.body.appendChild(cursorInner);

    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let outerX = mouseX, outerY = mouseY;
    let innerX = mouseX, innerY = mouseY;
    const lerp = (a, b, n) => a + (b - a) * n;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const animateCursor = () => {
      // inner follows tightly (snappy)
      innerX = lerp(innerX, mouseX, 0.42);
      innerY = lerp(innerY, mouseY, 0.42);
      // outer follows with more lag (smooth trail)
      outerX = lerp(outerX, mouseX, 0.18);
      outerY = lerp(outerY, mouseY, 0.18);

      cursorOuter.style.transform = `translate3d(${outerX}px, ${outerY}px, 0) translate(-50%, -50%)`;
      cursorInner.style.transform = `translate3d(${innerX}px, ${innerY}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    document.addEventListener('mousedown', () => {
      cursorOuter.classList.add('is-click');
      cursorInner.classList.add('is-click');
    });
    document.addEventListener('mouseup', () => {
      cursorOuter.classList.remove('is-click');
      cursorInner.classList.remove('is-click');
    });

    const hoverables = 'a, button, .btn, .card, .service, .eve-letter, input, textarea, select, .nav__links a, .social, .stat-card, .feature, .bento__item, .nav__toggle, .nav__drawer-list a';
    document.querySelectorAll(hoverables).forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorOuter.classList.add('is-hover');
        cursorInner.classList.add('is-hover');
      });
      el.addEventListener('mouseleave', () => {
        cursorOuter.classList.remove('is-hover');
        cursorInner.classList.remove('is-hover');
      });
    });
  }

  // ============ HERO SPOTLIGHT (desktop only) ============
  if (!isTouchDevice) {
    const spotlight = document.querySelector('.hero__spotlight');
    if (spotlight) {
      const hero = document.querySelector('.hero');
      hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        spotlight.style.left = `${x}%`;
        spotlight.style.top = `${y}%`;
      });
    }
  }

  // ============ MAGNETIC BUTTONS (desktop only) ============
  if (!isTouchDevice) {
    document.querySelectorAll('.btn, [data-magnetic]').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.25}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
        btn.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
        setTimeout(() => btn.style.transition = '', 600);
      });
    });
  }

  // ============ SCROLL REVEAL ============
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
  reveals.forEach(el => io.observe(el));

  // ============ STAT COUNTERS ============
  const statEls = document.querySelectorAll('[data-count]');
  const formatNum = (n, decimals) => {
    if (decimals > 0) return n.toFixed(decimals);
    return Math.round(n).toLocaleString();
  };
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const duration = 2000;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = formatNum(target * eased, decimals);
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = formatNum(target, decimals);
      };
      requestAnimationFrame(step);
      countIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  statEls.forEach(el => countIO.observe(el));

  // ============ EXPANDABLE STAT CARDS ============
  const statCards = document.querySelectorAll('.stat-card[data-stat]');
  const statsBlock = document.getElementById('stats');
  statCards.forEach(card => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const isExpanded = card.classList.contains('is-expanded');

      // Close all
      statCards.forEach(c => {
        c.classList.remove('is-expanded');
        const t = c.querySelector('.stat-card__toggle');
        if (t) t.textContent = '+';
      });

      if (!isExpanded) {
        card.classList.add('is-expanded');
        if (statsBlock) statsBlock.classList.add('has-expanded');
      } else {
        if (statsBlock) statsBlock.classList.remove('has-expanded');
      }
    });
  });

  // ============ MARQUEE DUPLICATION ============
  document.querySelectorAll('.marquee__track').forEach(track => {
    const original = track.innerHTML;
    track.innerHTML = original + original;
  });

  // ============ HERO TITLE WORD-WRAP ============
  document.querySelectorAll('[data-rise]').forEach(el => {
    const walk = (node) => {
      if (node.nodeType === 3) {
        const words = node.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        words.forEach(w => {
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          if (!w) return;
          const wrapOuter = document.createElement('span');
          wrapOuter.className = 'word';
          const wrapInner = document.createElement('span');
          wrapInner.textContent = w;
          wrapOuter.appendChild(wrapInner);
          frag.appendChild(wrapOuter);
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        const wrapOuter = document.createElement('span');
        wrapOuter.className = 'word';
        node.parentNode.insertBefore(wrapOuter, node);
        wrapOuter.appendChild(node);
      }
    };
    Array.from(el.childNodes).forEach(walk);
  });

  // ============ NAV ACTIVE STATE ============
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav__links a, .nav__drawer-list a').forEach(a => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('is-active');
  });

  // ============ ANIMATE PLATFORM BARS WHEN VISIBLE ============
  // Used by the performance dashboard — bars scale to their --fill value on reveal
  document.querySelectorAll('.perf-platform').forEach(p => {
    io.observe(p);
  });

  // ============ MOBILE DRAWER ============
  const toggle = document.getElementById('navToggle');
  const drawer = document.getElementById('navDrawer');
  const backdrop = document.getElementById('navBackdrop');
  if (toggle && drawer && backdrop) {
    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
    };
    const openDrawer = () => {
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
    };
    toggle.addEventListener('click', () => {
      if (drawer.classList.contains('is-open')) closeDrawer(); else openDrawer();
    });
    backdrop.addEventListener('click', closeDrawer);
    // Close after tapping any link in the drawer
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrawer));
    // Close drawer if resized up to desktop
    window.addEventListener('resize', () => { if (window.innerWidth > 760) closeDrawer(); });
    // Close on Escape
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
  }

  // ============ v12 RIPPLE — click feedback on interactive cards ============
  const RIPPLE_TARGETS = '.feature, .card, .bento__item, .stat-card, .perf-card';
  document.querySelectorAll(RIPPLE_TARGETS).forEach(el => {
    el.addEventListener('pointerdown', (e) => {
      // Skip on text-input or interactive children
      if (e.target.closest('button, a, input, textarea')) {
        // still allow ripple unless it's the close button etc.
      }
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const r = document.createElement('span');
      r.className = 'ripple';
      r.style.width = r.style.height = size + 'px';
      r.style.left = (e.clientX - rect.left - size / 2) + 'px';
      r.style.top  = (e.clientY - rect.top  - size / 2) + 'px';
      // Make sure parent has positioning context (it already does)
      el.appendChild(r);
      setTimeout(() => r.remove(), 900);
    }, { passive: true });
  });

})();


/* =============================================================
   SERVICE MODAL — isolated, bulletproof implementation
   Lives in its own IIFE so it can't be broken by other code.
   Uses event delegation so clicks register even if direct binding fails.
   ============================================================= */
(function () {
  'use strict';

  // Rich content for each of the 7 feature cards
  var FEATURE_CONTENT = {
    creative: {
      eyebrow: '01 / Creative Direction',
      titleHtml: "We don't decorate brands.<br/>We <em>define</em> them.",
      heroImg: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/feature-creative.svg',
      bodyHtml:
        '<p>Every project starts with a deep dive into your business. <strong>Your colors. Your typography. Your customer. Your story.</strong> Before we write a single script or board a single shot, we know your brand from the inside.</p>' +
        '<p>From that foundation we build the storytelling — character, voice, recurring beats, the moments that only your brand can own. We listen to what you want and we get creative about how to deliver it.</p>' +
        '<p>Every script, every storyboard, every prop goes to your team for review <strong>before we ever roll camera</strong>. By shoot day, your people aren\'t surprised. They\'re prepared, on-brand, and ready to deliver content that feels native to your business.</p>' +
        '<p>The result: content that could only come from one place. Yours.</p>',
      process: [
        { n: '01', label: 'Study' },
        { n: '02', label: 'Story' },
        { n: '03', label: 'Script' },
        { n: '04', label: 'Shoot' }
      ],
      highlight: 'Brand discovery is the <em>first</em> thing we do — never the last.'
    },
    content: {
      eyebrow: '02 / Content & Social',
      titleHtml: 'Stories engineered<br/>for the <em>scroll</em>.',
      heroImg: 'https://images.unsplash.com/photo-1753351056236-9b5d333dcc40?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/feature-content.svg',
      bodyHtml:
        '<p>Short-form video, photo, carousels, copy — engineered for Instagram, TikTok, YouTube Shorts, and wherever attention goes next.</p>' +
        '<p>Every post starts with a hook designed for the first second. Cinematic shooting on real cameras. Native edits per platform — no "post it everywhere" laziness. And a release cadence that respects how each algorithm actually works.</p>' +
        '<p><strong>We script it. We shoot it. We edit it. We publish it.</strong> One team, one standard, every piece.</p>',
      process: [
        { n: '01', label: 'Script' },
        { n: '02', label: 'Shoot' },
        { n: '03', label: 'Edit' },
        { n: '04', label: 'Publish' }
      ],
      highlight: '86M+ video views generated across our roster in 5 months.'
    },
    paid: {
      eyebrow: '03 / Paid Ads & Performance',
      titleHtml: 'The creative <em>is</em><br/>the ad.',
      heroImg: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/feature-paid.svg',
      bodyHtml:
        '<p>Meta, TikTok, YouTube, Google. Every dollar is run by the same team that built the creative being spent against — so the work that performs is the work that was designed to perform.</p>' +
        '<p>We test relentlessly. New hooks, new openers, new offers, new audiences — every week. The campaigns that win get more spend. The campaigns that lose get retired or rebuilt.</p>' +
        '<p>The number we care about isn\'t impressions. It\'s <strong>cost per real customer through the door.</strong></p>',
      process: [
        { n: '01', label: 'Creative' },
        { n: '02', label: 'Target' },
        { n: '03', label: 'Test' },
        { n: '04', label: 'Scale' }
      ],
      highlight: '$0.02 — our lowest hit cost per engagement on Meta.'
    },
    web: {
      eyebrow: '04 / Web Development',
      titleHtml: 'Custom builds.<br/><em>No templates.</em>',
      heroImg: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/feature-web.svg',
      bodyHtml:
        '<p>Marketing sites, e-commerce, brand microsites, custom commerce experiences. Hand-coded, blazing fast, beautifully detailed, owned by you forever.</p>' +
        '<p>No bloated page builders. No "starter themes" with their fingerprints all over your brand. Just clean code, designed and built around your specific business and the way your customers actually shop.</p>' +
        '<p><strong>The site you\'re on right now is one of ours.</strong></p>',
      process: [
        { n: '01', label: 'Architecture' },
        { n: '02', label: 'Design' },
        { n: '03', label: 'Build' },
        { n: '04', label: 'Launch' }
      ],
      highlight: 'Owned by you forever. No licenses, no monthly platform fees.'
    },
    app: {
      eyebrow: '05 / App Development',
      titleHtml: 'iOS, Android,<br/><em>web apps</em>.',
      heroImg: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/feature-app.svg',
      bodyHtml:
        '<p>From loyalty programs to booking systems to bespoke tools for your operations. Native apps when you need them, web apps when that\'s smarter.</p>' +
        '<p>The same team that builds your brand designs your product, so the experience feels of a piece — not a Frankenstein stitched together by three vendors.</p>' +
        '<p>We replace third-party platforms that are bleeding your margin. Your customer experience lives <strong>under your own brand, on your own terms.</strong></p>',
      process: [
        { n: '01', label: 'Define' },
        { n: '02', label: 'Design' },
        { n: '03', label: 'Build' },
        { n: '04', label: 'Ship' }
      ],
      highlight: 'A recent client cut no-shows 41% with the booking app we shipped.'
    },
    startup: {
      eyebrow: '06 / Business Startups',
      titleHtml: 'Zero to one,<br/>without the <em>wobble</em>.',
      heroImg: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/feature-startup.svg',
      bodyHtml:
        '<p>For founders launching new brands. We package the identity, build the website, produce the launch content, run the announcement campaign, and stay on for the first 90 days of growth.</p>' +
        '<p>It\'s the kind of intro most startups never get — a fully-realized brand with content already running, not a logo and a prayer.</p>' +
        '<p>When founders we launch are ready to raise, the traction we\'ve helped build is the deck.</p>',
      process: [
        { n: '01', label: 'Brand' },
        { n: '02', label: 'Launch' },
        { n: '03', label: 'Grow' }
      ],
      highlight: '18,000 day-one signups for a recent founder we launched.'
    },
    production: {
      eyebrow: '07 / Production & Post',
      titleHtml: 'Cinema-grade cameras.<br/><em>Editorial-grade taste.</em>',
      heroImg: 'https://images.unsplash.com/photo-1500051638674-ff996a0ec29e?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/feature-production.svg',
      bodyHtml:
        '<p>In-house cinematography, lighting, drone, photography, color, sound, edit. Every department, every shoot, under one roof.</p>' +
        '<p>We don\'t sub it out and we don\'t apologize for taste. The asset library we build for you keeps producing content months after the shoot wraps — every frame is a future post, a future ad, a future thumbnail.</p>' +
        '<p><strong>Same crew. Same standard. Every shoot.</strong></p>',
      process: [
        { n: '01', label: 'Pre-pro' },
        { n: '02', label: 'Shoot' },
        { n: '03', label: 'Post' },
        { n: '04', label: 'Deliver' }
      ],
      highlight: 'An asset library that keeps producing content long after the shoot.'
    }
  ,
    'work-campaign': {
      eyebrow: 'Campaign · TikTok',
      titleHtml: '42 million views<br/>in <em>90 days</em>.',
      heroImg: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/work-campaign.svg',
      bodyHtml:
        '<p>A single-location business with national-brand ambition. We rebranded the story for TikTok-native attention and built a 90-day content sprint engineered around hooks that earned the first three seconds of every scroll.</p>' +
        '<p>The result wasn\'t just impressions — it was <strong>inventory turning 3.4&times; faster than the year before</strong>. Customers started showing up already convinced, asking by name for the products our reels featured.</p>' +
        '<p>The work wasn\'t boosted. It was built to spread.</p>',
      process: [
        { n: '01', label: 'Concept' },
        { n: '02', label: 'Shoot' },
        { n: '03', label: 'Publish' },
        { n: '04', label: 'Scale' }
      ],
      highlight: '3.4&times; faster inventory turn vs the year before.'
    },
    'work-brand': {
      eyebrow: 'Brand Build · Instagram',
      titleHtml: 'From 8,000 to 240,000<br/><em>in one summer</em>.',
      heroImg: 'https://images.unsplash.com/photo-1611605698335-8b1569810432?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/work-brand.svg',
      bodyHtml:
        '<p>We built the must-follow account in their category. Weekly content rituals. Cinematic IG-native edits. A voice that felt like the brand and only the brand.</p>' +
        '<p>Three months in, the followers were arriving by themselves. Five months in, <strong>the waitlist for their service stretched to 14 months</strong>.</p>' +
        '<p>The account isn\'t just popular. It runs the business.</p>',
      process: [
        { n: '01', label: 'Voice' },
        { n: '02', label: 'Cadence' },
        { n: '03', label: 'Shoot' },
        { n: '04', label: 'Engage' }
      ],
      highlight: '14-month service waitlist after one summer of work.'
    },
    'work-multi': {
      eyebrow: 'Multi-Platform · Hospitality',
      titleHtml: 'Filled a 200-seat venue<br/><em>every weekend</em>.',
      heroImg: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/work-restaurant.svg',
      bodyHtml:
        '<p>An ambitious restaurant in a competitive market needed to fill 200 seats, twice a night, every weekend. We built the brand voice for social, produced cinematic food and atmosphere content, ran the ads, and watched the reservation funnel work.</p>' +
        '<p><strong>Two of our reels passed 10 million views</strong> and got picked up by national press. Reservations climbed 187% year over year.</p>' +
        '<p>The dining room sells itself now. We just keep the content coming.</p>',
      process: [
        { n: '01', label: 'Brand' },
        { n: '02', label: 'Content' },
        { n: '03', label: 'Ads' },
        { n: '04', label: 'Press' }
      ],
      highlight: '10M+ views per reel — picked up by national press.'
    },
    'work-paid': {
      eyebrow: 'Paid + Organic',
      titleHtml: '$2.3M in bookings<br/>directly from <em>social</em>.',
      heroImg: 'https://images.unsplash.com/photo-1543286386-2e659306cd6c?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/work-growth.svg',
      bodyHtml:
        '<p>We built the funnel, ran the ads, and produced every piece of content. One team, one feedback loop, one performance number to optimize against.</p>' +
        '<p><strong>Every dollar of ad spend returned $6.40 in revenue</strong> — held for nine months straight. No drop-off, no fatigue, no scramble.</p>' +
        '<p>The creative didn\'t need to be refreshed every two weeks because the creative was the campaign, not the dressing on it.</p>',
      process: [
        { n: '01', label: 'Build' },
        { n: '02', label: 'Create' },
        { n: '03', label: 'Spend' },
        { n: '04', label: 'Optimize' }
      ],
      highlight: '$6.40 returned per ad dollar, held for 9 months straight.'
    },
    'work-youtube': {
      eyebrow: 'YouTube Long-Form',
      titleHtml: 'First million followers,<br/>then the <em>franchise calls</em>.',
      heroImg: 'https://images.unsplash.com/photo-1574169208507-84376144848b?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/work-multi.svg',
      bodyHtml:
        '<p>A regional operator with a great product and no national reach. We built a YouTube series with cinematic production values, a recurring host, and a release rhythm that felt like a real show.</p>' +
        '<p>Twelve months later, the calls started — <strong>franchise inquiries from three new markets</strong>. Today they\'re licensing the playbook we built into new locations.</p>' +
        '<p>The audience built the business case. The business made the audience worth more.</p>',
      process: [
        { n: '01', label: 'Format' },
        { n: '02', label: 'Series' },
        { n: '03', label: 'Audience' },
        { n: '04', label: 'Scale' }
      ],
      highlight: '3 new franchise locations licensing the playbook.'
    },
    'work-startup': {
      eyebrow: 'Startup Launch',
      titleHtml: 'Day-one launch.<br/><em>18,000 signups.</em>',
      heroImg: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/feature-startup.svg',
      bodyHtml:
        '<p>Founders with a product and a runway, no brand and no audience yet. We packaged the brand identity, built the website, produced the launch content, and ran the announcement ads — every piece of the launch came from our studio.</p>' +
        '<p>Day one delivered <strong>18,000 signups</strong> and a wave of organic interest that took the team weeks to clear through. The momentum showed up in the deck. The seed round closed on the back of that traction.</p>',
      process: [
        { n: '01', label: 'Brand' },
        { n: '02', label: 'Build' },
        { n: '03', label: 'Launch' },
        { n: '04', label: 'Grow' }
      ],
      highlight: 'Seed round closed on the back of day-one traction.'
    },
    'work-app': {
      eyebrow: 'App + Web Build',
      titleHtml: 'Custom booking app,<br/>shipped in <em>12 weeks</em>.',
      heroImg: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/feature-app.svg',
      bodyHtml:
        '<p>Our client was bleeding margin to a third-party booking platform that took a cut of every transaction and held all of the customer data hostage. We designed and built a custom replacement — native iOS, Android, and a clean web flow — in twelve weeks.</p>' +
        '<p>Three months after launch, <strong>no-shows dropped 41%</strong>, the data was theirs, and the booking experience finally lived under their own brand instead of someone else\'s.</p>',
      process: [
        { n: '01', label: 'Define' },
        { n: '02', label: 'Design' },
        { n: '03', label: 'Build' },
        { n: '04', label: 'Ship' }
      ],
      highlight: '41% drop in no-shows after switching to our app.'
    },
    'work-auto': {
      eyebrow: 'Embedded · Automotive',
      titleHtml: '$12M in vehicle sales<br/>from <em>social</em>.',
      heroImg: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&q=80&auto=format&fit=crop',
      fallbackImg: 'assets/work-automotive.svg',
      bodyHtml:
        '<p>Three dealership locations under one ownership group. We embedded a creative team that produces monthly content, runs paid amplification, and builds the in-showroom video reel that plays while customers wait.</p>' +
        '<p>Tracked attribution: <strong>$12 million in vehicle sales directly from the social channels we run</strong>. Sales staff close leads that arrive already pre-sold by the content they\'ve been watching for weeks.</p>',
      process: [
        { n: '01', label: 'Embed' },
        { n: '02', label: 'Produce' },
        { n: '03', label: 'Spend' },
        { n: '04', label: 'Track' }
      ],
      highlight: 'Leads arrive already pre-sold by the content.'
    }

  };

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  ready(function () {
    var modal = document.getElementById('serviceModal');
    if (!modal) {
      console.warn('[Modal] #serviceModal not found in DOM');
      return;
    }

    var heroImg     = modal.querySelector('#modalHero');
    var eyebrowEl   = modal.querySelector('#modalEyebrow');
    var titleEl     = modal.querySelector('#modalTitle');
    var bodyEl      = modal.querySelector('#modalBody');
    var processEl   = modal.querySelector('#modalProcess');
    var highlightEl = modal.querySelector('#modalHighlight');

    function openModal(key) {
      var data = FEATURE_CONTENT[key];
      if (!data) {
        console.warn('[Modal] no content for key:', key);
        return;
      }
      try {
        if (heroImg) {
          heroImg.src = data.heroImg;
          heroImg.alt = data.eyebrow;
          heroImg.onerror = function () { this.onerror = null; this.src = data.fallbackImg; };
        }
        if (eyebrowEl)   eyebrowEl.textContent = data.eyebrow;
        if (titleEl)     titleEl.innerHTML = data.titleHtml;
        if (bodyEl)      bodyEl.innerHTML = data.bodyHtml;
        if (processEl) {
          var html = '';
          for (var i = 0; i < data.process.length; i++) {
            var s = data.process[i];
            html += '<div class="modal__process-step">' +
                      '<div class="modal__process-num">' + s.n + '</div>' +
                      '<div class="modal__process-label">' + s.label + '</div>' +
                    '</div>';
          }
          processEl.innerHTML = html;
        }
        if (highlightEl) highlightEl.innerHTML = data.highlight;

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');

        var content = modal.querySelector('.modal__content');
        if (content) content.scrollTop = 0;
      } catch (err) {
        console.error('[Modal] error opening:', err);
      }
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      setTimeout(function () {
        document.body.classList.remove('modal-open');
      }, 450);
    }

    // EVENT DELEGATION on document — works regardless of when cards are bound.
    // Captures both desktop clicks and mobile taps (mobile fires click after touchend).
    document.addEventListener('click', function (e) {
      // Close handlers first
      var closer = e.target.closest && e.target.closest('[data-modal-close]');
      if (closer) {
        closeModal();
        return;
      }

      // Explicit Learn more buttons
      var trigger = e.target.closest && e.target.closest('[data-modal-trigger]');
      if (trigger) {
        e.preventDefault();
        e.stopPropagation();
        var key = trigger.getAttribute('data-modal-trigger');
        openModal(key);
        return;
      }

      // Anywhere on a feature card
      var card = e.target.closest && e.target.closest('[data-modal]');
      if (card) {
        // Don't fire if user tapped on an actual link or button inside the card
        if (e.target.closest('a:not([data-modal-trigger]), button:not([data-modal-trigger])')) return;
        openModal(card.getAttribute('data-modal'));
        return;
      }
    }, false);

    // Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });

    // Hint clickability
    var cards = document.querySelectorAll('[data-modal]');
    for (var i = 0; i < cards.length; i++) cards[i].style.cursor = 'pointer';

    console.log('[Modal] initialized. Bound feature cards:', cards.length);
  });
})();
