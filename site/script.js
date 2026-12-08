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
const waveReach = 1.16;
let introVisible = true;

function animateWaterWave(layer, { x, y, limit, onFinish, staggerStart }) {
  const wave = document.createElement("div");
  wave.className = "water-wave";
  wave.style.left = x;
  wave.style.setProperty("--wave-y", y);
  wave.style.setProperty("--wave-size", (.82 + Math.random() * .43).toString());
  wave.style.setProperty("--wave-reach", waveReach);
  if (limit !== undefined) wave.style.setProperty("--wave-limit", `${limit}px`);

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
      { transform: `scale(${waveReach - index * .19})`, opacity: index === 2 && onFinish ? .065 : 0 },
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

function addAmbientWave(gutter, bandStart, staggerStart = false) {
  animateWaterWave(gutter, {
    x: `${36 + Math.random() * 28}%`,
    y: `${bandStart + Math.random() * 7}%`,
    staggerStart,
    onFinish: () => addAmbientWave(gutter, bandStart),
  });
}

function updateWaves() {
  for (const layer of [...gutters, clickEffects]) {
    for (const animation of layer.getAnimations({ subtree: true })) {
      animation.onfinish = null;
      animation.cancel();
    }
    layer.replaceChildren();
  }
  if (!introVisible || document.hidden || reducedMotion.matches) return;

  for (const gutter of gutters) {
    addAmbientWave(gutter, 24, true);
    addAmbientWave(gutter, 65, true);
  }
}

if ("animate" in Element.prototype) {
  document.addEventListener("pointerup", (event) => {
    if (!event.isPrimary || event.button !== 0 || reducedMotion.matches) return;

    const bounds = clickEffects.getBoundingClientRect();
    const y = event.clientY - bounds.top;
    if (y < 0 || y >= bounds.height) return;
    const clearance = Math.min(y, bounds.height - y);
    animateWaterWave(clickEffects, {
      x: `${event.clientX - bounds.left}px`,
      y: `${y}px`,
      limit: Math.max(0, (clearance - 2) * 2 / waveReach),
    });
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
