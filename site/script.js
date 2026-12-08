const root = document.documentElement;
const languageButton = document.querySelector("#language-toggle");
const themeButton = document.querySelector("#theme-toggle");
const darkPreference = window.matchMedia("(prefers-color-scheme: dark)");

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The page remains usable when storage is disabled.
  }
}

function updateControls() {
  const chinese = root.dataset.language === "zh";
  const dark = root.dataset.theme === "dark";

  root.lang = chinese ? "zh-CN" : "en";
  document.title = chinese ? "卢欣芸 · Xinyun Lu" : "Xinyun Lu · 卢欣芸";
  languageButton.textContent = chinese ? "EN" : "中文";
  languageButton.setAttribute("aria-label", chinese ? "Switch to English" : "切换到中文");
  themeButton.textContent = chinese ? (dark ? "浅色" : "深色") : (dark ? "Light" : "Dark");
  themeButton.setAttribute("aria-label", chinese
    ? (dark ? "切换到浅色模式" : "切换到深色模式")
    : (dark ? "Switch to light theme" : "Switch to dark theme"));
}

const savedTheme = readPreference("xinyun-theme");
root.dataset.theme = savedTheme === "dark" || savedTheme === "light"
  ? savedTheme
  : (darkPreference.matches ? "dark" : "light");
root.dataset.language = readPreference("xinyun-language") === "zh" ? "zh" : "en";
updateControls();
languageButton.hidden = false;
themeButton.hidden = false;

languageButton.addEventListener("click", () => {
  root.dataset.language = root.dataset.language === "en" ? "zh" : "en";
  savePreference("xinyun-language", root.dataset.language);
  updateControls();
});

themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  savePreference("xinyun-theme", root.dataset.theme);
  updateControls();
});

const intro = document.querySelector(".intro");
const clickEffects = document.querySelector(".click-effects");
const gutters = [...document.querySelectorAll(".ripple-gutter")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const ambientWaves = new Set();
const slots = Array.from({ length: 8 }, (_, index) => index);
let introVisible = true;
let ambientTarget = 4;

function animateWaterWave(layer, x, y, onFinish, staggerStart = false) {
  const wave = document.createElement("div");
  wave.className = "water-wave";
  wave.style.left = x;
  wave.style.top = y;
  wave.style.setProperty("--wave-size", (.82 + Math.random() * .43).toString());

  for (let index = 0; index < 3; index++) wave.append(document.createElement("span"));
  layer.append(wave);

  const duration = 5500 + Math.random() * 3500;
  const phase = staggerStart ? Math.random() * duration * .65 : 0;
  const animations = [...wave.children].map((ring, index) => {
    const animation = ring.animate([
      { transform: `scale(${.27 - index * .08})`, opacity: .63 - index * .08 },
      { opacity: .72 - index * .08, offset: .2 },
      { opacity: .44 - index * .06, offset: .74 },
      { opacity: .22 - index * .025, offset: .97 },
      // The innermost ring stays faintly visible until the group is replaced.
      { transform: `scale(${1.16 - index * .19})`, opacity: index === 2 && onFinish ? .065 : 0 },
    ], { duration, delay: index * 140, fill: "both" });
    animation.currentTime = phase;
    return animation;
  });
  animations.at(-1).onfinish = () => {
    if (!wave.isConnected) return;
    wave.remove();
    onFinish?.();
  };
}

function addAmbientWave(required, previousSlot, staggerStart = false) {
  // Four height bands per side keep expanding waves from sharing a center.
  const free = slots.filter((slot) => !ambientWaves.has(slot) && slot !== previousSlot);
  const slot = free[Math.floor(Math.random() * free.length)];
  const x = `${27 + Math.random() * 46}%`;
  const y = `${8 + (slot % 4) * 23 + Math.random() * 15}%`;
  ambientWaves.add(slot);
  animateWaterWave(gutters[Math.floor(slot / 4)], x, y, () => {
    ambientWaves.delete(slot);
    if (required) {
      addAmbientWave(true, slot);
      ambientTarget = 4 + Math.floor(Math.random() * 3);
    }
    while (ambientWaves.size < ambientTarget) addAmbientWave(false, slot);
  }, staggerStart);
}

function updateWaves() {
  for (const layer of [...gutters, clickEffects]) {
    for (const animation of layer.getAnimations({ subtree: true })) {
      animation.onfinish = null;
      animation.cancel();
    }
    layer.replaceChildren();
  }
  ambientWaves.clear();
  if (!introVisible || document.hidden || reducedMotion.matches) return;

  ambientTarget = 4 + Math.floor(Math.random() * 3);
  while (ambientWaves.size < ambientTarget) addAmbientWave(ambientWaves.size < 4, undefined, true);
}

if ("animate" in Element.prototype) {
  document.addEventListener("pointerup", (event) => {
    if (!event.isPrimary || event.button !== 0 || reducedMotion.matches) return;

    const bounds = clickEffects.getBoundingClientRect();
    const { clientX, clientY } = event;
    if (clientY < bounds.top || clientY >= bounds.bottom) return;
    animateWaterWave(clickEffects, `${clientX - bounds.left}px`, `${clientY - bounds.top}px`);
  });

  reducedMotion.addEventListener("change", updateWaves);
  document.addEventListener("visibilitychange", updateWaves);
  updateWaves();
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    const visible = entry.isIntersecting;
    intro.classList.toggle("intro-offscreen", !visible);
    if (introVisible === visible) return;
    introVisible = visible;
    if ("animate" in Element.prototype) updateWaves();
  });
  observer.observe(intro);
}
