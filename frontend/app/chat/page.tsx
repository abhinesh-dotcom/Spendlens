"use client";
import { useState, useEffect, useRef } from "react";
import Navbar from "../components/Navbar";
import { getUserId } from "../../lib/utils";
import { CLUSTER_COLORS } from "../../lib/constants";

const SUGGESTED_QUESTIONS = [
  "Why did I overspend this month?",
  "Which cluster should I cut first?",
  "How can I reach 30% savings rate?",
  "What are my biggest spending patterns?",
  "Which transactions look suspicious?",
  "Give me a budget plan for next month",
  "How does my spending compare week over week?",
  "What subscriptions am I paying for?",
];

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isTyping?: boolean;
};

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: "4px", alignItems: "center", padding: "4px 0" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: "6px", height: "6px", borderRadius: "50%", background: "#818cf8",
          animation: "bounce 1.2s infinite",
          animationDelay: `${i * 0.2}s`,
        }} />
      ))}
      <style>{`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }`}</style>
    </div>
  );
}

function MessageBubble({ msg, userInitials }: { msg: Message; userInitials: string }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex", gap: "8px", alignItems: "flex-start",
      flexDirection: isUser ? "row-reverse" : "row",
      marginBottom: "14px",
    }}>
      <div style={{
        width: "28px", height: "28px", borderRadius: "50%", flexShrink: 0,
        background: isUser
          ? "linear-gradient(135deg,#6366f1,#818cf8)"
          : "linear-gradient(135deg,#10b981,#06b6d4)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "10px", fontWeight: 700, color: "#fff",
      }}>
        {isUser ? userInitials : "AI"}
      </div>
      <div style={{
        maxWidth: "78%", padding: "10px 14px",
        borderRadius: isUser ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
        background: isUser ? "rgba(99,102,241,0.15)" : "#16161f",
        border: `0.5px solid ${isUser ? "rgba(99,102,241,0.3)" : "#2e2e3e"}`,
        fontSize: "13px", lineHeight: 1.7, color: "#e2e8f0",
      }}>
        {msg.isTyping ? <TypingIndicator /> : (
          <div style={{ whiteSpace: "pre-wrap" }}>
            {msg.content.split("\n").map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        )}
        {!msg.isTyping && (
          <div style={{ fontSize: "10px", color: "#475569", marginTop: "6px", textAlign: isUser ? "right" : "left" }}>
            {msg.timestamp.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([{
    id: "welcome",
    role: "assistant",
    content: "👋 Hi! I'm SpendLens AI. I have full access to your spending data.\n\nAsk me anything about your finances! Try:\n• \"Why did I overspend this month?\"\n• \"Which cluster should I cut first?\"\n• \"Give me a savings plan\"",
    timestamp: new Date(),
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [clusters, setClusters] = useState<any[]>([]);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [userInitials, setUserInitials] = useState("ME");
  const [isMobile, setIsMobile] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (data.user?.name) {
        const initials = data.user.name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
        setUserInitials(initials);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const userId = getUserId();
    const q = userId ? `?user_id=${userId}` : "";
    Promise.all([
      fetch(`http://localhost:8000/api/transactions/?limit=100${userId ? `&user_id=${userId}` : ""}`).then(r => r.json()),
      fetch(`http://localhost:8000/api/clusters/${q}`).then(r => r.json()),
      fetch(`http://localhost:8000/api/anomalies/${q}`).then(r => r.json()),
    ]).then(([txns, cls, anm]) => {
      setTransactions(Array.isArray(txns) ? txns : []);
      setClusters(Array.isArray(cls) ? cls : []);
      setAnomalies(Array.isArray(anm) ? anm : []);
      setDataLoaded(true);
    }).catch(() => setDataLoaded(true));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text.trim(), timestamp: new Date() };
    const typingMsg: Message = { id: "typing", role: "assistant", content: "", timestamp: new Date(), isTyping: true };
    setMessages(prev => [...prev, userMsg, typingMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, transactions, clusters, anomalies }),
      });
      const data = await res.json();
      setMessages(prev => [...prev.filter(m => m.id !== "typing"), {
        id: (Date.now() + 1).toString(),
        role: "assistant" as const,
        content: data.reply || "Sorry, I could not process that.",
        timestamp: new Date(),
      }]);
    } catch {
      setMessages(prev => [...prev.filter(m => m.id !== "typing"), {
        id: (Date.now() + 1).toString(),
        role: "assistant" as const,
        content: "⚠️ Connection error. Please try again.",
        timestamp: new Date(),
      }]);
    }
    setLoading(false);
  };

  const totalSpent = transactions.reduce((s, t) => s + (t.amount || 0), 0);

  const SidebarContent = () => (
    <>
      {/* Data context */}
      <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "16px" }}>
        <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>
          📊 Live Data
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {[
            { label: "Transactions", value: transactions.length.toString(), color: "#818cf8" },
            { label: "Total Spent", value: `₹${totalSpent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, color: "#f1f5f9" },
            { label: "Clusters", value: clusters.length.toString(), color: "#10b981" },
            { label: "Anomalies", value: anomalies.length.toString(), color: anomalies.length > 0 ? "#ef4444" : "#10b981" },
          ].map((item, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "12px", color: "#64748b" }}>{item.label}</span>
              <span style={{ fontSize: "13px", fontWeight: 700, color: item.color, fontFamily: "JetBrains Mono, monospace" }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Clusters */}
      {clusters.length > 0 && (
        <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "16px" }}>
          <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>
            🧠 Clusters
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {clusters.map((c: any) => (
              <div key={c.cluster_id} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: CLUSTER_COLORS[c.cluster_id] || "#64748b", flexShrink: 0 }} />
                <span style={{ fontSize: "11px", color: "#94a3b8", flex: 1 }}>{c.name}</span>
                <span style={{ fontSize: "11px", fontFamily: "JetBrains Mono, monospace", color: CLUSTER_COLORS[c.cluster_id] || "#64748b" }}>
                  ₹{Number(c.total).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Anomalies */}
      {anomalies.length > 0 && (
        <div style={{ background: "#111118", border: "0.5px solid rgba(239,68,68,0.2)", borderRadius: "14px", padding: "16px" }}>
          <div style={{ fontSize: "11px", fontWeight: 600, color: "#ef4444", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>
            🔺 Anomalies
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {anomalies.slice(0, 4).map((a: any, i: number) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: "11px", color: "#94a3b8" }}>{a.merchant}</span>
                <span style={{ fontSize: "11px", fontFamily: "JetBrains Mono, monospace", color: "#f87171" }}>
                  ₹{Number(a.amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested questions */}
      <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "16px" }}>
        <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>
          💡 Try asking
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {SUGGESTED_QUESTIONS.slice(4).map((q, i) => (
            <button key={i} onClick={() => { sendMessage(q); setShowSidebar(false); }} style={{
              background: "transparent", border: "0.5px solid #1e1e2e",
              borderRadius: "8px", padding: "8px 10px",
              color: "#64748b", fontSize: "11px", cursor: "pointer",
              textAlign: "left", fontFamily: "Outfit, sans-serif",
              transition: "all 0.15s", lineHeight: 1.4,
            }}>
              {q}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <main style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "Outfit, sans-serif" }}>
      <Navbar />

      {/* Mobile sidebar overlay */}
      {isMobile && showSidebar && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 45,
          background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)",
        }} onClick={() => setShowSidebar(false)}>
          <div style={{
            position: "absolute", right: 0, top: 0, bottom: 0,
            width: "280px", background: "#0d0d14",
            borderLeft: "0.5px solid #1e1e2e",
            padding: "68px 16px 100px",
            overflowY: "auto",
            display: "flex", flexDirection: "column", gap: "10px",
          }} onClick={e => e.stopPropagation()}>
            <SidebarContent />
          </div>
        </div>
      )}

      <div style={{
        padding: isMobile ? "68px 0 0" : "80px 32px 40px",
        display: isMobile ? "block" : "grid",
        gridTemplateColumns: "1fr 300px",
        gap: "16px",
        height: isMobile ? "calc(100vh - 68px)" : "calc(100vh - 56px)",
      }}>

        {/* Chat area */}
        <div style={{
          display: "flex", flexDirection: "column",
          height: isMobile ? "calc(100vh - 68px)" : "calc(100vh - 120px)",
        }}>

          {/* Chat header */}
          <div style={{
            background: "#111118",
            border: isMobile ? "none" : "0.5px solid #1e1e2e",
            borderBottom: "0.5px solid #1e1e2e",
            borderRadius: isMobile ? "0" : "14px 14px 0 0",
            padding: "14px 16px",
            display: "flex", alignItems: "center", gap: "12px",
          }}>
            <div style={{
              width: "32px", height: "32px", borderRadius: "50%",
              background: "linear-gradient(135deg,#10b981,#06b6d4)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px",
            }}>🤖</div>
            <div>
              <div style={{ fontSize: "14px", fontWeight: 700, color: "#f1f5f9" }}>SpendLens AI</div>
              <div style={{ fontSize: "11px", color: dataLoaded ? "#10b981" : "#475569" }}>
                {dataLoaded ? `● Live · ${transactions.length} transactions` : "● Connecting..."}
              </div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: "8px", alignItems: "center" }}>
              <div style={{
                fontSize: "11px", padding: "4px 10px", borderRadius: "20px",
                background: "rgba(99,102,241,0.1)", color: "#818cf8",
                border: "0.5px solid rgba(99,102,241,0.2)",
              }}>
                {isMobile ? "LLaMA" : "Groq · LLaMA 3.3"}
              </div>
              {/* Mobile sidebar toggle */}
              {isMobile && (
                <button onClick={() => setShowSidebar(true)} style={{
                  width: "32px", height: "32px", borderRadius: "8px",
                  background: "#16161f", border: "0.5px solid #2e2e3e",
                  color: "#64748b", cursor: "pointer", fontSize: "14px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>📊</button>
              )}
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: "auto", padding: isMobile ? "16px" : "20px",
            background: "#0d0d14",
            border: isMobile ? "none" : "0.5px solid #1e1e2e",
            borderTop: "none",
          }}>
            {messages.map(msg => (
              <MessageBubble key={msg.id} msg={msg} userInitials={userInitials} />
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested chips */}
          <div style={{
            background: "#111118",
            border: isMobile ? "none" : "0.5px solid #1e1e2e",
            borderTop: "0.5px solid #1e1e2e",
            padding: "10px 16px",
            display: "flex", gap: "6px", overflowX: "auto",
            scrollbarWidth: "none",
          }}>
            {SUGGESTED_QUESTIONS.slice(0, isMobile ? 3 : 4).map((q, i) => (
              <button key={i} onClick={() => sendMessage(q)} style={{
                padding: "5px 12px", borderRadius: "20px", fontSize: "11px",
                fontWeight: 500, background: "transparent",
                border: "0.5px solid #2e2e3e", color: "#64748b",
                cursor: "pointer", whiteSpace: "nowrap",
                fontFamily: "Outfit, sans-serif", flexShrink: 0,
              }}>
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{
            background: "#111118",
            border: isMobile ? "none" : "0.5px solid #1e1e2e",
            borderTop: "0.5px solid #1e1e2e",
            borderRadius: isMobile ? "0" : "0 0 14px 14px",
            padding: isMobile ? "10px 16px 16px" : "14px 16px",
            display: "flex", gap: "10px", alignItems: "flex-end",
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={isMobile ? "Ask about your spending..." : "Ask anything about your spending... (Enter to send)"}
              rows={1}
              style={{
                flex: 1, background: "#16161f", border: "0.5px solid #2e2e3e",
                borderRadius: "10px", padding: "10px 14px",
                color: "#f1f5f9", fontSize: "13px", resize: "none",
                fontFamily: "Outfit, sans-serif", outline: "none",
                lineHeight: 1.5, maxHeight: "100px", overflowY: "auto",
              }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              style={{
                width: "40px", height: "40px", borderRadius: "10px",
                background: loading || !input.trim() ? "#1e1e2e" : "linear-gradient(135deg,#6366f1,#818cf8)",
                border: "none",
                cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "16px", transition: "all 0.2s", flexShrink: 0,
              }}>
              {loading ? "⏳" : "→"}
            </button>
          </div>
        </div>

        {/* Desktop Sidebar */}
        {!isMobile && (
          <div style={{
            display: "flex", flexDirection: "column", gap: "10px",
            overflowY: "auto", maxHeight: "calc(100vh - 120px)",
          }}>
            <SidebarContent />
          </div>
        )}
      </div>
    </main>
  );
}