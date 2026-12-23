/** Marka, iletişim ve işletmeci bilgileri. Sitenin her yeri buradan okur. */
export const SITE_URL = "https://www.gokturklabs.tech";
export const BRAND = "Göktürk Labs";
export const EMAIL = "info@gokturklabs.tech";
export const DISCORD_INVITE = "https://dc.gg/gokturklabs";
export const DISCORD_DM = "https://discord.com/users/937079326149595147";
export const GITHUB = "https://github.com/semihr66";
export const STATUS_URL = "https://status.gokturklabs.tech";
export const UPDATED = { iso: "2026-12-23", text: "23 Aralık 2026" };

/**
 * CONTENT_REQUIRED: gerçek bilgi verilmeden doldurulmaz. `null` olan her alan sitede
 * görünür bir "CONTENT_REQUIRED" notu olarak çıkar; değer yazılınca not kaybolur.
 */
export const BUSINESS: Record<"operator" | "address" | "taxInfo" | "payment" | "refund" | "cancel" | "hostingRenewal", string | null> = {
  /** İşletmecinin adı soyadı ya da şirket unvanı (aynı zamanda KVKK veri sorumlusu). */
  operator: null,
  /** Tebligat / iletişim adresi. */
  address: null,
  /** Vergi dairesi ve numarası, varsa MERSİS. Yoksa "Şahıs, vergi kaydı yok" gibi gerçek durum. */
  taxInfo: null,
  /** Gerçekte kullanılan ödeme yöntemleri (eski metinlerde Shopier, Google Play ve havale birbiriyle çelişiyordu). */
  payment: null,
  /** İade koşulları: hukuki incelemeden geçmiş metin. */
  refund: null,
  /** Aylık aboneliğin iptal yöntemi ve dönem ortası iptalin sonucu. */
  cancel: null,
  /** Site barındırmasının ilk yıldan sonraki yıllık ücreti. */
  hostingRenewal: null,
};

export const REQUIRED_TEXT: Record<keyof typeof BUSINESS, string> = {
  operator: "işletmecinin gerçek adı ya da şirket unvanı",
  address: "iletişim / tebligat adresi",
  taxInfo: "vergi veya şirket kayıt bilgisi",
  payment: "kullanılan ödeme yöntemleri",
  refund: "hukuki incelemeden geçmiş iade koşulları",
  cancel: "abonelik iptal koşulları",
  hostingRenewal: "ilk yıldan sonraki barındırma ücreti",
};
