"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { getUserId } from "../../lib/utils";

const EXPENSE_CATEGORIES = [
  "Food & Dining", "Shopping", "Entertainment",
  "Transport", "Groceries", "Subscriptions",
  "Health", "Education", "Travel", "Other"
];

const INCOME_CATEGORIES = [
  "Salary", "Freelance", "Business", "Investment Returns",
  "Rental Income", "Gift", "Bonus", "Side Income", "Other"
];

const INCOME_SOURCES = [
  { name: "Salary", icon: "💼", amount: "50000" },
  { name: "Freelance", icon: "💻", amount: "15000" },
  { name: "Business", icon: "🏢", amount: "25000" },
  { name: "Investment", icon: "📈", amount: "5000" },
];

const EXPENSE_MERCHANTS = [
  { name: "Swiggy", amount: "340" },
  { name: "Zomato", amount: "280" },
  { name: "Amazon", amount: "1299" },
  { name: "Netflix", amount: "649" },
  { name: "Spotify", amount: "119" },
  { name: "Uber", amount: "180" },
  { name: "DMart", amount: "850" },
  { name: "BigBasket", amount: "1200" },
];

export default function AddTransactionPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<"expense" | "income" | "csv">("expense");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvResult, setCsvResult] = useState<any>(null);

  const handleSubmit = async () => {
    if (!merchant.trim()) { setError("Please enter a description"); return; }
    if (!amount || isNaN(Number(amount))) { setError("Please enter a valid amount"); return; }
    if (!date) { setError("Please select a date"); return; }

    setLoading(true);
    setError("");

    try {
      const userId = getUserId();
      const url = `http://localhost:8000/api/transactions/${userId ? `?user_id=${userId}` : ""}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          merchant: merchant.trim(),
          amount: parseFloat(amount),
          category: category || null,
          transaction_type: tab === "income" ? "income" : "expense",
        }),
      });

      if (!res.ok) throw new Error("Failed to add");

      setSuccess(`✅ ${tab === "income" ? "Income" : "Expense"} added — ${merchant} ₹${amount}`);
      setMerchant("");
      setAmount("");
      setCategory("");
      setTimeout(() => setSuccess(""), 3000);
    } catch (e: any) {
      setError(e.message);
    }
    setLoading(false);
  };

  const handleCSVUpload = async () => {
    if (!csvFile) { setError("Please select a CSV file"); return; }
    setLoading(true); setError(""); setCsvResult(null);
    try {
      const userId = getUserId();
      const formData = new FormData();
      formData.append("file", csvFile);
      const url = `http://localhost:8000/api/transactions/upload-csv${userId ? `?user_id=${userId}` : ""}`;
      const res = await fetch(url, { method: "POST", body: formData });
      const data = await res.json();
      setCsvResult(data);
    } catch (e: any) {
      setError(e.message);
    }
    setLoading(false);
  };

  const isIncome = tab === "income";

  return (
    <main style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "Outfit, sans-serif" }}>
      <Navbar />
      <div style={{ padding: "80px 32px 40px", maxWidth: "680px", margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
          <button onClick={() => router.push("/transactions")} style={{
            background: "transparent", border: "0.5px solid #1e1e2e",
            borderRadius: "8px", padding: "6px 12px", color: "#64748b",
            fontSize: "12px", cursor: "pointer", fontFamily: "Outfit, sans-serif",
          }}>
            ← Back
          </button>
          <div>
            <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.5px" }}>
              Add Transaction
            </h1>
            <p style={{ fontSize: "13px", color: "#475569", marginTop: "2px" }}>
              Track your income and expenses
            </p>
          </div>
        </div>

        {/* Type selector */}
        <div style={{
          display: "flex", gap: "4px", padding: "4px", marginBottom: "20px",
          background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "12px",
        }}>
          {([
            { key: "expense", label: "💸 Expense", color: "#ef4444" },
            { key: "income", label: "💰 Income", color: "#10b981" },
            { key: "csv", label: "📁 CSV Upload", color: "#818cf8" },
          ] as const).map(t => (
            <button key={t.key} onClick={() => { setTab(t.key); setError(""); setSuccess(""); }} style={{
              flex: 1, padding: "10px 8px", borderRadius: "8px",
              fontSize: "13px", fontWeight: 600, border: "none",
              cursor: "pointer", fontFamily: "Outfit, sans-serif",
              background: tab === t.key ? `${t.color}18` : "transparent",
              color: tab === t.key ? t.color : "#64748b",
              transition: "all 0.15s",
            }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Expense / Income form */}
        {tab !== "csv" && (
          <div>
            {/* Amount card — big and prominent */}
            <div style={{
              background: isIncome ? "rgba(16,185,129,0.06)" : "rgba(239,68,68,0.06)",
              border: `0.5px solid ${isIncome ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)"}`,
              borderRadius: "16px", padding: "24px", marginBottom: "16px",
              textAlign: "center",
            }}>
              <div style={{ fontSize: "12px", fontWeight: 600, color: isIncome ? "#10b981" : "#ef4444", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "12px" }}>
                {isIncome ? "💰 Income Amount" : "💸 Expense Amount"}
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                <span style={{ fontSize: "28px", fontWeight: 700, color: isIncome ? "#10b981" : "#ef4444" }}>₹</span>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0"
                  style={{
                    background: "transparent", border: "none", outline: "none",
                    fontSize: "48px", fontWeight: 800, color: "#f1f5f9",
                    fontFamily: "JetBrains Mono, monospace", letterSpacing: "-2px",
                    width: "200px", textAlign: "center",
                  }}
                />
              </div>
            </div>

            <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "16px", padding: "24px", marginBottom: "14px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

                {/* Description */}
                <div>
                  <label style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {isIncome ? "Source / Description" : "Merchant / Description"}
                  </label>
                  <input
                    value={merchant}
                    onChange={e => setMerchant(e.target.value)}
                    placeholder={isIncome ? "e.g. Company Salary, Client Payment..." : "e.g. Swiggy, Amazon, Zomato..."}
                    style={{
                      width: "100%", background: "#16161f", border: "0.5px solid #2e2e3e",
                      borderRadius: "10px", padding: "12px 14px", color: "#f1f5f9",
                      fontSize: "14px", outline: "none", fontFamily: "Outfit, sans-serif",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                {/* Date */}
                <div>
                  <label style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    style={{
                      width: "100%", background: "#16161f", border: "0.5px solid #2e2e3e",
                      borderRadius: "10px", padding: "12px 14px", color: "#f1f5f9",
                      fontSize: "13px", outline: "none", fontFamily: "Outfit, sans-serif",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                {/* Category */}
                <div>
                  <label style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Category (optional)
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    style={{
                      width: "100%", background: "#16161f", border: "0.5px solid #2e2e3e",
                      borderRadius: "10px", padding: "12px 14px",
                      color: category ? "#f1f5f9" : "#64748b",
                      fontSize: "13px", outline: "none", fontFamily: "Outfit, sans-serif",
                      boxSizing: "border-box", cursor: "pointer",
                    }}
                  >
                    <option value="">Select category...</option>
                    {(isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(c => (
                      <option key={c} value={c} style={{ background: "#111118" }}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Error / Success */}
                {error && (
                  <div style={{ padding: "10px 14px", borderRadius: "8px", background: "rgba(239,68,68,0.08)", border: "0.5px solid rgba(239,68,68,0.2)", fontSize: "13px", color: "#f87171" }}>
                    ⚠️ {error}
                  </div>
                )}
                {success && (
                  <div style={{ padding: "10px 14px", borderRadius: "8px", background: "rgba(16,185,129,0.08)", border: "0.5px solid rgba(16,185,129,0.2)", fontSize: "13px", color: "#34d399" }}>
                    {success}
                  </div>
                )}

                {/* Submit */}
                <button onClick={handleSubmit} disabled={loading} style={{
                  width: "100%", padding: "14px", borderRadius: "10px", fontSize: "14px",
                  fontWeight: 700, border: "none", cursor: loading ? "not-allowed" : "pointer",
                  background: loading ? "#1e1e2e" : isIncome ? "linear-gradient(135deg, #10b981, #06b6d4)" : "linear-gradient(135deg, #6366f1, #818cf8)",
                  color: loading ? "#475569" : "#fff",
                  fontFamily: "Outfit, sans-serif", transition: "all 0.2s",
                  boxShadow: loading ? "none" : isIncome ? "0 4px 20px rgba(16,185,129,0.3)" : "0 4px 20px rgba(99,102,241,0.3)",
                }}>
                  {loading ? "Adding..." : isIncome ? "Add Income +" : "Add Expense →"}
                </button>
              </div>
            </div>

            {/* Quick add chips */}
            <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "18px" }}>
              <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>
                ⚡ Quick Add
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {(isIncome ? INCOME_SOURCES : EXPENSE_MERCHANTS).map((item: any) => (
                  <button key={item.name} onClick={() => { setMerchant(item.name); setAmount(item.amount); }}
                    style={{
                      padding: "6px 14px", borderRadius: "20px", fontSize: "12px",
                      fontWeight: 500, border: `0.5px solid ${isIncome ? "rgba(16,185,129,0.2)" : "#2e2e3e"}`,
                      background: isIncome ? "rgba(16,185,129,0.06)" : "transparent",
                      color: isIncome ? "#10b981" : "#64748b",
                      cursor: "pointer", fontFamily: "Outfit, sans-serif",
                      transition: "all 0.15s",
                    }}>
                    {item.icon && <span style={{ marginRight: "4px" }}>{item.icon}</span>}
                    {item.name} · ₹{Number(item.amount).toLocaleString("en-IN")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CSV Upload */}
        {tab === "csv" && (
          <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "16px", padding: "28px" }}>
            <div style={{ background: "#16161f", border: "0.5px solid #2e2e3e", borderRadius: "10px", padding: "16px", marginBottom: "20px" }}>
              <div style={{ fontSize: "12px", fontWeight: 600, color: "#818cf8", marginBottom: "8px" }}>📋 CSV Format</div>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: "11px", color: "#64748b", lineHeight: 1.8 }}>
                date, merchant, amount, type<br />
                2025-03-01, Salary, 50000, income<br />
                2025-03-02, Swiggy, 340, expense<br />
                2025-03-03, Netflix, 649, expense
              </div>
            </div>

            <div onClick={() => fileRef.current?.click()} style={{
              border: `2px dashed ${csvFile ? "#6366f1" : "#2e2e3e"}`,
              borderRadius: "12px", padding: "40px 20px",
              textAlign: "center", cursor: "pointer",
              background: csvFile ? "rgba(99,102,241,0.05)" : "transparent",
              marginBottom: "16px",
            }}>
              <div style={{ fontSize: "32px", marginBottom: "10px" }}>{csvFile ? "✅" : "📁"}</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: csvFile ? "#818cf8" : "#64748b", marginBottom: "4px" }}>
                {csvFile ? csvFile.name : "Click to select CSV file"}
              </div>
              <div style={{ fontSize: "12px", color: "#475569" }}>
                {csvFile ? `${(csvFile.size / 1024).toFixed(1)} KB` : "Supports any bank CSV format"}
              </div>
              <input ref={fileRef} type="file" accept=".csv" style={{ display: "none" }}
                onChange={e => { setCsvFile(e.target.files?.[0] || null); setCsvResult(null); }} />
            </div>

            {csvResult && (
              <div style={{
                padding: "14px", borderRadius: "10px", marginBottom: "16px",
                background: csvResult.added > 0 ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.08)",
                border: `0.5px solid ${csvResult.added > 0 ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)"}`,
              }}>
                <div style={{ fontSize: "13px", fontWeight: 600, color: csvResult.added > 0 ? "#34d399" : "#f87171" }}>
                  {csvResult.added > 0 ? `✅ Imported ${csvResult.added} transactions!` : "❌ No transactions imported"}
                </div>
              </div>
            )}

            {error && (
              <div style={{ padding: "10px 14px", borderRadius: "8px", background: "rgba(239,68,68,0.08)", border: "0.5px solid rgba(239,68,68,0.2)", fontSize: "13px", color: "#f87171", marginBottom: "16px" }}>
                ⚠️ {error}
              </div>
            )}

            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={handleCSVUpload} disabled={loading || !csvFile} style={{
                flex: 1, padding: "13px", borderRadius: "10px", fontSize: "14px",
                fontWeight: 700, border: "none",
                cursor: loading || !csvFile ? "not-allowed" : "pointer",
                background: loading || !csvFile ? "#1e1e2e" : "linear-gradient(135deg, #6366f1, #818cf8)",
                color: loading || !csvFile ? "#475569" : "#fff",
                fontFamily: "Outfit, sans-serif",
              }}>
                {loading ? "Uploading..." : "Import CSV →"}
              </button>
              {csvResult?.added > 0 && (
                <button onClick={() => router.push("/dashboard")} style={{
                  padding: "13px 20px", borderRadius: "10px", fontSize: "14px",
                  fontWeight: 600, border: "0.5px solid rgba(16,185,129,0.3)",
                  cursor: "pointer", background: "rgba(16,185,129,0.1)",
                  color: "#34d399", fontFamily: "Outfit, sans-serif",
                }}>
                  Dashboard
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}