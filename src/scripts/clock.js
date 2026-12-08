// Oslo local time in the top bar. Minutes are all it shows, so a check every
// 30 seconds keeps it at most half a minute behind.
(() => {
  const clock = document.querySelector("[data-clock]");
  const time = clock?.querySelector("[data-clock-time]");
  if (!clock || !time) return;

  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Oslo",
    hour: "2-digit",
    minute: "2-digit",
  });

  const tick = () => {
    const now = new Date();
    time.textContent = format.format(now);
    time.dateTime = now.toISOString();
  };

  tick();
  clock.hidden = false;
  setInterval(tick, 30_000);
})();
