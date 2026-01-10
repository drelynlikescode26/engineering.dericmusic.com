(function(){
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const themeKey = 'theme';
  const root = document.documentElement;
  const saved = localStorage.getItem(themeKey);
  root.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));
  const toggle = document.getElementById('themeToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem(themeKey, next);
      toggle.textContent = next === 'dark' ? '🌙' : '☀️';
    });
  }
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // View transitions enhanced navigation
  const canViewTransition = !!document.startViewTransition;
  if (canViewTransition) {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link || link.target || link.hasAttribute('download') || link.getAttribute('href').startsWith('#')) return;
      e.preventDefault();
      const url = link.getAttribute('href');
      document.startViewTransition(async () => {
        window.location.href = url;
      });
    });
  }

  // Intersection-based fade-in
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.1 });
  document.querySelectorAll('.card, .section-head, .hero').forEach(el => observer.observe(el));

  // Render featured projects on home
  const featuredContainer = document.getElementById('featured-projects');
  if (featuredContainer && window.PROJECTS) {
    const items = window.PROJECTS.slice(0, 6);
    featuredContainer.innerHTML = items.map(cardHTML).join('');
  }

  // Projects page features
  const grid = document.getElementById('projects-grid');
  const filtersEl = document.getElementById('filters');
  const searchEl = document.getElementById('search');
  if (grid && window.PROJECTS) {
    let activeTag = null;
    let term = '';
    const tags = Array.from(new Set(window.PROJECTS.flatMap(p => p.tags))).sort();
    if (filtersEl) {
      filtersEl.innerHTML = ['all', ...tags].map(t => `<button class="chip" data-tag="${t}">${t}</button>`).join('');
      filtersEl.addEventListener('click', (e) => {
        const b = e.target.closest('button.chip');
        if (!b) return;
        document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        b.classList.add('active');
        activeTag = b.dataset.tag === 'all' ? null : b.dataset.tag;
        render();
      });
    }
    if (searchEl) {
      searchEl.addEventListener('input', (e) => { term = e.target.value.toLowerCase(); render(); });
    }
    function render(){
      const filtered = window.PROJECTS.filter(p => {
        const matchesTag = !activeTag || p.tags.includes(activeTag);
        const matchesTerm = !term || [p.title, p.summary, ...p.tech, ...p.tags].join(' ').toLowerCase().includes(term);
        return matchesTag && matchesTerm;
      });
      grid.innerHTML = filtered.map(cardHTML).join('');
    }
    render();
  }

  function cardHTML(p){
    const tags = p.tags.map(t => `<span class="tag">${t}</span>`).join('');
    return `
      <article class="card">
        <a href="${p.url}" aria-label="Open case study: ${p.title}">
          <div class="media">
            <img src="${p.cover}" alt="${p.title} cover" loading="lazy" />
          </div>
          <div class="content">
            <div class="title">${p.title}</div>
            <div class="meta">${p.role} · ${p.year}</div>
            <p>${p.summary}</p>
            <div class="tags">${tags}</div>
          </div>
        </a>
      </article>
    `;
  }
})();