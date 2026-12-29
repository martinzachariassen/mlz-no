// Replays the session on the home page, which otherwise stands there finished
// (src/styles/selected-work.css). The button is hidden until this runs, so
// without JavaScript there is no button that does nothing.
(() => {
  const button = document.querySelector("[data-replay]");
  const target = document.querySelector("[data-replay-target]");
  if (!button || !target) return;

  button.hidden = false;
  button.addEventListener("click", () => {
    target.classList.remove("is-replaying");
    void target.offsetWidth; // restart the CSS animations
    target.classList.add("is-replaying");
  });
})();
