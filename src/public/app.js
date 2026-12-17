const stepList = document.querySelector("#installSteps");
const loaderTabs = document.querySelector(".loader-tabs");
const loaderButtons = [...document.querySelectorAll("[data-loader]")];
// Screenshot carousel slides — add new preview images here, one entry per slide.
const screenshots = [
  { src: "assets/shots/home.webp", caption: "Settings Window" },
  { src: "assets/ingame.png", caption: "In-Game HUD" },
  { src: "assets/shots/features.webp", caption: "Features" },
  { src: "assets/shots/keyviewer.webp", caption: "Key Viewer Quick Setup" },
  { src: "assets/shots/keyviewer-editor.webp", caption: "Key Viewer Editor" },
  { src: "assets/shots/progressbar.webp", caption: "Progress Bar" },
  { src: "assets/shots/reorganize.webp", caption: "Reorganize Hub" },
  { src: "assets/shots/saved-positions.webp", caption: "Saved Positions" },
  { src: "assets/shots/tuf-levels.webp", caption: "TUF Level Browser" },
  { src: "assets/shots/tuf-packs.webp", caption: "TUF Packs" },
  { src: "assets/shots/optimizer.webp", caption: "Optimizer" },
  { src: "assets/shots/credits.webp", caption: "Credits" },
  { src: "assets/shots/credits-works.webp", caption: "Ported Work" }
];
let isInstallVisible = false;
let currentLoader = "";
let hasQueuedStepReveal = false;
let hasPlayedStepReveal = false;
let textSwitchTimer = 0;
let lightboxParts = null;
let lastLightboxTrigger = null;

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

window.addEventListener("pageshow", () => {
  const navigation = performance.getEntriesByType("navigation")[0];
  if (!location.hash || navigation?.type === "reload") {
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }
});

const windowsNote = {
  type: "note",
  parts: [
    { text: "These steps are for Windows. On Mac and Linux, " },
    { text: "Celestine Client", href: "https://github.com/PrismMods/CelestineClient/releases/latest" },
    { text: " installs MelonLoader and Quartz for you. The " },
    { text: "install guide", href: "https://quartzz.xyz/docs/install/" },
    { text: " explains every step for each system." }
  ]
};

const installSteps = {
  neoumm: [
    windowsNote,
    {
      type: "step",
      parts: [
        { text: "Close the game, then download " },
        { text: "NeoUMM", href: "https://github.com/modlist-org/NeoUMM/releases/latest/download/NeoUMM-Setup-windows-x64.exe" },
        { text: " and run it. If Windows warns you, press More info, then Run anyway." }
      ]
    },
    { type: "step", text: "Open NeoUMM. Next to A Dance of Fire and Ice, press Use this." },
    { type: "step", text: "Read what it will change, tick the box to agree and press Move to NeoUMM." },
    { type: "step", text: "Press Go to my mods, open Explore, search for Quartz and press Install." },
    { type: "step", text: "Start the game from Steam and press Alt+K." }
  ],
  melonloader: [
    windowsNote,
    {
      type: "step",
      parts: [
        { text: "Run the " },
        { text: "MelonLoader installer", href: "https://github.com/LavaGang/MelonLoader.Installer/releases/latest" },
        { text: ", click A Dance of Fire and Ice and press Install." }
      ]
    },
    {
      type: "step",
      parts: [
        { text: "Download " },
        { text: "Quartz.zip", href: "https://github.com/PrismMods/Quartz/releases/download/latest-stable/Quartz.zip" },
        { text: " and open it." }
      ]
    },
    { type: "step", text: "In Steam, right-click the game and choose Manage > Browse local files. This opens the game folder." },
    {
      type: "step",
      parts: [
        { text: "Drag the " },
        { text: "Mods", code: true },
        { text: " and " },
        { text: "UserData", code: true },
        { text: " folders from the zip into the game folder." }
      ]
    },
    { type: "step", text: "Start the game from Steam and press Alt+K." }
  ],
  unitymodmanager: [
    { type: "step", marker: "0", text: "First make sure you have UnityModManager set up for ADOFAI." },
    {
      type: "step",
      parts: [
        { text: "Download " },
        { text: "QuartzUmm.zip", code: true },
        { text: " from " },
        { text: "releases", href: "https://github.com/PrismMods/Quartz/releases/tag/latest-stable" },
        { text: "." }
      ]
    },
    {
      type: "step",
      parts: [
        { text: "In the UMM installer, use \"Install mod\" and pick " },
        { text: "QuartzUmm.zip", code: true },
        { text: " (or drag the zip into the drop box). Or extract the " },
        { text: "Quartz", code: true },
        { text: " folder into your UMM mods directory manually." }
      ]
    },
    {
      type: "warning",
      text: "On Mac, extracting replaces the entire folder instead of just adding the files. Drag the files in manually."
    },
    { type: "step", text: "Done! Open the in-game menu with the mod's keybind (settings live there, not in the UMM panel)." }
  ]
};

