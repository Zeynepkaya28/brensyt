// Oyunlar: kelime sıralama, dinle-yaz, boşluk doldurma ve eşleştirme. Hiçbiri yapay zekâ gerektirmez.
import { put, h, shuffle, confetti } from "../core/dom.js";
import { state, save } from "../core/store.js";
import { deckWords, learnedWords, normalize } from "../core/daily.js";
import { say } from "../core/bear.js";
import { ding, growl, pop } from "../core/audio.js";

// Yeterince kelime öğrenildiyse onlar, yoksa destenin başı kullanılır.
function pool(lang, filter = () => true, min = 8) {
  const learned = learnedWords(lang.code).filter(filter);
  return shuffle(learned.length >= min ? learned : deckWords(lang.code).filter(filter).slice(0, 60));
}
function reward(points) { state().xp += points; save(); }
const note = () => h("p", { class: "note", role: "status" });
const tell = (el, ok, text) => { el.className = "note " + (ok ? "good" : "bad"); el.textContent = text; ok ? ding() : growl(); };
const empty = (box, text) => { put(box, h("p", { class: "muted" }, text)); };

function scramble(box, lang) {
  const split = (t) => (lang.code === "zh" ? Array.from(t.replace(/[。！？，、\s]/g, "")) : t.trim().split(/\s+/));
  const list = pool(lang, (w) => w.ex && split(w.ex).length >= 3 && split(w.ex).length <= 14, 5);
  if (!list.length) return empty(box, "Bu dilde henüz sıralanacak cümle yok.");
  let i = 0;
  function draw() {
    const word = list[i % list.length], answer = split(word.ex), picked = [];
    let mixed = shuffle(answer.map((t, id) => ({ t, id })));
    if (mixed.map((x) => x.t).join(" ") === answer.join(" ")) mixed = mixed.reverse();
    const line = h("div", { class: "tiles answer" }), bank = h("div", { class: "tiles" }), out = note();
    let done = false;
    function paint() {
      const tile = (x, onclick) => h("button", { class: "tile", type: "button", onclick: () => { if (done) return; pop(); onclick(); paint(); } }, x.t);
      put(line, picked.map((x) => tile(x, () => picked.splice(picked.indexOf(x), 1))));
      put(bank, mixed.filter((x) => !picked.includes(x)).map((x) => tile(x, () => picked.push(x))));
      if (picked.length !== answer.length) return;
      if (picked.map((x) => x.t).join(" ") === answer.join(" ")) { done = true; reward(3); tell(out, true, "Doğru sıra! +3 bal"); }
      else tell(out, false, "Sıra tam değil; bir parçaya dokunup geri al.");
    }
    put(box, h("p", { class: "muted" }, "Parçalara sırayla dokunup cümleyi kur:"),
      word.exTr && h("p", {}, h("b", {}, word.exTr)), line, bank, out,
      h("button", { class: "btn ghost", onclick: () => { i++; draw(); } }, "Sonraki cümle"));
    paint();
  }
  draw();
}

function dictation(box, lang) {
  if (!lang.speech) return empty(box, "Bu dilde sesli okuma yok, bu oyun kapalı.");
  const list = pool(lang);
  let i = 0;
  function draw() {
    const word = list[i % list.length];
    let done = false;
    const input = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", "aria-label": "Duyduğun kelime", placeholder: "Duyduğun kelimeyi yaz…" });
    const out = note();
    const hear = () => say(word.w, lang.speech);
    put(box, h("p", { class: "muted" }, "Dinle ve duyduğunu yaz. Ses gelmiyorsa cihazında bu dilin sesi yüklü olmayabilir."),
      h("button", { class: "round big", type: "button", title: "Dinle", onclick: hear }, "🔊"),
      h("form", { class: "row-left", onsubmit: (e) => {
        e.preventDefault();
        if (!input.value.trim()) return;
        const ok = normalize(input.value) === normalize(word.w);
        if (ok && !done) { done = true; reward(3); }
        tell(out, ok, ok ? `Doğru! ${word.w} = ${word.m.join(", ")}` : "Olmadı, bir daha dinle.");
      } }, input, h("button", { class: "btn" }, "Kontrol et")), out,
      h("div", { class: "row-left" },
        h("button", { class: "btn ghost small", onclick: () => { done = true; out.className = "note"; out.textContent = `${word.w} = ${word.m.join(", ")}`; } }, "Cevabı göster"),
        h("button", { class: "btn ghost small", onclick: () => { i++; draw(); hear(); } }, "Sonraki")));
  }
  draw();
}

