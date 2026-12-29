(() => {
  const cube = document.querySelector('[data-case-cube]');
  if (!cube) return;

  const cases = Array.from(cube.querySelectorAll('[data-case]'));
  const showcase = cube.closest('main');
  const detail = showcase.querySelector('[data-case-detail]');
  const reader = detail.querySelector('.portfolio-reader');
  const menu = document.querySelector('[data-case-menu]');
  const back = document.querySelector('[data-case-close]');
  const topbar = document.querySelector('.portfolio-topbar');
  const homeLink = topbar.querySelector('.case-author');
  const mobileMenu = document.querySelector('#portfolio-mobile-menu');
  const menuTrigger = topbar.querySelector('.portfolio-menu-trigger');
  const isEnglish = () => document.documentElement.lang === 'en';
  const covers = cases.map(item => item.querySelector('.portfolio-cover'));
  const projects = covers.map(link => link.pathname.split('/').filter(Boolean).at(-1));
  let opened = -1;
  const timeline = document.querySelector('.portfolio-timeline');
  const timelineItems = cases.map((item, index) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.caseIndex = index;
    const number = String(index + 1).padStart(2, '0');
    button.textContent = number;
    button.setAttribute('aria-label', number + ' ' + item.querySelector('h2').textContent);
    li.append(button);
    timeline.querySelector('ol').append(li);
    return button;
  });
  const status = document.querySelector('[data-case-status]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 900px) and (min-height: 600px)');
  const count = cases.length;
  let position = 0;
  let target = 0;
  let activeIndex = -1;
  let frame = 0;
  let startTime = 0;
  let startPosition = 0;
  let wheelGesture = null;
  let drag = null;
  let ignoreClickUntil = 0;

  const pixelsPerCase = () => covers[activeIndex].offsetWidth * 0.8;

  const sound = document.querySelector('.portfolio-sound');
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const hasTouch = navigator.maxTouchPoints > 0;
  let audio;
  let hovered = null;
  let lastTick = -Infinity;

  const soundEnabled = () => sound.getAttribute('aria-pressed') === 'true';

  function updateSoundButton() {
    const active = soundEnabled() && !sound.hasAttribute('data-blocked');
    sound.title = isEnglish()
      ? (active ? 'Mute sound' : 'Enable sound')
      : (active ? 'Выключить звук' : 'Включить звук');
  }
  let pendingTick;
  function syncAudio() {
    const running = audio?.state === 'running';
    sound.toggleAttribute('data-blocked', soundEnabled() && !running);
    updateSoundButton();
    if (running && pendingTick) {
      const { kind, time } = pendingTick;
      pendingTick = null;
      if (!document.hidden && performance.now() - time < 600) playTick(kind);
    }
  }

  function enableAudio(gesture = false) {
    if (!AudioEngine || !soundEnabled()) return;
    if (gesture && audio?.state === 'interrupted') {
      // WebKit can leave the context interrupted after the tab returns.
      audio.removeEventListener('statechange', syncAudio);
      audio.close().catch(() => {});
      audio = undefined;
    }
    if (!audio || audio.state === 'closed') {
      if (hasTouch && !gesture) return;
      audio = new AudioEngine();
      audio.addEventListener('statechange', syncAudio);
    }
    if (audio.state !== 'running') {
      if (gesture) {
        // Start a silent sample inside the trusted gesture for mobile WebKit.
        const source = audio.createBufferSource();
        source.buffer = audio.createBuffer(1, 1, audio.sampleRate);
        source.connect(audio.destination);
        source.start();
      }
      audio.resume().then(syncAudio, syncAudio);
      syncAudio();
    }
  }

  function playTick(kind) {
    if (!soundEnabled() || audio?.state !== 'running') return;
    if (!motion.matches) {
      sound.querySelectorAll('.audio-lines path').forEach((bar, i) => {
        bar.animate({ transform: ['scaleY(1)', 'scaleY(.22)', 'scaleY(1)'] },
          { duration: 260, delay: (i % 3) * 35, easing: 'ease-out' });
      });
    }
    const start = audio.currentTime + 0.012;
    if (kind === 'open' || kind === 'close') {
      playTransition(start, kind === 'open');
      return;
    }
    if (kind === 'switch') playPulse(start, 1400, 0.006, 0.026);
    else playPulse(start, 3500, 0.0132, 0.008);
  }

  function playTransition(start, opening) {
    // Digital Echo
    const hz = opening ? 570 : 490;
    playPulse(start, hz * 0.9, 0.009, 0.026);
    [0.021, 0.0047, 0.001].forEach((peak, i) => {
      playPulse(start + 0.11 * (i + 1), hz, peak, 0.028);
    });
  }

  function playPulse(start, frequency, peak, duration) {
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.value = frequency;
    const envelope = Float32Array.from({ length: 65 }, (_, i) => {
      const t = i / 8;
      return peak * t * Math.exp(1 - t);
    });
    envelope[64] = 0;
    gain.gain.setValueCurveAtTime(envelope, start, duration);
    tone.connect(gain);
    gain.connect(audio.destination);
    tone.start(start);
    tone.stop(start + duration);
  }

  function unlockAudio(event) {
    if (event.isTrusted && !sound.contains(event.target)) enableAudio(true);
  }
  function listenForAudioGestures(target) {
    const options = {passive: true, capture: true};
    target.addEventListener('pointerup', unlockAudio, options);
    target.addEventListener('touchend', unlockAudio, options);
    target.addEventListener('click', unlockAudio, options);
    target.addEventListener('keydown', unlockAudio, options);
  }
  listenForAudioGestures(window);
  if (!hasTouch) enableAudio();
  syncAudio();
  function restoreAudio() {
    if (document.hidden) {
      pendingTick = null;
      hovered = null;
    } else if (audio && soundEnabled()) {
      enableAudio();
      syncAudio();
    }
  }
  document.addEventListener('visibilitychange', restoreAudio);
  window.addEventListener('pageshow', restoreAudio);
  window.addEventListener('focus', restoreAudio);
  sound.addEventListener('click', () => {
    const enabled = !soundEnabled() || sound.hasAttribute('data-blocked') || audio?.state === 'suspended';
    sound.setAttribute('aria-pressed', String(enabled));
    pendingTick = null;
    sound.removeAttribute('data-blocked');
    updateSoundButton();
    if (enabled) {
      enableAudio(true);
      tick('switch');
    }
  });

  const theme = document.querySelector('.portfolio-theme');
  const deviceTheme = window.matchMedia('(prefers-color-scheme: dark)');
  function setTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    reader.querySelector('iframe')?.contentDocument?.documentElement.classList.toggle('dark', dark);
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = isEnglish()
      ? (dark ? 'Switch to light theme' : 'Switch to dark theme')
      : (dark ? 'Включить светлую тему' : 'Включить тёмную тему');
  }
  setTheme(document.documentElement.classList.contains('dark'));
  deviceTheme.addEventListener('change', event => setTheme(event.matches));
  theme.addEventListener('click', () => {
    const dark = !document.documentElement.classList.contains('dark');
    setTheme(dark);
    try { localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light'); } catch {}
    tick('switch');
  });

  const canHover = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
  const hint = document.querySelector('.cover-hint');
  function hideHint() {
    hint.hidden = true;
    cube.classList.remove('has-cover-cursor');
  }
  function moveHint(event) {
    if (!canHover.matches || event.pointerType !== 'mouse' || event.buttons || opened >= 0 ||
        !event.target.closest('.portfolio-case.is-active .portfolio-cover')) return hideHint();
    hint.hidden = false;
    cube.classList.add('has-cover-cursor');
    const w = hint.offsetWidth;
    const h = hint.offsetHeight;
    const x = Math.max(0, Math.min(event.clientX - w / 2, innerWidth - w));
    const y = Math.max(0, Math.min(event.clientY - h / 2, innerHeight - h));
    hint.style.transform = `translate3d(${x}px,${y}px,0)`;
  }
  canHover.addEventListener('change', hideHint);
  cube.addEventListener('pointerover', moveHint);
  cube.addEventListener('pointermove', moveHint);
  cube.addEventListener('pointerleave', hideHint);
  cube.addEventListener('pointerdown', hideHint);
  window.addEventListener('blur', hideHint);
  window.addEventListener('keydown', hideHint);

  function tick(kind = 'step') {
    const now = performance.now();
    if (kind !== 'hover') {
      lastTick = now;
      navigator.vibrate?.(8);
    }
    if (!soundEnabled() || !AudioEngine) return;
    enableAudio();
    if (audio?.state === 'running') {
      pendingTick = null;
      playTick(kind);
    } else {
      pendingTick = { kind, time: now };
      syncAudio();
    }
  }

  const previews = covers.map(cover => cover.querySelector('video'));
  const root = document.documentElement;
  const loading = () => root.classList.contains('is-loading');
  const first = previews[0];
  let backgroundStarted = false;

  function preloadCovers() {
    if (backgroundStarted || document.hidden || motion.matches || navigator.connection?.saveData) return;
    backgroundStarted = true;
    // Reuse the cube's native video buffers. Only the active face plays.
    for (const video of previews) {
      if (video && video.paused) video.preload = 'auto';
    }
  }

  function prepareEntrance() {
    const loader = document.querySelector('.portfolio-loader');
    const counter = loader.querySelector('.loader-count');
    const events = new AbortController();
    const options = {signal: events.signal};
    let fontReady = false;
    let playing = false;
    let progress = 0;
    const timeout = setTimeout(() => finish(false), 4000);

    function finish(ready) {
      if (events.signal.aborted) return;
      events.abort();
      clearTimeout(timeout);
      const reveal = loading() && !motion.matches && !document.hidden && opened < 0;
      root.classList.remove('is-loading');
      if (!reveal) return;
      loader.classList.add('is-leaving');
      loader.animate([{opacity: 1}, {opacity: 0}], {duration: 260, easing: 'ease-in'})
        .onfinish = () => loader.remove();
      if (!ready) return;
      playTick('switch');
      covers[0].animate([{clipPath: 'inset(48% 0)'}, {clipPath: 'inset(0)'}],
        {duration: 520, easing: 'cubic-bezier(.22,.8,.2,1)'});
    }

    // Progress represents readiness milestones, not the bytes of the entire film.
    function update() {
      if (events.signal.aborted) return;
      const media = playing ? 80 : [0, 20, 45, 60, 70][first.readyState];
      progress = Math.max(progress, media + (fontReady ? 20 : 0));
      counter.textContent = String(progress).padStart(3, '0');
      loader.style.setProperty('--progress', progress / 100);
      if (playing && fontReady) finish(true);
    }
    document.fonts.load('500 16px "Medeo Sans"').catch(() => {}).then(() => {
      fontReady = true;
      update();
    });
    for (const event of ['loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough']) {
      first.addEventListener(event, update, options);
    }
    first.addEventListener('playing', () => { playing = true; update(); }, options);
    first.addEventListener('error', () => finish(false), options);
    motion.addEventListener('change', () => finish(false), options);
    window.addEventListener('popstate', () => finish(false), options);
    return () => finish(false);
  }

  const dismissLoader = loading() && first ? prepareEntrance() : () => {};
  for (const video of previews) video?.addEventListener('playing', preloadCovers);
  function syncPreviews() {
    for (const [index, video] of previews.entries()) {
      if (!video) continue;
      if (index === activeIndex && detail.hidden && !document.hidden && !motion.matches) {
        video.play().catch(error => {
          // A tab switch can interrupt playback without blocking autoplay.
          if (error.name !== 'AbortError') dismissLoader();
        });
      } else {
        video.pause();
      }
    }
  }
  document.addEventListener('visibilitychange', syncPreviews);
  motion.addEventListener('change', syncPreviews);

  function projectUrl(cover) {
    const url = new URL(cover.href);
    url.searchParams.set('view', 'portfolio');
    return url.href;
  }

  const hints = new Set();
  let warmTimer;
  function warmProject(cover) {
    if (loading() || opened >= 0 || document.hidden || navigator.connection?.saveData) return;
    // Fetch only static resources. Speculative frames would run analytics and video.
    for (const href of [projectUrl(cover), cover.dataset.poster, 'css/portfolio-embed.css?v=4',
      'js/portfolio-embed.js?v=4', 'css/icon-motion.css?v=touch-1', 'js/icon-motion.js', 'js/smooth-scroll.js',
      'js/case-contents.js?v=2', 'js/script.js']) {
      if (!href || hints.has(href)) continue;
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = href;
      document.head.append(link);
      hints.add(href);
    }
  }

  function activate(index) {
    clearTimeout(warmTimer);
    warmTimer = setTimeout(() => warmProject(covers[index]), 250);
    const previous = cases[activeIndex];
    const moveFocus = previous?.contains(document.activeElement);
    activeIndex = index;
    const preview = previews[index];
    if (preview && covers[index].classList.contains('antiplagiat-preview') && preview.currentTime) {
      preview.currentTime = 0;
    }
    syncPreviews();
    for (const [i, item] of cases.entries()) {
      const active = i === index;
      item.classList.toggle('is-active', active);
      item.inert = !active;
      if (active) item.removeAttribute('aria-hidden');
      else item.setAttribute('aria-hidden', 'true');
    }
    announceCase();
    for (const [i, button] of timelineItems.entries()) {
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    // Animate actual selection changes only. Showing the timeline again must
    // preserve the last painted position of the number.
    if (previous && opened < 0 && !motion.matches) {
      timelineItems[index].animate([
        { transform: 'translateY(4px)', opacity: .55 },
        { transform: 'translateY(0)', opacity: 1 }
      ], { duration: 240, easing: 'ease-out' });
    }
    if (moveFocus && opened < 0) cases[index].querySelector('.portfolio-cover').focus({ preventScroll: true });
  }

  function smoothStep(value) {
    const t = Math.min(1, Math.max(0, value));
    return t * t * t * (10 + t * (6 * t - 15));
  }

  function render() {
    const index = Math.round(position);
    cube.classList.toggle('is-turning', !motion.matches && position !== index);
    if (index !== activeIndex) activate(index);

    for (const [i, item] of cases.entries()) {
      const difference = position - i;
      const visible = motion.matches ? i === index : Math.abs(difference) < 1;
      item.classList.toggle('is-visible', visible);
      if (visible) {
        item.style.setProperty('--face-angle', `${motion.matches ? 0 : difference * 90}deg`);
      }
      const timelinePosition = motion.matches ? index : position;
      const offset = i - timelinePosition;
      const entry = historyItems[i];
      // Extra space above and below the rotating face travels with the list.
      entry.style.setProperty('--travel', smoothStep(offset));
      entry.style.setProperty('--past', smoothStep(-offset));
      entry.style.setProperty('--distance', offset);
      entry.classList.toggle('is-current', i === index);
      entry.inert = i === index || (offset > 0 && offset < 1) ||
        (desktop.matches ? offset < -1.5 || offset > 2.1 : offset < -previousRows || offset > mobileRows);
      entry.style.opacity = desktop.matches ? '' : String(Math.min(1, Math.max(0, mobileRows + 1 - offset), Math.max(0, previousRows + 1 + offset)));
      timelineItems[i].inert = Math.abs(offset) >= 2;
      timelineItems[i].parentElement.style.setProperty('--timeline-x', `calc(50% + ${offset} * var(--timeline-step))`);
    }
  }

  function paint(time) {
    const elapsed = Math.max(0, time - startTime) / 59;
    const remaining = (1 + elapsed) * Math.exp(-elapsed);
    position = target + (startPosition - target) * remaining;
    if (Math.abs(target - position) < 0.0005) {
      position = target;
      frame = 0;
      render();
      return;
    }
    render();
    frame = requestAnimationFrame(paint);
  }

  function moveTo(next, immediate = false) {
    const destination = Math.min(count - 1, Math.max(0, next));
    if (!immediate && destination === target) return;
    const turning = !immediate && !drag && opened < 0 && destination !== target;
    if (turning) tick();
    target = destination;
    if (immediate || motion.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      position = target;
      render();
      return;
    }
    startTime = performance.now();
    startPosition = position;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function step(direction) {
    wheelGesture = null;
    const next = direction > 0 ? Math.floor(target + 0.0005) + 1 : Math.ceil(target - 0.0005) - 1;
    moveTo(next);
  }

  const historyItems = cases.map((item, index) => {
    const button = document.createElement('button');
    const title = document.createElement('strong');
    const type = document.createElement('small');
    title.textContent = item.querySelector('h2').textContent;
    type.textContent = item.querySelector('.portfolio-case-type').textContent;
    button.type = 'button';
    button.className = 'portfolio-history-item';
    button.dataset.caseIndex = index;
    button.append(title, type);
    cube.append(button);
    return button;
  });

  let mobileRows = 1;
  let previousRows = 0;
  function announceCase() {
    const name = cases[activeIndex].querySelector('h2').textContent;
    status.textContent = `${name}, ${activeIndex + 1} ${isEnglish() ? 'of' : 'из'} ${count}`;
  }

  document.addEventListener('portfolio-languagechange', () => {
    cases.forEach((item, index) => {
      const name = item.querySelector('h2').textContent;
      historyItems[index].querySelector('strong').textContent = name;
      historyItems[index].querySelector('small').textContent = item.querySelector('.portfolio-case-type').textContent;
      const number = timelineItems[index].textContent;
      timelineItems[index].setAttribute('aria-label', `${number} ${name}`);
    });
    if (opened >= 0) reader.firstElementChild?.setAttribute('aria-label', cases[opened].querySelector('h2').textContent);
    if (activeIndex >= 0) announceCase();
    updateSoundButton();
    setTheme(document.documentElement.classList.contains('dark'));
  });
  function measureHistory() {
    const space = (cube.clientHeight - covers[0].offsetHeight) / 2;
    timeline.style.setProperty('--mobile-cover-top', `${space}px`);
    previousRows = space >= 154 ? 1 : 0;
    mobileRows = space >= 171 ? 3 : space >= 125 ? 2 : 1;
  }

  cube.classList.add('is-ready');
  timeline.classList.add('is-ready');
  measureHistory();
  new ResizeObserver(() => {
    if (!cube.clientHeight) return;
    measureHistory();
    render();
  }).observe(cube);
  render();
  let transition;

  // Moving the cube under a stationary cursor must not count as a hover.
  let lastHover = -Infinity;
  document.addEventListener('pointermove', event => {
    if (!canHover.matches || event.pointerType !== 'mouse') return;
    const target = event.target.closest('a, button, summary');
    const current = target?.matches('.portfolio-cover') ? cube : target;
    if (current === hovered) return;
    hovered = current;
    if (!current || event.buttons || !soundEnabled()) return;
    if ((frame || transition) && (current === cube || current.closest('.portfolio-timeline, .portfolio-cube'))) return;
    const now = performance.now();
    if (now - Math.max(lastTick, lastHover) < 45) return;
    lastHover = now;
    tick('hover');
  }, { passive: true });
  document.addEventListener('pointerleave', () => { hovered = null; });

  function finishClose(cover) {
    reader.replaceChildren();
    menu.replaceChildren();
    detail.hidden = true;
    syncPreviews();
    detail.inert = false;
    showcase.classList.remove('is-case-open', 'is-case-closing');
    cover.focus({preventScroll: true});
  }

  // Build one moving image. The case video stays hidden until the mask lands.
  function positionIntro(clone, intro, face, box, time, animate) {
    const preview = clone.firstElementChild;
    const image = document.createElement('canvas');
    image.width = intro.videoWidth;
    image.height = intro.videoHeight;
    image.getContext('2d').drawImage(intro, 0, 0);
    const width = box.width - 2;
    const height = box.height - 2;
    const ratio = face.width / width;
    const place = (element, w, h) => Object.assign(element.style, {
      position: 'absolute', left: '0', top: '0', width: w + 'px', height: h + 'px',
      transformOrigin: '0 0', maxWidth: 'none', objectFit: 'fill'
    });
    place(image, width, height);
    clone.prepend(image);
    const pose = (x, y, scale) => `translate(${x}px, ${y}px) scale(${scale})`;
    const ramp = (a, b) => {
      const u = Math.min(1, Math.max(0, (time - a) / (b - a)));
      return u ** 3 * (10 + u * (-15 + 6 * u));
    };
    let from;
    if (clone.classList.contains('antiplagiat-preview')) {
      // Invert the crop of the cover, using the full frame for the whole move.
      const progress = ramp(.23, 2.2) * (1 - ramp(12.65, 14.52));
      const zoom = 1 + .85 * progress;
      from = pose(face.width * (1 - zoom),
        face.height / 2 - height * ratio * zoom / 2 + 78 * progress * face.width * zoom / 1920,
        ratio * zoom);
      preview.remove();
    } else {
      // FINTA has extra balance and transaction rows outside the intro.
      // Anchor both crops on the card row, using the layout from _motion/finta.py.
      const lift = ramp(1.87, 3.1) - ramp(8.68, 9.94);
      const cards = ramp(1.98, 3.21) - ramp(8.58, 9.84);
      const grid = ramp(3, 4.18) - ramp(7.97, 9.12);
      const balanceY = Math.round(244 - 188 * lift);
      const cardY = Math.round(432 - 121 * cards) - Math.round(29 * grid);
      const shift = balanceY + 380 - cardY;
      const offset = shift * face.width / 1168;
      from = pose(0, offset, ratio);
      place(preview, face.width, face.height);
      // Keep only the extra rows from the preview. The shared UI is drawn once.
      if (preview instanceof HTMLCanvasElement) {
        const ctx = preview.getContext('2d');
        ctx.clearRect(0, 0, 1168, balanceY);
        ctx.clearRect(0, balanceY + 196, 1168, 208 + Math.round(168 + 60 * grid));
        animate(preview, [
          {transform: pose(0, 0, 1), opacity: 1},
          {transform: pose(1, 1 - offset / ratio, 1 / ratio), opacity: 0}
        ]);
      } else {
        preview.remove();
      }

      // The banner sits above the balance on the cover. Move it independently
      // until it docks in the same row as the fee widget in both recordings.
      const dock = ramp(2.08, 2.97) - ramp(8.79, 9.71);
      if (dock < 1) {
        const resize = ramp(1.64, 2.85) - ramp(8.93, 10.22);
        const w = Math.round(1072 - 576 * resize);
        const h = Math.round(188 - 52 * resize);
        const x = 1120 - w;
        const y = Math.round(60 + (Math.round(272 - 121 * lift) - Math.round(29 * grid) - 60) * dock);
        const coverY = Math.round(32 + (balanceY + 220 - 32) * dock);
        const banner = document.createElement('canvas');
        banner.width = w;
        banner.height = h;
        banner.getContext('2d').drawImage(image, x, y, w, h, 0, 0, w, h);
        image.getContext('2d').clearRect(x, y, w, h);
        const unit = width / 1168;
        place(banner, w * unit, h * height / 636);
        clone.append(banner);
        animate(banner, [
          {transform: pose(x * unit * ratio, coverY * unit * ratio, ratio)},
          {transform: pose(1 + x * unit, 1 + y * height / 636, 1)}
        ]);
      }
    }
    animate(image, [{transform: from}, {transform: pose(1, 1, 1)}]);
  }

  function turnVideoCover({cover, clone, face, captions, ready, closing}) {
    const frame = reader.firstElementChild;
    const preview = cover.querySelector('video');
    let time = preview.readyState >= 2 ? preview.currentTime : 0;
    const animations = [];
    let intro, flight;
    // Finish the geometry before changing renderers. A transformed canvas and
    // a native video round fractional pixels differently, even at the same time.
    const duration = 520;
    const landed = .82;
    function track(element, frames, options = {}) {
      const animation = element.animate(frames, {duration, fill: 'both', ...options});
      animations.push(animation);
      return animation;
    }
    function animate(element, frames) {
      if (closing) return track(element, frames, {
        direction: 'reverse', easing: 'cubic-bezier(.65,0,.75,1)'
      });
      return track(element, frames, {
        duration: duration * landed, endDelay: duration * (1 - landed), easing: 'cubic-bezier(.28,0,.18,1)'
      });
    }
    const navigation = back.closest('.portfolio-sections');
    detail.style.pointerEvents = 'none';
    if (closing) {
      clone.style.visibility = 'hidden';
      captions.forEach(item => item.style.opacity = '0');
    } else {
      detail.style.opacity = '0';
      navigation.style.opacity = '0';
      for (const caption of captions) caption.animate([{opacity: 1}, {opacity: 0}], {duration: 140, fill: 'both'});
    }

    function cancel() {
      for (const animation of animations) {
        animation.onfinish = null;
        animation.cancel();
      }
      captions.forEach(item => item.remove());
      clone.remove();
      detail.style.removeProperty('opacity');
      detail.style.removeProperty('pointer-events');
      navigation.style.removeProperty('opacity');
      intro?.style.removeProperty('visibility');
      transition = null;
    }
    function finish() {
      const closing = transition.closing;
      cancel();
      if (closing) finishClose(cover);
      else if (intro && !intro.ownerDocument.hidden) intro.play().catch(() => {});
    }
    function reverse() {
      transition.closing = true;
      if (!flight) return finish();
      animations.forEach(animation => animation.reverse());
    }
    transition = {closing, cancel, reverse};
    const current = () => transition?.cancel === cancel && transition.closing === closing;

    Promise.resolve(ready).then(async () => {
      if (!current()) return;
      intro = frame.contentDocument?.querySelector('.case-page > :first-child video.case-delivery-video');
      if (!intro) return finish();
      intro.pause();
      // The visible video owns the timestamp. Seek only the hidden one.
      if (closing) time = intro.currentTime;
      const target = closing ? preview : intro;
      if (target.preload === 'none') target.preload = 'auto';
      if (Math.abs(target.currentTime - time) > 1 / 60) target.currentTime = time;
      if (target.seeking || target.readyState < 2) {
        await Promise.race([
          new Promise(resolve => target.addEventListener(target.seeking ? 'seeked' : 'loadeddata', resolve, {once:true})),
          new Promise(resolve => setTimeout(resolve, 650))
        ]);
      }
      if (!current()) return;
      intro.pause();
      if (closing) {
        if (target.seeking || target.readyState < 2) return finish();
        const still = document.createElement('canvas');
        still.width = preview.videoWidth;
        still.height = preview.videoHeight;
        still.getContext('2d').drawImage(preview, 0, 0);
        clone.replaceChildren(still);
        clone.style.removeProperty('visibility');
        for (const caption of captions) {
          animate(caption, [{opacity: 1}, {opacity: 0, offset: .27}, {opacity: 0}]);
        }
      }
      const box = intro.getBoundingClientRect();
      const host = frame.getBoundingClientRect();
      if (!box.width || !box.height) return finish();
      if (closing) intro.style.visibility = 'hidden';
      clone.classList.add('is-landing');
      const border = getComputedStyle(intro).borderColor;
      flight = animate(clone, [
        {transform: 'translate(0px,0px)', width: face.width + 'px', height: face.height + 'px',
          borderRadius: '0px', boxShadow: 'inset 0 0 0 2px #dedede'},
        {transform: `translate(${host.left + box.left - face.left}px,${host.top + box.top - face.top}px)`,
          width: box.width + 'px', height: box.height + 'px', borderRadius: '8px',
          boxShadow: `inset 0 0 0 1px ${border}`}
      ]);
      if (intro.readyState >= 2 && !intro.seeking) {
        positionIntro(clone, intro, face, box, time, animate);
      }
      const reveal = [{opacity: 0}, {opacity: 0, offset: .55}, {opacity: 1}];
      animate(detail, reveal);
      animate(navigation, reveal);
      if (!closing) {
        // Both surfaces stay paused on the same frame throughout the handoff.
        track(intro, [
          {opacity: 0}, {opacity: 0, offset: landed - .04},
          {opacity: 1, offset: landed}, {opacity: 1}
        ]);
        flight = track(clone, [
          {opacity: 1}, {opacity: 1, offset: landed, easing: 'ease-in-out'}, {opacity: 0}
        ]);
      }
      flight.onfinish = finish;
    });
  }

  function turnPanel(cover, closing = false, ready) {
    // Measure the resting face in the current viewport, including after a resize.
    if (closing) showcase.classList.remove('is-case-open');
    const face = cover.getBoundingClientRect();
    const background = getComputedStyle(cover).backgroundColor;
    // Keep the gallery captions in their original coordinates while the grid changes.
    const captions = [];
    if (!motion.matches && face.width) {
      for (const source of [timeline, ...historyItems]) {
        if (source.style.opacity === '0') continue;
        const box = source.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) continue;
        const copy = source.cloneNode(true);
        copy.inert = true;
        copy.setAttribute('aria-hidden', 'true');
        Object.assign(copy.style, {
          position: 'fixed', left: box.left + 'px', top: box.top + 'px',
          width: box.width + 'px', height: box.height + 'px', transform: 'none',
          gridArea: 'auto', pointerEvents: 'none', zIndex: '1'
        });
        captions.push(copy);
      }
      document.body.append(...captions);
    }
    showcase.classList.add('is-case-open');
    if (motion.matches || !face.width) {
      if (closing) finishClose(cover);
      return;
    }

    const panel = detail.getBoundingClientRect();
    // Use the paused frame on the turning face, including on the way back.
    const video = cover.querySelector('video');
    const hasFrame = video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;
    const clone = cover.cloneNode(!hasFrame);
    if (hasFrame) {
      const still = document.createElement('canvas');
      still.width = video.videoWidth;
      still.height = video.videoHeight;
      still.getContext('2d').drawImage(video, 0, 0);
      clone.append(still);
    }
    clone.inert = true;
    clone.classList.add('portfolio-turn');
    Object.assign(clone.style, {
      left: face.left + 'px', top: face.top + 'px',
      background
    });
    clone.style.setProperty('--side', face.height + 'px');
    clone.style.setProperty('--cover-width', face.width + 'px');
    document.body.append(clone);

    const intro = closing && cover.dataset.poster && reader.firstElementChild?.contentDocument
      ?.querySelector('.case-page > :first-child video.case-delivery-video');
    const visibleIntro = intro && intro.readyState >= 2 && !intro.seeking &&
      intro.getBoundingClientRect().top >= 0 && intro.getBoundingClientRect().top < panel.height;
    if (video && cover.dataset.poster && (ready || visibleIntro)) {
      turnVideoCover({cover, clone, face, captions, ready, closing});
      return;
    }

    // Expand from the cover without stretching the project or its typography.
    const dx = face.left + face.width / 2 - panel.left - panel.width / 2;
    const dy = face.top + face.height / 2 - panel.top - panel.height / 2;
    const scale = Math.max(face.width / panel.width, face.height / panel.height);
    const insetX = Math.max(0, (panel.width - face.width / scale) / 2);
    const insetY = Math.max(0, (panel.height - face.height / scale) / 2);
    const options = { duration: 560, direction: closing ? 'reverse' : 'normal', fill: 'both' };
    const animations = [];
    function animate(element, frames) {
      const animation = element.animate(frames, options);
      animations.push(animation);
      return animation;
    }
    const ease = 'cubic-bezier(.32,0,.18,1)';
    const zoom = 1 / scale;
    const expand = animate(clone, [
      { transform: 'scale(1)', easing: ease },
      { transform: `translate(${-dx}px, ${-dy}px) scale(${zoom})` }
    ]);
    // Away from the intro, clear the reading surface before revealing the cube.
    const fade = animate(clone, [{ opacity: 1 }, { opacity: 1, offset: .15 },
      { opacity: 0, offset: closing ? .52 : .65 }, { opacity: 0 }]);
    for (const caption of captions) {
      animate(caption, [{ opacity: 1 }, { opacity: 0, offset: .23 }, { opacity: 0 }]);
    }
    animate(back.closest('.portfolio-sections'), [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 0, transform: 'translateY(6px)', offset: .46, easing: 'ease-out' },
      { opacity: 1, transform: 'translateY(0)' }
    ]);
    const reveal = animate(detail, [{ opacity: 0 }, { opacity: 0, offset: closing ? .52 : .13 },
      { opacity: 1, offset: closing ? .86 : .55 }, { opacity: 1 }]);
    const panelTurn = animate(detail, [
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
        clipPath: `inset(${insetY}px ${insetX}px)`, easing: ease },
      { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px)' }
    ]);
    function cancel() {
      fade.onfinish = expand.onfinish = null;
      animations.forEach(animation => animation.cancel());
      captions.forEach(caption => caption.remove());
      clone.remove();
      transition = null;
    }
    function finish() {
      const returning = transition.closing;
      cancel();
      if (returning) finishClose(cover);
    }
    function reverse() {
      transition.closing = true;
      fade.onfinish = null;
      expand.onfinish = finish;
      for (const animation of animations) {
        if (animation.playState === 'paused') continue;
        animation.updatePlaybackRate(-1);
        animation.play();
      }
    }
    transition = {closing, cancel, reverse};
    fade.onfinish = finish;
    // Keep both surfaces moving together. Only the crossfade waits for paint.
    if (ready) {
      fade.pause();
      reveal.pause();
      expand.playbackRate = panelTurn.playbackRate = .45;
      ready.then(() => {
        if (transition?.cancel !== cancel || transition.closing) return;
        for (const animation of [expand, panelTurn]) {
          if (animation.playState !== 'finished') animation.updatePlaybackRate(1);
        }
        fade.play();
        reveal.play();
      });
    }
  }

  function showProject(index, writeHistory = true) {
    if (index === opened || index >= count) return;
    wheelGesture = null;
    drag = null;
    hideHint();
    const wasOpen = opened >= 0;
    if (writeHistory || wasOpen) tick(index < 0 ? 'close' : 'open');
    const cover = covers[index < 0 ? opened : index];
    if (index >= 0) {
      showcase.classList.remove('is-case-closing');
      transition?.cancel();
      detail.inert = false;
      menu.replaceChildren();
    }
    opened = index;
    if (writeHistory) {
      const url = new URL(location.href);
      if (index < 0) url.searchParams.delete('case');
      else url.searchParams.set('case', projects[index]);
      history[wasOpen ? 'replaceState' : 'pushState']({ project: index }, '', url);
    }
    if (index < 0) {
      detail.inert = true;
      showcase.classList.add('is-case-closing');
      if (transition) {
        transition.reverse();
      } else {
        turnPanel(cover, true);
      }
      return;
    }
    moveTo(index, true);
    const iframe = document.createElement('iframe');
    iframe.className = 'portfolio-detail-frame';
    iframe.setAttribute('aria-label', cases[index].querySelector('h2').textContent);
    const ready = new Promise(resolve => {
      // A slow response must never expose an empty frame. Native load also
      // handles old cached documents and error pages without the embed script.
      iframe.addEventListener('case-ready', resolve, {once: true});
      iframe.addEventListener('load', resolve, {once: true});
    });
    iframe.src = projectUrl(cover);
    iframe.addEventListener('load', () => {
      if (iframe.contentDocument) listenForAudioGestures(iframe.contentDocument);
    });
    reader.replaceChildren(iframe);
    detail.hidden = false;
    syncPreviews();
    if (!wasOpen) turnPanel(cover, false, ready);
    if (writeHistory || back.offsetWidth) {
      const returnControl = back.offsetWidth ? back : homeLink;
      returnControl.focus({preventScroll: true});
    }
  }

  function syncAddress() {
    const slug = new URLSearchParams(location.search).get('case');
    showProject(projects.indexOf(slug), false);
  }

  window.addEventListener('popstate', syncAddress);
  back.addEventListener('click', () => showProject(-1));
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== reader.firstElementChild?.contentWindow) return;
    if (event.data?.type === 'portfolio-case-close') showProject(-1);
    if (event.data?.type === 'portfolio-case-open' && projects.includes(event.data.project)) {
      showProject(projects.indexOf(event.data.project));
    }
  });

  topbar.addEventListener('click', event => {
    if (transition?.closing && event.target.closest('.case-author, [aria-current]')) {
      event.preventDefault();
      return;
    }
    if (opened < 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!event.target.closest('.case-author, [aria-current]')) return;
    event.preventDefault();
    showProject(-1);
  });

  const menuProjects = mobileMenu.querySelector('[data-menu-projects]');
  const menuTools = mobileMenu.querySelector('.portfolio-menu-tools');
  const headerLinks = topbar.querySelector('.case-header-links');
  const controls = sound.closest('.portfolio-controls');
  const controlsHome = controls.parentElement;
  const mobileLayout = matchMedia('(max-width: 899px)');

  function placeMobileControls() {
    if (mobileLayout.matches) {
      menuTools.append(controls, headerLinks);
    } else {
      if (mobileMenu.open) mobileMenu.close();
      controlsHome.insertBefore(controls, hint);
      topbar.insertBefore(headerLinks, menuTrigger);
    }
  }
  placeMobileControls();
  mobileLayout.addEventListener('change', placeMobileControls);

  menuTrigger.addEventListener('click', () => {
    if (!mobileLayout.matches || mobileMenu.open) return;
    if (opened < 0) menuProjects.setAttribute('aria-current', 'page');
    else menuProjects.removeAttribute('aria-current');
    mobileMenu.showModal();
    menuTrigger.setAttribute('aria-expanded', 'true');
    tick('switch');
  });
  mobileMenu.addEventListener('close', () => {
    menuTrigger.setAttribute('aria-expanded', 'false');
  });
  mobileMenu.addEventListener('click', event => {
    if (event.target === mobileMenu) mobileMenu.close();
  });
  menuProjects.addEventListener('click', () => {
    mobileMenu.close();
    if (opened >= 0) showProject(-1);
  });
  syncAddress();

  function selectCase(event) {
    const button = event.target.closest('[data-case-index]');
    if (!button) return;
    wheelGesture = null;
    const index = Number(button.dataset.caseIndex);
    if (opened >= 0) {
      showProject(index);
      return;
    }
    moveTo(index);
  }

  timeline.addEventListener('click', selectCase);

  window.addEventListener('wheel', event => {
    if (loading() || mobileMenu.open) return;
    if (transition?.closing || opened >= 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (document.querySelector('.portfolio-mentions[open]')?.contains(event.target)) return;
    event.preventDefault();
    const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (!delta) return;
    const direction = Math.sign(delta);
    const amount = Math.abs(delta);
    const now = performance.now();
    const previous = wheelGesture;
    // A long inertial tail and repeated equal deltas belong to the same swipe.
    const fresh = !previous || direction !== previous.direction || now - previous.time > 120;
    const renewed = !fresh && now - previous.started >= 150 &&
      previous.low <= previous.peak * 0.4 && amount >= Math.max(6, previous.low * 2.5);
    if (fresh || renewed) {
      enableAudio();
      step(direction);
      wheelGesture = { direction, peak: amount, low: amount, time: now, started: now };
    } else {
      if (amount > previous.peak) {
        previous.peak = previous.low = amount;
      } else {
        previous.low = Math.min(previous.low, amount);
      }
      previous.time = now;
    }
  }, { passive: false });

  window.addEventListener('keydown', event => {
    if (mobileMenu.open) return;
    if (loading()) {
      if (event.key === 'Tab' || event.key === 'Escape') dismissLoader();
      return;
    }
    if (transition?.closing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (opened >= 0) {
      if (event.key === 'Escape') showProject(-1);
      return;
    }
    if (!desktop.matches && !cube.contains(event.target) && !timeline.contains(event.target)) return;
    const direction = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    step(direction);
  });

  cube.addEventListener('pointerdown', event => {
    if (!event.isPrimary || opened >= 0 || transition || !['touch', 'pen'].includes(event.pointerType)) return;
    wheelGesture = null;
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY, axis: null,
      origin: position, index: Math.round(target), distance: 0,
      stride: Math.max(1, pixelsPerCase())
    };
  });

  function trackDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      drag.axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
      if (event.type === 'pointermove') cube.setPointerCapture(event.pointerId);
    }
    drag.distance = drag.axis === 'y' ? -dy : -dx;
    const { index, origin, distance, stride } = drag;
    moveTo(Math.max(index - 1, Math.min(index + 1, origin + distance / stride)), true);
  }
  cube.addEventListener('pointermove', trackDrag);

  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    // Releasing implicit capture on a child link bubbles up during a transfer.
    if (event.type === 'lostpointercapture' && event.target !== cube) return;
    if (event.type === 'pointerup') trackDrag(event);
    const { axis, index, distance, stride } = drag;
    if (axis) {
      ignoreClickUntil = performance.now() + 400;
      const advance = event.type === 'pointerup' && Math.abs(distance) >= Math.min(28, stride * 0.15);
      const next = Math.max(0, Math.min(count - 1, index + (advance ? Math.sign(distance) : 0)));
      moveTo(next);
      if (next !== index) tick();
    }
    drag = null;
  }

  cube.addEventListener('pointerup', endDrag);
  cube.addEventListener('pointercancel', endDrag);
  cube.addEventListener('lostpointercapture', endDrag);
  cube.addEventListener('click', event => {
    if (performance.now() < ignoreClickUntil) event.preventDefault();
  }, true);
  cube.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.target.closest('.portfolio-history-item')) selectCase(event);
    const cover = event.target.closest('.portfolio-cover');
    if (cover) {
      event.preventDefault();
      showProject(covers.indexOf(cover));
    }
  });
  desktop.addEventListener('change', render);
  motion.addEventListener('change', render);
})();