function getInstallSteps(loader) {
  return installSteps[loader] || installSteps.neoumm;
}

function renderInline(target, step) {
  const parts = Array.isArray(step.parts) ? step.parts : [{ text: typeof step.text === "string" ? step.text : "" }];
  parts.forEach((part) => {
    const text = typeof part.text === "string" ? part.text : "";
    const href = typeof part.href === "string" && part.href.startsWith("https://") ? part.href : "";
    let node = document.createTextNode(text);
    if (part.code) {
      node = document.createElement("code");
      node.textContent = text;
    } else if (href) {
      node = document.createElement("a");
      node.href = href;
      node.target = "_blank";
      node.rel = "noopener noreferrer";
      node.textContent = text;
    }
    target.append(node);
  });
}

function openExternalLinksInNewTabs(root = document) {
  root.querySelectorAll('a[href^="http://"], a[href^="https://"]').forEach((link) => {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
}

let stepHeightCleanup = null;

function animateStepListHeight(previousHeight) {
  if (!stepList) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Release any in-flight animation before measuring, or the lingering inline
  // height gets measured instead of the new content's natural height.
  if (stepHeightCleanup) stepHeightCleanup();
  const newHeight = stepList.getBoundingClientRect().height;
  if (Math.abs(newHeight - previousHeight) < 1) return;
  let failsafeTimer = 0;
  const finish = () => {
    clearTimeout(failsafeTimer);
    stepList.style.height = "";
    stepList.style.overflow = "";
    stepList.style.transition = "";
    stepList.removeEventListener("transitionend", onEnd);
    stepHeightCleanup = null;
  };
  const onEnd = (event) => {
    if (event.target === stepList && event.propertyName === "height") finish();
  };
  stepHeightCleanup = finish;
  stepList.style.overflow = "hidden";
  stepList.style.transition = "none";
  stepList.style.height = `${previousHeight}px`;
  void stepList.offsetHeight;
  stepList.style.transition = "height 360ms cubic-bezier(0.22, 1, 0.36, 1)";
  stepList.style.height = `${newHeight}px`;
  stepList.addEventListener("transitionend", onEnd);
  failsafeTimer = window.setTimeout(finish, 600);
}

function renderSteps(steps) {
  if (!stepList) return;
  const previousHeight = stepList.getBoundingClientRect().height;
  if (hasPlayedStepReveal) {
    stepList.classList.add("is-static");
    stepList.classList.remove("is-text-switching");
    clearTimeout(textSwitchTimer);
  } else {
    stepList.classList.remove("is-revealing", "is-static");
  }
  let stepNumber = 1;
  stepList.replaceChildren(
    ...steps.map((entry, index) => {
      const step = typeof entry === "object" && entry ? entry : { type: "step", text: String(entry || "") };
      const isCallout = step.type === "note" || step.type === "warning";
      const item = document.createElement("li");
      const copy = document.createElement("span");
      copy.className = "step-copy";
      if (isCallout) {
        const title = document.createElement("strong");
        const body = document.createElement("span");
        item.className = `step-note${step.type === "warning" ? " is-warning" : ""}`;
        body.className = "step-note-body";
        title.className = "step-note-title";
        title.textContent = step.type === "warning" ? "Warning" : "Note";
        renderInline(body, step);
        copy.append(title, body);
      } else {
        item.dataset.marker = step.marker || String(stepNumber);
        renderInline(copy, step);
        if (!step.marker) stepNumber += 1;
      }
      item.append(copy);
      item.style.setProperty("--step-index", index);
      return item;
    })
  );
  if (hasPlayedStepReveal) {
    stepList.classList.remove("is-switching");
    void stepList.offsetWidth;
    animateStepListHeight(previousHeight);
    stepList.classList.add("is-text-switching");
    textSwitchTimer = window.setTimeout(() => stepList.classList.remove("is-text-switching"), 1800);
    return;
  }
  queueStepReveal();
}

function revealQueuedSteps() {
  if (!stepList) return;
  if (!hasQueuedStepReveal || !isInstallVisible) return;
  hasQueuedStepReveal = false;
  requestAnimationFrame(() => {
    if (!isInstallVisible) {
      hasQueuedStepReveal = true;
      return;
    }
    hasPlayedStepReveal = true;
    stepList.classList.remove("is-switching", "is-static");
    void stepList.offsetWidth;
    stepList.classList.add("is-revealing");
  });
}

function queueStepReveal() {
  hasQueuedStepReveal = true;
  revealQueuedSteps();
}

function moveLoaderThumb(button) {
  if (!loaderTabs || !button) return;
  const tabsBox = loaderTabs.getBoundingClientRect();
  const buttonBox = button.getBoundingClientRect();
  loaderTabs.style.setProperty("--tab-thumb-width", `${buttonBox.width}px`);
  loaderTabs.style.setProperty("--tab-thumb-x", `${buttonBox.left - tabsBox.left}px`);
}

function setActiveLoader(loader) {
  let activeButton = null;
  loaderButtons.forEach((button) => {
    const isActive = button.dataset.loader === loader;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
    if (isActive) activeButton = button;
  });
  moveLoaderThumb(activeButton);
}

function loadSteps(loader) {
  if (!stepList) return;
  if (loader === currentLoader) return;
  currentLoader = loader;
  setActiveLoader(loader);
  if (!hasPlayedStepReveal) stepList.classList.add("is-switching");
  renderSteps(getInstallSteps(loader));
}

function watchStepVisibility() {
  if (!stepList) return;
  if (!("IntersectionObserver" in window)) {
    isInstallVisible = true;
    revealQueuedSteps();
    return;
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      isInstallVisible = entry.isIntersecting && entry.intersectionRatio >= 0.28;
      revealQueuedSteps();
    },
    { threshold: [0, 0.28, 0.55] }
  );
  observer.observe(stepList);
}

function setupScrollReveals() {
  const nodes = [...document.querySelectorAll("[data-reveal]")];
  if (!nodes.length) return;
  document.body.classList.add("reveal-ready");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    nodes.forEach((node) => node.classList.add("is-revealed"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -40px" }
  );
  nodes.forEach((node) => observer.observe(node));
}

function createScreenshotLightbox() {
  const root = document.createElement("div");
  const closeButton = document.createElement("button");
  const frame = document.createElement("figure");
  const image = document.createElement("img");
  const caption = document.createElement("figcaption");

  root.className = "shot-lightbox";
  root.hidden = true;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Screenshot preview");
  closeButton.className = "lightbox-close";
  closeButton.type = "button";
  closeButton.textContent = "Close";
  frame.className = "lightbox-frame";
  image.className = "lightbox-image";
  caption.className = "lightbox-caption";

  frame.append(image, caption);
  root.append(closeButton, frame);
  document.body.append(root);

  root.addEventListener("click", (event) => {
    if (event.target === root) closeScreenshotLightbox();
  });
  closeButton.addEventListener("click", closeScreenshotLightbox);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeScreenshotLightbox();
  });
  return { root, closeButton, image, caption };
}

