// Hero Pixelated Cursor Background Reveal
const heroSection = document.getElementById('top');
const heroCanvas = document.getElementById('heroPixelCanvas');

if (heroSection && heroCanvas) {
  const ctx = heroCanvas.getContext('2d');
  const bgImage = new Image();
  bgImage.src = 'assets/hero-bg.jpg';

  const PIXEL_SIZE = 26;
  const BRUSH_RADIUS = 5; // in grid cells
  const MAX_ALPHA = 0.48; // keeps foreground text crisp & readable
  const FADE_SPEED = 0.025;

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let grid = new Float32Array(0);
  let rafId = null;
  let imageReady = false;

  bgImage.addEventListener('load', () => {
    imageReady = true;
  });

  const resizeCanvas = () => {
    const rect = heroSection.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    width = rect.width;
    height = rect.height;

    heroCanvas.width = Math.floor(width * dpr);
    heroCanvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.ceil(width / PIXEL_SIZE);
    rows = Math.ceil(height / PIXEL_SIZE);
    grid = new Float32Array(cols * rows);
  };

  const getCoverCrop = () => {
    const imgRatio = bgImage.width / bgImage.height;
    const canvasRatio = width / height;

    let sw, sh, sx, sy;
    if (canvasRatio > imgRatio) {
      sw = bgImage.width;
      sh = bgImage.width / canvasRatio;
      sx = 0;
      sy = (bgImage.height - sh) * 0.22; // match center 22%
    } else {
      sh = bgImage.height;
      sw = bgImage.height * canvasRatio;
      sx = (bgImage.width - sw) * 0.5;
      sy = 0;
    }
    return { sx, sy, sw, sh };
  };

  const renderPixels = () => {
    ctx.clearRect(0, 0, width, height);

    if (!imageReady || width === 0 || height === 0) {
      rafId = null;
      return;
    }

    const { sx, sy, sw, sh } = getCoverCrop();
    const scaleX = sw / width;
    const scaleY = sh / height;
    let hasActive = false;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const val = grid[idx];
        if (val <= 0.01) {
          grid[idx] = 0;
          continue;
        }

        hasActive = true;
        const dx = c * PIXEL_SIZE;
        const dy = r * PIXEL_SIZE;

        ctx.globalAlpha = val * MAX_ALPHA;
        ctx.drawImage(
          bgImage,
          sx + dx * scaleX,
          sy + dy * scaleY,
          PIXEL_SIZE * scaleX,
          PIXEL_SIZE * scaleY,
          dx,
          dy,
          PIXEL_SIZE - 1,
          PIXEL_SIZE - 1
        );

        grid[idx] = Math.max(0, val - FADE_SPEED);
      }
    }

    ctx.globalAlpha = 1;

    if (hasActive) {
      rafId = requestAnimationFrame(renderPixels);
    } else {
      rafId = null;
    }
  };

  const activateAt = (clientX, clientY) => {
    const rect = heroSection.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const centerCol = Math.floor(x / PIXEL_SIZE);
    const centerRow = Math.floor(y / PIXEL_SIZE);

    for (let dr = -BRUSH_RADIUS; dr <= BRUSH_RADIUS; dr++) {
      for (let dc = -BRUSH_RADIUS; dc <= BRUSH_RADIUS; dc++) {
        const r = centerRow + dr;
        const c = centerCol + dc;
        if (r < 0 || r >= rows || c < 0 || c >= cols) continue;

        const dist = Math.abs(dr) + Math.abs(dc); // Manhattan distance for blocky/pixel feel
        if (dist <= BRUSH_RADIUS + 1) {
          const chance = dist <= 2 ? 1 : 1 - (dist - 2) / (BRUSH_RADIUS + 1);
          if (Math.random() < chance) {
            const idx = r * cols + c;
            const target = Math.max(grid[idx], Math.min(1, 1.15 - dist * 0.14));
            grid[idx] = target;
          }
        }
      }
    }

    if (!rafId) {
      rafId = requestAnimationFrame(renderPixels);
    }
  };

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  heroSection.addEventListener('mousemove', (e) => {
    activateAt(e.clientX, e.clientY);
  });

  heroSection.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        activateAt(touch.clientX, touch.clientY);
      }
    },
    { passive: true }
  );
}

