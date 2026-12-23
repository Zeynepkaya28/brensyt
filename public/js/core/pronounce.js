// Telaffuz puanı: konuşma tanımanın duyduğu metin hedef kelimeye ne kadar benziyor?
// Ses dalgasını incelemez; puan "tarayıcı seni ne kadar doğru anladı" ölçüsüdür.
import { normalize } from "./daily.js";

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = keep;
    }
  }
  return row[b.length];
}

const similarity = (a, b) => (a && b ? 1 - distance(a, b) / Math.max(a.length, b.length) : 0);

// heard: tanıyıcının tahminleri (en olası önce). Alt sıradaki tahmin biraz daha az puan alır.
export function score(target, heard) {
  const t = normalize(target);
  const best = heard.reduce((max, text, rank) => {
    const said = normalize(text);
    // Cümle içinde söylendiyse kelime kelime de bak.
    const sim = Math.max(similarity(said, t), ...said.split(" ").map((w) => similarity(w, t)));
    return Math.max(max, sim * (1 - Math.min(rank, 3) * 0.1));
  }, 0);
  return Math.round(best * 100);
}
