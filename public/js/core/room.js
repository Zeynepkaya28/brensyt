// Ayıcığın odası: bal puanıyla eşya alınır. Ayrıca paylaşılabilir başarı kartı.
import { put, h, confetti } from "./dom.js";
import { teddy, trackEyes } from "./teddy.js";
import { state, save } from "./store.js";
import { currentStreak } from "./daily.js";
import { ding, growl } from "./audio.js";

const ITEMS = [
  { id: "plant", name: "Saksı", icon: "🪴", price: 80, at: { left: "4%", bottom: "8%" } },
  { id: "ball", name: "Top", icon: "⚽", price: 60, at: { left: "28%", bottom: "4%" } },
  { id: "picture", name: "Tablo", icon: "🖼️", price: 90, at: { left: "20%", top: "10%" } },
  { id: "lamp", name: "Lamba", icon: "🪔", price: 120, at: { right: "24%", bottom: "26%" } },
  { id: "books", name: "Kitaplar", icon: "📚", price: 150, at: { right: "6%", bottom: "30%" } },
  { id: "window", name: "Pencere", icon: "🪟", price: 180, at: { right: "14%", top: "8%" } },
  { id: "bed", name: "Yatak", icon: "🛏️", price: 200, at: { right: "3%", bottom: "4%" } },
  { id: "clock", name: "Saat", icon: "🕰️", price: 140, at: { left: "46%", top: "6%" } },
];

export function room(onSpend) {
  const s = state();
  s.room ??= [];
  const scene = h("div", { class: "room" }), shop = h("div", { class: "shelf-items" }), note = h("p", { class: "note", role: "status" });
  const bear = h("div", { class: "room-bear" }, trackEyes(teddy("wave")));
  function draw() {
    put(scene, ITEMS.filter((x) => s.room.includes(x.id)).map((x) => h("span", { class: "room-item", title: x.name, style: x.at }, x.icon)), bear);
    put(shop, ITEMS.map((x) => {
      const owned = s.room.includes(x.id);
      return h("button", { class: "item" + (owned ? " on" : " locked"), type: "button", disabled: owned, onclick: () => {
        if (s.xp < x.price) { growl(); note.className = "note bad"; note.textContent = `${x.name} için ${x.price - s.xp} bal puanı daha gerekiyor.`; return; }
        s.xp -= x.price; s.room.push(x.id); save(); ding(); confetti(30);
        note.className = "note good"; note.textContent = `${x.name} odaya yerleşti!`;
        draw(); onSpend?.();
      } }, h("span", { class: "item-icon" }, x.icon), h("span", {}, x.name), h("small", {}, owned ? "Odada" : `🍯 ${x.price}`));
    }));
  }
  draw();
  return h("section", { class: "room-box" }, h("h2", {}, "Ayıcığın odası"), scene, shop, note);
}

export function shareCard(name) {
  return h("button", { class: "btn ghost", type: "button", onclick: () => {
    const s = state();
    const total = Object.values(s.learned).reduce((n, l) => n + l.length, 0);
    const c = h("canvas", { width: 1080, height: 1080 }), g = c.getContext("2d");
    g.fillStyle = "#fbf3e4"; g.fillRect(0, 0, 1080, 1080);
    g.fillStyle = "#d62828"; g.fillRect(0, 0, 1080, 28); g.fillRect(0, 1052, 1080, 28);
    g.textAlign = "center"; g.fillStyle = "#3b2a1e";
    const line = (text, y, size) => { g.font = `700 ${size}px Georgia, serif`; g.fillText(text, 540, y, 980); };
    line("🧸", 290, 220);
    line(name, 430, 64);
    line(`🔥 ${currentStreak()} günlük seri`, 590, 80);
    line(`📚 ${total} kelime öğrendim`, 720, 80);
    line(`🏅 En uzun seri: ${s.bestStreak} gün`, 830, 48);
    line("Brensyt ile dil öğreniyorum", 970, 46);
    const a = h("a", { href: c.toDataURL("image/png"), download: "brensyt-basari.png" });
    a.click();
  } }, "📸 Başarı kartını indir");
}
