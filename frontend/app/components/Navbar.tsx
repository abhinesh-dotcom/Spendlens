"use client";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "../context/ThemeContext";

const tabs = [
  { label: "Overview", path: "/dashboard", icon: "🏠" },
  { label: "Clusters", path: "/clusters", icon: "🧠" },
  { label: "Transactions", path: "/transactions", icon: "💳" },
  { label: "Forecast", path: "/forecast", icon: "🔮" },
  { label: "AI Chat", path: "/chat", icon: "💬" },
  { label: "Group", path: "/group", icon: "👥" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [userName, setUserName] = useState("AK");
  const [showMenu, setShowMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const dark = theme === "dark";

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (data.user?.name) setUserName(data.user.name);
    }).catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth");
  };

  const handleThemeToggle = () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("spendlens-theme", next);
    toggleTheme();
  };

  const initials = userName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <>
      {/* Desktop Navbar */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        display: isMobile ? "none" : "flex",
        alignItems: "center", padding: "0 32px", height: "56px",
        background: dark ? "rgba(10,10,15,0.85)" : "rgba(248,250,252,0.85)",
        backdropFilter: "blur(12px)",
        borderBottom: `0.5px solid ${dark ? "#1e1e2e" : "#e2e8f0"}`,
        gap: "32px", transition: "all 0.3s ease",
      }}>
        <div onClick={() => router.push("/dashboard")} style={{
          fontSize: "17px", fontWeight: 800, letterSpacing: "-0.5px",
          background: "linear-gradient(135deg, #a5b4fc, #6366f1)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          flexShrink: 0, cursor: "pointer",
        }}>
          SpendLens
        </div>

        <div style={{ display: "flex", gap: "4px" }}>
          {tabs.map((tab) => {
            const isActive = pathname === tab.path;
            return (
              <button key={tab.path} onClick={() => router.push(tab.path)} style={{
                padding: "6px 14px", borderRadius: "8px", fontSize: "13px",
                fontWeight: 500, border: "none", cursor: "pointer",
                transition: "all 0.15s",
                background: isActive ? "rgba(99,102,241,0.15)" : "transparent",
                color: isActive ? "#818cf8" : dark ? "#64748b" : "#475569",
                fontFamily: "Outfit, sans-serif",
              }}>
                {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "12px", position: "relative" }}>
          <div style={{ fontSize: "12px", fontFamily: "JetBrains Mono, monospace", color: dark ? "#475569" : "#94a3b8" }}>
            {new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
          </div>
          <button onClick={handleThemeToggle} style={{
            width: "32px", height: "32px", borderRadius: "8px",
            background: dark ? "#111118" : "#e2e8f0",
            border: `0.5px solid ${dark ? "#1e1e2e" : "#cbd5e1"}`,
            cursor: "pointer", fontSize: "16px",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s",
          }}>
            {dark ? "🌙" : "☀️"}
          </button>
          <div onClick={() => setShowMenu(!showMenu)} style={{
            width: "30px", height: "30px", borderRadius: "50%",
            background: "linear-gradient(135deg,#6366f1,#818cf8)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "11px", fontWeight: 700, color: "#fff",
            flexShrink: 0, cursor: "pointer",
          }}>
            {initials}
          </div>
          {showMenu && (
            <div style={{
              position: "absolute", top: "40px", right: 0, width: "180px",
              background: dark ? "#111118" : "#ffffff",
              border: `0.5px solid ${dark ? "#1e1e2e" : "#e2e8f0"}`,
              borderRadius: "12px", padding: "8px", zIndex: 100,
              boxShadow: dark ? "0 8px 32px rgba(0,0,0,0.4)" : "0 8px 32px rgba(0,0,0,0.1)",
            }}>
              <div style={{ padding: "8px 12px", borderBottom: `0.5px solid ${dark ? "#1e1e2e" : "#e2e8f0"}`, marginBottom: "4px" }}>
                <div style={{ fontSize: "13px", fontWeight: 600, color: dark ? "#f1f5f9" : "#0f172a" }}>{userName}</div>
                <div style={{ fontSize: "11px", color: "#475569" }}>Free plan</div>
              </div>
              <button onClick={() => { router.push("/dashboard"); setShowMenu(false); }} style={{
                width: "100%", padding: "8px 12px", background: "transparent",
                border: "none", color: dark ? "#94a3b8" : "#475569",
                fontSize: "13px", cursor: "pointer", textAlign: "left",
                borderRadius: "6px", fontFamily: "Outfit, sans-serif",
              }}>📊 Dashboard</button>
              <button onClick={handleThemeToggle} style={{
                width: "100%", padding: "8px 12px", background: "transparent",
                border: "none", color: dark ? "#94a3b8" : "#475569",
                fontSize: "13px", cursor: "pointer", textAlign: "left",
                borderRadius: "6px", fontFamily: "Outfit, sans-serif",
              }}>{dark ? "☀️ Light Mode" : "🌙 Dark Mode"}</button>
              <button onClick={handleLogout} style={{
                width: "100%", padding: "8px 12px", background: "transparent",
                border: "none", color: "#f87171", fontSize: "13px", cursor: "pointer",
                textAlign: "left", borderRadius: "6px", fontFamily: "Outfit, sans-serif",
              }}>🚪 Sign Out</button>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Top Bar */}
      {isMobile && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 16px", height: "52px",
          background: dark ? "rgba(10,10,15,0.95)" : "rgba(248,250,252,0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: `0.5px solid ${dark ? "#1e1e2e" : "#e2e8f0"}`,
        }}>
          <div style={{
            fontSize: "16px", fontWeight: 800, letterSpacing: "-0.5px",
            background: "linear-gradient(135deg, #a5b4fc, #6366f1)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            SpendLens
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button onClick={handleThemeToggle} style={{
              width: "32px", height: "32px", borderRadius: "8px",
              background: dark ? "#111118" : "#e2e8f0",
              border: `0.5px solid ${dark ? "#1e1e2e" : "#cbd5e1"}`,
              cursor: "pointer", fontSize: "14px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {dark ? "🌙" : "☀️"}
            </button>
            <button onClick={() => setShowMobileMenu(!showMobileMenu)} style={{
              width: "32px", height: "32px", borderRadius: "8px",
              background: dark ? "#111118" : "#e2e8f0",
              border: `0.5px solid ${dark ? "#1e1e2e" : "#cbd5e1"}`,
              cursor: "pointer", fontSize: "16px",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: dark ? "#94a3b8" : "#475569",
            }}>
              {showMobileMenu ? "✕" : "☰"}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Menu Overlay */}
      {isMobile && showMobileMenu && (
        <div style={{
          position: "fixed", top: "52px", left: 0, right: 0, bottom: 0,
          zIndex: 49, background: dark ? "rgba(10,10,15,0.98)" : "rgba(248,250,252,0.98)",
          backdropFilter: "blur(20px)",
          display: "flex", flexDirection: "column", padding: "24px 20px",
        }}>
          <div style={{ marginBottom: "8px" }}>
            <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "12px", padding: "0 8px" }}>
              Navigation
            </div>
            {tabs.map((tab) => {
              const isActive = pathname === tab.path;
              return (
                <button key={tab.path} onClick={() => { router.push(tab.path); setShowMobileMenu(false); }} style={{
                  width: "100%", display: "flex", alignItems: "center", gap: "12px",
                  padding: "14px 16px", borderRadius: "12px", marginBottom: "4px",
                  background: isActive ? "rgba(99,102,241,0.12)" : "transparent",
                  border: `0.5px solid ${isActive ? "rgba(99,102,241,0.25)" : "transparent"}`,
                  color: isActive ? "#818cf8" : dark ? "#94a3b8" : "#475569",
                  fontSize: "15px", fontWeight: isActive ? 600 : 400,
                  cursor: "pointer", textAlign: "left", fontFamily: "Outfit, sans-serif",
                  transition: "all 0.15s",
                }}>
                  <span style={{ fontSize: "18px" }}>{tab.icon}</span>
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: `0.5px solid ${dark ? "#1e1e2e" : "#e2e8f0"}` }}>
            <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "12px", padding: "0 8px" }}>
              Account
            </div>
            <div style={{ padding: "12px 16px", background: dark ? "#111118" : "#f1f5f9", borderRadius: "12px", marginBottom: "8px" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: dark ? "#f1f5f9" : "#0f172a" }}>{userName}</div>
              <div style={{ fontSize: "12px", color: "#475569" }}>Free plan</div>
            </div>
            <button onClick={handleLogout} style={{
              width: "100%", padding: "14px 16px", borderRadius: "12px",
              background: "rgba(239,68,68,0.08)", border: "0.5px solid rgba(239,68,68,0.2)",
              color: "#f87171", fontSize: "14px", fontWeight: 500,
              cursor: "pointer", textAlign: "left", fontFamily: "Outfit, sans-serif",
              display: "flex", alignItems: "center", gap: "10px",
            }}>
              🚪 Sign out
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav */}
      {isMobile && (
        <div style={{
          position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 50,
          display: "flex", alignItems: "center",
          background: dark ? "rgba(10,10,15,0.95)" : "rgba(248,250,252,0.95)",
          backdropFilter: "blur(12px)",
          borderTop: `0.5px solid ${dark ? "#1e1e2e" : "#e2e8f0"}`,
          padding: "8px 0 12px",
        }}>
          {tabs.map((tab) => {
            const isActive = pathname === tab.path;
            return (
              <button key={tab.path} onClick={() => { router.push(tab.path); setShowMobileMenu(false); }} style={{
                flex: 1, display: "flex", flexDirection: "column",
                alignItems: "center", gap: "4px",
                background: "transparent", border: "none",
                cursor: "pointer", padding: "4px 0",
                transition: "all 0.15s",
              }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "10px",
                  background: isActive ? "rgba(99,102,241,0.15)" : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "18px", transition: "all 0.15s",
                }}>
                  {tab.icon}
                </div>
                <span style={{
                  fontSize: "10px", fontWeight: isActive ? 600 : 400,
                  color: isActive ? "#818cf8" : dark ? "#475569" : "#94a3b8",
                  fontFamily: "Outfit, sans-serif",
                }}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}