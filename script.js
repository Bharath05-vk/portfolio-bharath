// Apply saved theme immediately to avoid flash
(function () {
  try {
    const saved = localStorage.getItem('portfolio-theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  } catch {
    // ignore storage errors
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  // 1. Dark / Light theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    const syncAria = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    };
    syncAria();

    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('portfolio-theme', next);
      } catch {
        // ignore storage errors
      }
      syncAria();
    });
  }

  // 2. Mobile navigation toggle
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (event) => {
      if (!siteNav.classList.contains('open')) return;
      if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 3. Project category filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card[data-category]');

  if (filterButtons.length && projectCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterButtons.forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });

        projectCards.forEach((card) => {
          const matches = filter === 'all' || card.dataset.category === filter;
          card.hidden = !matches;
        });
      });
    });
  }

  // 4. Native <dialog> Demo Modal (video + image previews)
  const demoDialog = document.getElementById('demo-dialog');
  const demoTitle = document.getElementById('demo-title');
  const demoCaption = document.getElementById('demo-caption');
  const demoVideo = document.getElementById('demo-video');
  const demoVideoSrc = document.getElementById('demo-video-src');
  const demoImage = document.getElementById('demo-image');
  const demoCloseBtn = document.getElementById('demo-close');

  function resetDemoMedia() {
    if (demoVideo) {
      demoVideo.pause();
      demoVideo.currentTime = 0;
      demoVideo.hidden = true;
    }
    if (demoVideoSrc) demoVideoSrc.src = '';
    if (demoImage) {
      demoImage.src = '';
      demoImage.alt = '';
      demoImage.hidden = true;
    }
  }

  function openDemo({ title, caption, video, image }) {
    if (!demoDialog) return;
    resetDemoMedia();

    if (demoTitle) demoTitle.textContent = title || 'Project Demo';
    if (demoCaption) {
      demoCaption.textContent = caption || '';
      demoCaption.hidden = !caption;
    }

    if (video && demoVideo && demoVideoSrc) {
      demoVideoSrc.src = video;
      demoVideo.hidden = false;
      demoVideo.load();
      demoVideo.play().catch(() => {});
    } else if (image && demoImage) {
      demoImage.src = image;
      demoImage.alt = title || 'Project preview';
      demoImage.hidden = false;
    }

    demoDialog.showModal();
  }

  if (demoDialog) {
    document.querySelectorAll('[data-demo-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        openDemo({
          title: trigger.dataset.title,
          caption: trigger.dataset.caption,
          video: trigger.dataset.video,
          image: trigger.dataset.img,
        });
      });
    });

    if (demoCloseBtn) {
      demoCloseBtn.addEventListener('click', () => demoDialog.close());
    }

    demoDialog.addEventListener('close', () => {
      resetDemoMedia();
      demoDialog.returnValue = '';
    });

    // Fallback light-dismiss for browsers without <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const rect = demoDialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };

      demoDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      demoDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) demoDialog.close();
      });
    }
  }

  // 5. Copy-to-clipboard buttons (Contact page)
  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        const original = btn.textContent;
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('copied');
        }, 1800);
      } catch {
        // Clipboard API unavailable
      }
    });
  });

  // 6. Scroll reveal fallback for browsers without CSS view() timelines
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length) {
      revealEls.forEach((el) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(18px)';
      });

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              entry.target.style.opacity = '';
              entry.target.style.transform = '';
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );

      revealEls.forEach((el) => observer.observe(el));
    }
  }

  // 7. Count-up animation for achievement stat counters
  const counters = document.querySelectorAll('[data-count-to]');
  if (counters.length) {
    const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    counters.forEach((el) => {
      const target = Number(el.dataset.countTo);
      if (Number.isNaN(target)) return;
      if (prefersReduced) {
        el.textContent = String(target);
        return;
      }
      const duration = 900;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // 8. 3D tilt hover effect on achievement & skill tiles + spotlight on glass cards
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.ach-card, .skill-tile').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 11;
        const ry = (px - 0.5) * 11;
        card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });

    document.querySelectorAll('.info-glass-card, .ach-stat-card, .feature-card, .activity-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--gx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      });
    });
  }

  // Marquee Pause / Play control (WCAG 2.2.2)
  const marqueeWrap = document.getElementById('skills-marquee');
  const marqueeBtn = document.getElementById('marquee-pause-btn');
  if (marqueeWrap && marqueeBtn) {
    marqueeBtn.addEventListener('click', () => {
      const paused = marqueeWrap.classList.toggle('is-paused');
      marqueeBtn.textContent = paused ? '▶' : '❚❚';
      marqueeBtn.setAttribute('aria-label', paused ? 'Play skills marquee' : 'Pause skills marquee');
    });
  }

  // 9. Six-Theme Event Hub Switcher + View All Toggle + Card Detail Modal
  const hubButtons = document.querySelectorAll('.hub-card[data-hub]');
  const hubPanels = document.querySelectorAll('.ach-panel-section[data-hub-panel]');
  const viewAllBtn = document.getElementById('ach-view-all-btn');
  const achViewport = document.getElementById('ach-viewport');
  const achCards = document.querySelectorAll('.ach-card[data-ach-card]');

  if (hubButtons.length && hubPanels.length) {
    const themeClasses = [
      'theme-hackathons',
      'theme-quiz',
      'theme-paper',
      'theme-debugging',
      'theme-events',
      'theme-academic',
      'theme-certificates',
    ];

    const activateHub = (targetHub) => {
      const showAll = targetHub === 'all';

      hubButtons.forEach((btn) => {
        const isActive = !showAll && btn.dataset.hub === targetHub;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      if (viewAllBtn) {
        viewAllBtn.setAttribute('aria-pressed', String(showAll));
        viewAllBtn.textContent = showAll ? 'Showing All (26)' : 'View All (26)';
      }

      if (achViewport) {
        achViewport.classList.remove(...themeClasses);
        if (!showAll) achViewport.classList.add(`theme-${targetHub}`);
      }

      let idx = 0;
      hubPanels.forEach((panel) => {
        const show = showAll || panel.dataset.hubPanel === targetHub;
        panel.hidden = !show;
        if (show) {
          const cards = panel.querySelectorAll('.ach-card');
          cards.forEach((card) => {
            card.classList.remove('is-filtering-in', 'anim-fade-up');
            void card.offsetWidth;
            card.style.setProperty('--d', `${Math.min(idx, 10) * 55}ms`);
            card.classList.add('is-filtering-in');
            idx++;
          });
        }
      });
    };

    hubButtons.forEach((btn) => {
      btn.addEventListener('click', () => activateHub(btn.dataset.hub));
    });

    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', () => {
        const alreadyAll = viewAllBtn.getAttribute('aria-pressed') === 'true';
        activateHub(alreadyAll ? 'hackathons' : 'all');
      });
    }
  }

  // Click any achievement or hackathon card to open detail <dialog>
  const achDialog = document.getElementById('ach-dialog');
  const achDialogTitle = document.getElementById('ach-dialog-title');
  const achDialogPrize = document.getElementById('ach-dialog-prize');
  const achDialogCategory = document.getElementById('ach-dialog-category');
  const achDialogDesc = document.getElementById('ach-dialog-desc');
  const achDialogInst = document.getElementById('ach-dialog-inst');
  const achDialogClose = document.getElementById('ach-dialog-close');

  const openAchDetail = (card) => {
    if (!achDialog) return;
    if (achDialogTitle) achDialogTitle.textContent = card.dataset.title || '';
    if (achDialogPrize) {
      achDialogPrize.textContent = card.dataset.prizeLabel || '';
      achDialogPrize.className = `prize-pill ${card.dataset.tone || 'gold'}`;
    }
    if (achDialogCategory) {
      achDialogCategory.textContent = card.dataset.categoryLabel || '';
      achDialogCategory.className = card.classList.contains('is-hackathon-card') ? 'prize-pill cyan' : 'prize-pill violet';
    }
    if (achDialogDesc) achDialogDesc.textContent = card.dataset.desc || '';
    if (achDialogInst) achDialogInst.textContent = card.dataset.inst || '';
    achDialog.showModal();
  };

  achCards.forEach((card) => {
    card.addEventListener('click', () => openAchDetail(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openAchDetail(card);
      }
    });
  });

  if (achDialog && achDialogClose) {
    achDialogClose.addEventListener('click', () => achDialog.close());
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOut = false;
      const outside = (e) => {
        const r = achDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      achDialog.addEventListener('pointerdown', (e) => { pressedOut = outside(e); });
      achDialog.addEventListener('pointerup', (e) => { if (pressedOut && outside(e)) achDialog.close(); });
    }
  }

  // 11. Subtle floating background particles
  const particleHost = document.querySelector('.particles[data-particles]');
  if (particleHost) {
    const count = Number(particleHost.dataset.particles) || 18;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = 2 + (i % 4) * 1.6;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${(i * 37 + 11) % 96}%`;
      p.style.top = `${(i * 53 + 7) % 92}%`;
      p.style.setProperty('--dur', `${7 + (i % 6) * 1.7}s`);
      p.style.setProperty('--delay', `${(i % 5) * -1.4}s`);
      frag.appendChild(p);
    }
    particleHost.appendChild(frag);
  }

  // 12. Direct Email Contact Form (FormSubmit AJAX -> nrbharath05@gmail.com)
  const contactForm = document.getElementById('contact-email-form');
  if (contactForm) {
    const statusEl = document.getElementById('form-status');
    const submitBtn = document.getElementById('form-submit-btn');

    const showStatus = (type, html) => {
      if (!statusEl) return;
      statusEl.hidden = false;
      statusEl.className = `form-status ${type === 'success' ? 'is-success' : 'is-error'}`;
      statusEl.innerHTML = html;
    };

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const name = contactForm.elements.name.value.trim();
      const email = contactForm.elements.email.value.trim();
      const subject = contactForm.elements.subject.value.trim() || `Portfolio message from ${name}`;
      const message = contactForm.elements.message.value.trim();

      const originalHTML = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span><span>Sending...</span>';
      }

      const mailtoFallback = `mailto:nrbharath05@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

      try {
        const res = await fetch('https://formsubmit.co/ajax/nrbharath05@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name,
            email,
            _subject: subject,
            message,
            _captcha: 'false',
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (res.ok && (data.success === 'true' || data.success === true || !data.error)) {
          contactForm.reset();
          showStatus(
            'success',
            '✓ Message sent! Thanks for reaching out — I will reply to you soon.'
          );
        } else {
          showStatus(
            'error',
            `Could not send right now. Please <a href="${mailtoFallback}">open your email app instead</a> or check the first-time activation email sent to nrbharath05@gmail.com.`
          );
        }
      } catch {
        showStatus(
          'error',
          `Network blocked direct sending. Click here to <a href="${mailtoFallback}">send via your email app</a>.`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHTML;
        }
      }
    });
  }

  // 13. 3D Orbital Certificate Showcase (Photos auto-loaded from assets/certificates/)
  const orbitTrack = document.getElementById('cert-orbit-track');
  const certGridEl = document.getElementById('cert-photo-grid');
  if (orbitTrack && certGridEl) {
    const CERTIFICATES = [
      {
        title: 'Artiverse 3.0 — 24-Hr Hackathon',
        eyebrow: 'Certificate of Achievement',
        sub: 'KNCET • Feb 06–07, 2026',
        prize: '1st Prize',
        extra: 'Hackathon Winner',
        tone: 'gold',
        callout: 'Artiverse 3.0 — 1st Prize',
        desc: 'Secured 1st Prize in ARTIVERSE 3.0 — 24-Hour Intra-College Hackathon organized by Dept. of AI & DS, Kongunadu College of Engineering and Technology (06 & 07 Feb 2026).',
        photo: 'assets/certificates/artiverse-3.jpg',
      },
      {
        title: 'Wipro TalentNext — Java Full Stack',
        eyebrow: 'Course Completion Certificate',
        sub: 'Wipro Limited • Jul–Oct 2026',
        prize: 'Certified',
        extra: 'Cert ID: TNext-SE-2026-J_261310298',
        tone: 'fuchsia',
        callout: 'Wipro TalentNext — Java Full Stack',
        desc: 'Successfully completed the Wipro TalentNext Digital Skills Readiness Program course in Java Full Stack (July to October 2026).',
        photo: 'assets/certificates/wipro-java-fullstack.png',
      },
      {
        title: 'e-Soft IT Solutions Internship',
        eyebrow: 'Internship Training Certificate',
        sub: 'Full Stack Development • Jun 2025',
        prize: 'Internship',
        extra: '02.06.2025 – 18.06.2025',
        tone: 'cyan',
        callout: 'e-Soft Full Stack Internship',
        desc: 'Completed Full Stack Development internship training at e-Soft IT Solutions, Trichy (02 June 2025 to 18 June 2025).',
        photo: 'assets/certificates/esoft-internship.jpg',
      },
      {
        title: 'Core Java (VACAD03)',
        eyebrow: 'Value Added Course Certificate',
        sub: 'KNCET, Trichy • Sep 2024',
        prize: 'Certified',
        extra: '23–28 Sep 2024',
        tone: 'fuchsia',
        callout: 'Core Java — Value Added Course',
        desc: 'Completed the Value-Added Course VACAD03 – Core Java at Kongunadu College of Engineering & Technology (23–28 Sep 2024).',
        photo: 'assets/certificates/core-java.jpg',
      },
      {
        title: 'HTML, CSS & JavaScript',
        eyebrow: 'Certificate of Completion',
        sub: 'S3 Remontica Technologies • May 2025',
        prize: 'Certified',
        extra: 'Issued 19 May 2025',
        tone: 'cyan',
        callout: 'S3 Remontica — Front-End Tools',
        desc: 'Completed Advanced Certificate in HTML, CSS, JavaScript by S3 Remontica Technologies (Issued 19-05-2025).',
        photo: 'assets/certificates/s3-frontend.png',
      },
      {
        title: 'ImpactX 2.0 Hackathon',
        eyebrow: 'Certificate of Participation',
        sub: 'St. Joseph’s Inst. of Tech, Chennai',
        prize: 'Participated',
        extra: '24–25 Jan 2025',
        tone: 'violet',
        callout: 'ImpactX 2.0 — Chennai',
        desc: 'Active participation in ImpactX 2.0 on 17 Sustainable Development Goals (SDGs) organized by IEEE Student Branch, St. Joseph’s Institute of Technology (24–25 Jan 2025).',
        photo: 'assets/certificates/impactx-2.jpg',
      },
      {
        title: 'SPIRIT 2K24 — Tech Quiz',
        eyebrow: 'Certificate of Appreciation',
        sub: 'J.J. College • 27 Apr 2024',
        prize: '1st Prize',
        extra: 'National Symposium',
        tone: 'gold',
        callout: 'Tech Quiz — 1st Prize (J.J.)',
        desc: 'Won 1st Prize in Tech Quiz at National Level Technical Symposium SPIRIT 2K24, Dept. of IT, J.J. College of Engineering and Technology (27 April 2024).',
        photo: 'assets/certificates/jj-tech-quiz.jpg',
      },
      {
        title: 'SPIRIT 2K24 — General Quiz',
        eyebrow: 'Certificate of Appreciation',
        sub: 'J.J. College • 27 Apr 2024',
        prize: '3rd Prize',
        extra: 'National Symposium',
        tone: 'bronze',
        callout: 'General Quiz — 3rd Prize (J.J.)',
        desc: 'Won 3rd Prize in General Quiz at National Level Technical Symposium SPIRIT 2K24, J.J. College of Engineering and Technology (27 April 2024).',
        photo: 'assets/certificates/jj-general-quiz.jpg',
      },
      {
        title: 'Paper Presentation',
        eyebrow: 'GNYAN ELECTRACOMMUNIX',
        sub: 'Gnanamani College • 09 Oct 2024',
        prize: '2nd Prize',
        extra: 'National Symposium',
        tone: 'silver',
        callout: 'Paper Presentation — 2nd Prize',
        desc: 'Won 2nd Prize in Paper Presentation at GNYAN ELECTRACOMMUNIX National Level Technical Symposium, Gnanamani College of Technology (9 Oct 2024).',
        photo: 'assets/certificates/gyanamani-ppt.jpg',
      },
      {
        title: 'TECKON 2K26 — Debugging',
        eyebrow: 'Certificate of Appreciation',
        sub: 'M.A.M. College • 05 Feb 2026',
        prize: '2nd Prize',
        extra: 'National Symposium',
        tone: 'emerald',
        callout: 'Debugging — 2nd Prize (M.A.M.)',
        desc: 'Secured 2nd place in Debugging at TECKON 2K26 National Level Technical Symposium, M.A.M. College of Engineering and Technology (5 Feb 2026).',
        photo: 'assets/certificates/mam-debugging.jpg',
      },
      {
        title: 'TECKON 2K26 — ConnectionX',
        eyebrow: 'Certificate of Appreciation',
        sub: 'M.A.M. College • 05 Feb 2026',
        prize: '2nd Prize',
        extra: 'National Symposium',
        tone: 'silver',
        callout: 'ConnectionX — 2nd Prize (M.A.M.)',
        desc: 'Secured 2nd place in ConnectionX at TECKON 2K26 National Level Technical Symposium, M.A.M. College of Engineering and Technology (5 Feb 2026).',
        photo: 'assets/certificates/mam-connectionx.jpg',
      },
      {
        title: 'TECH FLARE 2K25 — Page 2 Stage',
        eyebrow: 'Certificate of Appreciation',
        sub: 'Dhanalakshmi Srinivasan Univ.',
        prize: 'Participated',
        extra: '22 Aug 2025',
        tone: 'violet',
        callout: 'TECH FLARE 2K25 — DSU',
        desc: 'Participated in Page 2 Stage at TECH FLARE 2K25 National Level Technical Symposium, Dhanalakshmi Srinivasan University, Samayapuram (22 Aug 2025).',
        photo: 'assets/certificates/dsu-techflare.jpg',
      },
      {
        title: 'Annual Sports Meet — Kabaddi',
        eyebrow: 'Annual Sports Meet Certificate',
        sub: 'KNCET • 2023–2024',
        prize: 'Winner',
        extra: 'Sports Champion',
        tone: 'gold',
        callout: 'Kabaddi — Winner (KNCET)',
        desc: 'Secured Winner place in Kabaddi at the Annual Sports Meet held during the academic year 2023–2024 at Kongunadu College of Engineering & Technology.',
        photo: 'assets/certificates/kabaddi-winner.jpg',
      },
    ];

    const buildCertArtwork = (cert) => {
      const wrap = document.createElement('div');
      wrap.className = 'cert-art';
      const img = document.createElement('img');
      img.className = 'cert-art-photo';
      img.alt = `${cert.title} certificate`;
      img.loading = 'lazy';
      img.src = cert.photo;
      wrap.appendChild(img);
      return wrap;
    };

    const dotsHost = document.getElementById('orbit-dots');
    const orbitWrap = document.getElementById('cert-orbit-wrap');
    const orbitStage = document.getElementById('cert-orbit-stage');
    const detailThumb = document.getElementById('orbit-detail-thumb');
    const detailTitle = document.getElementById('orbit-detail-title');
    const detailPrize = document.getElementById('orbit-detail-prize');
    const detailExtra = document.getElementById('orbit-detail-extra');
    const detailDesc = document.getElementById('orbit-detail-desc');
    const pauseBtn = document.getElementById('orbit-pause-btn');
    const gridBtn = document.getElementById('cert-grid-btn');
    const orbitBtn = document.getElementById('cert-orbit-btn');

    // Lightbox modal
    const lightbox = document.getElementById('cert-lightbox');
    const lbTitle = document.getElementById('cert-lightbox-title');
    const lbFrame = document.getElementById('cert-lightbox-frame');
    const lbPrize = document.getElementById('cert-lightbox-prize');
    const lbExtra = document.getElementById('cert-lightbox-extra');
    const lbDesc = document.getElementById('cert-lightbox-desc');
    const lbClose = document.getElementById('cert-lightbox-close');

    const openLightbox = (cert) => {
      if (!lightbox) return;
      if (lbTitle) lbTitle.textContent = cert.title;
      if (lbFrame) {
        lbFrame.innerHTML = '';
        lbFrame.appendChild(buildCertArtwork(cert));
      }
      if (lbPrize) {
        lbPrize.textContent = cert.prize;
        lbPrize.className = `prize-pill ${cert.tone}`;
      }
      if (lbExtra) lbExtra.textContent = cert.extra;
      if (lbDesc) lbDesc.textContent = cert.desc;
      lightbox.showModal();
    };

    if (lightbox && lbClose) {
      lbClose.addEventListener('click', () => lightbox.close());
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        let out = false;
        const isOut = (e) => {
          const r = lightbox.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        lightbox.addEventListener('pointerdown', (e) => { out = isOut(e); });
        lightbox.addEventListener('pointerup', (e) => { if (out && isOut(e)) lightbox.close(); });
      }
    }

    const items = [];
    const dots = [];
    let selectedIndex = 0;
    let rotation = 0;
    let targetRotation = 0;
    let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let hovering = false;

    const total = CERTIFICATES.length;
    const stepAngle = (Math.PI * 2) / total;

    const syncDetail = (idx) => {
      selectedIndex = ((idx % total) + total) % total;
      const cert = CERTIFICATES[selectedIndex];
      if (detailThumb) {
        detailThumb.innerHTML = '';
        detailThumb.appendChild(buildCertArtwork(cert));
      }
      if (detailTitle) detailTitle.textContent = cert.title;
      if (detailPrize) {
        detailPrize.textContent = cert.prize;
        detailPrize.className = `prize-pill ${cert.tone}`;
      }
      if (detailExtra) detailExtra.textContent = cert.extra;
      if (detailDesc) detailDesc.textContent = cert.desc;

      items.forEach((el, i) => el.classList.toggle('is-selected', i === selectedIndex));
      dots.forEach((d, i) => d.classList.toggle('active', i === selectedIndex));
    };

    const focusIndex = (idx) => {
      const normalized = ((idx % total) + total) % total;
      // Place chosen item cleanly at the front-bottom (PI/2)
      targetRotation = -normalized * stepAngle;
      syncDetail(normalized);
    };

    CERTIFICATES.forEach((cert, i) => {
      // Orbit item
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'orbit-cert-item';
      btn.dataset.callout = cert.callout;
      btn.setAttribute('aria-label', `${cert.title} — ${cert.prize}`);
      btn.appendChild(buildCertArtwork(cert));
      btn.addEventListener('click', () => {
        if (i === selectedIndex) {
          openLightbox(cert);
        } else {
          focusIndex(i);
        }
      });
      orbitTrack.appendChild(btn);
      items.push(btn);

      // Dot button
      if (dotsHost) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'orbit-dot';
        dot.setAttribute('aria-label', `Show ${cert.title}`);
        dot.addEventListener('click', () => focusIndex(i));
        dotsHost.appendChild(dot);
        dots.push(dot);
      }

      // Grid card
      const card = document.createElement('article');
      card.className = 'cert-photo-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      const frame = document.createElement('div');
      frame.className = 'cert-photo-frame';
      frame.appendChild(buildCertArtwork(cert));
      const h3 = document.createElement('h3');
      h3.textContent = cert.title;
      const p = document.createElement('p');
      p.textContent = `${cert.prize} • ${cert.sub}`;
      card.append(frame, h3, p);
      card.addEventListener('click', () => openLightbox(cert));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(cert);
        }
      });
      certGridEl.appendChild(card);
    });

    if (detailThumb) {
      detailThumb.addEventListener('click', () => openLightbox(CERTIFICATES[selectedIndex]));
      detailThumb.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(CERTIFICATES[selectedIndex]);
        }
      });
    }

    const prevHandler = () => focusIndex(selectedIndex - 1);
    const nextHandler = () => focusIndex(selectedIndex + 1);
    document.getElementById('orbit-prev-btn')?.addEventListener('click', prevHandler);
    document.getElementById('orbit-next-btn')?.addEventListener('click', nextHandler);
    document.getElementById('orbit-card-prev')?.addEventListener('click', prevHandler);
    document.getElementById('orbit-card-next')?.addEventListener('click', nextHandler);

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        pauseBtn.textContent = paused ? '▶ Play' : '❚❚ Pause';
        pauseBtn.setAttribute('aria-label', paused ? 'Resume orbit rotation' : 'Pause orbit rotation');
      });
    }

    if (orbitStage) {
      orbitStage.addEventListener('pointerenter', () => { hovering = true; });
      orbitStage.addEventListener('pointerleave', () => { hovering = false; });
    }

    // View mode toggle (Orbit vs Grid)
    const setMode = (mode) => {
      const isOrbit = mode === 'orbit';
      if (orbitWrap) orbitWrap.hidden = !isOrbit;
      certGridEl.hidden = isOrbit;
      if (orbitBtn) {
        orbitBtn.classList.toggle('active', isOrbit);
        orbitBtn.setAttribute('aria-pressed', String(isOrbit));
      }
      if (gridBtn) {
        gridBtn.classList.toggle('active', !isOrbit);
        gridBtn.setAttribute('aria-pressed', String(!isOrbit));
      }
    };
    orbitBtn?.addEventListener('click', () => setMode('orbit'));
    gridBtn?.addEventListener('click', () => setMode('grid'));

    const layoutOrbit = (time) => {
      const w = orbitStage ? orbitStage.clientWidth : 900;
      const rx = Math.min(w * 0.41, 400);
      const ry = w < 680 ? 74 : 96;

      items.forEach((el, i) => {
        const angle = Math.PI / 2 + i * stepAngle + rotation;
        const x = Math.cos(angle) * rx;
        const y = Math.sin(angle) * ry + Math.sin(time * 0.0018 + i) * 4 - 8;
        const depth = (Math.sin(angle) + 1) / 2; // 0 = back, 1 = front
        const scale = 0.6 + depth * 0.42;
        const opacity = 0.48 + depth * 0.52;
        el.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(Math.round(depth * 100));
        el.style.opacity = opacity.toFixed(2);
      });
    };

    syncDetail(0);

    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!paused && !hovering) {
        targetRotation -= dt * 0.22;
      }
      rotation += (targetRotation - rotation) * Math.min(dt * 5.2, 1);
      if (orbitStage && orbitStage.offsetParent !== null) {
        layoutOrbit(now);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
});
