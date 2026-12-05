// Herkese açık ayarlar. Buradaki anahtar "publishable" (yayınlanabilir) anahtardır; veriyi korumak için
// Supabase tablolarındaki satır güvenliği (RLS) kuralları vardır. Gizli anahtarlar buraya yazılmaz.
window.BRENSYT = {
  supabaseUrl: "https://xlvsptlpzwffnsqdgvqj.supabase.co",
  supabaseKey: "sb_publishable_5IAif0zfSFvZNuGVIgNbEA_SF_mvJS4",
  // İsteğe bağlı zorlama. Boş bırakılabilir: Supabase'de Google sağlayıcısı açılınca düğme kendiliğinden çalışır.
  googleLogin: false,
};
