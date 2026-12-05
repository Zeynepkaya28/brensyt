// Ayıcığın sesi: tarayıcının konuşma motoruyla konuşur; konuşurken ağzı oynar. Sessiz modu kalıcıdır.
import { h } from "./dom.js";

const KEY = "brensyt.mute";
export const muted = () => localStorage.getItem(KEY) === "1";

const LANG_NAME = { tr: "Türkçe", en: "İngilizce", de: "Almanca", es: "İspanyolca", fr: "Fransızca", pt: "Portekizce", ru: "Rusça", zh: "Çince" };

// Sesler tarayıcıda geç yüklenir; hazır olana kadar bekler.
function loadVoices() {
  return new Promise((res) => {
    const now = speechSynthesis.getVoices();
    if (now.length) return res(now);
    const done = () => res(speechSynthesis.getVoices());
    speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1200);
  });
}

// En doğal sesi seç: "Natural"/"Online" nöral sesler, sonra yerel sesler; robotik/eSpeak sesler en sona.
function bestVoice(voices, langCode) {
  const full = langCode.toLowerCase(), prefix = full.slice(0, 2);
  const pool = voices.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(prefix));
  const score = (v) => (/natural|neural/i.test(v.name) ? 40 : 0) + (/online/i.test(v.name) ? 20 : 0)
    + (v.lang.toLowerCase().replace("_", "-") === full ? 10 : 0) + (v.localService ? 5 : 0) - (/espeak|compact/i.test(v.name) ? 50 : 0);
  return pool.sort((x, y) => score(y) - score(x))[0] || null;
}

function toast(msg) {
  document.querySelector(".bear-toast")?.remove();
  const t = h("div", { class: "bear-toast", role: "status" }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 4500);
}

export async function say(text, langCode = "tr-TR", bearEl = null) {
  if (muted() || !text || !("speechSynthesis" in window)) return false;
  const voice = bestVoice(await loadVoices(), langCode);
  if (!voice) {
    const code = langCode.slice(0, 2);
    toast(`Bu cihazda ${LANG_NAME[code] || "bu dil"} için ses yüklü değil. Windows Ayarlar → Zaman ve dil → Konuşma bölümünden ekleyebilirsin.`);
    return false;
  }
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 1;
  u.pitch = 1; // perde oynatmak bazı seslerde cızırtı yapıyordu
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
