// The email buttons copy the address instead of opening a mail client: many
// readers have none set up, and then a mailto: click silently does nothing.
// The button and a toast confirm the copy. The mailto: href stays as the fallback — it is
// what runs without JavaScript, and when the clipboard can't be written.
(() => {
  const buttons = document.querySelectorAll("[data-copy-email]");
  const toast = document.querySelector("[data-toast]");
  const text = toast?.querySelector("[data-toast-text]");
  if (!buttons.length || !text || !navigator.clipboard) return;

  const VISIBLE_MS = 3000;
  const FADE_MS = 250; // a little over the toast's exit in toast.css
  const COPIED_MS = 2200;
  let timer;

  // Rebuilt on every copy, not just shown again: a live region only
  // announces a change, so a second click must change the text too.
  const show = (address) => {
    const label = document.createElement("span");
    label.textContent = "Email copied";
    const value = document.createElement("span");
    value.className = "toast-address";
    value.textContent = address;
    text.replaceChildren(label, " · ", value);

    // Copied again while the toast is still up: pulse it instead, since
    // showing an already visible toast would look like nothing happened.
    if (toast.classList.contains("is-visible")) {
      toast.classList.remove("is-bumped");
      void toast.offsetWidth; // restart the CSS animation
      toast.classList.add("is-bumped");
    }
    toast.classList.add("is-visible");

    clearTimeout(timer);
    timer = setTimeout(() => {
      toast.classList.remove("is-visible", "is-bumped");
      // Emptied once faded out (toast.css), so it doesn't shrink mid-fade.
      timer = setTimeout(() => text.replaceChildren(), FADE_MS);
    }, VISIBLE_MS);
  };

  for (const button of buttons) {
    const address = button.dataset.copyEmail;
    let copiedTimer;
    const markCopied = () => {
      button.classList.add("is-copied");
      clearTimeout(copiedTimer);
      copiedTimer = setTimeout(
        () => button.classList.remove("is-copied"),
        COPIED_MS,
      );
    };
    button.addEventListener("click", (event) => {
      event.preventDefault();
      // Tracked here, not with data-mlz-event: the click is intercepted to
      // copy the address instead of opening the mail client. "result" tells
      // whether the copy worked or the mailto: fallback took over.
      navigator.clipboard.writeText(address).then(
        () => {
          window.mlz?.track("contact-email", { result: "copied" });
          markCopied();
          show(address);
        },
        () => {
          window.mlz?.track("contact-email", { result: "mailto" });
          window.location.href = button.href;
        },
      );
    });
  }
})();
