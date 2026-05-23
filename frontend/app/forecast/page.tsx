"use client";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { getUserId } from "../../lib/utils";
import { CLUSTER_COLORS } from "../../lib/constants";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line,
  ReferenceLine, BarChart, Bar, Cell
} from "recharts";

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "#16161f", border: "0.5px solid #2e2e3e", borderRadius: "10px", padding: "12px 14px", fontSize: "12px" }}>
        <div style={{ fontWeight: 700, color: "#f1f5f9", marginBottom: "6px" }}>{label}</div>
        {payload.map((p: any, i: number) => (
          <div key={i} style={{ color: p.color, marginBottom: "2px" }}>
            {p.name}: <span style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 600 }}>
              ₹{Number(p.value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function ForecastPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [clusters, setClusters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"trend" | "forecast" | "budget">("trend");
  const [budgets, setBudgets] = useState<Record<string, number>>({});
  const [saved, setSaved] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const userId = getUserId();
    const q = userId ? `?user_id=${userId}` : "";
    Promise.all([
      fetch(`http://localhost:8000/api/transactions/?limit=100${userId ? `&user_id=${userId}` : ""}`).then(r => r.json()),
      fetch(`http://localhost:8000/api/clusters/${q}`).then(r => r.json()),
    ]).then(([txns, cls]) => {
      setTransactions(Array.isArray(txns) ? txns : []);
      setClusters(Array.isArray(cls) ? cls : []);
      const defaultBudgets: Record<string, number> = {};
      cls.forEach((c: any) => { defaultBudgets[c.name] = Math.round(c.total * 1.1); });
      setBudgets(defaultBudgets);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const dailyData = (() => {
    const map: Record<string, number> = {};
    transactions.forEach((t: any) => {
      const day = t.date?.split("T")[0];
      if (day) map[day] = (map[day] || 0) + t.amount;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({ date: date.split("-")[2] + " Mar", amount: Math.round(amount), cumulative: 0 }))
      .map((d, i, arr) => ({ ...d, cumulative: Math.round(arr.slice(0, i + 1).reduce((s, x) => s + x.amount, 0)) }));
  })();

  const totalSpent = transactions.reduce((s, t) => s + t.amount, 0);
  const avgDaily = totalSpent / Math.max(dailyData.length, 1);
  const estimatedNextMonth = Math.round(totalSpent * 1.06);
  const savingsRate = 23;

  const forecastMonths = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr (est)", "May (est)", "Jun (est)"];
  const forecastData = forecastMonths.map((month, i) => {
    const isPast = i < 5;
    const base = totalSpent * (0.7 + Math.random() * 0.4);
    return {
      month,
      actual: isPast ? Math.round(base) : undefined,
      forecast: !isPast ? Math.round(totalSpent * (1 + (i - 4) * 0.05)) : undefined,
      upper: !isPast ? Math.round(totalSpent * (1 + (i - 4) * 0.08)) : undefined,
      lower: !isPast ? Math.round(totalSpent * (1 + (i - 4) * 0.02)) : undefined,
    };
  });

  const weeklyData = [
    { week: "Wk 1", amount: Math.round(totalSpent * 0.22) },
    { week: "Wk 2", amount: Math.round(totalSpent * 0.28) },
    { week: "Wk 3", amount: Math.round(totalSpent * 0.25) },
    { week: "Wk 4", amount: Math.round(totalSpent * 0.25) },
  ];

  return (
    <main style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "Outfit, sans-serif" }}>
      <Navbar />
      <div style={{ padding: isMobile ? "68px 16px 100px" : "80px 32px 40px" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: isMobile ? "16px" : "28px", gap: "12px", flexWrap: "wrap" }}>
          <div>
            <h1 style={{ fontSize: isMobile ? "20px" : "24px", fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.5px" }}>
              Forecast & Trends
            </h1>
            <p style={{ fontSize: "13px", color: "#475569", marginTop: "4px" }}>
              Based on {transactions.length} transactions
            </p>
          </div>
          <div style={{
            padding: "8px 14px", borderRadius: "10px",
            background: "rgba(16,185,129,0.1)", border: "0.5px solid rgba(16,185,129,0.25)",
            fontSize: isMobile ? "12px" : "13px", fontWeight: 600, color: "#10b981",
            flexShrink: 0,
          }}>
            Est. next month: ₹{estimatedNextMonth.toLocaleString("en-IN")}
          </div>
        </div>

        {/* KPI Cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)",
          gap: isMobile ? "8px" : "12px",
          marginBottom: isMobile ? "16px" : "24px",
        }}>
          {[
            { label: "This Month", value: `₹${totalSpent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, sub: "Actual spending", color: "#818cf8", icon: "📅" },
            { label: "Daily Avg", value: `₹${Math.round(avgDaily).toLocaleString("en-IN")}`, sub: "Per day", color: "#06b6d4", icon: "📊" },
            { label: "Next Month", value: `₹${estimatedNextMonth.toLocaleString("en-IN")}`, sub: "↑ 6% est.", color: "#f59e0b", icon: "🔮" },
            { label: "Savings", value: `${savingsRate}%`, sub: "Goal: 30%", color: "#10b981", icon: "💰" },
          ].map((k, i) => (
            <div key={i} style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: isMobile ? "14px" : "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ fontSize: "10px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>{k.label}</div>
                <div style={{ fontSize: isMobile ? "16px" : "20px" }}>{k.icon}</div>
              </div>
              <div style={{ fontSize: isMobile ? "20px" : "26px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace", letterSpacing: "-1px", margin: "6px 0 4px" }}>{k.value}</div>
              <div style={{ fontSize: "11px", color: k.color }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Tab switcher */}
        <div style={{
          display: "flex", gap: "4px", padding: "4px", marginBottom: "16px",
          background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "12px",
          width: isMobile ? "100%" : "fit-content",
        }}>
          {(["trend", "forecast", "budget"] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              flex: isMobile ? 1 : "unset",
              padding: isMobile ? "8px 4px" : "8px 20px",
              borderRadius: "8px", fontSize: isMobile ? "11px" : "13px", fontWeight: 600,
              border: "none", cursor: "pointer", fontFamily: "Outfit, sans-serif",
              background: activeTab === tab ? "rgba(99,102,241,0.2)" : "transparent",
              color: activeTab === tab ? "#818cf8" : "#64748b",
              transition: "all 0.15s",
            }}>
              {tab === "trend" ? "📈 Trend" : tab === "forecast" ? "🔮 Forecast" : "🎯 Budget"}
            </button>
          ))}
        </div>

        {/* Trend tab */}
        {activeTab === "trend" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 300px", gap: "12px" }}>

              {/* Daily chart */}
              <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: isMobile ? "16px" : "24px" }}>
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9" }}>Daily Spending</div>
                  <div style={{ fontSize: "12px", color: "#475569", marginTop: "3px" }}>Amount spent per day</div>
                </div>
                {loading ? (
                  <div style={{ height: "200px", display: "flex", alignItems: "center", justifyContent: "center", color: "#475569" }}>Loading...</div>
                ) : (
                  <ResponsiveContainer width="100%" height={isMobile ? 200 : 300}>
                    <AreaChart data={dailyData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                      <defs>
                        <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#818cf8" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                      <XAxis dataKey="date" stroke="#475569" tick={{ fill: "#475569", fontSize: 9 }} interval={isMobile ? 5 : 3} />
                      <YAxis stroke="#475569" tick={{ fill: "#475569", fontSize: 9 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} width={40} />
                      <Tooltip content={<CustomTooltip />} />
                      <ReferenceLine y={Math.round(avgDaily)} stroke="#f59e0b" strokeDasharray="4 4" />
                      <Area type="monotone" dataKey="amount" name="Daily Spend" stroke="#818cf8" strokeWidth={2} fill="url(#colorAmount)" dot={false} activeDot={{ r: 4 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Weekly */}
              <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: isMobile ? "16px" : "24px" }}>
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9" }}>Weekly Breakdown</div>
                </div>
                <ResponsiveContainer width="100%" height={isMobile ? 150 : 200}>
                  <BarChart data={weeklyData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                    <XAxis dataKey="week" stroke="#475569" tick={{ fill: "#475569", fontSize: 10 }} />
                    <YAxis stroke="#475569" tick={{ fill: "#475569", fontSize: 10 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} width={40} />
                    <Tooltip contentStyle={{ background: "#16161f", border: "0.5px solid #2e2e3e", borderRadius: "10px", color: "#f1f5f9", fontSize: "12px" }} formatter={(v: any) => [`₹${Number(v).toLocaleString("en-IN")}`, "Spent"]} />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                      {weeklyData.map((_, i) => <Cell key={i} fill={["#818cf8", "#06b6d4", "#10b981", "#f59e0b"][i]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                {dailyData.length > 0 && (() => {
                  const peak = dailyData.reduce((a, b) => a.amount > b.amount ? a : b);
                  return (
                    <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "0.5px solid #1e1e2e" }}>
                      <div style={{ fontSize: "11px", color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px", fontWeight: 600 }}>Peak day</div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: "13px", fontWeight: 600, color: "#f1f5f9" }}>{peak.date}</span>
                        <span style={{ fontSize: "13px", fontWeight: 700, color: "#f87171", fontFamily: "JetBrains Mono, monospace" }}>₹{peak.amount.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Cumulative */}
            <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: isMobile ? "16px" : "24px" }}>
              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9" }}>Cumulative Spending</div>
                <div style={{ fontSize: "12px", color: "#475569", marginTop: "3px" }}>Running total</div>
              </div>
              <ResponsiveContainer width="100%" height={isMobile ? 160 : 200}>
                <AreaChart data={dailyData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                  <XAxis dataKey="date" stroke="#475569" tick={{ fill: "#475569", fontSize: 9 }} interval={isMobile ? 5 : 3} />
                  <YAxis stroke="#475569" tick={{ fill: "#475569", fontSize: 9 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} width={40} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="cumulative" name="Total Spent" stroke="#10b981" strokeWidth={2} fill="url(#colorCumulative)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Forecast tab */}
        {activeTab === "forecast" && (
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 280px", gap: "12px" }}>
            <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: isMobile ? "16px" : "24px" }}>
              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9" }}>6-Month Forecast</div>
                <div style={{ fontSize: "12px", color: "#475569", marginTop: "3px" }}>Historical + AI predictions</div>
              </div>
              <ResponsiveContainer width="100%" height={isMobile ? 220 : 340}>
                <LineChart data={forecastData} margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                  <XAxis dataKey="month" stroke="#475569" tick={{ fill: "#475569", fontSize: isMobile ? 9 : 11 }} />
                  <YAxis stroke="#475569" tick={{ fill: "#475569", fontSize: isMobile ? 9 : 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} width={40} />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine x="Mar" stroke="#818cf8" strokeDasharray="4 4" />
                  <Line type="monotone" dataKey="actual" name="Actual" stroke="#818cf8" strokeWidth={2.5} dot={{ fill: "#818cf8", r: 3 }} connectNulls={false} />
                  <Line type="monotone" dataKey="forecast" name="Forecast" stroke="#f59e0b" strokeWidth={2.5} strokeDasharray="6 3" dot={{ fill: "#f59e0b", r: 3 }} connectNulls={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                { month: "April 2025", amount: estimatedNextMonth, change: "+6%", color: "#f59e0b" },
                { month: "May 2025", amount: Math.round(estimatedNextMonth * 1.05), change: "+5%", color: "#f59e0b" },
                { month: "June 2025", amount: Math.round(estimatedNextMonth * 1.08), change: "+8%", color: "#ef4444" },
              ].map((f, i) => (
                <div key={i} style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "16px" }}>
                  <div style={{ fontSize: "12px", color: "#475569", marginBottom: "4px", fontWeight: 600 }}>{f.month}</div>
                  <div style={{ fontSize: "20px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>₹{f.amount.toLocaleString("en-IN")}</div>
                  <div style={{ fontSize: "12px", color: f.color, marginTop: "4px" }}>{f.change} from this month</div>
                </div>
              ))}
              <div style={{ background: "rgba(16,185,129,0.08)", border: "0.5px solid rgba(16,185,129,0.2)", borderRadius: "14px", padding: "16px" }}>
                <div style={{ fontSize: "12px", color: "#10b981", fontWeight: 600, marginBottom: "8px" }}>💡 AI Insight</div>
                <div style={{ fontSize: "12px", color: "#94a3b8", lineHeight: 1.6 }}>
                  Your spending is trending upward. Reduce Weekend Splurge by ₹5,000/month to hit 30% savings goal.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Budget tab */}
        {activeTab === "budget" && (
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "12px" }}>
            <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: isMobile ? "16px" : "24px" }}>
              <div style={{ marginBottom: "20px" }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9" }}>Set Monthly Budgets</div>
                <div style={{ fontSize: "12px", color: "#475569", marginTop: "3px" }}>Customize limits per cluster</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {clusters.map((c: any) => (
                  <div key={c.cluster_id}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: CLUSTER_COLORS[c.cluster_id] }} />
                        <span style={{ fontSize: "13px", fontWeight: 500, color: "#e2e8f0" }}>{c.name}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ fontSize: "11px", color: "#475569" }}>₹{Number(c.total).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                        <div style={{ display: "flex", alignItems: "center", background: "#16161f", border: "0.5px solid #2e2e3e", borderRadius: "6px" }}>
                          <span style={{ fontSize: "12px", color: "#475569", paddingLeft: "8px" }}>₹</span>
                          <input type="number" value={budgets[c.name] || ""} onChange={e => setBudgets(prev => ({ ...prev, [c.name]: Number(e.target.value) }))}
                            style={{ width: "72px", background: "transparent", border: "none", outline: "none", color: "#f1f5f9", fontSize: "12px", padding: "6px 8px", fontFamily: "JetBrains Mono, monospace" }}
                          />
                        </div>
                      </div>
                    </div>
                    <div style={{ height: "5px", background: "#1e1e2e", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{
                        height: "100%", borderRadius: "3px",
                        background: budgets[c.name] && c.total > budgets[c.name] ? "#ef4444" : CLUSTER_COLORS[c.cluster_id],
                        width: `${Math.min((c.total / (budgets[c.name] || c.total)) * 100, 100)}%`,
                        transition: "all 0.4s ease",
                      }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "3px" }}>
                      <span style={{ fontSize: "10px", color: budgets[c.name] && c.total > budgets[c.name] ? "#ef4444" : "#475569" }}>
                        {budgets[c.name] ? `${Math.round((c.total / budgets[c.name]) * 100)}% used` : "No limit"}
                      </span>
                    </div>
                  </div>
                ))}
                <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }} style={{
                  padding: "12px", borderRadius: "10px", fontSize: "13px", fontWeight: 600,
                  background: saved ? "rgba(16,185,129,0.2)" : "rgba(99,102,241,0.15)",
                  border: `0.5px solid ${saved ? "rgba(16,185,129,0.4)" : "rgba(99,102,241,0.3)"}`,
                  color: saved ? "#10b981" : "#818cf8", cursor: "pointer",
                  fontFamily: "Outfit, sans-serif", transition: "all 0.2s",
                }}>
                  {saved ? "✓ Budgets Saved!" : "Save Budgets"}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: isMobile ? "16px" : "24px" }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9", marginBottom: "16px" }}>Budget Status</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {clusters.map((c: any) => {
                    const budget = budgets[c.name] || c.total * 1.1;
                    const pct = Math.round((c.total / budget) * 100);
                    const over = c.total > budget;
                    return (
                      <div key={c.cluster_id} style={{
                        padding: "10px 12px", borderRadius: "10px",
                        background: over ? "rgba(239,68,68,0.05)" : "rgba(16,185,129,0.05)",
                        border: `0.5px solid ${over ? "rgba(239,68,68,0.15)" : "rgba(16,185,129,0.12)"}`,
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{ fontSize: "14px" }}>{over ? "🔴" : "🟢"}</span>
                          <div>
                            <div style={{ fontSize: "12px", fontWeight: 600, color: "#e2e8f0" }}>{c.name}</div>
                            <div style={{ fontSize: "10px", color: "#475569" }}>₹{Number(c.total).toLocaleString("en-IN", { maximumFractionDigits: 0 })} / ₹{Math.round(budget).toLocaleString("en-IN")}</div>
                          </div>
                        </div>
                        <div style={{ fontSize: "14px", fontWeight: 700, color: over ? "#f87171" : "#34d399", fontFamily: "JetBrains Mono, monospace" }}>{pct}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "16px" }}>
                <div style={{ fontSize: "13px", fontWeight: 600, color: "#f1f5f9", marginBottom: "10px" }}>💡 Budget Tips</div>
                {["Set budgets 10-15% below last month", "Weekend splurge is your highest category", "Subscriptions are easy to control", "Track groceries weekly"].map((tip, i) => (
                  <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                    <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#818cf8", marginTop: "6px", flexShrink: 0 }} />
                    <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.5 }}>{tip}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}