"use client";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { getUserId } from "../../lib/utils";
import { CLUSTER_COLORS, CLUSTER_ICONS } from "../../lib/constants";
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
  BarChart, Bar, RadarChart, Radar,
  PolarGrid, PolarAngleAxis
} from "recharts";

function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div style={{ background: "#16161f", border: "0.5px solid #2e2e3e", borderRadius: "10px", padding: "12px 14px", fontSize: "12px" }}>
        <div style={{ fontWeight: 700, color: "#f1f5f9", marginBottom: "6px" }}>{d.merchant}</div>
        <div style={{ color: "#64748b" }}>Amount: <span style={{ color: "#818cf8", fontFamily: "JetBrains Mono, monospace" }}>₹{Number(d.amount).toLocaleString("en-IN")}</span></div>
        <div style={{ color: "#64748b" }}>Date: <span style={{ color: "#94a3b8" }}>{d.date?.split("T")[0]}</span></div>
        <div style={{ color: "#64748b" }}>Cluster: <span style={{ color: CLUSTER_COLORS[d.cluster_id] }}>{d.cluster_name}</span></div>
      </div>
    );
  }
  return null;
}

export default function ClustersPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [clusters, setClusters] = useState<any[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"scatter" | "bar" | "radar">("scatter");
  const [isMobile, setIsMobile] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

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
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const scatterData = transactions.map((t: any, i: number) => {
    const dateStr = t.date?.split("T")[0];
    const dateObj = dateStr ? new Date(dateStr) : null;
    const day = dateObj && !isNaN(dateObj.getTime()) ? dateObj.getDate() : i + 1;
    return { ...t, x: day, y: Number(t.amount) || 0, amount: Number(t.amount) || 0, cluster_id: Number(t.cluster_id) };
  });

  const selectedCluster = clusters.find(c => Number(c.cluster_id) === Number(selected));
  const selectedTxns = selected !== null ? transactions.filter(t => Number(t.cluster_id) === Number(selected)) : [];
  const totalSpent = clusters.reduce((s, c) => s + c.total, 0);

  const barData = clusters.map(c => ({
    name: c.name?.split(" ")[0] || c.name,
    total: Math.round(c.total),
    count: c.count,
    cluster_id: c.cluster_id,
  }));

  const radarData = clusters.map(c => ({
    subject: c.name?.split(" ")[0] || c.name,
    value: Math.round((c.total / totalSpent) * 100),
  }));

  const handleClusterClick = (cId: number) => {
    setSelected(selected === cId ? null : cId);
    if (isMobile) setShowDetail(selected !== cId);
  };

  return (
    <main style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "Outfit, sans-serif" }}>
      <Navbar />

      {/* Mobile detail overlay */}
      {isMobile && showDetail && selected !== null && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 45,
          background: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)",
        }} onClick={() => setShowDetail(false)}>
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0,
            background: "#111118", borderRadius: "20px 20px 0 0",
            border: "0.5px solid #1e1e2e", padding: "20px 20px 40px",
            maxHeight: "70vh", overflowY: "auto",
          }} onClick={e => e.stopPropagation()}>
            <div style={{ width: "40px", height: "4px", borderRadius: "2px", background: "#2e2e3e", margin: "0 auto 20px" }} />
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
              <div style={{ fontSize: "24px" }}>{CLUSTER_ICONS[selectedCluster?.name] || "💳"}</div>
              <div>
                <div style={{ fontSize: "16px", fontWeight: 700, color: "#f1f5f9" }}>{selectedCluster?.name}</div>
                <div style={{ fontSize: "12px", color: CLUSTER_COLORS[selected] }}>{selectedCluster?.count} transactions</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "16px" }}>
              <div style={{ background: "#16161f", borderRadius: "10px", padding: "12px" }}>
                <div style={{ fontSize: "10px", color: "#475569", textTransform: "uppercase", marginBottom: "4px" }}>Total</div>
                <div style={{ fontSize: "16px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>
                  ₹{Number(selectedCluster?.total).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div style={{ background: "#16161f", borderRadius: "10px", padding: "12px" }}>
                <div style={{ fontSize: "10px", color: "#475569", textTransform: "uppercase", marginBottom: "4px" }}>Avg/txn</div>
                <div style={{ fontSize: "16px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>
                  ₹{selectedCluster ? Math.round(selectedCluster.total / selectedCluster.count).toLocaleString("en-IN") : 0}
                </div>
              </div>
            </div>
            <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "10px" }}>Transactions</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {selectedTxns.map((t: any, i: number) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: "8px", background: "#16161f" }}>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "#e2e8f0" }}>{t.merchant}</div>
                    <div style={{ fontSize: "10px", color: "#475569" }}>{t.date?.split("T")[0]}</div>
                  </div>
                  <div style={{ fontSize: "13px", fontWeight: 700, color: CLUSTER_COLORS[selected], fontFamily: "JetBrains Mono, monospace" }}>
                    ₹{Number(t.amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div style={{ padding: isMobile ? "68px 16px 100px" : "80px 32px 40px" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: isMobile ? "16px" : "28px", gap: "10px", flexWrap: "wrap" }}>
          <div>
            <h1 style={{ fontSize: isMobile ? "20px" : "24px", fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.5px" }}>
              Spending Clusters
            </h1>
            <p style={{ fontSize: "13px", color: "#475569", marginTop: "4px" }}>
              {clusters.length} clusters · {transactions.length} transactions
            </p>
          </div>
          {/* View switcher */}
          <div style={{ display: "flex", gap: "4px", padding: "4px", background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "10px" }}>
            {(["scatter", "bar", "radar"] as const).map(v => (
              <button key={v} onClick={() => setView(v)} style={{
                padding: isMobile ? "6px 10px" : "6px 16px",
                borderRadius: "7px", fontSize: "12px", fontWeight: 600,
                border: "none", cursor: "pointer", fontFamily: "Outfit, sans-serif",
                background: view === v ? "rgba(99,102,241,0.2)" : "transparent",
                color: view === v ? "#818cf8" : "#64748b",
                transition: "all 0.15s",
              }}>
                {isMobile
                  ? (v === "scatter" ? "🔵" : v === "bar" ? "📊" : "🕸")
                  : (v === "scatter" ? "🔵 Scatter" : v === "bar" ? "📊 Bar" : "🕸 Radar")}
              </button>
            ))}
          </div>
        </div>

        {/* Cluster cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(5,1fr)",
          gap: isMobile ? "8px" : "10px",
          marginBottom: isMobile ? "16px" : "24px",
        }}>
          {clusters.map((c: any) => (
            <div key={c.cluster_id}
              onClick={() => handleClusterClick(Number(c.cluster_id))}
              style={{
                background: selected === Number(c.cluster_id) ? `${CLUSTER_COLORS[c.cluster_id]}15` : "#111118",
                border: `0.5px solid ${selected === Number(c.cluster_id) ? CLUSTER_COLORS[c.cluster_id] : "#1e1e2e"}`,
                borderRadius: "14px", padding: isMobile ? "12px" : "16px", cursor: "pointer",
                transition: "all 0.2s",
                boxShadow: selected === Number(c.cluster_id) ? `0 0 20px ${CLUSTER_COLORS[c.cluster_id]}20` : "none",
              }}>
              <div style={{ fontSize: isMobile ? "18px" : "22px", marginBottom: "6px" }}>
                {CLUSTER_ICONS[c.name] || "💳"}
              </div>
              <div style={{ fontSize: "11px", fontWeight: 600, color: CLUSTER_COLORS[c.cluster_id], marginBottom: "4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {c.name}
              </div>
              <div style={{ fontSize: isMobile ? "16px" : "20px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace", letterSpacing: "-0.5px" }}>
                ₹{Number(c.total).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
              </div>
              <div style={{ fontSize: "10px", color: "#475569", marginTop: "3px" }}>
                {c.count} txns
              </div>
              <div style={{ marginTop: "8px", height: "3px", borderRadius: "2px", background: "#1e1e2e" }}>
                <div style={{ height: "100%", borderRadius: "2px", background: CLUSTER_COLORS[c.cluster_id], width: `${(c.total / totalSpent) * 100}%`, transition: "width 0.8s ease" }} />
              </div>
              <div style={{ fontSize: "10px", color: "#475569", marginTop: "3px" }}>
                {((c.total / totalSpent) * 100).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>

        {/* Chart + Detail */}
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "1fr 320px",
          gap: "12px", marginBottom: "12px",
        }}>

          {/* Chart */}
          <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: isMobile ? "16px" : "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9" }}>
                  {view === "scatter" ? "Scatter Plot" : view === "bar" ? "Cluster Comparison" : "Spending Radar"}
                </div>
                <div style={{ fontSize: "12px", color: "#475569", marginTop: "3px" }}>
                  {view === "scatter" ? `${selected !== null ? selectedTxns.length : transactions.length} transactions` : "By cluster"}
                </div>
              </div>
              {selected !== null && (
                <button onClick={() => { setSelected(null); setShowDetail(false); }} style={{
                  fontSize: "11px", padding: "4px 12px", borderRadius: "8px",
                  background: "rgba(239,68,68,0.1)", border: "0.5px solid rgba(239,68,68,0.2)",
                  color: "#f87171", cursor: "pointer", fontFamily: "Outfit, sans-serif",
                }}>
                  Clear ×
                </button>
              )}
            </div>

            {loading ? (
              <div style={{ height: isMobile ? "220px" : "360px", display: "flex", alignItems: "center", justifyContent: "center", color: "#475569" }}>
                Loading...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={isMobile ? 220 : 360}>
                {view === "scatter" ? (
                  <ScatterChart margin={{ top: 10, right: 10, bottom: isMobile ? 20 : 40, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                    <XAxis type="number" dataKey="x" name="Day" domain={[1, 31]} stroke="#475569" tick={{ fill: "#475569", fontSize: isMobile ? 9 : 11 }} />
                    <YAxis type="number" dataKey="y" name="Amount" stroke="#475569" tick={{ fill: "#475569", fontSize: isMobile ? 9 : 11 }} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} width={40} />
                    <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: "3 3", stroke: "#2e2e3e" }} />
                    {clusters.map((c: any) => {
                      const cId = Number(c.cluster_id);
                      if (selected !== null && selected !== cId) return null;
                      const clusterPoints = scatterData.filter(d => d.cluster_id === cId);
                      return <Scatter key={cId} name={c.name} data={clusterPoints} fill={CLUSTER_COLORS[cId] || "#64748b"} isAnimationActive={false} />;
                    })}
                  </ScatterChart>
                ) : view === "bar" ? (
                  <BarChart data={barData} margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                    <XAxis dataKey="name" stroke="#475569" tick={{ fill: "#475569", fontSize: isMobile ? 9 : 11 }} />
                    <YAxis stroke="#475569" tick={{ fill: "#475569", fontSize: isMobile ? 9 : 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} width={40} />
                    <Tooltip contentStyle={{ background: "#16161f", border: "0.5px solid #2e2e3e", borderRadius: "10px", color: "#f1f5f9", fontSize: "12px" }} formatter={(v: any) => [`₹${Number(v).toLocaleString("en-IN")}`, "Total"]} />
                    <Bar dataKey="total" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                      {barData.map((item, i) => <Cell key={i} fill={CLUSTER_COLORS[item.cluster_id] || CLUSTER_COLORS[i]} />)}
                    </Bar>
                  </BarChart>
                ) : (
                  <RadarChart data={radarData} margin={{ top: 10, right: isMobile ? 20 : 30, bottom: 10, left: isMobile ? 20 : 30 }}>
                    <PolarGrid stroke="#1e1e2e" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: isMobile ? 9 : 11 }} />
                    <Radar name="Spend %" dataKey="value" stroke="#818cf8" fill="#818cf8" fillOpacity={0.15} strokeWidth={2} isAnimationActive={false} />
                    <Tooltip contentStyle={{ background: "#16161f", border: "0.5px solid #2e2e3e", borderRadius: "10px", color: "#f1f5f9", fontSize: "12px" }} formatter={(v: any) => [`${v}%`, "Share"]} />
                  </RadarChart>
                )}
              </ResponsiveContainer>
            )}

            {/* Legend */}
            <div style={{ display: "flex", gap: isMobile ? "8px" : "16px", flexWrap: "wrap", marginTop: "14px", paddingTop: "14px", borderTop: "0.5px solid #1e1e2e" }}>
              {clusters.map((c: any) => (
                <div key={c.cluster_id} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: CLUSTER_COLORS[c.cluster_id] }} />
                  <span style={{ fontSize: "10px", color: "#64748b" }}>{isMobile ? c.name?.split(" ")[0] : c.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Desktop detail panel */}
          {!isMobile && (
            <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "20px", overflowY: "auto", maxHeight: "480px" }}>
              {selected === null ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "12px" }}>
                  <div style={{ fontSize: "32px" }}>👆</div>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "#475569", textAlign: "center" }}>
                    Click a cluster card to see detailed breakdown
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                    <div style={{ fontSize: "24px" }}>{CLUSTER_ICONS[selectedCluster?.name] || "💳"}</div>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 700, color: "#f1f5f9" }}>{selectedCluster?.name}</div>
                      <div style={{ fontSize: "12px", color: CLUSTER_COLORS[selected] }}>{selectedCluster?.count} transactions</div>
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "16px" }}>
                    <div style={{ background: "#16161f", borderRadius: "10px", padding: "12px" }}>
                      <div style={{ fontSize: "10px", color: "#475569", textTransform: "uppercase", marginBottom: "4px" }}>Total</div>
                      <div style={{ fontSize: "16px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>
                        ₹{Number(selectedCluster?.total).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                    <div style={{ background: "#16161f", borderRadius: "10px", padding: "12px" }}>
                      <div style={{ fontSize: "10px", color: "#475569", textTransform: "uppercase", marginBottom: "4px" }}>Avg/txn</div>
                      <div style={{ fontSize: "16px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>
                        ₹{selectedCluster ? Math.round(selectedCluster.total / selectedCluster.count).toLocaleString("en-IN") : 0}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "10px" }}>Transactions</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {selectedTxns.map((t: any, i: number) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: "8px", background: "#16161f" }}>
                        <div>
                          <div style={{ fontSize: "12px", fontWeight: 600, color: "#e2e8f0" }}>{t.merchant}</div>
                          <div style={{ fontSize: "10px", color: "#475569" }}>{t.date?.split("T")[0]}</div>
                        </div>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: CLUSTER_COLORS[selected], fontFamily: "JetBrains Mono, monospace" }}>
                          ₹{Number(t.amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Mobile hint */}
        {isMobile && (
          <div style={{ textAlign: "center", fontSize: "12px", color: "#475569", marginBottom: "16px" }}>
            Tap a cluster card to see breakdown
          </div>
        )}

        {/* Insights */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)", gap: "12px" }}>
          {[
            { label: "🏆 Biggest", key: "max" },
            { label: "📊 Most Frequent", key: "freq" },
            { label: "💡 Smallest", key: "min" },
          ].map(({ label, key }) => {
            if (clusters.length === 0) return null;
            const top = key === "max"
              ? clusters.reduce((a, b) => a.total > b.total ? a : b)
              : key === "freq"
              ? clusters.reduce((a, b) => a.count > b.count ? a : b)
              : clusters.reduce((a, b) => a.total < b.total ? a : b);
            return (
              <div key={key} style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "18px" }}>
                <div style={{ fontSize: "11px", color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "10px", fontWeight: 600 }}>{label}</div>
                <div style={{ fontSize: "16px", fontWeight: 700, color: CLUSTER_COLORS[top.cluster_id], marginBottom: "4px" }}>{top.name}</div>
                <div style={{ fontSize: isMobile ? "20px" : "24px", fontWeight: 800, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>
                  {key === "freq" ? `${top.count} txns` : `₹${Number(top.total).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
                </div>
                <div style={{ fontSize: "12px", color: "#475569", marginTop: "4px" }}>
                  {key === "freq"
                    ? `Avg ₹${Math.round(top.total / top.count).toLocaleString("en-IN")}/txn`
                    : `${((top.total / totalSpent) * 100).toFixed(1)}% of spending`}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </main>
  );
}