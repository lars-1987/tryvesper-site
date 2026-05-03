// ============================================================
// Vesper — landing page interactions
// Scoped, no dependencies. Three jobs:
//   1. Auto-detect locale on first visit and redirect to a localized
//      variant if the browser language matches (en/es/it/pt)
//   2. Apply staggered hero entrance via per-element animation-delay
//   3. Reveal scroll-in elements when they enter the viewport
// ============================================================

(() => {
  // -- 0. Locale auto-detect ----------------------------------------
  // Runs only on root paths (en variant). Avoids redirect loops by:
  //   - bailing if user already chose a language (localStorage flag)
  //   - bailing if the URL already has a locale segment
  //   - setting the flag on the first auto-redirect so it's a one-time
  //     nudge, never repeated
  const SUPPORTED = ["en", "es", "it", "pt"];
  const LOCALE_KEY = "vesper_lang_chosen";

  // Mark the language switcher with the user's choice so future visits
  // remember the preference.
  document.querySelectorAll("[data-lang]").forEach((el) => {
    el.addEventListener("click", () => {
      try { localStorage.setItem(LOCALE_KEY, el.dataset.lang); } catch {}
    });
  });

  function maybeAutoRedirect() {
    // Only attempt on the root English page — every other page is either
    // a legal subpath (which the user navigated to deliberately) or already
    // locale-prefixed.
    const path = window.location.pathname;
    const isRoot = path === "/" || path === "/index.html";
    if (!isRoot) return;

    let chosen = null;
    try { chosen = localStorage.getItem(LOCALE_KEY); } catch {}
    if (chosen) return; // user has expressed a preference; respect it

    // navigator.language is BCP-47 (e.g. "es-ES", "pt-BR") — we only need
    // the primary subtag.
    const browserLang = (navigator.language || "en").toLowerCase().split("-")[0];
    if (!SUPPORTED.includes(browserLang) || browserLang === "en") return;

    try { localStorage.setItem(LOCALE_KEY, browserLang); } catch {}
    window.location.replace("/" + browserLang + "/");
  }
  maybeAutoRedirect();
  // -- 1. Hero stagger ----------------------------------------------
  // Convert data-delay attributes into CSS animation-delay so the keyframe
  // settle() can fire at the right moment per element. Lets us sequence
  // headline → lede → CTA → phone without writing N keyframes.
  document.querySelectorAll(".reveal").forEach((el) => {
    const d = parseInt(el.dataset.delay || "0", 10);
    el.style.setProperty("--rd", `${d}ms`);
  });

  // -- 2. Scroll-in reveals ----------------------------------------
  // Reduced-motion users get the destination state immediately.
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = document.querySelectorAll(".reveal-on-scroll");

  if (prefersReduced || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      // Fire when the element is ~15% into the viewport — feels intentional,
      // not panicky.
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.12,
    }
  );

  targets.forEach((el) => observer.observe(el));
})();
