// Açık / koyu tema. Seçim bu cihazda saklanır; kayıt yoksa cihazın tercihine uyulur.
import { h } from "./dom.js";

const KEY = "brensyt:theme";
const root = document.documentElement;

function saved() { try { return localStorage.getItem(KEY); } catch { return null; } }

export function initTheme() {
  root.dataset.theme = saved() || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

// Temayı değiştiren düğme (koyuyken ☀️, açıkken 🌙 gösterir).
export function themeButton(cls = "chip-btn") {
  const icon = () => (root.dataset.theme === "dark" ? "☀️" : "🌙");
  const label = () => (root.dataset.theme === "dark" ? "Açık temaya geç" : "Koyu temaya geç");
  const btn = h("button", { class: cls, type: "button", title: label(), "aria-label": label(), onclick: () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(KEY, root.dataset.theme); } catch { /* kaydedilemezse yalnızca bu oturumda geçerli */ }
    btn.textContent = icon();
    btn.title = label();
    btn.setAttribute("aria-label", label());
  } }, icon());
  return btn;
}
