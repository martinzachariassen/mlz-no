// The address on ip.mlz.no's card in the carousel (src/components/IpDemo.astro)
// scrambles into place each time the card comes round: every digit churns
// through random digits, then they lock one by one from the left. It is the
// animation ip.mlz.no plays once it has found your address, ported from its
// public/js/scramble.js, with a longer hold so the churn is still going when
// the card has faded in. carousel.js sends `carousel:show` to a card when it
// becomes the current one.
(() => {
  const DIGITS = "0123456789";
  const SEPARATOR = /[.:]/;
  const HOLD = 350;
  const DURATION = 1300;
  const CHAR_DURATION = 380;
  const CHURN = 50;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  for (const el of document.querySelectorAll("[data-ip-demo]")) {
    const card = el.closest("[data-card]");
    if (!card) continue;

    const chars = [...el.textContent.trim()];
    const cells = chars.map((ch) => {
      const cell = document.createElement("span");
      cell.className = SEPARATOR.test(ch) ? "ip-cell ip-sep" : "ip-cell";
      cell.textContent = ch;
      return cell;
    });
    el.replaceChildren(...cells);

    // When each digit starts churning and when it locks, left to right.
    const live = chars.flatMap((ch, i) => (SEPARATOR.test(ch) ? [] : [i]));
    const stagger =
      live.length > 1
        ? Math.max(0, DURATION - HOLD - CHAR_DURATION) / (live.length - 1)
        : 0;
    const lockAt = new Array(chars.length).fill(0);
    live.forEach((i, k) => {
      lockAt[i] = HOLD + k * stagger + CHAR_DURATION;
    });

    let frame = 0;

    const settle = () => {
      cells.forEach((cell, i) => {
        cell.textContent = chars[i];
        cell.classList.remove("is-scrambling");
      });
    };

    const randomDigit = (not) => {
      let digit;
      do digit = DIGITS[(Math.random() * DIGITS.length) | 0];
      while (digit === not);
      return digit;
    };

    const play = () => {
      cancelAnimationFrame(frame);
      if (reduce.matches) {
        settle();
        return;
      }

      // Churning from the first paint, so the real address never flashes.
      for (const i of live) {
        cells[i].textContent = randomDigit(chars[i]);
        cells[i].classList.add("is-scrambling");
      }

      let start = 0;
      let lastChurn = -Infinity;
      const step = (now) => {
        if (!start) start = now;
        const t = now - start;
        const reroll = t - lastChurn >= CHURN;
        if (reroll) lastChurn = t;

        let done = true;
        for (const i of live) {
          if (t >= lockAt[i]) {
            cells[i].textContent = chars[i];
            cells[i].classList.remove("is-scrambling");
          } else {
            done = false;
            if (reroll) cells[i].textContent = randomDigit(chars[i]);
            cells[i].classList.add("is-scrambling");
          }
        }
        if (done) settle();
        else frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    card.addEventListener("carousel:show", play);
  }
})();