// Mobile Navigation Toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      mobileMenu.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

// Active Navigation Link Highlight on Scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);

sections.forEach((section) => observer.observe(section));

// Contact Form & Copy Email Feedback
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');
const copyEmailBtn = document.getElementById('copyEmailBtn');

if (contactForm && formFeedback) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = contactForm.elements.name.value.trim();
    formFeedback.textContent = `Thanks, ${name || 'there'}! Your message has been received.`;
    contactForm.reset();
  });
}

if (copyEmailBtn && formFeedback) {
  copyEmailBtn.addEventListener('click', async () => {
    const email = 'aladlhuu@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      formFeedback.textContent = `Copied ${email} to clipboard.`;
    } catch {
      formFeedback.textContent = `Email: ${email}`;
    }
  });
}

// Experience Mosaic: Orange Spacer Hover & Text Scramble Effect
const expSpacers = document.querySelectorAll('.exp-spacer');
const orangeShades = ['#f97316', '#fdba74', '#c2410c']; // orange, light orange, dark orange
let shadeIndex = 0;

expSpacers.forEach((spacer) => {
  spacer.addEventListener('mouseenter', () => {
    spacer.style.backgroundColor = orangeShades[shadeIndex];
    shadeIndex = (shadeIndex + 1) % orangeShades.length;
  });

  spacer.addEventListener('mouseleave', () => {
    spacer.style.backgroundColor = '';
  });
});

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*';

const scrambleText = (el) => {
  if (!el.dataset.originalText) {
    el.dataset.originalText = el.textContent;
  }
  const original = el.dataset.originalText;
  let iteration = 0;

  if (el._scrambleTimer) {
    clearInterval(el._scrambleTimer);
  }

  el._scrambleTimer = setInterval(() => {
    el.textContent = original
      .split('')
      .map((char, idx) => {
        if (char === ' ' || char === '—' || char === '·') return char;
        if (idx < iteration) return original[idx];
        return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      })
      .join('');

    iteration += 1 / 2;

    if (iteration >= original.length) {
      clearInterval(el._scrambleTimer);
      el._scrambleTimer = null;
      el.textContent = original;
    }
  }, 24);
};

const expCards = document.querySelectorAll('.exp-card');
expCards.forEach((card) => {
  const targets = card.querySelectorAll('.exp-category, .exp-role, .exp-meta');
  card.addEventListener('mouseenter', () => {
    targets.forEach((el) => scrambleText(el));
  });
});

// Thoughts Section: Reusable Article Data & Editorial Reader
const THOUGHTS_ARTICLES = [
  {
    title: 'Solving the right problem before choosing the tech stack',
    slug: 'solving-the-right-problem-before-tech-stack',
    date: 'Draft',
    category: 'Software Engineering & Product Thinking',
    content: [
      'When starting a new project, it is tempting to jump straight into frameworks, databases, and tooling. Yet most software fails not because of the stack, but because the underlying problem was never clearly defined.',
      'This draft explores how framing user workflows and constraints first leads to simpler, more maintainable engineering decisions.'
    ]
  },
  {
    title: 'Bridging product management and engineering in student organizations',
    slug: 'bridging-product-management-and-engineering',
    date: 'Draft',
    category: 'Product Management & Leadership',
    content: [
      'Leading teams in campus organizations and building digital initiatives like Orvexa share a common challenge: aligning people around clear goals and practical workflows.',
      'This note reflects on translating real organizational pain points into structured product requirements.'
    ]
  },
  {
    title: 'Designing interfaces that feel effortless without unnecessary decoration',
    slug: 'designing-interfaces-without-unnecessary-decoration',
    date: 'Draft',
    category: 'UI/UX Design',
    content: [
      'Good interface design relies on hierarchy, spacing, and contrast—not visual noise. Studying developer-focused products shows how restraint makes complex tools approachable.',
      'Notes on applying editorial clarity and subtle interactions in everyday web interfaces.'
    ]
  },
  {
    title: 'What leading a student tech organization teaches about team management',
    slug: 'leading-a-student-tech-organization',
    date: 'Draft',
    category: 'Leadership & Team Management',
    content: [
      'Serving as Ketua Umum at HMTI UMRAH involves coordinating diverse departments, maintaining momentum, and preparing sustainable leadership transitions.',
      'A reflection on communication, delegation, and building a collaborative environment.'
    ]
  },
  {
    title: 'Why independent communities matter for continuous technical growth',
    slug: 'why-independent-communities-matter',
    date: 'Draft',
    category: 'Technology & Innovation',
    content: [
      'Initiatives like Hacienda Del Part exist because learning accelerates when people share curiosity, code reviews, and honest feedback outside formal classrooms.',
      'Thoughts on nurturing peer-driven learning spaces.'
    ]
  },
  {
    title: 'Notes on deliberate learning as an Informatics Engineering student',
    slug: 'deliberate-learning-as-informatics-student',
    date: 'Draft',
    category: 'Personal Learning & Development',
    content: [
      'Balancing coursework, mobile development, web projects, and product exploration requires focusing on fundamentals rather than chasing every trend.',
      'A working note on building durable habits as a developer.'
    ]
  }
];

