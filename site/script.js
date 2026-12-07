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

const clickEffects = document.querySelector(".click-effects");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const edgeWaves = [...document.querySelectorAll(".edge-ripple-source > span")].map((ring) => ({
  ring,
  timer: null,
  animation: null,
}));

document.addEventListener("pointerup", (event) => {
  if (!event.isPrimary || event.button !== 0 || reducedMotion.matches) return;

  const ripple = document.createElement("span");
  ripple.className = "click-ripple";
  ripple.style.left = `${event.clientX}px`;
  ripple.style.top = `${event.clientY}px`;
  ripple.style.setProperty("--ripple-size", `${5.5 + Math.random() * 2}rem`);
  ripple.style.setProperty("--ripple-duration", `${1.02 + Math.random() * .36}s`);
  ripple.append(document.createElement("span"));
  ripple.addEventListener("animationend", (animation) => {
    if (animation.animationName === "ripple-fade") ripple.remove();
  });
  clickEffects.append(ripple);
});

function scheduleEdgeWave(wave, delay) {
  if (document.hidden || reducedMotion.matches) return;

  wave.timer = window.setTimeout(() => {
    const scale = .72 + Math.random() * .52;
    const duration = 5500 + Math.random() * 3500;
    wave.animation = wave.ring.animate([
      { transform: "scale(.14)", opacity: 0 },
      { opacity: .32, offset: .18 },
      { transform: `scale(${scale})`, opacity: 0 },
    ], { duration, easing: "ease-out" });
    wave.animation.onfinish = () => scheduleEdgeWave(wave, 1900 + Math.random() * 4900);
  }, delay);
}

function refreshEdgeWaves() {
  if (!Element.prototype.animate) return;

  for (const wave of edgeWaves) {
    window.clearTimeout(wave.timer);
    wave.animation?.cancel();
    scheduleEdgeWave(wave, 200 + Math.random() * 4100);
  }
}

reducedMotion.addEventListener("change", () => {
  clickEffects.replaceChildren();
  refreshEdgeWaves();
});
document.addEventListener("visibilitychange", refreshEdgeWaves);
refreshEdgeWaves();

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    entry.target.classList.toggle("intro-offscreen", !entry.isIntersecting);
  });
  observer.observe(document.querySelector(".intro"));
}
