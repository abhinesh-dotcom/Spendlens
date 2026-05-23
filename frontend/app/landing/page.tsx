"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", checkMobile);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  return (
    <div style={{
      background: "#080810", minHeight: "100vh",
      fontFamily: "Outfit, sans-serif", color: "#e2e8f0",
      overflowX: "hidden",
    }}>

      {/* ── Navbar ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        display: "flex", alignItems: "center",
        padding: isMobile ? "0 20px" : "0 48px", height: "58px",
        background: scrolled || mobileMenuOpen ? "rgba(8,8,16,0.95)" : "transparent",
        backdropFilter: scrolled || mobileMenuOpen ? "blur(20px)" : "none",
        borderBottom: scrolled || mobileMenuOpen ? "0.5px solid rgba(255,255,255,0.06)" : "none",
        transition: "all 0.4s ease",
      }}>
        <div style={{
          fontSize: "17px", fontWeight: 800, letterSpacing: "-0.5px",
          background: "linear-gradient(135deg,#c7d2fe,#818cf8)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>
          SpendLens
        </div>

        {/* Desktop nav links */}
        {!isMobile && (
          <div style={{ display: "flex", gap: "28px", marginLeft: "40px" }}>
            {["Features", "How it works", "Pricing"].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`} style={{
                fontSize: "13px", color: "#64748b", textDecoration: "none",
                fontWeight: 500, transition: "color 0.15s",
              }}
                onMouseEnter={e => (e.target as HTMLElement).style.color = "#e2e8f0"}
                onMouseLeave={e => (e.target as HTMLElement).style.color = "#64748b"}
              >{item}</a>
            ))}
          </div>
        )}

        <div style={{ marginLeft: "auto", display: "flex", gap: "8px", alignItems: "center" }}>
          {isMobile ? (
            <>
              <button onClick={() => router.push("/auth")} style={{
                padding: "7px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 600,
                background: "#6366f1", border: "none", color: "#fff",
                cursor: "pointer", fontFamily: "Outfit, sans-serif",
              }}>
                Get started
              </button>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{
                width: "36px", height: "36px", borderRadius: "8px",
                background: "rgba(255,255,255,0.06)", border: "0.5px solid rgba(255,255,255,0.1)",
                color: "#94a3b8", cursor: "pointer", fontSize: "16px",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {mobileMenuOpen ? "✕" : "☰"}
              </button>
            </>
          ) : (
            <>
              <button onClick={() => router.push("/auth")} style={{
                padding: "7px 18px", borderRadius: "8px", fontSize: "13px", fontWeight: 500,
                background: "transparent", border: "0.5px solid rgba(255,255,255,0.1)",
                color: "#94a3b8", cursor: "pointer", fontFamily: "Outfit, sans-serif",
                transition: "all 0.15s",
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"; e.currentTarget.style.color = "#e2e8f0"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#94a3b8"; }}
              >Sign in</button>
              <button onClick={() => router.push("/auth")} style={{
                padding: "7px 18px", borderRadius: "8px", fontSize: "13px", fontWeight: 600,
                background: "#6366f1", border: "none", color: "#fff",
                cursor: "pointer", fontFamily: "Outfit, sans-serif", transition: "all 0.15s",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "#5558e8"}
                onMouseLeave={e => e.currentTarget.style.background = "#6366f1"}
              >Get started</button>
            </>
          )}
        </div>
      </nav>

      {/* Mobile menu */}
      {isMobile && mobileMenuOpen && (
        <div style={{
          position: "fixed", top: "58px", left: 0, right: 0, zIndex: 99,
          background: "rgba(8,8,16,0.98)", backdropFilter: "blur(20px)",
          borderBottom: "0.5px solid rgba(255,255,255,0.06)",
          padding: "16px 20px 24px",
        }}>
          {["Features", "How it works", "Pricing"].map(item => (
            <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              onClick={() => setMobileMenuOpen(false)}
              style={{
                display: "block", padding: "14px 0",
                fontSize: "16px", color: "#94a3b8", textDecoration: "none",
                fontWeight: 500, borderBottom: "0.5px solid rgba(255,255,255,0.04)",
              }}>
              {item}
            </a>
          ))}
          <button onClick={() => { router.push("/auth"); setMobileMenuOpen(false); }} style={{
            width: "100%", marginTop: "16px", padding: "13px",
            borderRadius: "10px", fontSize: "14px", fontWeight: 600,
            background: "transparent", border: "0.5px solid rgba(255,255,255,0.12)",
            color: "#94a3b8", cursor: "pointer", fontFamily: "Outfit, sans-serif",
          }}>
            Sign in
          </button>
        </div>
      )}

      {/* ── Hero ── */}
      <section style={{
        padding: isMobile ? "110px 20px 60px" : "180px 48px 120px",
        maxWidth: "1100px", margin: "0 auto",
        position: "relative",
      }}>
        <div style={{
          position: "absolute", inset: 0, zIndex: 0,
          backgroundImage: `linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black, transparent)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black, transparent)",
        }} />
        <div style={{
          position: "absolute", top: "10%", left: "50%", transform: "translateX(-50%)",
          width: isMobile ? "300px" : "600px", height: "300px",
          background: "radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)",
          pointerEvents: "none", zIndex: 0,
        }} />

        <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            padding: "5px 14px", borderRadius: "100px", marginBottom: isMobile ? "20px" : "32px",
            background: "rgba(99,102,241,0.08)", border: "0.5px solid rgba(99,102,241,0.2)",
            fontSize: "12px", fontWeight: 500, color: "#a5b4fc",
          }}>
            <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
            {isMobile ? "Free to start" : "Free to start — no credit card required"}
          </div>

          <h1 style={{
            fontSize: isMobile ? "40px" : "clamp(42px, 6vw, 76px)",
            fontWeight: 800, letterSpacing: isMobile ? "-2px" : "-3px",
            lineHeight: 1.06, marginBottom: isMobile ? "16px" : "24px",
            color: "#f8fafc",
          }}>
            Your finances,{" "}
            <span style={{
              background: "linear-gradient(135deg, #818cf8 0%, #6366f1 50%, #4f46e5 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              finally clear
            </span>
          </h1>

          <p style={{
            fontSize: isMobile ? "15px" : "17px", color: "#64748b",
            maxWidth: "480px", margin: "0 auto",
            marginBottom: isMobile ? "28px" : "44px",
            lineHeight: 1.75, fontWeight: 400,
            padding: isMobile ? "0 8px" : "0",
          }}>
            SpendLens uses machine learning to automatically cluster your transactions, detect anomalies, and show you exactly where your money is going.
          </p>

          <div style={{
            display: "flex", gap: "10px", justifyContent: "center",
            flexDirection: isMobile ? "column" : "row",
            alignItems: "center",
            padding: isMobile ? "0 20px" : "0",
          }}>
            <button onClick={() => router.push("/auth")} style={{
              padding: "13px 28px", borderRadius: "10px",
              fontSize: "14px", fontWeight: 600,
              background: "#6366f1", border: "none", color: "#fff",
              cursor: "pointer", fontFamily: "Outfit, sans-serif",
              width: isMobile ? "100%" : "auto",
              transition: "all 0.2s",
            }}>
              Start for free →
            </button>
            <button onClick={() => router.push("/dashboard")} style={{
              padding: "13px 28px", borderRadius: "10px",
              fontSize: "14px", fontWeight: 500,
              background: "rgba(255,255,255,0.04)",
              border: "0.5px solid rgba(255,255,255,0.1)",
              color: "#94a3b8", cursor: "pointer",
              fontFamily: "Outfit, sans-serif",
              width: isMobile ? "100%" : "auto",
            }}>
              View live demo
            </button>
          </div>

          {/* Trusted by */}
          <div style={{ marginTop: isMobile ? "32px" : "56px", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px" }}>
            <div style={{ display: "flex" }}>
              {["#6366f1","#8b5cf6","#06b6d4","#10b981","#f59e0b"].map((color, i) => (
                <div key={i} style={{
                  width: "26px", height: "26px", borderRadius: "50%",
                  background: color, border: "2px solid #080810",
                  marginLeft: i > 0 ? "-7px" : "0",
                  fontSize: "11px", display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#fff", fontWeight: 700,
                }}>
                  {["A","B","R","K","S"][i]}
                </div>
              ))}
            </div>
            <span style={{ fontSize: "13px", color: "#475569" }}>
              <span style={{ color: "#94a3b8", fontWeight: 600 }}>2,000+</span> users this month
            </span>
          </div>
        </div>
      </section>

      {/* ── Dashboard Preview ── */}
      <section style={{ padding: isMobile ? "0 16px 60px" : "0 48px 100px", maxWidth: "1100px", margin: "0 auto" }}>
        <div style={{
          borderRadius: "16px", border: "0.5px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.02)", padding: "2px",
          boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(99,102,241,0.1)",
          overflow: "hidden",
        }}>
          <div style={{ background: "#0d0d18", borderRadius: "14px", padding: isMobile ? "12px" : "20px" }}>
            {/* Mock navbar — hide tabs on mobile */}
            <div style={{
              display: "flex", alignItems: "center", gap: isMobile ? "8px" : "20px",
              padding: "10px 16px", background: "rgba(255,255,255,0.03)",
              borderRadius: "10px", marginBottom: "12px",
              border: "0.5px solid rgba(255,255,255,0.06)",
            }}>
              <div style={{ fontSize: "13px", fontWeight: 700, color: "#818cf8" }}>SpendLens</div>
              {!isMobile && ["Overview","Clusters","Transactions","Forecast","AI Chat"].map((t, i) => (
                <div key={t} style={{
                  fontSize: "11px", padding: "4px 10px", borderRadius: "6px",
                  background: i === 0 ? "rgba(99,102,241,0.15)" : "transparent",
                  color: i === 0 ? "#818cf8" : "#475569", fontWeight: 500,
                }}>{t}</div>
              ))}
              <div style={{ marginLeft: "auto" }}>
                <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#818cf8)" }} />
              </div>
            </div>

            {/* KPI cards */}
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: "8px", marginBottom: "10px" }}>
              {[
                { label: "TOTAL SPENT", value: "₹42,380", delta: "↑ 8.2%", color: "#ef4444" },
                { label: "AVG DAILY", value: "₹1,413", delta: "30 days", color: "#475569" },
                { label: "CLUSTERS", value: "5", delta: "ML", color: "#818cf8" },
                { label: "ANOMALIES", value: "3", delta: "Flagged", color: "#ef4444" },
              ].map((kpi, i) => (
                <div key={i} style={{
                  background: "rgba(255,255,255,0.03)", border: "0.5px solid rgba(255,255,255,0.06)",
                  borderRadius: "10px", padding: isMobile ? "10px" : "14px",
                }}>
                  <div style={{ fontSize: "8px", color: "#475569", letterSpacing: "0.08em", marginBottom: "4px" }}>{kpi.label}</div>
                  <div style={{ fontSize: isMobile ? "16px" : "20px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>{kpi.value}</div>
                  <div style={{ fontSize: "9px", color: kpi.color, marginTop: "3px" }}>{kpi.delta}</div>
                </div>
              ))}
            </div>

            {/* Charts row — stack on mobile */}
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1.4fr", gap: "10px" }}>
              <div style={{ background: "rgba(255,255,255,0.03)", border: "0.5px solid rgba(255,255,255,0.06)", borderRadius: "10px", padding: "14px" }}>
                <div style={{ fontSize: "11px", fontWeight: 600, color: "#94a3b8", marginBottom: "10px" }}>Spending Clusters</div>
                {[
                  { name: "Weekend splurge", pct: 78, color: "#f59e0b" },
                  { name: "Groceries", pct: 55, color: "#10b981" },
                  { name: "Work lunches", pct: 42, color: "#06b6d4" },
                  { name: "Subscriptions", pct: 28, color: "#818cf8" },
                ].map((c, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "7px" }}>
                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: c.color, flexShrink: 0 }} />
                    <div style={{ fontSize: "10px", color: "#64748b", flex: 1 }}>{c.name}</div>
                    <div style={{ flex: 2, height: "3px", background: "rgba(255,255,255,0.06)", borderRadius: "2px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${c.pct}%`, background: c.color, borderRadius: "2px" }} />
                    </div>
                  </div>
                ))}
              </div>

              {!isMobile && (
                <div style={{ background: "rgba(255,255,255,0.03)", border: "0.5px solid rgba(255,255,255,0.06)", borderRadius: "10px", padding: "14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                    <div style={{ fontSize: "11px", fontWeight: 600, color: "#94a3b8" }}>Recent Transactions</div>
                    <div style={{ fontSize: "10px", color: "#818cf8" }}>View all →</div>
                  </div>
                  {[
                    { merchant: "Amazon", date: "Mar 26", amount: "₹8,499", anomaly: true },
                    { merchant: "Swiggy", date: "Mar 25", amount: "₹340", anomaly: false },
                    { merchant: "Netflix", date: "Mar 24", amount: "₹649", anomaly: false },
                    { merchant: "BookMyShow", date: "Mar 23", amount: "₹2,110", anomaly: true },
                  ].map((t, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "7px 0", borderBottom: i < 3 ? "0.5px solid rgba(255,255,255,0.04)" : "none" }}>
                      <div style={{ width: "26px", height: "26px", borderRadius: "7px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px" }}>
                        {t.merchant[0]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "11px", fontWeight: 600, color: "#e2e8f0" }}>{t.merchant}</div>
                        <div style={{ fontSize: "10px", color: "#475569" }}>{t.date}</div>
                      </div>
                      {t.anomaly && <div style={{ fontSize: "9px", padding: "2px 6px", borderRadius: "4px", background: "rgba(239,68,68,0.1)", color: "#f87171" }}>Flagged</div>}
                      <div style={{ fontSize: "11px", fontWeight: 600, color: t.anomaly ? "#f87171" : "#e2e8f0", fontFamily: "JetBrains Mono, monospace" }}>{t.amount}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section style={{ borderTop: "0.5px solid rgba(255,255,255,0.06)", borderBottom: "0.5px solid rgba(255,255,255,0.06)", padding: isMobile ? "32px 20px" : "48px" }}>
        <div style={{
          maxWidth: "1100px", margin: "0 auto",
          display: "grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)",
          gap: isMobile ? "24px" : "32px", textAlign: "center",
        }}>
          {[
            { value: "₹2.4Cr+", label: "Transactions analysed" },
            { value: "99.2%", label: "Anomaly accuracy" },
            { value: "< 1s", label: "Load time" },
            { value: "Free", label: "Forever plan" },
          ].map((s, i) => (
            <div key={i}>
              <div style={{ fontSize: isMobile ? "28px" : "36px", fontWeight: 800, letterSpacing: "-1.5px", color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>{s.value}</div>
              <div style={{ fontSize: "12px", color: "#475569", marginTop: "6px" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" style={{ padding: isMobile ? "60px 20px" : "100px 48px", maxWidth: "1100px", margin: "0 auto" }}>
        <div style={{ marginBottom: isMobile ? "36px" : "64px" }}>
          <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#6366f1", marginBottom: "12px" }}>Features</div>
          <h2 style={{ fontSize: isMobile ? "32px" : "42px", fontWeight: 800, letterSpacing: "-2px", color: "#f1f5f9", lineHeight: 1.1 }}>
            Built different.<br />Actually intelligent.
          </h2>
        </div>
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)",
          gap: "1px", background: "rgba(255,255,255,0.06)",
          borderRadius: "16px", overflow: "hidden",
        }}>
          {[
            { icon: "◈", title: "K-Means Clustering", desc: "Real machine learning groups your transactions into spending behaviors automatically.", color: "#818cf8" },
            { icon: "◉", title: "Isolation Forest", desc: "Industry-standard anomaly detection flags unusual spending the moment it happens.", color: "#ef4444" },
            { icon: "◎", title: "Spending Forecast", desc: "Predictive models show where your spending is headed with confidence intervals.", color: "#f59e0b" },
            { icon: "◇", title: "AI Finance Chat", desc: "Ask your data anything in plain English. Powered by LLaMA 3.3 70B.", color: "#10b981" },
            { icon: "◈", title: "CSV Import", desc: "Upload any bank statement. Auto-detects columns, handles ₹ symbol.", color: "#06b6d4" },
            { icon: "◉", title: "Budget Goals", desc: "Set limits per cluster. Real-time progress with smart recommendations.", color: "#6366f1" },
          ].map((f, i) => (
            <div key={i}
              onMouseEnter={() => setHoveredFeature(i)}
              onMouseLeave={() => setHoveredFeature(null)}
              style={{
                background: hoveredFeature === i ? "rgba(99,102,241,0.05)" : "#0d0d18",
                padding: isMobile ? "24px 20px" : "36px 32px",
                transition: "background 0.2s",
              }}>
              <div style={{ fontSize: "20px", color: f.color, marginBottom: "12px", fontWeight: 700 }}>{f.icon}</div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "#f1f5f9", marginBottom: "8px" }}>{f.title}</div>
              <div style={{ fontSize: "13px", color: "#475569", lineHeight: 1.7 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" style={{
        padding: isMobile ? "60px 20px" : "100px 48px",
        borderTop: "0.5px solid rgba(255,255,255,0.06)",
        background: "rgba(255,255,255,0.015)",
      }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ marginBottom: isMobile ? "36px" : "64px" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#10b981", marginBottom: "12px" }}>How it works</div>
            <h2 style={{ fontSize: isMobile ? "32px" : "42px", fontWeight: 800, letterSpacing: "-2px", color: "#f1f5f9", lineHeight: 1.1 }}>
              From data to insights<br />in seconds.
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)", gap: isMobile ? "32px" : "48px" }}>
            {[
              { num: "1", title: "Connect your data", desc: "Upload a CSV from any Indian bank — HDFC, ICICI, SBI, Axis. Or add transactions manually.", color: "#6366f1" },
              { num: "2", title: "ML does the work", desc: "K-Means clustering runs automatically. Transactions grouped into spending personalities.", color: "#818cf8" },
              { num: "3", title: "Understand & act", desc: "See clusters, spot anomalies, forecast next month, ask AI anything about your finances.", color: "#10b981" },
            ].map((step, i) => (
              <div key={i} style={{ display: "flex", gap: isMobile ? "16px" : "0", flexDirection: isMobile ? "row" : "column" }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "10px",
                  background: `${step.color}15`, border: `0.5px solid ${step.color}30`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "14px", fontWeight: 800, color: step.color,
                  marginBottom: isMobile ? "0" : "20px",
                  fontFamily: "JetBrains Mono, monospace", flexShrink: 0,
                }}>
                  {step.num}
                </div>
                <div>
                  <h3 style={{ fontSize: "17px", fontWeight: 700, color: "#f1f5f9", marginBottom: "8px" }}>{step.title}</h3>
                  <p style={{ fontSize: "14px", color: "#475569", lineHeight: 1.75 }}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" style={{ padding: isMobile ? "60px 20px" : "100px 48px", maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ marginBottom: isMobile ? "32px" : "56px" }}>
          <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#f59e0b", marginBottom: "12px" }}>Pricing</div>
          <h2 style={{ fontSize: isMobile ? "32px" : "42px", fontWeight: 800, letterSpacing: "-2px", color: "#f1f5f9", lineHeight: 1.1 }}>
            Simple pricing.<br />No surprises.
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px" }}>

          {/* Free */}
          <div style={{
            background: "#0d0d18", border: "0.5px solid rgba(255,255,255,0.08)",
            borderRadius: "16px", padding: isMobile ? "24px" : "36px", transition: "all 0.2s",
          }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#64748b", marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Free</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "6px" }}>
              <span style={{ fontSize: "48px", fontWeight: 800, letterSpacing: "-2px", color: "#f1f5f9" }}>₹0</span>
            </div>
            <div style={{ fontSize: "13px", color: "#475569", marginBottom: "24px" }}>Free forever. No card needed.</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
              {["100 transactions/month", "5 AI spending clusters", "Anomaly detection", "Basic forecast", "CSV import", "50 AI chat messages/day"].map((f, i) => (
                <div key={i} style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <span style={{ color: "#334155", fontSize: "14px" }}>—</span>
                  <span style={{ fontSize: "13px", color: "#64748b" }}>{f}</span>
                </div>
              ))}
            </div>
            <button onClick={() => router.push("/auth")} style={{
              width: "100%", padding: "12px", borderRadius: "9px", fontSize: "13px", fontWeight: 600,
              background: "transparent", border: "0.5px solid rgba(255,255,255,0.12)",
              color: "#94a3b8", cursor: "pointer", fontFamily: "Outfit, sans-serif",
            }}>
              Get started free
            </button>
          </div>

          {/* Pro */}
          <div style={{
            background: "rgba(99,102,241,0.07)", border: "0.5px solid rgba(99,102,241,0.35)",
            borderRadius: "16px", padding: isMobile ? "24px" : "36px",
            position: "relative", boxShadow: "0 0 60px rgba(99,102,241,0.08)",
          }}>
            <div style={{
              position: "absolute", top: "16px", right: "16px",
              background: "#6366f1", color: "#fff", fontSize: "10px", fontWeight: 700,
              padding: "3px 10px", borderRadius: "100px", letterSpacing: "0.08em",
            }}>
              MOST POPULAR
            </div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#818cf8", marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Pro</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "6px" }}>
              <span style={{ fontSize: "48px", fontWeight: 800, letterSpacing: "-2px", color: "#f1f5f9" }}>₹299</span>
              <span style={{ fontSize: "14px", color: "#475569" }}>/mo</span>
            </div>
            <div style={{ fontSize: "13px", color: "#475569", marginBottom: "24px" }}>Billed monthly. Cancel anytime.</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
              {["Unlimited transactions", "Advanced ML clustering", "Priority anomaly detection", "6-month forecasting", "Multi-bank CSV support", "Unlimited AI chat", "Budget alerts via email", "PDF & Excel export"].map((f, i) => (
                <div key={i} style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <span style={{ color: "#6366f1", fontSize: "14px", fontWeight: 700 }}>✓</span>
                  <span style={{ fontSize: "13px", color: "#94a3b8" }}>{f}</span>
                </div>
              ))}
            </div>
            <button onClick={() => router.push("/auth")} style={{
              width: "100%", padding: "12px", borderRadius: "9px", fontSize: "13px", fontWeight: 700,
              background: "#6366f1", border: "none", color: "#fff",
              cursor: "pointer", fontFamily: "Outfit, sans-serif",
            }}>
              Start 14-day free trial →
            </button>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section style={{
        padding: isMobile ? "60px 20px" : "120px 48px", textAlign: "center",
        borderTop: "0.5px solid rgba(255,255,255,0.06)",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
          width: "500px", height: "300px",
          background: "radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <h2 style={{
            fontSize: isMobile ? "32px" : "52px",
            fontWeight: 800, letterSpacing: isMobile ? "-1.5px" : "-2.5px",
            color: "#f1f5f9", marginBottom: "16px", lineHeight: 1.08,
          }}>
            Take control of<br />your money today.
          </h2>
          <p style={{ fontSize: isMobile ? "14px" : "16px", color: "#475569", marginBottom: "32px" }}>
            Free forever. No credit card. Setup in under 2 minutes.
          </p>
          <button onClick={() => router.push("/auth")} style={{
            padding: isMobile ? "14px 28px" : "14px 36px", borderRadius: "10px",
            fontSize: "15px", fontWeight: 700,
            background: "#6366f1", border: "none", color: "#fff",
            cursor: "pointer", fontFamily: "Outfit, sans-serif",
            width: isMobile ? "100%" : "auto",
          }}>
            Get started for free →
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        padding: isMobile ? "24px 20px" : "28px 48px",
        borderTop: "0.5px solid rgba(255,255,255,0.06)",
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        justifyContent: "space-between", alignItems: "center",
        gap: isMobile ? "12px" : "0",
        textAlign: isMobile ? "center" : "left",
      }}>
        <div style={{
          fontSize: "15px", fontWeight: 800, letterSpacing: "-0.3px",
          background: "linear-gradient(135deg,#c7d2fe,#818cf8)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>
          SpendLens
        </div>
        <div style={{ fontSize: "12px", color: "#334155" }}>
          © 2025 SpendLens. All rights reserved.
        </div>
        <div style={{ display: "flex", gap: "24px" }}>
          {["Privacy", "Terms", "Contact"].map(item => (
            <a key={item} href="#" style={{
              fontSize: "12px", color: "#334155", textDecoration: "none", transition: "color 0.15s",
            }}
              onMouseEnter={e => (e.target as HTMLElement).style.color = "#64748b"}
              onMouseLeave={e => (e.target as HTMLElement).style.color = "#334155"}
            >{item}</a>
          ))}
        </div>
      </footer>

    </div>
  );
}