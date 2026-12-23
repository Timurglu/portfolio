(() => {
  const contents = document.querySelector(".case-contents");
  if (!contents) return;
  const entries = Array.from(contents.querySelectorAll("a"), link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  }));
  let current = contents.querySelector("[aria-current]");
  let frame = 0;

  function updateContents() {
    frame = 0;
    const readingLine = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 8;
    let active = entries[0].link;
    for (const { link, section } of entries) {
      if (section.getBoundingClientRect().top > readingLine) break;
      active = link;
    }
    const page = document.scrollingElement;
    if (page.scrollTop > 0 && page.scrollHeight - page.clientHeight - page.scrollTop <= 2) {
      active = entries.at(-1).link;
    }
    if (active === current) return;
    current.removeAttribute("aria-current");
    active.setAttribute("aria-current", "location");
    current = active;

    if (contents.scrollWidth > contents.clientWidth) {
      const menu = contents.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      const offset = Math.min(0, item.left - menu.left) + Math.max(0, item.right - menu.right);
      if (offset) contents.scrollBy({ left: offset, behavior: "instant" });
    }
  }

  function scheduleContentsUpdate() {
    if (!frame) frame = requestAnimationFrame(updateContents);
  }

  window.addEventListener("scroll", scheduleContentsUpdate, { passive: true });
  window.addEventListener("resize", scheduleContentsUpdate);
  window.addEventListener("load", scheduleContentsUpdate);
  updateContents();
})();
