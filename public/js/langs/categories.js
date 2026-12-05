// Kelime kategorileri. Anahtar, kelimenin Türkçe karşılığının ilk biçimidir
// (Türkçe modülünde kelimenin kendisi). Yeni kelime eklerken ilgili listeye aynı yazımla ekleyin.
export const CATEGORIES = [
  { id: "people", icon: "👪", name: "İnsanlar ve aile" },
  { id: "body", icon: "💪", name: "Vücut ve sağlık" },
  { id: "food", icon: "🍎", name: "Yiyecek ve içecek" },
  { id: "home", icon: "🏠", name: "Ev ve eşyalar" },
  { id: "places", icon: "🗺️", name: "Yerler ve ulaşım" },
  { id: "nature", icon: "🌳", name: "Doğa ve hayvanlar" },
  { id: "time", icon: "⏰", name: "Zaman ve günler" },
  { id: "numbers", icon: "🎨", name: "Renkler ve sayılar" },
  { id: "verbs", icon: "🏃", name: "Fiiller" },
  { id: "adjectives", icon: "✨", name: "Sıfatlar" },
  { id: "phrases", icon: "💬", name: "Soru, selam ve bağlaçlar" },
  { id: "work", icon: "💼", name: "Okul, iş ve eğlence" },
  { id: "academic", icon: "🎓", name: "Akademik (YDS/YDT)" },
  { id: "mine", icon: "📝", name: "Kendi kelimelerim" },
  { id: "other", icon: "📦", name: "Diğer" },
];

const LISTS = {
  people: "adam,kadın,anne,baba,erkek kardeş,kız kardeş,kız çocuğu,erkek çocuğu,arkadaş,aile,çocuk,öğretmen,öğrenci,doktor",
  body: "kalp,baş,el,göz,yüz,kulak,burun,ağız,diş,ayak,kan,saç,parmak,sağlık,hasta,ağrı",
  food: "su,süt,çay,kahve,şeker,tuz,et,meyve,ekmek,elma,yumurta,peynir,pirinç,sebze,kahvaltı,öğle yemeği,akşam yemeği,bal,tavuk,çorba,tatlı,aç,balık",
  home: "ev,masa,sandalye,kapı,oda,yatak,pencere,anahtar,telefon,bilgisayar,çanta,kalem,kağıt,ayakkabı,kıyafet,ışık,bahçe,kitap",
  places: "okul,şehir,sokak,yol,araba,köprü,müze,hastane,dükkan,restoran,otel,havaalanı,istasyon,tren,uçak,bilet,harita,ülke,dünya",
  nature: "deniz,dağ,ağaç,çiçek,güneş,yağmur,kar,rüzgar,bulut,gökyüzü,yıldız,nehir,göl,orman,ateş,toprak,hava durumu,hayvan,kuş,at,inek,koyun,aslan,ayı,köpek,kedi",
  time: "zaman,gün,gece,bugün,yarın,yıl,hafta,saat,sabah,akşam,dün,şimdi,sonra,önce,her zaman,asla,bazen,erken,geç,hafta sonu,pazartesi,salı,çarşamba,perşembe,cuma,cumartesi,pazar,tatil",
  numbers: "kırmızı,mavi,yeşil,sarı,siyah,beyaz,bir,iki,üç,dört,beş,altı,yedi,sekiz,dokuz,on,sayı",
  verbs: "yemek,içmek,gitmek,gelmek,konuşmak,öğrenmek,görmek,bilmek,istemek,vermek,almak,yapmak,yazmak,okumak,uyumak,sevmek,satın almak,çalışmak,koşmak,oturmak,ayakta durmak,açmak,kapatmak,başlamak,bitirmek,aramak,düşünmek,anlamak,hatırlamak,unutmak,yardım etmek,sormak,ağlamak,gülmek,şarkı söylemek,dans etmek,oynamak,yüzmek,uçmak,pişirmek,yıkamak,ziyaret etmek,seyahat etmek,kullanmak,satmak,yaşamak,ölmek,kazanmak,kaybetmek",
  adjectives: "güzel,büyük,küçük,mutlu,iyi,kötü,yeni,eski,sıcak,soğuk,kolay,zor,hızlı,yavaş,güçlü,zayıf,genç,zengin,fakir,temiz,kirli,dolu,boş,uzun,kısa,yüksek,alçak,doğru,yanlış,yorgun,meşgul,hazır,aynı,farklı,önemli",
  phrases: "ne,kim,nerede,ne zaman,neden,nasıl,evet,hayır,çok,biraz,burada,orada,merhaba,hoşça kal,iyi geceler,hoş geldin,affedersiniz,lütfen,teşekkürler,belki,soru,cevap,ve,ama,veya,çünkü,için,hepsi,bazı,daha fazla,daha az,yarım",
  work: "iş,para,isim,dil,ders,sınav,kelime,cümle,ofis,maaş,toplantı,fikir,hikaye,müzik,film,futbol,oyun,fotoğraf,hediye,haber,mektup,hayat,aşk",
};

const MAP = {};
for (const [id, list] of Object.entries(LISTS)) for (const key of list.split(",")) MAP[key.trim()] = id;

// "ay" hem ay (gökyüzü) hem ay (takvim) anlamına geldiği için kelimeye bakılarak ayrılır.
const MOON = new Set(["ay", "moon", "Mond", "luna", "lune", "lua", "heyv", "луна", "月亮"]);

export function categoryOf(word, langCode) {
  if (word.level === "Benim") return "mine";
  const key = langCode === "tr" ? word.w : word.m[0];
  if (key === "ay") return MOON.has(word.w) ? "nature" : "time";
  if (MAP[key]) return MAP[key];
  return langCode === "en" && (word.level === "B2" || word.level === "C1") ? "academic" : "other";
}
