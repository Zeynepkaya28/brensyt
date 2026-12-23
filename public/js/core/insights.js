// Zayıf konu analizi: hata defterindeki kelimeleri konulara ayırır ve en çok takılınan konuyu bulur.
import { categoryOf, CATEGORIES } from "../langs/categories.js";
import { hardWords } from "./daily.js";

export function weakArea(lang) {
  const by = {};
  for (const { word, count } of hardWords(lang)) {
    const id = categoryOf(word, lang);
    by[id] ??= { id, mistakes: 0, words: [] };
    by[id].mistakes += count;
    by[id].words.push(word);
  }
  const top = Object.values(by).sort((a, b) => b.mistakes - a.mistakes || b.words.length - a.words.length)[0];
  if (!top) return null;
  const cat = CATEGORIES.find((c) => c.id === top.id);
  return { ...top, name: cat?.name || "Diğer", icon: cat?.icon || "📦" };
}
