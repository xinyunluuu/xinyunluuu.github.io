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
const edgeWaves = [...document.querySelectorAll(".edge-ripple-bank")].flatMap((bank) =>
  [...bank.children].map((source, lane) => ({ source, lane, animations: [] })),
);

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

function startEdgeWave(wave, initial = false) {
  for (const animation of wave.animations) {
    animation.onfinish = null;
    animation.cancel();
  }
  wave.animations = [];
  if (document.hidden || reducedMotion.matches) return;

  const { source, lane } = wave;
  source.style.left = `${27 + Math.random() * 46}%`;
  source.style.top = `${(lane === 0 ? 14 : 60) + Math.random() * 24}%`;
  source.style.setProperty("--wave-size", (.82 + Math.random() * .43).toString());

  const duration = 5500 + Math.random() * 3500;
  const phase = initial ? Math.random() * duration * .38 : 0;
  wave.animations = [...source.children].map((ring, index) => {
    const animation = ring.animate([
      { transform: `scale(${.27 - index * .08})`, opacity: .63 - index * .08 },
      { opacity: .72 - index * .08, offset: .2 },
      { opacity: .44 - index * .06, offset: .74 },
      { opacity: .22 - index * .025, offset: .97 },
      { transform: `scale(${1.16 - index * .19})`, opacity: 0 },
    ], {
      duration,
      delay: index * 140,
      easing: "linear",
      fill: "forwards",
    });
    animation.currentTime = phase;
    return animation;
  });
  wave.animations.at(-1).onfinish = () => startEdgeWave(wave);
}

function refreshEdgeWaves() {
  if (!Element.prototype.animate) return;

  for (const wave of edgeWaves) startEdgeWave(wave, true);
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
