"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { getUserId, getMerchantIcon } from "../../lib/utils";
import { CLUSTER_COLORS } from "../../lib/constants";

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCluster, setSelectedCluster] = useState("All");
  const [sortBy, setSortBy] = useState<"date" | "amount">("date");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");
  const [loading, setLoading] = useState(true);
  const [clusters, setClusters] = useState<any[]>([]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const userId = getUserId();
    const txnUrl = userId
      ? `http://localhost:8000/api/transactions/?limit=100&user_id=${userId}`
      : `http://localhost:8000/api/transactions/?limit=100`;
    const clsUrl = userId
      ? `http://localhost:8000/api/clusters/?user_id=${userId}`
      : `http://localhost:8000/api/clusters/`;

    Promise.all([
      fetch(txnUrl).then(r => r.json()),
      fetch(clsUrl).then(r => r.json()),
    ]).then(([txns, cls]) => {
      setTransactions(Array.isArray(txns) ? txns : []);
      setFiltered(Array.isArray(txns) ? txns : []);
      setClusters(Array.isArray(cls) ? cls : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = [...transactions];
    if (search) result = result.filter(t =>
      t.merchant?.toLowerCase().includes(search.toLowerCase())
    );
    if (selectedCluster !== "All") result = result.filter(t =>
      t.cluster_name === selectedCluster
    );
    result.sort((a, b) => {
      if (sortBy === "amount") return sortDir === "desc" ? b.amount - a.amount : a.amount - b.amount;
      return sortDir === "desc"
        ? new Date(b.date).getTime() - new Date(a.date).getTime()
        : new Date(a.date).getTime() - new Date(b.date).getTime();
    });
    setFiltered(result);
  }, [search, selectedCluster, sortBy, sortDir, transactions]);

  const handleDelete = async (id: number) => {
    const userId = getUserId();
    const url = userId
      ? `http://localhost:8000/api/transactions/${id}?user_id=${userId}`
      : `http://localhost:8000/api/transactions/${id}`;
    await fetch(url, { method: "DELETE" });
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const totalFiltered = filtered.reduce((s, t) => s + t.amount, 0);
  const clusterNames = ["All", ...Array.from(new Set(
    transactions.map((t: any) => t.cluster_name).filter(Boolean)
  )) as string[]];

  return (
    <main style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "Outfit, sans-serif" }}>
      <Navbar />
      <div style={{ padding: isMobile ? "68px 16px 100px" : "80px 32px 40px" }}>

        {/* Header */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          alignItems: "flex-start", marginBottom: isMobile ? "16px" : "28px",
        }}>
          <div>
            <h1 style={{
              fontSize: isMobile ? "20px" : "24px",
              fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.5px",
            }}>
              Transactions
            </h1>
            <p style={{ fontSize: "13px", color: "#475569", marginTop: "4px" }}>
              {loading ? "Loading..." : `${filtered.length} of ${transactions.length} · ₹${totalFiltered.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
            </p>
          </div>
          {!isMobile && (
            <button onClick={() => router.push("/add-transaction")} style={{
              padding: "10px 20px", borderRadius: "10px", fontSize: "13px", fontWeight: 600,
              background: "linear-gradient(135deg, #6366f1, #818cf8)",
              border: "none", color: "#fff", cursor: "pointer",
              fontFamily: "Outfit, sans-serif",
              boxShadow: "0 4px 15px rgba(99,102,241,0.3)",
            }}>
              + Add Transaction
            </button>
          )}
        </div>

        {/* Cluster filter chips — horizontal scroll on mobile */}
        <div style={{
          display: "flex", gap: "8px",
          marginBottom: "16px",
          overflowX: "auto",
          paddingBottom: "4px",
          scrollbarWidth: "none",
        }}>
          <button
            onClick={() => setSelectedCluster("All")}
            style={{
              padding: "6px 14px", borderRadius: "20px", fontSize: "12px",
              fontWeight: 600, flexShrink: 0, cursor: "pointer",
              fontFamily: "Outfit, sans-serif",
              background: selectedCluster === "All" ? "rgba(99,102,241,0.15)" : "#111118",
              border: `0.5px solid ${selectedCluster === "All" ? "#6366f1" : "#1e1e2e"}`,
              color: selectedCluster === "All" ? "#818cf8" : "#64748b",
              transition: "all 0.15s",
            }}>
            All
          </button>
          {clusters.map((c: any) => (
            <button key={c.cluster_id}
              onClick={() => setSelectedCluster(selectedCluster === c.name ? "All" : c.name)}
              style={{
                padding: "6px 14px", borderRadius: "20px", fontSize: "12px",
                fontWeight: 600, flexShrink: 0, cursor: "pointer",
                fontFamily: "Outfit, sans-serif",
                background: selectedCluster === c.name ? `${CLUSTER_COLORS[c.cluster_id]}18` : "#111118",
                border: `0.5px solid ${selectedCluster === c.name ? CLUSTER_COLORS[c.cluster_id] : "#1e1e2e"}`,
                color: selectedCluster === c.name ? CLUSTER_COLORS[c.cluster_id] : "#64748b",
                transition: "all 0.15s",
                display: "flex", alignItems: "center", gap: "6px",
              }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: CLUSTER_COLORS[c.cluster_id] }} />
              {c.name}
            </button>
          ))}
        </div>

        {/* Search + Sort bar */}
        <div style={{
          display: "flex", gap: "8px", marginBottom: "16px",
          alignItems: "center",
        }}>
          <div style={{
            flex: 1, display: "flex", alignItems: "center", gap: "8px",
            background: "#111118", border: "0.5px solid #1e1e2e",
            borderRadius: "10px", padding: "10px 14px",
          }}>
            <span style={{ fontSize: "14px" }}>🔍</span>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search merchant..."
              style={{
                flex: 1, background: "transparent", border: "none", outline: "none",
                color: "#f1f5f9", fontSize: "13px", fontFamily: "Outfit, sans-serif",
              }}
            />
            {search && (
              <button onClick={() => setSearch("")} style={{
                background: "transparent", border: "none", color: "#475569",
                cursor: "pointer", fontSize: "14px", padding: "0",
              }}>✕</button>
            )}
          </div>
          <button
            onClick={() => { setSortBy("date"); setSortDir(d => d === "desc" ? "asc" : "desc"); }}
            style={{
              padding: "10px 12px", borderRadius: "10px",
              background: sortBy === "date" ? "rgba(99,102,241,0.15)" : "#111118",
              border: `0.5px solid ${sortBy === "date" ? "rgba(99,102,241,0.3)" : "#1e1e2e"}`,
              color: sortBy === "date" ? "#818cf8" : "#64748b",
              fontSize: "12px", cursor: "pointer", fontFamily: "Outfit, sans-serif",
              fontWeight: 500, flexShrink: 0,
            }}>
            Date {sortBy === "date" ? (sortDir === "desc" ? "↓" : "↑") : ""}
          </button>
          <button
            onClick={() => { setSortBy("amount"); setSortDir(d => d === "desc" ? "asc" : "desc"); }}
            style={{
              padding: "10px 12px", borderRadius: "10px",
              background: sortBy === "amount" ? "rgba(99,102,241,0.15)" : "#111118",
              border: `0.5px solid ${sortBy === "amount" ? "rgba(99,102,241,0.3)" : "#1e1e2e"}`,
              color: sortBy === "amount" ? "#818cf8" : "#64748b",
              fontSize: "12px", cursor: "pointer", fontFamily: "Outfit, sans-serif",
              fontWeight: 500, flexShrink: 0,
            }}>
            ₹ {sortBy === "amount" ? (sortDir === "desc" ? "↓" : "↑") : ""}
          </button>
        </div>

        {/* Empty state */}
        {!loading && transactions.length === 0 && (
          <div style={{
            background: "#111118", border: "0.5px solid #1e1e2e",
            borderRadius: "14px", padding: "60px 24px", textAlign: "center",
          }}>
            <div style={{ fontSize: "40px", marginBottom: "16px" }}>💳</div>
            <div style={{ fontSize: "18px", fontWeight: 700, color: "#f1f5f9", marginBottom: "8px" }}>
              No transactions yet
            </div>
            <div style={{ fontSize: "13px", color: "#475569", marginBottom: "24px" }}>
              Add your first transaction to start tracking
            </div>
            <button onClick={() => router.push("/add-transaction")} style={{
              padding: "12px 24px", borderRadius: "10px", fontSize: "14px",
              fontWeight: 600, border: "none", cursor: "pointer",
              background: "linear-gradient(135deg, #6366f1, #818cf8)",
              color: "#fff", fontFamily: "Outfit, sans-serif",
            }}>
              + Add Transaction
            </button>
          </div>
        )}

        {/* Transaction list */}
        {transactions.length > 0 && (
          <div style={{
            background: "#111118", border: "0.5px solid #1e1e2e",
            borderRadius: "14px", overflow: "hidden",
          }}>
            {/* Desktop table header */}
            {!isMobile && (
              <div style={{
                display: "grid",
                gridTemplateColumns: "40px 1fr 130px 150px 110px 100px 40px",
                padding: "12px 20px", borderBottom: "0.5px solid #1e1e2e",
                background: "#0d0d14",
              }}>
                {["", "Merchant", "Date", "Cluster", "Status", "Amount", ""].map((h, i) => (
                  <div key={i} style={{
                    fontSize: "11px", fontWeight: 600, color: "#475569",
                    textTransform: "uppercase", letterSpacing: "0.08em",
                    textAlign: i === 5 ? "right" : "left",
                  }}>{h}</div>
                ))}
              </div>
            )}

            {loading ? (
              <div style={{ padding: "40px", textAlign: "center", color: "#475569", fontSize: "13px" }}>
                Loading transactions...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: "40px", textAlign: "center", color: "#475569", fontSize: "13px" }}>
                No transactions match your search
              </div>
            ) : isMobile ? (
              /* Mobile card list */
              <div>
                {filtered.map((t: any, i: number) => (
                  <div key={t.id} style={{
                    padding: "14px 16px",
                    borderBottom: i < filtered.length - 1 ? "0.5px solid #1a1a24" : "none",
                    display: "flex", alignItems: "center", gap: "12px",
                  }}>
                    <div style={{
                      width: "40px", height: "40px", borderRadius: "12px",
                      background: `${CLUSTER_COLORS[t.cluster_id] || "#64748b"}18`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "18px", flexShrink: 0,
                    }}>
                      {getMerchantIcon(t.merchant)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                        <div style={{
                          fontSize: "14px", fontWeight: 600, color: "#e2e8f0",
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>
                          {t.merchant}
                        </div>
                        <div style={{
                          fontSize: "14px", fontWeight: 700,
                          color: t.is_anomaly === 1 ? "#f87171" : "#e2e8f0",
                          fontFamily: "JetBrains Mono, monospace", flexShrink: 0,
                        }}>
                          −₹{Number(t.amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
                        <span style={{ fontSize: "11px", color: "#475569" }}>{t.date?.split("T")[0]}</span>
                        {t.cluster_name && (
                          <span style={{
                            fontSize: "10px", fontWeight: 600, padding: "2px 7px",
                            borderRadius: "8px",
                            background: `${CLUSTER_COLORS[t.cluster_id] || "#64748b"}18`,
                            color: CLUSTER_COLORS[t.cluster_id] || "#64748b",
                          }}>
                            {t.cluster_name}
                          </span>
                        )}
                        {t.is_anomaly === 1 && (
                          <span style={{
                            fontSize: "10px", fontWeight: 600, padding: "2px 7px",
                            borderRadius: "8px",
                            background: "rgba(239,68,68,0.1)", color: "#f87171",
                          }}>
                            🔺 Flagged
                          </span>
                        )}
                      </div>
                    </div>
                    <button onClick={() => handleDelete(t.id)} style={{
                      background: "transparent", border: "none", cursor: "pointer",
                      fontSize: "16px", opacity: 0.3, padding: "4px", flexShrink: 0,
                    }}>🗑️</button>
                  </div>
                ))}
              </div>
            ) : (
              /* Desktop table rows */
              filtered.map((t: any, i: number) => (
                <div key={t.id} style={{
                  display: "grid",
                  gridTemplateColumns: "40px 1fr 130px 150px 110px 100px 40px",
                  padding: "14px 20px",
                  borderBottom: i < filtered.length - 1 ? "0.5px solid #1a1a24" : "none",
                  alignItems: "center", transition: "background 0.15s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#16161f")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <div style={{
                    width: "30px", height: "30px", borderRadius: "8px",
                    background: `${CLUSTER_COLORS[t.cluster_id] || "#64748b"}15`,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px",
                  }}>
                    {getMerchantIcon(t.merchant)}
                  </div>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "#e2e8f0" }}>{t.merchant}</div>
                    <div style={{ fontSize: "11px", color: "#475569", marginTop: "1px" }}>ID #{t.id}</div>
                  </div>
                  <div style={{ fontSize: "12px", color: "#64748b", fontFamily: "JetBrains Mono, monospace" }}>
                    {t.date?.split("T")[0]}
                  </div>
                  <div>
                    {t.cluster_name ? (
                      <span style={{
                        fontSize: "11px", fontWeight: 600, padding: "3px 10px", borderRadius: "20px",
                        background: `${CLUSTER_COLORS[t.cluster_id] || "#64748b"}18`,
                        color: CLUSTER_COLORS[t.cluster_id] || "#64748b",
                        border: `0.5px solid ${CLUSTER_COLORS[t.cluster_id] || "#64748b"}30`,
                      }}>
                        {t.cluster_name}
                      </span>
                    ) : (
                      <span style={{ fontSize: "11px", color: "#2e2e3e" }}>—</span>
                    )}
                  </div>
                  <div>
                    {t.is_anomaly === 1 ? (
                      <span style={{
                        fontSize: "11px", fontWeight: 600, padding: "3px 10px", borderRadius: "20px",
                        background: "rgba(239,68,68,0.1)", color: "#f87171",
                        border: "0.5px solid rgba(239,68,68,0.2)",
                      }}>🔺 Flagged</span>
                    ) : (
                      <span style={{
                        fontSize: "11px", fontWeight: 600, padding: "3px 10px", borderRadius: "20px",
                        background: "rgba(16,185,129,0.08)", color: "#34d399",
                        border: "0.5px solid rgba(16,185,129,0.15)",
                      }}>✓ Normal</span>
                    )}
                  </div>
                  <div style={{
                    fontSize: "14px", fontWeight: 700,
                    color: t.transaction_type === "income" ? "#10b981" : t.is_anomaly === 1 ? "#f87171" : "#e2e8f0",
                    fontFamily: "JetBrains Mono, monospace", textAlign: "right",
                  }}>
                    −₹{Number(t.amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                  </div>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <button onClick={() => handleDelete(t.id)} style={{
                      background: "transparent", border: "none", cursor: "pointer",
                      fontSize: "14px", opacity: 0.4, transition: "opacity 0.15s", padding: "4px",
                    }}
                      onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
                      onMouseLeave={e => (e.currentTarget.style.opacity = "0.4")}
                    >🗑️</button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Footer */}
        {transactions.length > 0 && (
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginTop: "12px", padding: "12px 16px",
            background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "12px",
          }}>
            <div style={{ fontSize: "12px", color: "#475569" }}>
              <span style={{ color: "#818cf8", fontWeight: 600 }}>{filtered.length}</span> transactions
            </div>
            <div style={{ fontSize: "13px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>
              −₹{totalFiltered.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </div>
          </div>
        )}

        {/* Mobile FAB */}
        {isMobile && (
          <button onClick={() => router.push("/add-transaction")} style={{
            position: "fixed", bottom: "80px", right: "20px",
            width: "52px", height: "52px", borderRadius: "50%",
            background: "linear-gradient(135deg, #6366f1, #818cf8)",
            border: "none", color: "#fff", fontSize: "22px",
            cursor: "pointer", zIndex: 40,
            boxShadow: "0 8px 24px rgba(99,102,241,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>+</button>
        )}

      </div>
    </main>
  );
}