function cloze(box, lang) {
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = (w) => (lang.code === "zh" ? new RegExp(esc(w), "u") : new RegExp(`(?<![\\p{L}])${esc(w)}(?![\\p{L}])`, "iu"));
  const fits = (w) => w.ex && pattern(w.w).test(w.ex);
  const list = pool(lang, fits, 5);
  const all = deckWords(lang.code).map((w) => w.w);
  if (!list.length || all.length < 4) return empty(box, "Bu dilde henüz boşluk doldurma cümlesi yok.");
  let i = 0;
  function draw() {
    const word = list[i % list.length];
    const options = shuffle([word.w, ...shuffle(all.filter((w) => w !== word.w)).slice(0, 3)]);
    const out = note();
    let done = false;
    put(box, h("p", { class: "muted" }, "Boşluğa hangi kelime gelir?"),
      h("h2", {}, word.ex.replace(pattern(word.w), "_____")),
      word.exTr && h("p", { class: "muted" }, word.exTr),
      h("div", { class: "options" }, options.map((opt) => h("button", { class: "option", onclick: (e) => {
        if (done) return;
        done = true;
        const ok = opt === word.w;
        e.currentTarget.classList.add(ok ? "right" : "wrong");
        if (ok) reward(2);
        tell(out, ok, ok ? "Doğru! +2 bal" : `Doğrusu: ${word.w}`);
      } }, opt))), out,
      h("button", { class: "btn ghost", onclick: () => { i++; draw(); } }, "Sonraki"));
  }
  draw();
}

function match(box, lang) {
  let timer = null;
  function draw() {
    clearInterval(timer);
    const seen = new Set(), pairs = [];
    for (const w of pool(lang)) {
      if (pairs.length < 6 && !seen.has(w.m[0])) { seen.add(w.m[0]); pairs.push(w); }
    }
    const tiles = shuffle(pairs.flatMap((w, id) => [{ id, side: "w", text: w.w }, { id, side: "m", text: w.m[0] }]));
    let open = null, left = pairs.length, start = 0;
    const clock = h("strong", {}, "0 sn"), out = note();
    const best = state().matchBest?.[lang.code];
    const grid = h("div", { class: "match" }, tiles.map((t) => h("button", { class: "tile", type: "button", onclick: (e) => {
      const el = e.currentTarget;
      if (el.disabled || open?.el === el) return;
      pop();
      if (!start) { start = Date.now(); timer = setInterval(() => (clock.textContent = `${Math.round((Date.now() - start) / 1000)} sn`), 500); }
      if (!open) { open = { t, el }; el.classList.add("on"); return; }
      const first = open;
      open = null;
      first.el.classList.remove("on");
      if (first.t.id !== t.id || first.t.side === t.side) { growl(); return; }
      ding();
      for (const x of [first.el, el]) { x.disabled = true; x.classList.add("done"); }
      if (--left) return;
      clearInterval(timer);
      const s = state(), secs = Math.max(1, Math.round((Date.now() - start) / 1000));
      s.matchBest ??= {};
      const record = !s.matchBest[lang.code] || secs < s.matchBest[lang.code];
      if (record) s.matchBest[lang.code] = secs;
      reward(10);
      confetti(40);
      tell(out, true, `${secs} saniyede bitirdin! +10 bal${record ? " · Yeni rekor!" : ""}`);
    } }, t.text)));
    put(box, h("p", { class: "muted" }, "Kelimeyi anlamıyla eşleştir. Süre: ", clock, best ? ` · Rekorun: ${best} sn` : ""), grid, out,
      h("button", { class: "btn ghost", onclick: draw }, "Yeniden karıştır"));
  }
  draw();
  return () => clearInterval(timer);
}

export function renderGames(root, ctx) {
  const lang = ctx.lang;
  const box = h("div", { class: "game" });
  const pages = [["Kelime sırala", scramble], ["Dinle ve yaz", dictation], ["Boşluk doldur", cloze], ["Eşleştir", match]];
  let leave = null;
  const tabs = h("div", { class: "tabs" }, pages.map(([name, play], i) => h("button", { class: i === 0 ? "on" : "", onclick: (e) => {
    tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === e.currentTarget));
    leave?.();
    leave = play(box, lang) || null;
  } }, name)));
  root.append(h("h1", {}, "Oyunlar"), h("p", { class: "lead" }, `${lang.flag} ${lang.name}: oynayarak tekrar et.`), tabs, box);
  scramble(box, lang);
  return () => leave?.();
}
