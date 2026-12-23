// Haftalık lig: hafta pazartesi başlar; puan, o hafta öğrenilen kelime sayısıdır.
import { state, dayKey } from "./store.js";

export function weekStart(weeksAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - weeksAgo * 7);
  return dayKey(d);
}

// learned: { dil: [{ w, d }] } — bu haftanın pazartesisinden beri öğrenilenler.
export function weekWords(learned = state().learned) {
  const from = weekStart();
  return Object.values(learned || {}).reduce((n, list) => n + list.filter((x) => x.d >= from).length, 0);
}
