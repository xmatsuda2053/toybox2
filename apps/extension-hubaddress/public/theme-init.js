(() => {
  const root = globalThis.document.documentElement;
  const key = root.getAttribute("data-theme-key");
  let mode = "system";
  if (key) {
    try {
      const cached = globalThis.localStorage.getItem(`${key}:sync`);
      if (cached === "light" || cached === "dark" || cached === "system") {
        mode = cached;
      }
    } catch {
      // ignore storage errors
    }
  }
  const prefersDark =
    typeof globalThis.matchMedia === "function" &&
    globalThis.matchMedia("(prefers-color-scheme: dark)").matches;
  const effective = mode === "system" ? (prefersDark ? "dark" : "light") : mode;
  root.classList.remove(effective === "dark" ? "wa-light" : "wa-dark");
  root.classList.add(effective === "dark" ? "wa-dark" : "wa-light");
  root.setAttribute("data-theme", effective);
})();