const thoughtsListEl = document.getElementById('thoughtsList');
const viewAllThoughtsBtn = document.getElementById('viewAllThoughtsBtn');
const thoughtModal = document.getElementById('thoughtModal');
const thoughtModalBackdrop = document.getElementById('thoughtModalBackdrop');
const thoughtModalClose = document.getElementById('thoughtModalClose');
const thoughtModalMeta = document.getElementById('thoughtModalMeta');
const thoughtModalTitle = document.getElementById('thoughtModalTitle');
const thoughtModalBody = document.getElementById('thoughtModalBody');

let showAllThoughts = false;
const INITIAL_THOUGHTS_COUNT = 4;

const openThoughtModal = (article) => {
  if (!thoughtModal) return;
  thoughtModalMeta.textContent = `${article.category} · ${article.date} (Not yet published)`;
  thoughtModalTitle.textContent = article.title;
  thoughtModalBody.innerHTML = article.content.map((p) => `<p>${p}</p>`).join('');
  thoughtModal.hidden = false;
  thoughtModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
};

const closeThoughtModal = () => {
  if (!thoughtModal) return;
  thoughtModal.hidden = true;
  thoughtModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
};

const renderThoughts = () => {
  if (!thoughtsListEl) return;
  const visibleArticles = showAllThoughts
    ? THOUGHTS_ARTICLES
    : THOUGHTS_ARTICLES.slice(0, INITIAL_THOUGHTS_COUNT);

  thoughtsListEl.innerHTML = '';
  visibleArticles.forEach((article) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'thought-row';
    btn.setAttribute('role', 'listitem');
    btn.dataset.slug = article.slug;
    btn.innerHTML = `
      <span class="thought-row-left">
        <span class="thought-title">${article.title}</span>
        <span class="thought-category">${article.category}</span>
      </span>
      <span class="thought-row-right">
        <span class="thought-date">${article.date}</span>
        <span class="thought-arrow" aria-hidden="true">&rarr;</span>
      </span>
    `;
    btn.addEventListener('click', () => openThoughtModal(article));
    thoughtsListEl.appendChild(btn);
  });

  if (viewAllThoughtsBtn) {
    viewAllThoughtsBtn.innerHTML = showAllThoughts
      ? 'Show fewer thoughts <span aria-hidden="true">&uarr;</span>'
      : `View all thoughts (${THOUGHTS_ARTICLES.length}) <span aria-hidden="true">&rarr;</span>`;
  }
};

if (thoughtsListEl) {
  renderThoughts();
}

if (viewAllThoughtsBtn) {
  viewAllThoughtsBtn.addEventListener('click', () => {
    showAllThoughts = !showAllThoughts;
    renderThoughts();
  });
}

if (thoughtModalClose) {
  thoughtModalClose.addEventListener('click', closeThoughtModal);
}

if (thoughtModalBackdrop) {
  thoughtModalBackdrop.addEventListener('click', closeThoughtModal);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && thoughtModal && !thoughtModal.hidden) {
    closeThoughtModal();
  }
});

// Personal Philosophy Quote Fade-In on Scroll
const quoteSection = document.getElementById('philosophy');

if (quoteSection) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    quoteSection.classList.add('is-visible');
  } else {
    const quoteObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            quoteSection.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    quoteObserver.observe(quoteSection);
  }
}
