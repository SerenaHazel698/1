const carousel = document.querySelector("[data-carousel]");

if (carousel) {
  const cards = [...carousel.querySelectorAll("[data-slide]")];
  const dots = [...document.querySelectorAll("[data-dot]")];
  const prevButton = document.querySelector("[data-prev]");
  const nextButton = document.querySelector("[data-next]");
  const status = document.querySelector("[data-carousel-status]");
  const labels = [
    "01 / 05 · WINDOW MOMENT",
    "02 / 05 · LAKE WALK",
    "03 / 05 · SOFA MOMENT",
    "04 / 05 · HOME TRY-ON",
    "05 / 05 · PARK RUN",
  ];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let active = 2;
  let autoplayId = null;
  let paused = false;
  let pointerStartX = null;

  const normalizedPosition = (index) => {
    const count = cards.length;
    let difference = (index - active + count) % count;
    if (difference > Math.floor(count / 2)) difference -= count;
    return difference;
  };

  const render = () => {
    cards.forEach((card, index) => {
      card.dataset.pos = String(normalizedPosition(index));
    });

    dots.forEach((dot, index) => {
      const isActive = index === active;
      dot.classList.toggle("is-active", isActive);
      if (isActive) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    if (status) status.textContent = labels[active];
  };

  const stopAutoplay = () => {
    if (autoplayId !== null) {
      window.clearInterval(autoplayId);
      autoplayId = null;
    }
  };

  const startAutoplay = () => {
    if (reducedMotion || paused || document.hidden) return;
    stopAutoplay();
    autoplayId = window.setInterval(() => {
      active = (active + 1) % cards.length;
      render();
    }, 4200);
  };

  const goTo = (index, restart = true) => {
    active = (index + cards.length) % cards.length;
    render();
    if (restart) startAutoplay();
  };

  prevButton?.addEventListener("click", () => goTo(active - 1));
  nextButton?.addEventListener("click", () => goTo(active + 1));

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => goTo(index));
  });

  cards.forEach((card, index) => {
    card.addEventListener("click", () => {
      if (index !== active) goTo(index);
    });
  });

  carousel.addEventListener("pointerdown", (event) => {
    pointerStartX = event.clientX;
  });

  carousel.addEventListener("pointerup", (event) => {
    if (pointerStartX === null) return;
    const distance = event.clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(distance) < 42) return;
    goTo(active + (distance < 0 ? 1 : -1));
  });

  carousel.addEventListener("pointercancel", () => {
    pointerStartX = null;
  });

  carousel.addEventListener("pointerenter", () => {
    paused = true;
    stopAutoplay();
  });

  carousel.addEventListener("pointerleave", () => {
    paused = false;
    startAutoplay();
  });

  carousel.addEventListener("focusin", () => {
    paused = true;
    stopAutoplay();
  });

  carousel.addEventListener("focusout", (event) => {
    if (carousel.contains(event.relatedTarget)) return;
    paused = false;
    startAutoplay();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  });

  render();
  startAutoplay();
}
