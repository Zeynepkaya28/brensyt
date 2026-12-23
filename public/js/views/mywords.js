// Listem: kullanıcının kendi eklediği kelimeler. Günlük kartlarda önce bunlar gelir.
import { put, h } from "../core/dom.js";
import { state } from "../core/store.js";
import { addCustomWord, removeCustomWord } from "../core/daily.js";
import { ding, growl } from "../core/audio.js";

export function mywords(box, lang) {
  const word = h("input", { type: "text", maxLength: 60, required: true, "aria-label": `${lang.name} kelime`, placeholder: `${lang.name} kelime` });
  const meaning = h("input", { type: "text", maxLength: 120, required: true, "aria-label": "Anlamı", placeholder: lang.code === "tr" ? "İngilizce anlamı" : "Türkçe anlamı" });
  const out = h("p", { class: "note", role: "status" });
  const list = h("ul", { class: "my-words" });
  function draw() {
    const mine = state().custom?.[lang.code] || [];
    put(list, mine.length ? mine.map((x) => h("li", {}, h("b", {}, x.w), h("span", {}, x.m),
      h("button", { class: "x", type: "button", title: "Sil", onclick: () => { removeCustomWord(lang.code, x.w); draw(); } }, "×")))
      : h("li", { class: "muted" }, "Henüz kelime eklemedin."));
  }
  put(box, h("p", { class: "muted" }, "Derste ya da dizide gördüğün kelimeyi ekle. Yeni kartlarda önce senin kelimelerin gelir."),
    h("form", { class: "row-left", onsubmit: (e) => {
      e.preventDefault();
      const w = word.value.trim(), m = meaning.value.trim();
      if (!w || !m) return;
      const added = addCustomWord(lang.code, w, m);
      out.className = "note " + (added ? "good" : "bad");
      out.textContent = added ? `“${w}” eklendi.` : "Bu kelime destede zaten var.";
      if (added) { ding(); word.value = meaning.value = ""; word.focus(); draw(); } else growl();
    } }, word, meaning, h("button", { class: "btn" }, "Ekle")), out, list);
  draw();
}
