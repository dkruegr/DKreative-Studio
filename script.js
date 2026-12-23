(function () {
  'use strict';

  // Generate hatch pattern for the eye iris
  var hatchPath = document.getElementById('hatch-path');
  if (hatchPath) {
    var d = '';
    for (var a = 0; a < 360; a += 8) {
      var rad = a * Math.PI / 180;
      d += 'M' + (300 + 44 * Math.cos(rad)).toFixed(1) + ' ' + (295 + 44 * Math.sin(rad)).toFixed(1) +
           'L' + (300 + 78 * Math.cos(rad)).toFixed(1) + ' ' + (295 + 78 * Math.sin(rad)).toFixed(1);
    }
    hatchPath.setAttribute('d', d);
  }

  // Scroll reveal (IntersectionObserver)
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    document.body.classList.add('armed');
    var io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
  }

  // Word reveal on scroll (Vision & Mission)
  var wordBoxes = document.querySelectorAll('[data-words]');
  wordBoxes.forEach(function (box) {
    var text = box.textContent.trim();
    var accents = (box.getAttribute('data-accents') || '').split(',');
    var words = text.split(/\s+/);
    box.textContent = '';
    words.forEach(function (word) {
      var span = document.createElement('span');
      span.className = 'w' + (accents.indexOf(word.replace(/[^A-Za-z]/g, '')) > -1 ? ' wa' : '');
      span.textContent = word;
      box.appendChild(span);
    });
  });

  function paintWords() {
    var vh = window.innerHeight;
    wordBoxes.forEach(function (box) {
      var r = box.getBoundingClientRect();
      var p = (vh * 0.88 - r.top) / (r.height + vh * 0.32);
      p = Math.max(0, Math.min(1, p));
      var ws = box.querySelectorAll('.w');
      var n = ws.length;
      for (var i = 0; i < n; i++) {
        var t = Math.max(0, Math.min(1, p * n * 1.12 - i));
        var acc = ws[i].classList.contains('wa');
        var dark = document.documentElement.classList.contains('dark');
        var c = acc
          ? (dark ? [58, 68, 85, 0, 102, 186] : [208, 212, 219, 0, 102, 186])
          : (dark ? [58, 68, 85, 255, 255, 255] : [208, 212, 219, 10, 11, 13]);
        ws[i].style.color = 'rgb(' +
          Math.round(c[0] + (c[3] - c[0]) * t) + ',' +
          Math.round(c[1] + (c[4] - c[1]) * t) + ',' +
          Math.round(c[2] + (c[5] - c[2]) * t) + ')';
      }
    });
  }

  if (!reduce) {
    var raf;
    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; paintWords(); });
    }
    document.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    setInterval(paintWords, 120);
    paintWords();
  }

  // Timeline (How We Work)
  var steps = [
    { n: '01', name: 'Analyze', text: 'Your goals, audience and market, so we start from the right strategy.' },
    { n: '02', name: 'Design', text: 'Wireframes and visual design, with a reason behind every element.' },
    { n: '03', name: 'Develop', text: 'Clean, modern builds made for speed and room to grow.' },
    { n: '04', name: 'Implement', text: 'Careful deployment and testing before anything goes live.' },
    { n: '05', name: 'Evaluate', text: 'We measure results and keep improving after launch.' }
  ];
  var currentStep = 0;
  var stepTimer;
  var timeline = document.getElementById('timeline');

  function buildTimeline() {
    if (!timeline) return;
    steps.forEach(function (st, i) {
      var div = document.createElement('div');
      div.className = 'rv' + (document.body.classList.contains('armed') ? '' : ' in');
      div.style.transitionDelay = (i * 80) + 'ms';
      div.innerHTML =
        '<button type="button" class="tstep" aria-current="false">' +
          '<span class="ttrack" aria-hidden="true"><span class="tnode"></span><span class="tline"><span class="tfill"></span></span></span>' +
          '<span class="tnum">' + st.n + '</span>' +
          '<span class="tname">' + st.name + '</span>' +
          '<span class="tdesc">' + st.text + '</span>' +
        '</button>';
      div.querySelector('.tstep').addEventListener('click', function () {
        currentStep = i;
        updateTimeline();
        startStepTimer();
      });
      timeline.appendChild(div);
    });
    if (document.body.classList.contains('armed') && 'IntersectionObserver' in window) {
      var io2 = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
        });
      }, { threshold: 0.12 });
      timeline.querySelectorAll('.rv').forEach(function (el) { io2.observe(el); });
    }
  }

  function updateTimeline() {
    if (!timeline) return;
    var btns = timeline.querySelectorAll('.tstep');
    btns.forEach(function (btn, i) {
      var shouldDone = i < currentStep;
      var shouldOn = i === currentStep;
      var hasDone = btn.classList.contains('done');
      var hasOn = btn.classList.contains('on');

      var fill = btn.querySelector('.tfill');
      if (shouldDone && !hasDone) {
        btn.classList.remove('on');
        btn.classList.add('done');
        if (fill) {
          fill.style.animation = 'none';
        }
      } else if (shouldOn && !hasOn) {
        btn.classList.remove('done');
        btn.classList.add('on');
        if (fill) {
          fill.style.animation = 'none';
          void fill.offsetWidth;
          fill.style.animation = '';
        }
      } else if (!shouldDone && !shouldOn && (hasDone || hasOn)) {
        btn.classList.remove('done', 'on');
        if (fill) {
          fill.style.animation = 'none';
          void fill.offsetWidth;
          fill.style.animation = '';
        }
      }

      btn.setAttribute('aria-current', shouldOn ? 'step' : 'false');
    });
  }

  function startStepTimer() {
    clearInterval(stepTimer);
    stepTimer = setInterval(function () {
      currentStep = (currentStep + 1) % 5;
      updateTimeline();
    }, 5000);
  }

  buildTimeline();
  updateTimeline();
  startStepTimer();

  // FAQ
  var faqData = [
    { q: 'How does a project start?', a: "Through our project form. Tell us your goals and audience, and we'll agree scope, timeline and cost on a call before any work begins." },
    { q: 'Do you design and build, or only design?', a: 'Both. We design in Figma and build in Framer, Webflow, Shopify, WordPress or custom code, so nothing is lost between design and launch.' },
    { q: 'How long does a project take?', a: 'It depends on scope and how quickly we can collaborate. We agree a timeline with you before work starts, and we hold to it.' },
    { q: 'Can I talk directly with the designers?', a: 'Yes. You get a direct line to the people designing and building your project.' }
  ];
  var faqList = document.getElementById('faq-list');
  var openFaq = -1;

  function renderFaqs() {
    if (!faqList) return;
    faqList.innerHTML = '';
    faqData.forEach(function (f, i) {
      var item = document.createElement('div');
      item.className = 'faq-item' + (openFaq === i ? ' open' : '');
      item.style.borderBottom = '1px solid var(--k22)';
      item.innerHTML =
        '<h3 style="margin:0">' +
          '<button type="button" aria-expanded="' + (openFaq === i) + '" style="display:flex;width:100%;min-height:72px;align-items:center;justify-content:space-between;gap:24px;padding:20px 0;background:none;border:0;cursor:pointer;text-align:left;color:var(--k5);font-family:\'Clash Display\',sans-serif;font-size:22px;line-height:1.3;font-weight:500">' +
            '<span>' + f.q + '</span>' +
            '<svg class="pi" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" style="flex:0 0 auto"><path style="stroke:var(--k20)" d="M10 3V17M3 10H17" stroke-width="1.8" stroke-linecap="round"></path></svg>' +
          '</button>' +
        '</h3>' +
        '<div class="fa"><div><p style="margin:0 0 24px;max-width:600px;font-size:18px;color:var(--k26)">' + f.a + '</p></div></div>';
      item.querySelector('button').addEventListener('click', function () {
        openFaq = openFaq === i ? -1 : i;
        renderFaqs();
      });
      faqList.appendChild(item);
    });
  }
  renderFaqs();

  // Marquee
  var marquee = document.getElementById('marquee');
  if (marquee) {
    var items = ['Product Design', 'Brand Identity', 'Web Development', 'E-commerce', 'Framer', 'Webflow'];
    var doubled = items.concat(items);
    marquee.innerHTML = doubled.map(function (t) {
      return '<span style="display:inline-flex;align-items:center;gap:clamp(24px,3vw,48px);padding-right:clamp(24px,3vw,48px);white-space:nowrap;font-family:\'Clash Display\',sans-serif;font-weight:500;font-size:clamp(56px,9vw,140px);line-height:1.1;letter-spacing:-0.02em;color:var(--k5)">' +
        t + '<span style="display:inline-block;width:0.22em;height:0.22em;background:#99ccf6"></span></span>';
    }).join('');
  }

  // Lagos time
  var lagosEl = document.getElementById('lagos-time');
  function updateLagosTime() {
    if (!lagosEl) return;
    try {
      lagosEl.textContent = 'Lagos, NG — ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' }) + ' WAT';
    } catch (e) {
      lagosEl.textContent = '';
    }
  }
  updateLagosTime();
  setInterval(updateLagosTime, 20000);

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = this.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var offset = id === 'top' ? 0 : 76;
      var dest = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: dest, behavior: 'smooth' });
      // Close mobile menu if open
      var menu = document.getElementById('mobile-menu');
      if (menu) menu.classList.remove('open');
    });
  });

  // Theme toggle
  var toggle = document.getElementById('theme-toggle');
  if (toggle) {
    var saved = localStorage.getItem('theme');
    if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
    toggle.addEventListener('click', function () {
      document.documentElement.classList.toggle('dark');
      var isDark = document.documentElement.classList.contains('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  // Mobile menu
  document.querySelectorAll('.mobile-nav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var menu = document.getElementById('mobile-menu');
      if (menu) menu.classList.toggle('open');
    });
  });

})();