function openScreenshotLightbox(shot, trigger) {
  if (!shot || !shot.src) return;
  if (!lightboxParts) lightboxParts = createScreenshotLightbox();
  lastLightboxTrigger = trigger || null;
  lightboxParts.image.src = shot.src;
  lightboxParts.image.alt = shot.caption;
  lightboxParts.caption.textContent = shot.caption;
  lightboxParts.root.hidden = false;
  document.body.classList.add("has-lightbox");
  lightboxParts.closeButton.focus();
}

function closeScreenshotLightbox() {
  if (!lightboxParts || lightboxParts.root.hidden) return;
  lightboxParts.root.hidden = true;
  document.body.classList.remove("has-lightbox");
  lastLightboxTrigger?.focus();
}

function setupScreenshotCarousel() {
  const track = document.querySelector("#carouselTrack");
  const dotsBox = document.querySelector("#carouselDots");
  if (!track || !dotsBox) return;

  const slides = screenshots.map((shot) => {
    const slide = document.createElement("figure");
    const image = document.createElement("img");
    const caption = document.createElement("figcaption");
    slide.className = "carousel-slide";
    image.src = shot.src;
    image.alt = shot.caption;
    image.loading = "lazy";
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `View ${shot.caption} fullscreen`);
    image.addEventListener("click", () => openScreenshotLightbox(shot, image));
    image.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openScreenshotLightbox(shot, image);
    });
    caption.textContent = shot.caption;
    slide.append(image, caption);
    return slide;
  });
  track.replaceChildren(...slides);

  let activeIndex = 0;
  let animationFrame = 0;
  let fadeTimer = 0;

  function slideStep() {
    return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
  }

  function markActive(index) {
    activeIndex = index;
    dots.forEach((dot, dotIndex) => {
      if (dotIndex === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  function cancelSlideAnimation() {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      track.style.scrollSnapType = "";
    }
    if (fadeTimer) {
      clearTimeout(fadeTimer);
      fadeTimer = 0;
      track.style.transition = "";
      track.style.opacity = "";
    }
  }

  // Reduced motion: slide changes must not move, but a hard cut is jarring
  // too — fade out, reposition while invisible, fade back in.
  function crossfadeTrackTo(left) {
    track.style.transition = "opacity 150ms ease";
    track.style.opacity = "0";
    fadeTimer = window.setTimeout(() => {
      track.scrollTo({ left });
      track.style.opacity = "1";
      fadeTimer = window.setTimeout(() => {
        track.style.transition = "";
        track.style.opacity = "";
        fadeTimer = 0;
      }, 180);
    }, 170);
  }

  // Mandatory scroll-snap overrides smooth programmatic scrolling in several
  // engines (the snap wins and the track jumps), so slide changes animate
  // scrollLeft by hand with snapping suspended for the duration.
  function animateTrackTo(left) {
    cancelSlideAnimation();
    const from = track.scrollLeft;
    const change = left - from;
    if (Math.abs(change) < 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      crossfadeTrackTo(left);
      return;
    }
    const duration = 420;
    const start = performance.now();
    track.style.scrollSnapType = "none";
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      track.scrollLeft = from + change * eased;
      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      } else {
        animationFrame = 0;
        track.style.scrollSnapType = "";
      }
    };
    animationFrame = requestAnimationFrame(step);
  }

  function scrollToSlide(index) {
    const target = (index + slides.length) % slides.length;
    markActive(target);
    animateTrackTo(target * slideStep());
  }

  ["wheel", "touchstart", "pointerdown"].forEach((type) => {
    track.addEventListener(type, cancelSlideAnimation, { passive: true });
  });

  const dots = screenshots.map((shot, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to screenshot ${index + 1}: ${shot.caption}`);
    dot.addEventListener("click", () => scrollToSlide(index));
    return dot;
  });
  dotsBox.replaceChildren(...dots);

  document.querySelectorAll(".carousel-arrow").forEach((arrow) => {
    arrow.addEventListener("click", () => scrollToSlide(activeIndex + Number(arrow.dataset.dir || 1)));
  });

  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToSlide(activeIndex - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToSlide(activeIndex + 1);
    }
  });

  let scrollTicking = false;
  track.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        scrollTicking = false;
        if (animationFrame) return;
        const index = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / slideStep())));
        markActive(index);
      });
    },
    { passive: true }
  );

  markActive(0);
}

if (stepList) {
  loaderButtons.forEach((button) => {
    button.addEventListener("click", () => loadSteps(button.dataset.loader));
  });
  window.addEventListener("resize", () => {
    moveLoaderThumb(document.querySelector(".loader-tabs button.active"));
  });
  if (document.fonts) {
    document.fonts.ready.then(() => moveLoaderThumb(document.querySelector(".loader-tabs button.active")));
  }
  setActiveLoader("neoumm");
  watchStepVisibility();
  loadSteps("neoumm");
}

openExternalLinksInNewTabs();
setupScreenshotCarousel();
setupScrollReveals();
