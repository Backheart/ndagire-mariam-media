(() => {
  'use strict';

  /* --------------------------------------------------------------------------
   * 0. Shared helpers
   * Media queries are kept as live objects, so .matches is read at the moment
   * it is needed (a rotated tablet or resized window is picked up correctly).
   * -------------------------------------------------------------------------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopHover = window.matchMedia('(hover: hover) and (min-width: 821px)');
  const anyHover = window.matchMedia('(hover: hover)');
  const $ = (id) => document.getElementById(id);
  const randomBetween = (min, max) => min + Math.random() * (max - min);
  const smoothstep = (edge0, edge1, x) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  /* --------------------------------------------------------------------------
   * 1. Mobile Navigation Menu
   * Toggles via burger button; closes on link click, Escape, or outside click.
   * -------------------------------------------------------------------------- */
  const nav = document.querySelector('.nav');
  const burgerBtn = nav?.querySelector('.burger');

  if (nav && burgerBtn) {
    const setMenuOpen = (isOpen) => {
      nav.classList.toggle('open', isOpen);
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
    };

    burgerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuOpen(!nav.classList.contains('open'));
    });
    nav.querySelectorAll('ul a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    });
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target)) setMenuOpen(false);
    });
  }

  /* --------------------------------------------------------------------------
   * 2. Page Router
   * One HTML file, several pages. Link to a page with href="#/film-house".
   * To add a page: add <div id="page-NAME" class="page" hidden>, then add it
   * to PAGES, ROUTES and TITLES below.
   * -------------------------------------------------------------------------- */
  const SITE = 'Ndagire Mariam Media';
  const PAGES = {
    home: $('page-home'),
    film: $('page-film'),
    school: $('page-school'),
    residency: $('page-residency'),
    friday: $('page-friday'),
    music: $('page-music'),
    stapac: $('page-stapac'),
    audio: $('page-audio'),
    festival: $('page-festival'),
  };
  const ROUTES = {
    '#/': 'home',
    '#/home': 'home',
    '#/film-house': 'film',
    '#/film-school': 'school',
    '#/residency': 'residency',
    '#/friday-night-lights': 'friday',
    '#/music-icon': 'music',
    '#/stapac': 'stapac',
    '#/audio-drama': 'audio',
    '#/festival': 'festival',
  };
  const TITLES = {
    home: SITE,
    film: `The Land of Movies | ${SITE}`,
    school: `Film & Performing Arts School | ${SITE}`,
    residency: `Theatre Residency | ${SITE}`,
    friday: `Friday Night Lights Star | ${SITE}`,
    music: `The Next Uganda Music Icon | ${SITE}`,
    stapac: `STAPAC Festival | ${SITE}`,
    audio: `Audio Dramas & Voice Production | ${SITE}`,
    festival: `Theatre & Performing Arts Festival | ${SITE}`,
  };

  const showPage = (name) => {
    Object.entries(PAGES).forEach(([key, page]) => {
      page.hidden = key !== name;
    });
    document.title = TITLES[name];
    document.documentElement.setAttribute('data-page', name);
    // Let scroll/resize-driven effects recalculate for the newly shown page
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('scroll'));
  };

  // Which page an element (e.g. an in-page #anchor target) lives on
  const pageOf = (el) =>
    Object.keys(PAGES).find((key) => key !== 'home' && PAGES[key].contains(el)) || 'home';

  const route = () => {
    const hash = window.location.hash;
    if (!hash || ROUTES[hash]) {
      showPage(ROUTES[hash] || 'home');
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }
    const target = $(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    showPage(pageOf(target));
    requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth' }));
  };

  window.addEventListener('hashchange', route);
  route();

  /* --------------------------------------------------------------------------
   * 3. Pause Off-Screen Loops (saves processing power / battery)
   * live(el) is true only while el is on screen and the tab is visible.
   * Videos and the floating logo are paused/resumed directly; the ticker and
   * brand carousel check live() on every tick. (The hero slideshow has its own
   * stop/restart logic in section 5.)
   * To pause a new looping animation, add its selector to the list below.
   * -------------------------------------------------------------------------- */
  const onScreen = new WeakMap();
  const live = (el) => !document.hidden && onScreen.get(el) === true;

  const syncLoop = (el) => {
    const isOn = live(el);
    if (el.tagName === 'VIDEO') {
      if (isOn) el.play()?.catch(() => {});
      else el.pause();
    } else if (el.classList.contains('float')) {
      el.classList.toggle('paused', !isOn);
    }
  };

  const loopObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      onScreen.set(entry.target, entry.isIntersecting);
      syncLoop(entry.target);
    });
  });
  const watchedLoops = Array.from(document.querySelectorAll('#page-home video, .float, .tk, #car'));
  watchedLoops.forEach((el) => loopObserver.observe(el));
  document.addEventListener('visibilitychange', () => watchedLoops.forEach(syncLoop));

  /* --------------------------------------------------------------------------
   * 4. Vertical Text Ticker
   * Cycles upward every 2.5s and resets seamlessly at the cloned last item.
   * -------------------------------------------------------------------------- */
  const ticker = $('tk');
  if (ticker && ticker.children.length > 1) {
    const slideCount = ticker.children.length - 1;
    let currentIndex = 0;

    setInterval(() => {
      if (!live(ticker.parentNode)) return;
      currentIndex++;
      const rowHeight = ticker.children[0].offsetHeight;
      ticker.style.transition = 'transform .7s cubic-bezier(.22, 1, .36, 1)';
      ticker.style.transform = `translateY(${-currentIndex * rowHeight}px)`;

      if (currentIndex === slideCount) {
        setTimeout(() => {
          ticker.style.transition = 'none';
          ticker.style.transform = 'translateY(0)';
          currentIndex = 0;
        }, 750);
      }
    }, 2500);
  }

  /* --------------------------------------------------------------------------
   * 5. Hero Background Photo Cycle
   * Each photo fades in, holds for about 2.5s, then fades out (the grey
   * gradient behind it shows for a moment between photos).
   *
   * Scrolling away: the cycle STOPS completely (no timers keep running).
   * Scrolling back: the cycle RESTARTS from the first photo, which appears
   * instantly, so a visitor never lands on the grey background.
   * -------------------------------------------------------------------------- */
  const heroEl = document.querySelector('.hero');
  const heroImages = Array.from(document.querySelectorAll('.hero .bg'));

  if (heroEl && heroImages.length > 0) {
    let heroIndex = 0;      // which photo comes next
    let heroLoop = null;    // the repeating timer (a new photo every 3.5s)
    let hideTimer = null;   // the one-off timer that fades the current photo out
    let heroInView = false; // is the hero on screen right now?

    // Show the next photo, and schedule its fade-out after 3 seconds
    const showNextSlide = () => {
      const slide = heroImages[heroIndex];
      slide.classList.add('on'); // CSS fades photos in when they get the class "on"
      hideTimer = setTimeout(() => slide.classList.remove('on'), 3000);
      heroIndex = (heroIndex + 1) % heroImages.length; // after the last photo, go back to the first
    };

    // Stop the cycle: cancel both timers so nothing keeps running off screen
    const stopHero = () => {
      clearInterval(heroLoop);
      clearTimeout(hideTimer);
    };

    // Restart the cycle from the first photo, with no grey and no fade-in
    const startHero = () => {
      stopHero();
      heroIndex = 0;

      // Switch the fade effect OFF for a moment so changes happen instantly.
      // ("opacity 0s" = no fade; the slow zoom, "transform 3.4s", is kept.)
      heroImages.forEach((img) => {
        img.style.transition = 'none';
        img.classList.remove('on'); // clear whatever was showing before
      });
      heroImages[0].style.transition = 'opacity 0s, transform 3.4s linear';

      showNextSlide();     // photo 1 appears instantly
      void heroEl.offsetWidth; // force the browser to apply the instant change now
      heroImages.forEach((img) => (img.style.transition = '')); // fades work normally again

      heroLoop = setInterval(showNextSlide, 3500);
    };

    // Watch the hero: restart when it enters the screen, stop when it leaves
    new IntersectionObserver(([entry]) => {
      heroInView = entry.isIntersecting;
      if (heroInView && !document.hidden) startHero();
      else stopHero();
    }).observe(heroEl);

    // Also stop when the browser tab is hidden, and restart when it comes back
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopHero();
      else if (heroInView) startHero();
    });
  }

  /* --------------------------------------------------------------------------
   * 6. Brand Logo Carousel
   * Rotates the active `.on` class across the brand images every 3.2s.
   * -------------------------------------------------------------------------- */
  const carousel = $('car');
  const carouselImages = Array.from(document.querySelectorAll('#car img'));
  if (carousel && carouselImages.length > 1) {
    let brandIndex = 0;

    setInterval(() => {
      if (!live(carousel)) return;
      carouselImages[brandIndex].classList.remove('on');
      brandIndex = (brandIndex + 1) % carouselImages.length;
      carouselImages[brandIndex].classList.add('on');
    }, 3200);
  }

  /* --------------------------------------------------------------------------
   * 7. Bento Grid Scatter-In & Hover Parting
   * Scatters cards off-centre, animates them in when scrolled into view,
   * resets when scrolled away (so it replays), and nudges outer cards on
   * desktop mouseleave.
   * -------------------------------------------------------------------------- */
  const bento = $('bento');
  if (bento) {
    const cards = Array.from(bento.children);
    let hasPlayed = false;

    const scatterCards = () => {
      bento.classList.remove('parted');
      cards.forEach((card) => {
        card.style.transition = 'none';
        card.classList.add('pre');
        card.style.setProperty('--ex', `${randomBetween(-260, 260)}px`);
        card.style.setProperty('--ey', `${randomBetween(60, 240)}px`);
        card.style.setProperty('--er', `${randomBetween(-16, 16)}deg`);
      });
      void bento.offsetWidth; // force a reflow so the scattered positions commit
      cards.forEach((card) => {
        card.style.transition = '';
      });
    };

    const playEntrance = () => {
      bento.classList.add('fly');
      cards.forEach((card) => {
        card.style.transitionDelay = `${Math.round(randomBetween(0, 450))}ms`;
        if (!prefersReducedMotion.matches) {
          card.style.transitionDuration = `${Math.round(randomBetween(800, 1250))}ms, 600ms, 350ms`;
        }
        card.classList.remove('pre');
        ['--ex', '--ey', '--er'].forEach((prop) => card.style.removeProperty(prop));
      });
      setTimeout(() => {
        bento.classList.remove('fly');
        cards.forEach((card) => {
          card.style.transitionDelay = '';
          card.style.transitionDuration = '';
        });
      }, 1900);
    };

    const nudgeCards = (isParted) => {
      cards.forEach((card) => {
        card.style.transitionDelay = `${Math.round(randomBetween(0, 120))}ms`;
        if (!card.classList.contains('c')) {
          if (isParted) card.style.setProperty('--er', `${randomBetween(-7, 7)}deg`);
          else card.style.removeProperty('--er');
        }
      });
      setTimeout(() => {
        cards.forEach((card) => {
          card.style.transitionDelay = '';
        });
      }, 700);
    };

    scatterCards();

    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25 && !hasPlayed) {
          hasPlayed = true;
          playEntrance();
        } else if (!entry.isIntersecting && hasPlayed) {
          hasPlayed = false;
          scatterCards();
        }
      },
      { threshold: [0, 0.25] }
    ).observe(bento);

    bento.addEventListener('mouseleave', () => {
      if (desktopHover.matches && hasPlayed) {
        nudgeCards(true);
        bento.classList.add('parted');
      }
    });
    bento.addEventListener('mouseenter', () => {
      if (desktopHover.matches) {
        nudgeCards(false);
        bento.classList.remove('parted');
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 8. Vision Section Staggered Reveal
   * Reveals `.rv` elements one after another (350ms apart) once 30% visible.
   * -------------------------------------------------------------------------- */
  const visionSection = $('vision');
  if (visionSection) {
    new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        visionSection.querySelectorAll('.rv').forEach((el, index) => {
          setTimeout(() => el.classList.add('show'), index * 350);
        });
      },
      { threshold: 0.3 }
    ).observe(visionSection);
  }

  /* --------------------------------------------------------------------------
   * 9. Founder Section Scroll-Driven Parallax & Zoom
   * Zooms out and de-blurs the background portrait while the content fades in.
   * -------------------------------------------------------------------------- */
  const founderSection = $('founder');
  const founderSticky = founderSection?.querySelector('.fsin');
  const founderBg = $('fbg');
  const founderPortrait = $('fpor');
  const founderContent = founderSection?.querySelector('.fcon');

  if (founderSection && founderSticky && founderBg && founderPortrait && founderContent) {
    founderBg.src = founderPortrait.src;

    const updateFounderScroll = () => {
      if (window.innerWidth <= 820) {
        founderContent.style.opacity = '';
        founderContent.style.transform = '';
        return;
      }
      if (prefersReducedMotion.matches) return;

      const rect = founderSection.getBoundingClientRect();
      const stickyTop = parseFloat(getComputedStyle(founderSticky).top) || 80;
      const scrollRange = rect.height - founderSticky.offsetHeight;
      if (scrollRange <= 0) return; // section hidden (another page is showing)

      const progress = Math.min(1, Math.max(0, (stickyTop - rect.top) / scrollRange));
      const zoom = smoothstep(0, 0.6, progress);
      const fade = smoothstep(0.45, 0.8, progress);

      founderBg.style.transform = `scale(${3.2 - 2.15 * zoom})`;
      founderBg.style.filter = `blur(${7 - 3 * zoom}px)`;
      founderBg.style.opacity = String(0.9 - 0.78 * smoothstep(0.35, 0.8, progress));
      founderContent.style.opacity = String(fade);
      founderContent.style.transform = `translateY(${24 * (1 - fade)}px)`;
    };

    if (prefersReducedMotion.matches) {
      founderBg.style.cssText = 'opacity: .15; transform: none; filter: blur(4px)';
      founderContent.style.opacity = '1';
    }

    window.addEventListener('scroll', updateFounderScroll, { passive: true });
    window.addEventListener('resize', updateFounderScroll);
    updateFounderScroll();
  }

  /* --------------------------------------------------------------------------
   * 10. Contact Form
   * Sends the message to a Google Apps Script web app (emails you and saves a
   * row in the Google Sheet). If SCRIPT_URL is not a deployed web app link,
   * the form falls back to opening the visitor's email app, so messages are
   * never lost.
   * -------------------------------------------------------------------------- */
  const SCRIPT_URL =
    'https://script.google.com/macros/s/AKfycbwbOK11lcvekpqOpOuxlH11sGqX0yNz10TTaFyv_AP5GoJOj4NpHpgnwdFYUvpsz5--/exec';
  const MAIL_TO = 'nmtheatreresidence26@gmail.com';
  // Only a deployed web app link (…/macros/s/…/exec) can receive the form; an
  // editor link (…/projects/…/edit) never can.
  const WEB_APP_PATTERN = /^https:\/\/script\.google\.com\/(a\/[^/]+\/)?macros\/s\/[^/]+\/exec$/;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Trim, drop control characters (keep line breaks in the message) and cap the length
  const clean = (value, max, multiline = false) => {
    const text = String(value ?? '');
    const stripped = multiline
      ? text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      : text.replace(/[\u0000-\u001F\u007F]/g, ' ');
    return stripped.trim().slice(0, max);
  };

  const contactForm = $('cf');
  const contactStatus = $('cs');

  if (contactForm && contactStatus) {
    let isSending = false;

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (isSending) return;

      const button = contactForm.querySelector('button[type="submit"]');
      const formData = new FormData(contactForm);

      // Honeypot: real visitors never see or fill this field, bots do
      if (clean(formData.get('website'), 200) !== '') {
        contactStatus.textContent = 'Thank you! Your message has been sent.';
        contactForm.reset();
        return;
      }

      const name = clean(formData.get('n'), 80);
      const email = clean(formData.get('e'), 120);
      const message = clean(formData.get('m'), 2000, true);

      if (!name || !email || !message) {
        contactStatus.textContent = 'Please fill in your name, email, and message.';
        return;
      }
      if (!EMAIL_PATTERN.test(email)) {
        contactStatus.textContent = 'Please enter a valid email address.';
        return;
      }

      if (!WEB_APP_PATTERN.test(SCRIPT_URL)) {
        // Endpoint not configured: fall back to the visitor's email app
        const subject = encodeURIComponent(`Message from ${name}`);
        const body = encodeURIComponent(`${message}\n\n${name} (${email})`);
        window.location.href = `mailto:${MAIL_TO}?subject=${subject}&body=${body}`;
        contactStatus.textContent = `Opening your email app. If nothing opens, please write to ${MAIL_TO}.`;
        return;
      }

      const payload = new FormData();
      payload.append('n', name);
      payload.append('e', email);
      payload.append('m', message);

      isSending = true;
      button.disabled = true;
      button.textContent = 'Sending...';
      contactStatus.textContent = '';

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      fetch(SCRIPT_URL, { method: 'POST', body: payload, signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error(`Server answered HTTP ${res.status}`);
          return res.text();
        })
        .then((text) => {
          let data;
          try {
            data = JSON.parse(text);
          } catch {
            throw new Error(`The script did not return JSON (is the newest version deployed?): ${text.slice(0, 160)}`);
          }
          if (data?.result === 'success') {
            contactStatus.textContent = 'Thank you! Your message has been sent.';
            contactForm.reset();
          } else {
            console.error('Contact form: script replied', data);
            contactStatus.textContent = 'Could not send your message. Please try again.';
          }
        })
        .catch((error) => {
          console.error('Contact form:', error);
          contactStatus.textContent = `Something went wrong. Please email ${MAIL_TO} directly.`;
        })
        .finally(() => {
          clearTimeout(timeout);
          isSending = false;
          button.disabled = false;
          button.textContent = 'Send Message';
        });
    });
  }

  /* --------------------------------------------------------------------------
   * 11. Program "More Info" Buttons
   * Cards with data-href open that page; the others jump to the contact form
   * with the program name pre-filled in the message.
   * -------------------------------------------------------------------------- */
  const messageField = $('fm');
  const contactSection = $('contact');

  document.querySelectorAll('.pc .more').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.pc');
      if (!card) return;

      if (card.dataset.href) {
        window.location.href = card.dataset.href;
        return;
      }
      if (messageField && contactSection) {
        messageField.value = `Hello, I would like more information about ${card.dataset.prog}.`;
        contactSection.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => messageField.focus({ preventScroll: true }), 700);
      }
    });
  });

  /* --------------------------------------------------------------------------
   * 12. Film Page (The Land of Movies): scroll reveal & filmstrip
   * `.rise` elements fade in once as they scroll into view (all inner pages
   * use this). The filmstrips part outward when scrolled into view or hovered
   * and close on mouse-leave.
   * -------------------------------------------------------------------------- */
  const strips = $('strips');
  if (strips) {
    document.documentElement.classList.add('js');

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );
    document.querySelectorAll('.rise').forEach((el) => revealObserver.observe(el));

    new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        strips.classList.add('open');
        observer.disconnect();
      },
      { threshold: 0.6 }
    ).observe(strips);
    strips.addEventListener('mouseenter', () => strips.classList.add('open'));
    strips.addEventListener('mouseleave', () => strips.classList.remove('open'));
  }

  /* --------------------------------------------------------------------------
   * 13. School Page (MNFPAC): clapperboard
   * Touch devices have no hover, so a tap (or Enter/Space) toggles the slate.
   * -------------------------------------------------------------------------- */
  const clapper = $('clap');
  if (clapper) {
    clapper.addEventListener('click', () => {
      if (!anyHover.matches) clapper.classList.toggle('on');
    });
    clapper.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        clapper.classList.toggle('on');
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 14. Safety: links that open a new tab always get rel="noopener noreferrer"
   * -------------------------------------------------------------------------- */
  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    const rel = new Set((link.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
    rel.add('noopener');
    rel.add('noreferrer');
    link.setAttribute('rel', [...rel].join(' '));
  });
})();
