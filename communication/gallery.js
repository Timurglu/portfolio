const galleries = {
  forum: [
    ...Array.from({ length: 16 }, (_, i) => 'v' + String(i + 1).padStart(2, '0')),
    'h121', 'h122', 'h123', 'h124', 'h125', 'photo1'
  ],
  promo: ['p11', 'p1', 'p6', 'p21', 'p25', 'p19', 'p27', 'p29', 'p36', 'p39', 'p41', 'p43', 'p61', 'p66', 'p77'],
  winter: ['s3260', 's652', 's1330', 's1930', 's2777', 's2810', 's2843', 's2880', 's2911', 's3928', 's4011'],
  ski: ['s100278', 's100467', 's100311', 's100912', 's100941', 'stage1', 'stage2', 'stage3'],
  heroes: ['photo3', 'h59', 'book27', 'book28', 'book33', 'book36', 'book37', 'book41', 'book97', 'book98', 'book102', 'photo2']
};

const dialog = document.querySelector('dialog');
const title = dialog.querySelector('h2');
const slide = dialog.querySelector('img');
const counter = dialog.querySelector('.controls span');
let slides;
let index;

function showSlide(position) {
  index = (position + slides.length) % slides.length;
  slide.src = 'images/' + slides[index] + '.webp';
  slide.alt = title.textContent + ', слайд ' + (index + 1);
  counter.textContent = (index + 1) + ' / ' + slides.length;
}

document.querySelectorAll('article').forEach(project => {
  project.addEventListener('click', () => {
    slides = galleries[project.className];
    title.textContent = project.querySelector('h2').textContent;
    project.querySelector('button').focus({ preventScroll: true });
    showSlide(0);
    dialog.showModal();
  });
});

document.querySelector('#close').onclick = () => dialog.close();
document.querySelector('#prev').onclick = () => showSlide(index - 1);
document.querySelector('#next').onclick = () => showSlide(index + 1);
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') showSlide(index + 1);
  if (event.key === 'ArrowLeft') showSlide(index - 1);
});

let start;
slide.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
});
slide.addEventListener('touchend', event => {
  if (!start || window.visualViewport?.scale > 1) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY))) {
    showSlide(index + (dx < 0 ? 1 : -1));
  }
  start = null;
});

const contact = document.querySelector('#contact');
contact.onclick = async () => {
  try {
    await navigator.clipboard.writeText('@Timurgl');
    contact.textContent = 'Скопировано';
    setTimeout(() => { contact.textContent = '@Timurgl ⧉'; }, 1800);
  } catch {
    window.prompt('Скопируйте Telegram', '@Timurgl');
  }
};
