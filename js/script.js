if (window !== window.top && new URLSearchParams(location.search).get("view") === "prime") {
  const primeUrl = new URL("prime/", document.baseURI);
  document.querySelector(".topbar")?.remove();
  document.querySelectorAll(".case-nav-link, .prototype-link").forEach(link => {
    const route = link.pathname.split("/").filter(Boolean).at(-1);
    const hash = link.classList.contains("prototype-link") ? "#prototype-antiplagiat" : "#case-" + route;
    link.href = new URL(hash, primeUrl).href;
    link.target = "_top";
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.defaultPrevented) window.frameElement?.closest("dialog")?.close();
  });
}

const revealItems = document.querySelectorAll(".reveal");
const prototypeVideos = document.querySelectorAll(".prototype-video");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("reveal-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.18,
    }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("reveal-visible"));
}

if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;

        if (entry.isIntersecting) {
          video.currentTime = 0;
          video.play().catch(() => {});
          return;
        }

        video.pause();
      });
    },
    {
      threshold: 0.65,
    }
  );

  prototypeVideos.forEach((video) => videoObserver.observe(video));

  const inlineVideos = document.querySelectorAll("video[data-play-in-view]");
  const inlineVideoObserver = new IntersectionObserver((entries) => {
    for (const { target: video, intersectionRatio } of entries) {
      if (intersectionRatio >= 0.2) {
        video.muted = true;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }
  }, { threshold: 0.2 });

  inlineVideos.forEach((video) => inlineVideoObserver.observe(video));
}

document.querySelectorAll("[data-finta-gallery]").forEach((fintaGallery) => {
  const slides = Array.from(fintaGallery.querySelectorAll(".finta-slide"));
  const dots = Array.from(fintaGallery.querySelectorAll("[data-gallery-index]"));
  const count = fintaGallery.querySelector(".finta-gallery-count");
  const label = fintaGallery.querySelector(".finta-gallery-label");
  const controls = fintaGallery.querySelector(".finta-gallery-controls");
  const dotsWrap = fintaGallery.querySelector(".finta-gallery-dots");

  if (slides.length <= 1) {
    if (controls) controls.style.display = "none";
    if (dotsWrap) dotsWrap.style.display = "none";
    return;
  }

  let activeSlide = 0;

  const showSlide = (index) => {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("is-active", slideIndex === activeSlide);
    });
    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeSlide;
      dot.classList.toggle("is-active", isActive);
      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
    count.textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    label.textContent = slides[activeSlide].dataset.label;
  };

  fintaGallery.querySelectorAll("[data-gallery-step]").forEach((button) => {
    button.addEventListener("click", () => {
      showSlide(activeSlide + Number(button.dataset.galleryStep));
    });
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => showSlide(Number(dot.dataset.galleryIndex)));
  });
});
