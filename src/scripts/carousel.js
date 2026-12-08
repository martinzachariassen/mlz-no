// The case study carousel on the home page (src/components/WorkCarousel.astro).
// The controls stay hidden until this runs, so without JavaScript the first
// card shows and nothing is there that does nothing when pressed.
//
// The timing lives in CSS: the current picker's bar fills over the interval,
// and its animationend moves to the next card. Anything that should pause the
// rotation (hover, the carousel being off screen) pauses that animation, so
// the bar always shows how long is left and no timer can drift from it.
//
// It follows the WAI-ARIA carousel pattern: a button stops and starts the
// rotation, keyboard focus inside the carousel stops it for good, and with
// reduced motion it never starts. On a touch screen, a swipe or a tap on a
// number stops it too: on a phone the card is taller than the screen and the
// toggle is out of sight below it, so a card must not change while it's read.
(() => {
  const root = document.querySelector("[data-carousel]");
  const controls = root?.querySelector("[data-carousel-controls]");
  if (!root || !controls) return;

  const live = root.querySelector("[data-carousel-cards]");
  const cards = [...root.querySelectorAll("[data-card]")];
  const picks = [...root.querySelectorAll("[data-carousel-pick]")];
  const toggle = root.querySelector("[data-carousel-toggle]");
  const toggleLabel = root.querySelector("[data-carousel-toggle-label]");

  let current = 0;
  const canHover = window.matchMedia("(hover: hover)");

  // A card that becomes the current one is sent `carousel:show`, for anything
  // on it that plays when it comes round (src/scripts/ip-demo.js). So is the
  // first card, once the carousel is first on screen (below).
  const show = (index) => {
    const previous = current;
    current = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      card.classList.toggle("is-current", i === current);
    });
    picks.forEach((pick, i) => {
      if (i === current) pick.setAttribute("aria-current", "true");
      else pick.removeAttribute("aria-current");
    });
    if (current !== previous)
      cards[current].dispatchEvent(new CustomEvent("carousel:show"));
  };

  // While it rotates, screen readers are not interrupted by every change;
  // once stopped, a card picked by hand is announced.
  const setPlaying = (playing) => {
    root.classList.toggle("is-playing", playing);
    live.setAttribute("aria-live", playing ? "off" : "polite");
    toggleLabel.textContent = playing
      ? "Stop showing the case studies in turn"
      : "Show the case studies in turn";
    // Sent with the toggle's carousel-toggle event. The tracker reads it in
    // the capture phase, before this script's click handler, so it names what
    // the next click does.
    toggle.dataset.mlzEventAction = playing ? "stop" : "start";
  };

  for (const [i, pick] of picks.entries()) {
    pick.addEventListener("click", () => {
      if (!canHover.matches) setPlaying(false);
      show(i);
    });
  }

  // Only the current bar runs, so its end is the cue to move on.
  for (const pick of picks) {
    pick.addEventListener("animationend", (event) => {
      if (event.target.classList.contains("carousel-bar")) show(current + 1);
    });
  }

  toggle.addEventListener("click", () => {
    setPlaying(!root.classList.contains("is-playing"));
  });

  // A keyboard user who tabs in is reading or about to act: stop, and leave
  // it to the toggle to start again. A mouse click on a control doesn't count.
  root.addEventListener("focusin", (event) => {
    if (event.target !== toggle && event.target.matches(":focus-visible"))
      setPlaying(false);
  });

  // Swipe between cards on touch screens. A mostly vertical move is a scroll.
  let startX = 0;
  let startY = 0;
  live.addEventListener(
    "touchstart",
    (event) => {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    },
    { passive: true },
  );
  live.addEventListener(
    "touchend",
    (event) => {
      const dx = event.changedTouches[0].clientX - startX;
      const dy = event.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      setPlaying(false);
      show(current + (dx < 0 ? 1 : -1));
    },
    { passive: true },
  );

  // Off screen, nobody is watching it turn.
  const showFirst = () =>
    cards[current].dispatchEvent(new CustomEvent("carousel:show"));
  if ("IntersectionObserver" in window) {
    let seen = false;
    new IntersectionObserver(([entry]) => {
      root.classList.toggle("is-offscreen", !entry.isIntersecting);
      if (entry.isIntersecting && !seen) {
        seen = true;
        showFirst();
      }
    }).observe(root);
  } else {
    showFirst();
  }

  // With reduced motion there is no toggle either: base.css cuts every
  // animation to 0.01ms, so a bar would end at once and the cards would race.
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setPlaying(!reduce);
  toggle.hidden = reduce;
  controls.hidden = false;
})();
