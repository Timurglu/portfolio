(() => {
  const probe = document.querySelector('.color-probe');
  const toggle = document.querySelector('.portfolio-hex');
  const label = document.querySelector('.cover-hint');
  const code = probe.querySelector('code');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const posters = new WeakMap();
  let point, frame, timer;

  function sampleMedia(media, x, y) {
    const box = media.getBoundingClientRect();
    let source = media;
    if (media.tagName === 'VIDEO' && media.readyState < 2 && media.poster) {
      if (!posters.has(media)) {
        const image = new Image();
        image.src = media.poster;
        posters.set(media, image);
      }
      source = posters.get(media);
    }
    const w = source.videoWidth || source.naturalWidth || source.width;
    const h = source.videoHeight || source.naturalHeight || source.height;
    if (!w || !h) return;
    const fit = getComputedStyle(media).objectFit;
    const scale = fit === 'cover' ? Math.max(box.width/w, box.height/h) : Math.min(box.width/w, box.height/h);
    const width = fit === 'fill' ? box.width : w * scale;
    const height = fit === 'fill' ? box.height : h * scale;
    const u = x - box.left - (box.width - width)/2;
    const v = y - box.top - (box.height - height)/2;
    if (u < 0 || v < 0 || u >= width || v >= height) return;
    ctx.drawImage(source, u*w/width, v*h/height, w/width, h/height, 0, 0, 1, 1);
  }

  // Sample local images and video directly. For HTML use the painted CSS colours.
  function sample(doc, x, y) {
    const el = doc.elementFromPoint(x, y);
    if (!el) return;
    if (el.tagName === 'IFRAME' && el.contentDocument) {
      const rect = el.getBoundingClientRect();
      return sample(el.contentDocument, x - rect.left, y - rect.top);
    }
    const layers = [];
    for (let node = el; node; node = node.parentElement) {
      const bg = getComputedStyle(node).backgroundColor;
      layers.push(bg);
      if (bg.startsWith('rgb(')) break;
    }
    for (const bg of layers.reverse()) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1, 1);
    }
    const cover = el.closest('.portfolio-cover');
    const media = el.matches('img,video,canvas') ? el : cover?.querySelector('video,img');
    if (media) {
      sampleMedia(media, x, y);
    } else if (el.closest('svg') || [...el.childNodes].some(node => {
      if (node.nodeType !== 3 || !node.textContent.trim()) return false;
      const range = doc.createRange();
      range.selectNodeContents(node);
      return [...range.getClientRects()].some(r => x >= r.left && x < r.right && y >= r.top && y < r.bottom);
    })) {
      ctx.fillStyle = getComputedStyle(el).color;
      ctx.fillRect(0, 0, 1, 1);
    }
    return cover;
  }

  function hide() {
    point = null;
    label.hidden = true;
    clearTimeout(timer);
  }
  function update() {
    frame = 0;
    if (!point || toggle.getAttribute('aria-pressed') !== 'true') return hide();
    const { x, y } = point;
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    let cover;
    try {
      cover = sample(document, x, y);
      paintSample(ctx.getImageData(0, 0, 1, 1).data);
    } catch {
      canvas.width = 1;
      return hide();
    }
    label.hidden = !cover;
    if (cover) {
      const left = x + label.offsetWidth + 20 > innerWidth ? x - label.offsetWidth - 14 : x + 14;
      const top = y + 48 > innerHeight ? y - 38 : y + 18;
      label.style.transform = `translate3d(${Math.max(4,left)}px,${top}px,0)`;
    }
    clearTimeout(timer);
    timer = setTimeout(schedule, cover ? 100 : 250);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function track(doc, iframe) {
    doc.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || event.buttons || toggle.getAttribute('aria-pressed') !== 'true') return hide();
      const box = iframe?.getBoundingClientRect();
      point = {x: event.clientX + (box?.left || 0), y: event.clientY + (box?.top || 0)};
      schedule();
    }, { passive: true });
    doc.addEventListener('pointerleave', hide);
    doc.addEventListener('pointerdown', hide, true);
    doc.addEventListener('keydown', hide);
  }
  function paintSample([r, g, b]) {
    const rgb = [r, g, b];
    const hex = '#' + rgb.map(c => c.toString(16).padStart(2, '0')).join('').toUpperCase();
    if (probe.style.getPropertyValue('--sample') === hex) return;
    const [red, green, blue] = rgb.map(channel => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    const blackContrast = (luminance + 0.05) / 0.05;
    const whiteContrast = 1.05 / (luminance + 0.05);
    probe.style.color = blackContrast >= whiteContrast ? '#000' : '#fff';
    probe.style.setProperty('--sample', hex);
    code.textContent = hex;
  }
  function resetSample() {
    paintSample(getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number));
  }
  resetSample();
  document.querySelector('.portfolio-theme').addEventListener('click', resetSample);
  track(document);
  document.addEventListener('load', ({target}) => {
    if (target.matches?.('.portfolio-detail-frame') && target.contentDocument) track(target.contentDocument, target);
  }, true);
  window.addEventListener('blur', hide);
  document.addEventListener('visibilitychange', hide);
})();
