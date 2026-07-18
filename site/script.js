const root = document.documentElement;
const languageToggle = document.querySelector("#language-toggle");
const themeToggle = document.querySelector("#theme-toggle");
const menuToggle = document.querySelector("#menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");

const savedTheme = localStorage.getItem("xinyun-theme");
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
root.dataset.theme = savedTheme || preferredTheme;

const setThemeLabel = () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
};

setThemeLabel();

themeToggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("xinyun-theme", root.dataset.theme);
  setThemeLabel();
});

languageToggle.addEventListener("click", () => {
  const nextLanguage = root.dataset.language === "en" ? "zh" : "en";
  root.dataset.language = nextLanguage;
  root.lang = nextLanguage === "zh" ? "zh-CN" : "en";
  languageToggle.textContent = nextLanguage === "en" ? "中文" : "EN";
  document.title = nextLanguage === "en"
    ? "Xinyun Lu — Reliable AI & Optimization"
    : "卢欣芸 — 可靠 AI 与运筹优化";
});

const closeMenu = () => {
  menuToggle.setAttribute("aria-expanded", "false");
  mobileNav.hidden = true;
};

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  mobileNav.hidden = isOpen;
});

mobileNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const reveals = document.querySelectorAll(".reveal");

if (reducedMotion || !("IntersectionObserver" in window)) {
  reveals.forEach((element) => element.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = entry.target.dataset.delay || "0";
        entry.target.style.transitionDelay = `${delay}ms`;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 },
  );
  reveals.forEach((element) => observer.observe(element));
}

document.querySelector("#year").textContent = new Date().getFullYear();
