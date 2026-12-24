const stage = document.querySelector('main');
const detail = document.querySelector('.detail');
const pointer = document.querySelector('.pointer');
const arrow = pointer.querySelector('svg');
const pulse = pointer.querySelector('.pulse');
const cards = document.querySelectorAll('.strip > div');

function resize() {
  stage.style.transform = 'scale(' + window.innerWidth / 704 + ')';
}
resize();
window.addEventListener('resize', resize);

function ease(t) {
  t = Math.min(1, Math.max(0, t));
  return t ** 3 * (10 + t * (6 * t - 15));
}

// Each stop holds the pointer still during the corresponding page transition.
const moves = [
  [.35, 1.18, 207, 195], [1.98, 2.74, 32, 35],
  [3.51, 4.56, 511, 195], [6.25, 7.15, 32, 35], [7.9, 8.65, 419, 270]
];
const clicks = [1.34, 2.9, 4.72, 7.31];
let activeCard;
function render(t) {
  const index = t < 4.5 ? 1 : 3;
  if (index !== activeCard) {
    activeCard = index;
    const card = cards[index];
    detail.classList.toggle('universal', index === 3);
    detail.querySelector('h1').textContent = card.dataset.name;
    detail.querySelector('.product').textContent = index === 3 ? 'Universal' : card.dataset.name;
  }
  const transition = time => ease((t - time - .07) / .42);
  const visible = transition(clicks[index - 1]) - transition(clicks[index]);
  detail.style.opacity = visible;
  detail.style.transform = 'translateX(' + (36 * (1 - visible)) + 'px)';

  let x = 419, y = 270;
  for (const [start, end, left, top] of moves) {
    const k = ease((t - start) / (end - start));
    x += (left - x) * k;
    y += (top - y) * k;
    if (t < end) break;
  }
  pointer.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  const click = clicks.find(start => t >= start && t < start + .38);
  const p = click === undefined ? 1 : (t - click) / .38;
  pulse.style.opacity = 1 - p;
  pulse.style.transform = 'scale(' + (1 - .85 * (1 - p) ** 3) + ')';
  arrow.style.transform = 'scale(' + (1 - .19 * (ease(p * 5) - ease((p - .2) * 3))) + ')';
}

let elapsed = 0, previous, frame;
function tick(now) {
  if (previous !== undefined) elapsed = (elapsed + now - previous) % 9000;
  previous = now;
  render(elapsed / 1000);
  frame = requestAnimationFrame(tick);
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;
function updatePlayback() {
  cancelAnimationFrame(frame);
  previous = undefined;
  if (reducedMotion.matches) render(1.25);
  else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
}
new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio >= .2;
  updatePlayback();
}, { threshold: .2 }).observe(stage);
document.addEventListener('visibilitychange', updatePlayback);
reducedMotion.addEventListener('change', updatePlayback);
