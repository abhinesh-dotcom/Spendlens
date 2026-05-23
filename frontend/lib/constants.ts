export const CLUSTER_COLORS: Record<number, string> = {
  0: "#f59e0b",
  1: "#818cf8",
  2: "#10b981",
  3: "#06b6d4",
  4: "#64748b",
};

export const CLUSTER_ICONS: Record<string, string> = {
  "Weekend splurge": "🎉",
  "Subscriptions": "📺",
  "Groceries & essentials": "🥦",
  "Work lunches": "🍱",
  "Misc": "💳",
};

export const MERCHANT_ICONS: Record<string, string> = {
  Swiggy: "🍱", Zomato: "🍱", Amazon: "🛒", Flipkart: "🛒",
  Netflix: "📺", Spotify: "🎵", Hotstar: "📺",
  Uber: "🚗", PhonePe: "💸", BookMyShow: "🎬",
  BigBasket: "🥦", Blinkit: "⚡", Myntra: "👗",
  DMart: "🏪", default: "💳",
};

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";