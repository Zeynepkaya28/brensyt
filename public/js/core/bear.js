// Ayıcığın sesi: tarayıcının konuşma motoruyla konuşur; konuşurken ağzı oynar. Sessiz modu kalıcıdır.
import { h } from "./dom.js";

const KEY = "brensyt.mute";
export const muted = () => localStorage.getItem(KEY) === "1";

// Cinsiyetsiz, yumuşak bir ses seçimi için tr-TR sesi; yoksa tarayıcının varsayılanı.
export function say(text, langCode = "tr-TR", bearEl = null) {
  if (muted() || !text || !("speechSynthesis" in window)) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = langCode;
  u.rate = 1;
  u.pitch = 1.1; // yüksek perde boğuk/cızırtılı çıkıyordu; hafif tatlı yeter
  // Dile uyan bir ses varsa açıkça seç (bazı tarayıcılar yalnızca lang ile doğru sesi bulamaz).
  const prefix = langCode.slice(0, 2).toLowerCase();
  const voices = speechSynthesis.getVoices();
  const voice = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase())
    || voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (voice) u.voice = voice;
  const on = () => bearEl?.classList.add("talk");
  const off = () => bearEl?.classList.remove("talk");
  u.onstart = on;
  u.onend = off;
  u.onerror = off;
  // Chrome, cancel() hemen ardından gelen speak() çağrısını bazen yutar; kısa bekleyip konuş.
  speechSynthesis.cancel();
  setTimeout(() => { speechSynthesis.resume(); speechSynthesis.speak(u); }, 80);
  return true;
}

export const shush = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };

// Sesli konuşmayı açıp kapatan düğme.
export function muteButton() {
  const btn = h("button", { class: "chip-btn mute-btn", type: "button" });
  const draw = () => {
    btn.textContent = muted() ? "🔇" : "🔊";
    btn.title = muted() ? "Ayıcığın sesini aç" : "Ayıcığı sustur";
    btn.setAttribute("aria-label", btn.title);
  };
  btn.onclick = () => {
    localStorage.setItem(KEY, muted() ? "0" : "1");
    if (muted()) shush(); else say("Merhaba! Ben Brensyt.", "tr-TR");
    draw();
  };
  draw();
  return btn;
}

// Ayıcığa tıklayınca söylediği sözler.
const LINES = [
  "Merhaba! Ben Brensyt. Bugün birlikte kelime avına çıkıyoruz.",
  "Bal yemeyi çok severim ama kelime öğrenmeyi daha çok!",
  "Kelimesi kelimesine değil, anlamıyla çeviririz. Tavuk gibi çevirmek yok!",
  "Bugünkü kartları bitirirsen serin uzar, ben de çok mutlu olurum.",
  "Yanlış yapmaktan korkma. Ben de bazen homurdanırım ama pes etmem.",
  "Sınav yaklaşıyor mu? Tekrar köşesine uğramayı unutma!",
];
let n = 0;
export function chatty(bearEl, lines = LINES) {
  bearEl.classList.add("clickable");
  bearEl.setAttribute("role", "button");
  bearEl.setAttribute("tabindex", "0");
  bearEl.setAttribute("aria-label", "Ayıcıkla konuş");
  const go = () => { const line = lines[n++ % lines.length]; say(line, "tr-TR", bearEl); return line; };
  bearEl.addEventListener("click", go);
  bearEl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  return bearEl;
}
