// Cümle kurma pratiği: öğrenilen bir kelimeyle cümle yaz; Brensyt düzeltir ve daha doğal halini gösterir.
import { put, h, shuffle, speak } from "../core/dom.js";
import { state, save, addHistory } from "../core/store.js";
import { deckWords, learnedWords, normalize } from "../core/daily.js";
import { askBrensyt, aiOff, AI_ERRORS } from "../core/ai.js";
import { ding, growl } from "../core/audio.js";

// Çekim eklerine hoşgörülü: kelimenin kökü cümlede geçiyor mu?
function uses(sentence, word) {
  const s = normalize(sentence), w = normalize(word);
  const stem = w.length > 4 ? w.slice(0, w.length - 2) : w;
  return s.includes(stem);
}

export function sentences(box, lang) {
  const s = state();
  const learned = learnedWords(lang.code);
  const pool = shuffle(learned.length ? learned : deckWords(lang.code).slice(0, 40));
  let i = 0;

  function draw() {
    const word = pool[i % pool.length];
    let rewarded = false;
    const input = h("textarea", { rows: 3, maxLength: 300, "aria-label": "Cümlen", placeholder: `“${word.w}” geçen bir ${lang.name} cümle yaz…` });
    const note = h("p", { class: "note", role: "status" });
    const out = h("div", { class: "plan-ai" });
    const send = h("button", { class: "btn", onclick: async () => {
      const text = input.value.trim();
      if (text.length < 2 || normalize(text) === normalize(word.w)) { note.className = "note bad"; note.textContent = "Kelimeyi bir cümle içinde kullan."; return; }
      if (!uses(text, word.w)) { growl(); note.className = "note bad"; note.textContent = `Cümlede “${word.w}” geçmiyor.`; return; }
      ding();
      note.className = "note good";
      note.textContent = "Kelimeyi kullandın!";
      if (!rewarded) { rewarded = true; s.xp += 3; save(); }
      if (aiOff()) {
        note.textContent = "Kelimeyi doğru kullandın! +3 bal";
        addHistory({ type: "sentence", lang: lang.code, level: s.level, topic: word.w });
        return;
      }
      send.disabled = true;
      out.className = "plan-ai show";
      out.textContent = "Brensyt okuyor…";
      try {
        await askBrensyt({ lang: lang.code, level: s.level, mode: "writing", topic: "Cümle kurma", search: false,
          messages: [{ role: "user", content: `Hedef kelime: ${word.w} (${word.m.join(", ")})\nKurduğum cümle: ${text}\n\nKısa cevap ver: düzeltilmiş hali, daha doğal söylenişi ve Türkçesi.` }] },
          (t) => (out.textContent = t));
        note.textContent = "";
        addHistory({ type: "sentence", lang: lang.code, level: s.level, topic: word.w });
      } catch (err) {
        note.textContent = "Kelimeyi kullandın, tamam. Düzeltme şu an alınamadı.";
        out.textContent = AI_ERRORS[err.message] || AI_ERRORS.failed;
      }
      send.disabled = false;
    } }, "Kontrol et");

    put(box, h("div", { class: "writing" },
      h("p", { class: "muted" }, learned.length ? "Öğrendiğin kelimelerden biri:" : "Henüz kart bitirmedin; destenin başından bir kelime:"),
      h("h2", {}, word.w, " ", lang.speech && h("button", { class: "round", type: "button", title: "Dinle", onclick: () => speak(word.w, lang.speech) }, "🔊")),
      h("p", { class: "muted" }, word.m.join(", ")),
      word.ex && h("p", { class: "card-ex" }, "Örnek: ", h("b", {}, word.ex)),
      input,
      h("div", { class: "row-left" }, send, h("button", { class: "btn ghost", onclick: () => { i++; draw(); } }, "Başka kelime")),
      note, out));
  }
  draw();
}
