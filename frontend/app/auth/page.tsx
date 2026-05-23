"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const handleSubmit = async () => {
    setError("");
    setLoading(true);

    if (mode === "signup" && !name.trim()) {
      setError("Please enter your name"); setLoading(false); return;
    }
    if (!email.trim()) {
      setError("Please enter your email"); setLoading(false); return;
    }
    if (!password.trim()) {
      setError("Please enter your password"); setLoading(false); return;
    }

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = mode === "login" ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong"); setLoading(false); return; }

      router.push("/dashboard");
    } catch {
      setError("Connection error. Make sure backend is running.");
    }
    setLoading(false);
  };

  return (
    <main style={{
      background: "#0a0a0f",
      minHeight: "100vh",
      fontFamily: "Outfit, sans-serif",
      display: "flex",
      alignItems: isMobile ? "flex-start" : "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
      padding: isMobile ? "40px 0 40px" : "0",
    }}>

      {/* Background glow */}
      <div style={{
        position: "absolute", width: "600px", height: "600px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)",
        top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }} />

      <div style={{
        width: "100%", maxWidth: "420px",
        padding: isMobile ? "0 16px" : "0 20px",
        position: "relative", zIndex: 1,
      }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: isMobile ? "24px" : "36px" }}>
          <div style={{
            fontSize: isMobile ? "28px" : "32px", fontWeight: 800, letterSpacing: "-1px",
            background: "linear-gradient(135deg, #a5b4fc, #6366f1)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            marginBottom: "8px",
          }}>
            SpendLens
          </div>
          <div style={{ fontSize: "13px", color: "#475569" }}>
            AI-powered personal finance dashboard
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: "#111118", border: "0.5px solid #1e1e2e",
          borderRadius: "20px",
          padding: isMobile ? "20px 20px" : "32px",
          boxShadow: "0 0 40px rgba(99,102,241,0.08)",
        }}>

          {/* Mode switcher */}
          <div style={{
            display: "flex", background: "#0d0d14",
            border: "0.5px solid #1e1e2e", borderRadius: "10px",
            padding: "4px", marginBottom: isMobile ? "20px" : "28px",
          }}>
            {(["login", "signup"] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }}
                style={{
                  flex: 1, padding: "8px", borderRadius: "7px", fontSize: "13px",
                  fontWeight: 600, border: "none", cursor: "pointer",
                  fontFamily: "Outfit, sans-serif", transition: "all 0.2s",
                  background: mode === m ? "rgba(99,102,241,0.2)" : "transparent",
                  color: mode === m ? "#818cf8" : "#475569",
                }}>
                {m === "login" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          {/* Title */}
          <div style={{ marginBottom: isMobile ? "16px" : "24px" }}>
            <h2 style={{ fontSize: isMobile ? "18px" : "20px", fontWeight: 700, color: "#f1f5f9", marginBottom: "4px" }}>
              {mode === "login" ? "Welcome back 👋" : "Get started free 🚀"}
            </h2>
            <p style={{ fontSize: "13px", color: "#475569" }}>
              {mode === "login" ? "Sign in to your SpendLens account" : "Create your account in seconds"}
            </p>
          </div>

          {/* Fields */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

            {/* Name — signup only */}
            {mode === "signup" && (
              <div>
                <label style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Full Name
                </label>
                <div style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  background: "#16161f", border: "0.5px solid #2e2e3e",
                  borderRadius: "10px", padding: "0 14px",
                }}>
                  <span style={{ fontSize: "16px" }}>👤</span>
                  <input
                    value={name} onChange={e => setName(e.target.value)}
                    placeholder="Your full name"
                    style={{
                      flex: 1, background: "transparent", border: "none", outline: "none",
                      color: "#f1f5f9", fontSize: "14px", padding: "13px 0",
                      fontFamily: "Outfit, sans-serif",
                    }}
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Email Address
              </label>
              <div style={{
                display: "flex", alignItems: "center", gap: "10px",
                background: "#16161f", border: "0.5px solid #2e2e3e",
                borderRadius: "10px", padding: "0 14px",
              }}>
                <span style={{ fontSize: "16px" }}>✉️</span>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  style={{
                    flex: 1, background: "transparent", border: "none", outline: "none",
                    color: "#f1f5f9", fontSize: "14px", padding: "13px 0",
                    fontFamily: "Outfit, sans-serif",
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Password
              </label>
              <div style={{
                display: "flex", alignItems: "center", gap: "10px",
                background: "#16161f", border: "0.5px solid #2e2e3e",
                borderRadius: "10px", padding: "0 14px",
              }}>
                <span style={{ fontSize: "16px" }}>🔒</span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password} onChange={e => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "Min 6 characters" : "Your password"}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  style={{
                    flex: 1, background: "transparent", border: "none", outline: "none",
                    color: "#f1f5f9", fontSize: "14px", padding: "13px 0",
                    fontFamily: "Outfit, sans-serif",
                  }}
                />
                <button onClick={() => setShowPassword(!showPassword)} style={{
                  background: "none", border: "none", cursor: "pointer",
                  fontSize: "16px", padding: "0", lineHeight: 1,
                }}>
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                padding: "10px 14px", borderRadius: "8px",
                background: "rgba(239,68,68,0.08)", border: "0.5px solid rgba(239,68,68,0.2)",
                fontSize: "12px", color: "#f87171",
                display: "flex", alignItems: "center", gap: "6px",
              }}>
                ⚠️ {error}
              </div>
            )}

            {/* Submit */}
            <button onClick={handleSubmit} disabled={loading} style={{
              width: "100%", padding: "14px", borderRadius: "10px",
              fontSize: "14px", fontWeight: 700, border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              background: loading ? "#1e1e2e" : "linear-gradient(135deg, #6366f1, #818cf8)",
              color: loading ? "#475569" : "#fff",
              fontFamily: "Outfit, sans-serif", transition: "all 0.2s",
              boxShadow: loading ? "none" : "0 4px 20px rgba(99,102,241,0.3)",
              marginTop: "4px",
            }}>
              {loading ? "Please wait..." : mode === "login" ? "Sign In →" : "Create Account →"}
            </button>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "2px 0" }}>
              <div style={{ flex: 1, height: "0.5px", background: "#1e1e2e" }} />
              <span style={{ fontSize: "11px", color: "#475569" }}>or</span>
              <div style={{ flex: 1, height: "0.5px", background: "#1e1e2e" }} />
            </div>

            {/* Demo button */}
            <button onClick={() => {
              setEmail("demo@spendlens.com");
              setPassword("demo123");
              if (mode === "signup") setName("Demo User");
            }} style={{
              width: "100%", padding: "12px", borderRadius: "10px",
              fontSize: "13px", fontWeight: 600, border: "0.5px solid #2e2e3e",
              cursor: "pointer", background: "#16161f", color: "#94a3b8",
              fontFamily: "Outfit, sans-serif", transition: "all 0.2s",
            }}>
              🎮 Use Demo Account
            </button>

          </div>
        </div>

        {/* Footer links */}
        <div style={{ textAlign: "center", marginTop: "20px", fontSize: "12px", color: "#334155" }}>
          {mode === "login" ? (
            <>Don't have an account?{" "}
              <span onClick={() => setMode("signup")} style={{ color: "#818cf8", cursor: "pointer", fontWeight: 600 }}>
                Sign up free
              </span>
            </>
          ) : (
            <>Already have an account?{" "}
              <span onClick={() => setMode("login")} style={{ color: "#818cf8", cursor: "pointer", fontWeight: 600 }}>
                Sign in
              </span>
            </>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: "10px", fontSize: "11px", color: "#1e293b", paddingBottom: "20px" }}>
          🔒 Your data is encrypted and never shared
        </div>

      </div>
    </main>
  );
}