const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getUserId(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/user_id=([^;]+)/);
  return match ? match[1] : null;
}

export async function getClusters(): Promise<any[]> {
  try {
    const userId = getUserId();
    const url = userId
      ? `${BASE}/api/clusters/?user_id=${userId}`
      : `${BASE}/api/clusters/`;
    const res = await fetch(url, { cache: "no-store" });
    return res.json();
  } catch { return []; }
}

export async function getTransactions(limit = 50): Promise<any[]> {
  try {
    const userId = getUserId();
    const url = userId
      ? `${BASE}/api/transactions/?limit=${limit}&user_id=${userId}`
      : `${BASE}/api/transactions/?limit=${limit}`;
    const res = await fetch(url, { cache: "no-store" });
    return res.json();
  } catch { return []; }
}

export async function getAnomalies(): Promise<any[]> {
  try {
    const userId = getUserId();
    const url = userId
      ? `${BASE}/api/anomalies/?user_id=${userId}`
      : `${BASE}/api/anomalies/`;
    const res = await fetch(url, { cache: "no-store" });
    return res.json();
  } catch { return []; }
}