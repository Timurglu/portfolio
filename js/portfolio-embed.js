(() => {
  if (window === window.top || new URLSearchParams(location.search).get('view') !== 'portfolio') return;

  document.documentElement.classList.add('portfolio-embedded');
  document.documentElement.classList.toggle('dark', window.parent.document.documentElement.classList.contains('dark'));
  // Signal the opening screen independently of galleries and third-party scripts.
  document.addEventListener('DOMContentLoaded', async () => {
    const video = document.querySelector('.case-page > :first-child video[poster]');
    if (video && video.readyState < 2) {
      const poster = new Image();
      poster.src = video.poster;
      await Promise.race([
        poster.decode().catch(() => {}),
        new Promise(resolve => video.addEventListener('loadeddata', resolve, {once: true}))
      ]);
    }
    requestAnimationFrame(() => window.frameElement?.dispatchEvent(new Event('case-ready')));
  });

  const root = new URL(document.baseURI);
  const projects = new Set(['finta', 'antiplagiat', 'sber', 'silkway', 'taxi-troika']);
  const routeFor = url => url.pathname.slice(root.pathname.length).split('/').filter(Boolean);

  for (const link of document.querySelectorAll('a[href]')) {
    const url = new URL(link.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(root.pathname) || link.target === '_blank') continue;
    const [project] = routeFor(url);
    if (projects.has(project)) {
      url.searchParams.set('view', 'portfolio');
      link.href = url.href;
    } else if (link.classList.contains('prototype-link')) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
  }

  const menu = window.parent.document.querySelector('[data-case-menu]');
  if (menu) {
    let contents = document.querySelector('.case-contents');
    if (!contents) {
      contents = document.createElement('nav');
      contents.className = 'case-contents';
      contents.setAttribute('aria-label', 'Разделы кейса');
      const list = document.createElement('ol');
      contents.append(list);
      const sections = document.querySelectorAll('.case-hero, .case-stack, .silkway-case-option');
      sections.forEach((section, index) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const number = document.createElement('span');
        number.setAttribute('aria-hidden', 'true');
        number.textContent = String(index + 1).padStart(2, '0');
        const label = section.querySelector('.case-card-label, strong')?.textContent.trim();
        const title = section.matches('.case-hero') ? 'О проекте' : label;
        link.append(number, ' ', title?.startsWith('Результаты') ? 'Результаты' : title);
        if (section.matches('.silkway-case-option')) {
          link.href = section.href;
          link.addEventListener('click', event => {
            event.preventDefault();
            section.click();
          });
        } else {
          section.id ||= 'section-' + index;
          link.href = location.href.split('#')[0] + '#' + section.id;
        }
        item.append(link);
        list.append(item);
      });
      list.querySelector('a')?.setAttribute('aria-current', 'location');
      document.querySelector('.case-page').before(contents);
    }

    document.addEventListener('DOMContentLoaded', () => {
      if (!window.frameElement?.isConnected) return;
      for (const link of contents.querySelectorAll('a')) {
        const section = document.getElementById(link.hash.slice(1));
        if (!section) continue;
        link.addEventListener('click', event => {
          event.preventDefault();
          const top = section.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
          window.scrollTo({top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
        });
      }
      menu.replaceChildren(contents);
      window.dispatchEvent(new Event('resize'));
    });
  }

  function notify(type, project) {
    window.parent.postMessage({ type, project }, location.origin);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(root.pathname)) return;
    const [project, subpage] = routeFor(url);
    if (!project) {
      event.preventDefault();
      notify('portfolio-case-close');
    } else if (projects.has(project) && !subpage && !url.hash && project !== routeFor(new URL(location.href))[0]) {
      event.preventDefault();
      notify('portfolio-case-open', project);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) notify('portfolio-case-close');
  });
})();
