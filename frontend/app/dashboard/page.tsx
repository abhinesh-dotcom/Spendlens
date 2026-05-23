"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { getUserId, getMerchantIcon, getCurrentMonth } from "../../lib/utils";
import { CLUSTER_COLORS } from "../../lib/constants";

function SkeletonCard() {
  return (
    <div style={{
      background: "#111118", border: "0.5px solid #1e1e2e",
      borderRadius: "14px", padding: "20px", overflow: "hidden",
    }}>
      <div style={{ height: "11px", width: "60%", background: "#1e1e2e", borderRadius: "4px", marginBottom: "12px" }} />
      <div style={{ height: "28px", width: "80%", background: "#1e1e2e", borderRadius: "4px", marginBottom: "8px" }} />
      <div style={{ height: "11px", width: "40%", background: "#1e1e2e", borderRadius: "4px" }} />
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [clusters, setClusters] = useState<any[]>([]);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const userId = getUserId();
    const q = userId ? `?user_id=${userId}` : "";

    Promise.all([
      fetch(`http://localhost:8000/api/transactions/?limit=10${userId ? `&user_id=${userId}` : ""}`).then(r => r.json()),
      fetch(`http://localhost:8000/api/anomalies/${q}`).then(r => r.json()),
    ]).then(([txns, anm]) => {
      setTransactions(Array.isArray(txns) ? txns : []);
      setAnomalies(Array.isArray(anm) ? anm : []);
      setLoading(false);
    }).catch(() => setLoading(false));

    fetch(`http://localhost:8000/api/clusters/${q}`)
      .then(r => r.json())
      .then(cls => setClusters(Array.isArray(cls) ? cls : []))
      .catch(() => {});
  }, []);

  const totalSpent = transactions.reduce((s: number, t: any) => s + (t.amount || 0), 0);
  const avgDaily = totalSpent / 30;
  const maxCluster = clusters.reduce((max: number, c: any) => Math.max(max, c.total), 1);
  const currentMonth = getCurrentMonth();

  return (
    <main style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "Outfit, sans-serif" }}>
      <Navbar />
      <div style={{
        padding: isMobile
          ? "68px 16px 100px"
          : "80px 32px 40px",
      }}>

        {/* Page header */}
        <div style={{ marginBottom: isMobile ? "20px" : "28px" }}>
          <h1 style={{
            fontSize: isMobile ? "20px" : "24px",
            fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.5px",
          }}>
            {currentMonth} Overview
          </h1>
          <p style={{ fontSize: "13px", color: "#475569", marginTop: "4px" }}>
            {loading
              ? "Loading your data..."
              : transactions.length === 0
              ? "No transactions yet — add some to get started"
              : `${transactions.length} transactions · ${clusters.length} clusters · ${anomalies.length} anomalies`}
          </p>
        </div>

        {/* KPI Cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)",
          gap: isMobile ? "8px" : "12px",
          marginBottom: isMobile ? "16px" : "24px",
        }}>
          {loading ? (
            [1,2,3,4].map(i => <SkeletonCard key={i} />)
          ) : (
            [
              {
                label: "Total Spent",
                value: `₹${totalSpent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
                delta: transactions.length > 0 ? "This month" : "No data yet",
                deltaColor: "#ef4444",
              },
              {
                label: "Avg Daily",
                value: `₹${Math.round(avgDaily).toLocaleString("en-IN")}`,
                delta: "30 day avg",
                deltaColor: "#475569",
              },
              {
                label: "Clusters",
                value: clusters.length > 0 ? clusters.length.toString() : "0",
                delta: clusters.length > 0 ? "ML detected" : "Add transactions",
                deltaColor: "#818cf8",
              },
              {
                label: "Anomalies",
                value: anomalies.length.toString(),
                delta: anomalies.length > 0 ? "Flagged by AI" : "All clear ✓",
                deltaColor: anomalies.length > 0 ? "#ef4444" : "#10b981",
              },
            ].map((kpi, i) => (
              <div key={i} style={{
                background: "#111118", border: "0.5px solid #1e1e2e",
                borderRadius: "14px",
                padding: isMobile ? "14px" : "20px",
              }}>
                <div style={{
                  fontSize: "10px", fontWeight: 600, color: "#475569",
                  textTransform: "uppercase", letterSpacing: "0.08em",
                  marginBottom: "6px",
                }}>
                  {kpi.label}
                </div>
                <div style={{
                  fontSize: isMobile ? "22px" : "28px",
                  fontWeight: 700, color: "#f1f5f9",
                  fontFamily: "JetBrains Mono, monospace",
                  letterSpacing: "-1px",
                }}>
                  {kpi.value}
                </div>
                <div style={{ fontSize: "11px", color: kpi.deltaColor, marginTop: "4px" }}>
                  {kpi.delta}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Main grid — stacks on mobile */}
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "1fr 1.4fr",
          gap: "12px", marginBottom: "12px",
        }}>

          {/* Cluster Breakdown */}
          <div style={{
            background: "#111118", border: "0.5px solid #1e1e2e",
            borderRadius: "14px", padding: "20px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9" }}>Spending Clusters</div>
              <div style={{
                fontSize: "11px", padding: "3px 10px", borderRadius: "20px",
                background: "rgba(99,102,241,0.12)", color: "#818cf8", fontWeight: 600,
              }}>
                K-Means · ML
              </div>
            </div>

            {clusters.length === 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {[1,2,3,4,5].map(i => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#1e1e2e" }} />
                    <div style={{ height: "10px", flex: 1, background: "#1e1e2e", borderRadius: "4px" }} />
                    <div style={{ height: "5px", flex: 2, background: "#1e1e2e", borderRadius: "3px" }} />
                    <div style={{ height: "10px", width: "50px", background: "#1e1e2e", borderRadius: "4px" }} />
                  </div>
                ))}
                <div style={{ fontSize: "11px", color: "#475569", textAlign: "center", marginTop: "4px" }}>
                  {transactions.length === 0 ? "Add transactions to see clusters" : "Calculating clusters..."}
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {clusters.map((c: any, i: number) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                      width: "8px", height: "8px", borderRadius: "50%",
                      background: CLUSTER_COLORS[c.cluster_id] || "#64748b", flexShrink: 0,
                    }} />
                    <div style={{ fontSize: "13px", fontWeight: 500, color: "#cbd5e1", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {c.name}
                    </div>
                    <div style={{ flex: 2, height: "5px", borderRadius: "3px", background: "#1e1e2e", overflow: "hidden" }}>
                      <div style={{
                        height: "100%", borderRadius: "3px",
                        background: CLUSTER_COLORS[c.cluster_id] || "#64748b",
                        width: `${(c.total / maxCluster) * 100}%`,
                        transition: "width 0.8s ease",
                      }} />
                    </div>
                    <div style={{
                      fontSize: "12px", fontFamily: "JetBrains Mono, monospace",
                      color: "#64748b", minWidth: isMobile ? "52px" : "64px",
                      textAlign: "right", flexShrink: 0,
                    }}>
                      ₹{Number(c.total).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Anomaly Alerts */}
          <div style={{
            background: "#111118", border: "0.5px solid #1e1e2e",
            borderRadius: "14px", padding: "20px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9" }}>Anomaly Alerts</div>
              <div style={{
                fontSize: "11px", padding: "3px 10px", borderRadius: "20px", fontWeight: 600,
                background: anomalies.length > 0 ? "rgba(239,68,68,0.1)" : "rgba(16,185,129,0.1)",
                color: anomalies.length > 0 ? "#ef4444" : "#10b981",
              }}>
                {loading ? "..." : anomalies.length > 0 ? `${anomalies.length} flagged` : "All clear"}
              </div>
            </div>

            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {[1,2,3].map(i => (
                  <div key={i} style={{ height: "52px", background: "#16161f", borderRadius: "10px" }} />
                ))}
              </div>
            ) : anomalies.length === 0 ? (
              <div style={{ color: "#475569", fontSize: "13px", textAlign: "center", padding: "20px" }}>
                ✅ No anomalies detected
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {anomalies.slice(0, 5).map((a: any, i: number) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "10px 12px", borderRadius: "10px",
                    background: "rgba(239,68,68,0.05)",
                    border: "0.5px solid rgba(239,68,68,0.12)",
                  }}>
                    <div style={{
                      width: "30px", height: "30px", borderRadius: "8px",
                      background: "rgba(239,68,68,0.1)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "14px", flexShrink: 0,
                    }}>🔺</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "13px", fontWeight: 600, color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.merchant}</div>
                      <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>{a.date?.split("T")[0]}</div>
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: 700, color: "#f87171", fontFamily: "JetBrains Mono, monospace", flexShrink: 0 }}>
                      ₹{Number(a.amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div style={{
          background: "#111118", border: "0.5px solid #1e1e2e",
          borderRadius: "14px", padding: "20px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9" }}>Recent Transactions</div>
            <div onClick={() => router.push("/transactions")} style={{ fontSize: "12px", color: "#818cf8", cursor: "pointer", fontWeight: 500 }}>
              View all →
            </div>
          </div>

          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[1,2,3,4,5].map(i => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#1e1e2e", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ height: "13px", width: "120px", background: "#1e1e2e", borderRadius: "4px", marginBottom: "6px" }} />
                    <div style={{ height: "11px", width: "80px", background: "#1e1e2e", borderRadius: "4px" }} />
                  </div>
                  <div style={{ height: "14px", width: "60px", background: "#1e1e2e", borderRadius: "4px" }} />
                </div>
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div style={{ color: "#475569", fontSize: "13px", textAlign: "center", padding: "30px" }}>
              No transactions yet —{" "}
              <span onClick={() => router.push("/add-transaction")} style={{ color: "#818cf8", cursor: "pointer", fontWeight: 600 }}>
                add your first one →
              </span>
            </div>
          ) : (
            transactions.slice(0, 8).map((t: any, i: number) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: "12px",
                padding: "12px 0",
                borderBottom: i < Math.min(transactions.length, 8) - 1 ? "0.5px solid #1e1e2e" : "none",
              }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "10px",
                  background: `${CLUSTER_COLORS[t.cluster_id] || "#64748b"}18`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "15px", flexShrink: 0,
                }}>
                  {getMerchantIcon(t.merchant)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {t.merchant}
                  </div>
                  <div style={{ fontSize: "11px", color: "#475569", marginTop: "2px" }}>
                    {t.date?.split("T")[0]}
                    {t.cluster_name && !isMobile && (
                      <span style={{
                        marginLeft: "8px", fontSize: "10px", fontWeight: 600,
                        padding: "1px 6px", borderRadius: "8px",
                        background: `${CLUSTER_COLORS[t.cluster_id] || "#64748b"}18`,
                        color: CLUSTER_COLORS[t.cluster_id] || "#64748b",
                      }}>
                        {t.cluster_name}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{
                  fontSize: isMobile ? "13px" : "14px",
                  fontWeight: 600, color: "#f87171",
                  fontFamily: "JetBrains Mono, monospace", flexShrink: 0,
                }}>
                  −₹{Number(t.amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Mobile FAB — Add Transaction */}
        {isMobile && (
          <button
            onClick={() => router.push("/add-transaction")}
            style={{
              position: "fixed", bottom: "80px", right: "20px",
              width: "52px", height: "52px", borderRadius: "50%",
              background: "linear-gradient(135deg, #6366f1, #818cf8)",
              border: "none", color: "#fff", fontSize: "22px",
              cursor: "pointer", zIndex: 40,
              boxShadow: "0 8px 24px rgba(99,102,241,0.4)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
            +
          </button>
        )}

      </div>
    </main>
  );
}