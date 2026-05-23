export function getUserId(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/user_id=([^;]+)/);
  return match ? match[1] : null;
}

export function formatCurrency(amount: number): string {
  return `₹${Number(amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export function getCurrentMonth(): string {
  return new Date().toLocaleString("en-IN", { month: "long", year: "numeric" });
}

export function getMerchantIcon(merchant: string): string {
  const icons: Record<string, string> = {
    Swiggy: "🍱", Zomato: "🍱", Amazon: "🛒", Flipkart: "🛒",
    Netflix: "📺", Spotify: "🎵", Hotstar: "📺",
    Uber: "🚗", PhonePe: "💸", BookMyShow: "🎬",
    BigBasket: "🥦", Blinkit: "⚡", Myntra: "👗",
    DMart: "🏪",
  };
  for (const key of Object.keys(icons)) {
    if (merchant?.toLowerCase().includes(key.toLowerCase())) return icons[key];
  }
  return "💳";
}