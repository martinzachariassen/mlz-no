// Sections fade up the first time they scroll into view. Only sections still
// below the fold are hidden, and only here, so a reader without JavaScript
// or with reduced motion sees everything at once, and nothing already on
// screen blinks out and back in.
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  const pending = [...document.querySelectorAll("[data-reveal]")].filter(
    (el) => el.getBoundingClientRect().top > window.innerHeight,
  );
  if (!pending.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove("is-pending");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.08 },
  );

  for (const el of pending) {
    el.classList.add("is-pending");
    observer.observe(el);
  }
})();
