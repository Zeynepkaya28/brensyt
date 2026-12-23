// Düello: aynı cihazda sırayla ya da internetten davet koduyla. İki taraf da aynı soruları cevaplar.
import { put, h, shuffle, confetti } from "../core/dom.js";
import { teddy } from "../core/teddy.js";
import { state, save, addHistory } from "../core/store.js";
import { deckWords } from "../core/daily.js";
import { ding, growl, fanfare } from "../core/audio.js";
import { cloudEnabled, duelRpc } from "../core/cloud.js";
import { LANGS } from "../langs/index.js";

const ROUNDS = 6, SECONDS = 8;
const ERRORS = {
  not_installed: "İnternetten düello henüz kurulmadı (supabase/league-and-duel.sql çalıştırılmalı).",
  not_found: "Bu kodla bir düello bulunamadı ya da iki koltuk da dolu.",
  limit: "Bugünlük yeterince düello açtın. Yarın yine dene.",
  offline: "Sunucuya ulaşamadım.",
};

export function renderDuel(box, ctx) {
  const lang = ctx.lang;
  let timer = null;

  function makeQuestions() {
    const deck = deckWords(lang.code);
    return shuffle(deck).slice(0, ROUNDS).map((w) => ({
      prompt: w.w, answer: w.m[0],
      options: shuffle([w.m[0], ...shuffle(deck.filter((x) => x.m[0] !== w.m[0])).slice(0, 3).map((x) => x.m[0])]),
    }));
  }

  // Bir oyuncunun turu; bitince toplam puanı onDone'a verir.
  function play(name, questions, onDone) {
    let score = 0;
    const ask = (i) => {
      if (i >= questions.length) return onDone(score);
      const q = questions[i];
      let left = SECONDS * 10, locked = false;
      const fill = h("i", { style: { width: "100%" } });
      const done = (ok) => {
        clearInterval(timer);
        if (ok) { score += 10 + Math.round(left / 10); ding(); } else growl();
        timer = setTimeout(() => ask(i + 1), ok ? 450 : 1000);
      };
      put(box, h("p", { class: "phase" }, `${name} · soru ${i + 1}/${questions.length} · ${score} puan`),
        h("div", { class: "bar" }, fill), h("h2", { class: "q-prompt" }, q.prompt),
        h("div", { class: "options" }, q.options.map((opt) => h("button", { class: "option", onclick: (e) => {
          if (locked) return;
          locked = true;
          const ok = opt === q.answer;
          e.currentTarget.classList.add(ok ? "right" : "wrong");
          done(ok);
        } }, opt))));
      timer = setInterval(() => {
        left--;
        fill.style.width = (left / (SECONDS * 10)) * 100 + "%";
        if (left <= 0 && !locked) { locked = true; done(false); }
      }, 100);
    };
    ask(0);
  }

  function result(names, scores, langCode) {
    const tie = scores[0] === scores[1], winner = scores[0] > scores[1] ? 0 : 1;
    fanfare();
    confetti();
    addHistory({ type: "duel", lang: langCode, topic: tie ? "Berabere" : `${names[winner]} kazandı`, correct: scores[0], total: scores[1] });
    put(box, h("div", { class: "done-box" }, teddy("jump"), h("h2", {}, tie ? "Berabere!" : `${names[winner]} kazandı! 🏆`),
      h("div", { class: "duel-score" }, names.map((n, p) => h("div", { class: !tie && p === winner ? "win" : "" }, h("span", {}, n), h("b", {}, String(scores[p]))))),
      h("button", { class: "btn", onclick: intro }, "Yeni düello")));
  }

  // ---- Aynı cihazda ----
  function local(names) {
    const questions = makeQuestions(), scores = [0, 0];
    const turn = (player) => put(box, h("div", { class: "done-box" }, teddy("wave"), h("h2", {}, `Sıra ${names[player]}'de`),
      player === 1 && h("p", {}, `${names[0]}: ${scores[0]} puan. Geçebilecek misin?`),
      h("p", { class: "muted" }, player === 1 ? `${names[0]} ekrana bakmasın!` : "Hazır olunca başla."),
      h("button", { class: "btn", onclick: () => play(names[player], questions, (score) => {
        scores[player] = score;
        if (player === 0) turn(1); else result(names, scores, lang.code);
      }) }, "Hazırım")));
    turn(0);
  }

  // ---- İnternetten ----
  // Sunucudan gelen düello durumuna göre: oyna, rakibi bekle ya da sonucu göster.
  function open(duel) {
    const mine = duel.role === "host" ? duel.host_score : duel.guest_score;
    const myName = duel.role === "host" ? duel.host_name : duel.guest_name;
    if (mine === null) {
      return put(box, h("div", { class: "done-box" }, teddy("wave"), h("h2", {}, `Düello ${duel.code}`),
        h("p", {}, `${LANGS[duel.lang]?.name || duel.lang} · ${duel.questions.length} soru.`,
          duel.role === "host" ? " Bu kodu arkadaşına gönder; o istediği zaman oynayabilir." : ` ${duel.host_name} seni bekliyor.`),
        h("button", { class: "btn", onclick: () => play(myName, duel.questions, async (score) => {
          try { open(await duelRpc("finish_duel", { p_code: duel.code, p_score: score })); }
          catch (err) { fail(err); }
        }) }, "Başla")));
    }
    if (duel.host_score !== null && duel.guest_score !== null) {
      return result([duel.host_name, duel.guest_name], [duel.host_score, duel.guest_score], duel.lang);
    }
    put(box, h("div", { class: "done-box" }, teddy("walk"), h("h2", {}, `Puanın: ${mine}`),
      h("p", {}, "Rakibin henüz oynamadı. Sonuca bakmak için aşağıdaki koda dokun."),
      h("p", { class: "duel-code" }, duel.code),
      h("button", { class: "btn", onclick: intro }, "Geri dön")));
  }

  function remember(code) {
    const s = state();
    s.duels = [code, ...(s.duels || []).filter((c) => c !== code)].slice(0, 5);
    save();
  }

  const fail = (err) => put(box, h("div", { class: "done-box" },
    h("p", { class: "note bad" }, ERRORS[err.message] || "Bir şeyler ters gitti. Tekrar dener misin?"),
    h("button", { class: "btn", onclick: intro }, "Geri dön")));

  async function remote(fn, args) {
    put(box, h("div", { class: "done-box" }, teddy("walk"), h("h2", {}, "Bağlanıyorum…")));
    try {
      const duel = await duelRpc(fn, args);
      remember(duel.code);
      open(duel);
    } catch (err) { fail(err); }
  }

  function intro() {
    const a = h("input", { type: "text", maxLength: 16, value: ctx.user.name.slice(0, 16), "aria-label": "1. oyuncu" });
    const b = h("input", { type: "text", maxLength: 16, placeholder: "Arkadaşının adı", "aria-label": "2. oyuncu" });
    const code = h("input", { type: "text", maxLength: 8, placeholder: "Davet kodu", "aria-label": "Davet kodu" });
    const me = () => a.value.trim() || "Oyuncu";
    const recent = state().duels || [];
    put(box, h("div", { class: "done-box" }, h("span", { class: "chicken" }, "⚔️"), h("h2", {}, "Kelime düellosu"),
      h("p", {}, `İki kişi aynı ${ROUNDS} ${lang.name} kelimeyi cevaplar. Her soru ${SECONDS} saniye; doğru cevap 10 puan, hız bonusu ayrıca.`),
      h("div", { class: "plan-form" }, h("label", { class: "field" }, h("span", {}, "1. oyuncu"), a), h("label", { class: "field" }, h("span", {}, "2. oyuncu"), b)),
      h("button", { class: "btn", onclick: () => local([me(), b.value.trim() || "2. oyuncu"]) }, "Aynı cihazda başla"),
      cloudEnabled() && h("h3", {}, "İnternetten"),
      cloudEnabled() && h("div", { class: "row-center" },
        h("button", { class: "btn ghost", onclick: () => remote("create_duel", { p_lang: lang.code, p_name: me(), p_questions: makeQuestions() }) }, "Davet kodu oluştur"),
        h("form", { class: "row-center", onsubmit: (e) => { e.preventDefault(); if (code.value.trim()) remote("join_duel", { p_code: code.value.trim(), p_name: me() }); } },
          code, h("button", { class: "btn ghost" }, "Katıl"))),
      cloudEnabled() && recent.length > 0 && h("div", { class: "row-center" }, h("small", { class: "muted" }, "Son düelloların:"),
        recent.map((c) => h("button", { class: "chip-btn", onclick: () => remote("join_duel", { p_code: c, p_name: me() }) }, c)))));
  }

  intro();
  return () => { clearInterval(timer); clearTimeout(timer); };
}
