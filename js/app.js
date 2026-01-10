// Deric Music — Vanilla JS interactions
(function(){
  const EMAIL = window.CONTACT_EMAIL || 'dericmusic@placeholder.com';

  // Single source of truth for samples
  // { title, artist, genre, beforeSrc, afterSrc, notes }
  const samples = [
    // Melodic
    { title:'Midnight Run', artist:'Artist A', genre:'Melodic', beforeSrc:'/assets/audio/midnight-run_before.mp3', afterSrc:'/assets/audio/midnight-run_after.mp3', notes:'Smooth melodic vibes.' },
    { title:'Neon Skies', artist:'Artist B', genre:'Melodic', beforeSrc:'/assets/audio/neon-skies_before.mp3', afterSrc:'/assets/audio/neon-skies_after.mp3', notes:'Atmospheric, wide.' },
    { title:'Sunset Echoes', artist:'Artist C', genre:'Melodic', beforeSrc:'/assets/audio/sunset-echoes_before.mp3', afterSrc:'/assets/audio/sunset-echoes_after.mp3', notes:'Dreamy textures.' },
    // R&B
    { title:'Velvet Room', artist:'Artist D', genre:'R&B', beforeSrc:'/assets/audio/velvet-room_before.mp3', afterSrc:'/assets/audio/velvet-room_after.mp3', notes:'Warm and intimate.' },
    { title:'Golden Hour', artist:'Artist E', genre:'R&B', beforeSrc:'/assets/audio/golden-hour_before.mp3', afterSrc:'/assets/audio/golden-hour_after.mp3', notes:'Silky top-end.' },
    { title:'Late Night Talk', artist:'Artist F', genre:'R&B', beforeSrc:'/assets/audio/late-night-talk_before.mp3', afterSrc:'/assets/audio/late-night-talk_after.mp3', notes:'Balanced low-end.' },
    // Hip-Hop
    { title:'Street Lights', artist:'Artist G', genre:'Hip-Hop', beforeSrc:'/assets/audio/street-lights_before.mp3', afterSrc:'/assets/audio/street-lights_after.mp3', notes:'Punchy drums.' },
    { title:'Blackout', artist:'Artist H', genre:'Hip-Hop', beforeSrc:'/assets/audio/blackout_before.mp3', afterSrc:'/assets/audio/blackout_after.mp3', notes:'Aggressive energy.' },
    { title:'Metro Pulse', artist:'Artist I', genre:'Hip-Hop', beforeSrc:'/assets/audio/metro-pulse_before.mp3', afterSrc:'/assets/audio/metro-pulse_after.mp3', notes:'Clean transients.' }
  ];

  // State
  let activeGenre = 'all';
  let currentlyPlaying = null; // HTMLAudioElement

  // Render samples grid
  const grid = document.getElementById('samplesGrid');
  const chips = document.querySelectorAll('.chip');

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeGenre = chip.dataset.genre || 'all';
      render();
    });
  });

  function render(){
    const filtered = samples.filter(s => activeGenre === 'all' || s.genre === activeGenre);
    grid.innerHTML = filtered.map(sampleCardHTML).join('');
    // Attach interactions after render
    grid.querySelectorAll('.audio-card').forEach(bindCard);
  }

  function sampleCardHTML(s){
    const tag = `<span class="tag">${s.genre}</span>`;
    return `
      <article class="card audio-card" data-title="${escapeHtml(s.title)}" data-artist="${escapeHtml(s.artist)}" data-genre="${escapeHtml(s.genre)}" data-before="${s.beforeSrc}" data-after="${s.afterSrc}">
        <span class="badge" aria-live="polite">Now Playing</span>
        <div class="media">Cover Art</div>
        <div class="content">
          <div class="title">${escapeHtml(s.title)}</div>
          <div class="meta">${escapeHtml(s.artist)} · ${tag}</div>
          <p class="muted">${escapeHtml(s.notes)}</p>
          <div class="controls">
            <button class="btn" data-action="before" aria-label="Play before version">Before</button>
            <button class="btn" data-action="after" aria-label="Play after version">After</button>
            <button class="btn" data-action="playpause" aria-label="Play or pause">Play</button>
            <span class="muted time" aria-live="polite"></span>
          </div>
        </div>
        <audio preload="none"></audio>
      </article>
    `;
  }

  function bindCard(card){
    const audio = card.querySelector('audio');
    const beforeBtn = card.querySelector('[data-action="before"]');
    const afterBtn = card.querySelector('[data-action="after"]');
    const playBtn = card.querySelector('[data-action="playpause"]');
    const timeEl = card.querySelector('.time');
    let currentSource = 'after'; // default to after

    function setSource(which){
      const src = which === 'before' ? card.dataset.before : card.dataset.after;
      const wasPlaying = !audio.paused;
      currentSource = which;
      audio.src = src;
      audio.load();
      if (wasPlaying) {
        audio.play().catch(()=>{});
      }
      updateLabels();
    }

    function updateLabels(){
      beforeBtn.classList.toggle('active', currentSource === 'before');
      afterBtn.classList.toggle('active', currentSource === 'after');
      playBtn.textContent = audio.paused ? 'Play' : 'Pause';
      card.classList.toggle('is-playing', !audio.paused);
    }

    function pauseOthers(){
      if (currentlyPlaying && currentlyPlaying !== audio) {
        currentlyPlaying.pause();
        currentlyPlaying.dispatchEvent(new Event('pause'));
      }
      currentlyPlaying = audio;
    }

    // initial source
    setSource('after');

    beforeBtn.addEventListener('click', () => setSource('before'));
    afterBtn.addEventListener('click', () => setSource('after'));
    playBtn.addEventListener('click', () => {
      if (audio.paused) {
        pauseOthers();
        audio.play().catch(()=>{});
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('play', () => {
      pauseOthers();
      card.classList.add('is-playing');
      updateLabels();
    });
    audio.addEventListener('pause', () => {
      card.classList.remove('is-playing');
      updateLabels();
    });
    audio.addEventListener('timeupdate', () => {
      const t = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration || 0);
      timeEl.textContent = t;
    });
    audio.addEventListener('ended', () => {
      card.classList.remove('is-playing');
      updateLabels();
    });
  }

  function escapeHtml(str){
    return String(str).replace(/[&<>"]+/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
  }
  function formatTime(sec){
    if (!isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec/60);
    const s = Math.floor(sec%60).toString().padStart(2,'0');
    return m+':'+s;
  }

  // Intake form: mailto link + copy template
  const form = document.getElementById('intakeForm');
  const mailtoLink = document.getElementById('mailtoLink');
  const directEmail = document.getElementById('directEmail');
  const footerEmail = document.getElementById('footerEmail');
  const copyBtn = document.getElementById('copyTemplate');

  [mailtoLink, directEmail, footerEmail].forEach(a => { if (a) a.href = `mailto:${EMAIL}`; });

  function buildEmail(){
    const name = value('name');
    const email = value('email');
    const service = value('service');
    const genre = value('genre');
    const deadline = value('deadline');
    const link = value('link');
    const notes = value('notes');

    const subject = encodeURIComponent(`[${service}] ${name} — ${genre}`);
    const body = encodeURIComponent(
`Name: ${name}
Email: ${email}
Service: ${service}
Genre: ${genre}
Deadline: ${deadline}
Link: ${link}
Notes:\n${notes}`);
    return { subject, body };
  }
  function value(id){ const el = document.getElementById(id); return el ? el.value.trim() : ''; }

  if (mailtoLink) {
    mailtoLink.addEventListener('click', (e) => {
      const { subject, body } = buildEmail();
      mailtoLink.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    });
  }
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const { body } = buildEmail();
      try {
        await navigator.clipboard.writeText(decodeURIComponent(body));
        copyBtn.textContent = 'Copied!';
        setTimeout(()=> copyBtn.textContent = 'Copy Template', 1500);
      } catch (e) {
        copyBtn.textContent = 'Copy failed';
        setTimeout(()=> copyBtn.textContent = 'Copy Template', 1500);
      }
    });
  }

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Section reveal (lightweight)
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.1 });
  document.querySelectorAll('.card, .section-head, .hero').forEach(el => observer.observe(el));

  // Initial render
  render();
})();
