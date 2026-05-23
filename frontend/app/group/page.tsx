"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { getUserId } from "../../lib/utils";
import { CLUSTER_COLORS } from "../../lib/constants";

type Member = {
  user_id: number;
  name: string;
  role: string;
  total_spent: number;
  transaction_count: number;
  clusters: { name: string; total: number }[];
  joined_at: string;
};

type GroupData = {
  id: number;
  name: string;
  invite_code: string;
  created_by: number;
  my_role: string;
  member_count: number;
  total_spent: number;
  transaction_count: number;
  anomaly_count: number;
  clusters: { name: string; total: number }[];
  members: Member[];
};

function MemberAvatar({ name, size = 40 }: { name: string; size?: number }) {
  const colors = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#8b5cf6"];
  const color = colors[name.charCodeAt(0) % colors.length];
  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `linear-gradient(135deg, ${color}, ${color}99)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 700, color: "#fff", flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

export default function GroupPage() {
  const router = useRouter();
  const [groupData, setGroupData] = useState<GroupData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"overview" | "members" | "create" | "join">("overview");
  const [groupName, setGroupName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState<any>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    fetchGroup();
  }, []);

  const fetchGroup = async () => {
    const userId = getUserId();
    if (!userId) { setLoading(false); return; }
    try {
      const res = await fetch(`http://localhost:8000/api/groups/me?user_id=${userId}`);
      const data = await res.json();
      setGroupData(data);
      if (data) setTab("overview");
      else setTab("create");
    } catch { }
    setLoading(false);
  };

  const handleCreate = async () => {
    if (!groupName.trim()) { setError("Please enter a group name"); return; }
    setCreating(true); setError("");
    try {
      const userId = getUserId();
      const res = await fetch("http://localhost:8000/api/groups/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: groupName.trim(), user_id: Number(userId) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || "Failed to create group"); setCreating(false); return; }
      setSuccess(`Group "${data.name}" created!`);
      await fetchGroup();
    } catch { setError("Connection error"); }
    setCreating(false);
  };

  const handleJoin = async () => {
    if (!inviteCode.trim()) { setError("Please enter an invite code"); return; }
    setJoining(true); setError("");
    try {
      const userId = getUserId();
      const res = await fetch("http://localhost:8000/api/groups/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invite_code: inviteCode.trim().toUpperCase(), user_id: Number(userId) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || "Failed to join group"); setJoining(false); return; }
      setSuccess(`Joined "${data.name}" successfully!`);
      await fetchGroup();
    } catch { setError("Connection error"); }
    setJoining(false);
  };

  const handlePreview = async () => {
    if (inviteCode.length < 4) return;
    try {
      const res = await fetch(`http://localhost:8000/api/groups/preview/${inviteCode.toUpperCase()}`);
      if (res.ok) setPreview(await res.json());
      else setPreview(null);
    } catch { setPreview(null); }
  };

  const handleLeave = async () => {
    if (!confirm("Are you sure you want to leave this group?")) return;
    const userId = getUserId();
    await fetch(`http://localhost:8000/api/groups/leave?user_id=${userId}`, { method: "POST" });
    setGroupData(null);
    setTab("create");
  };

  const copyCode = () => {
    navigator.clipboard.writeText(groupData?.invite_code || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const maxMemberSpend = groupData ? Math.max(...groupData.members.map(m => m.total_spent), 1) : 1;
  const maxClusterTotal = groupData ? Math.max(...groupData.clusters.map(c => c.total), 1) : 1;

  return (
    <main style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "Outfit, sans-serif" }}>
      <Navbar />

      {/* Member detail overlay */}
      {selectedMember && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 60,
          background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "20px",
        }} onClick={() => setSelectedMember(null)}>
          <div style={{
            background: "#111118", border: "0.5px solid #1e1e2e",
            borderRadius: "20px", padding: "28px",
            width: "100%", maxWidth: "420px",
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "24px" }}>
              <MemberAvatar name={selectedMember.name} size={52} />
              <div>
                <div style={{ fontSize: "18px", fontWeight: 700, color: "#f1f5f9" }}>{selectedMember.name}</div>
                <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
                  {selectedMember.role === "admin" ? "👑 Group Admin" : "👤 Member"}
                </div>
              </div>
              <button onClick={() => setSelectedMember(null)} style={{
                marginLeft: "auto", background: "transparent", border: "none",
                color: "#475569", cursor: "pointer", fontSize: "20px",
              }}>✕</button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "20px" }}>
              {[
                { label: "Total Spent", value: `₹${selectedMember.total_spent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, color: "#f87171" },
                { label: "Transactions", value: selectedMember.transaction_count.toString(), color: "#818cf8" },
              ].map((stat, i) => (
                <div key={i} style={{ background: "#16161f", borderRadius: "10px", padding: "14px" }}>
                  <div style={{ fontSize: "10px", color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>{stat.label}</div>
                  <div style={{ fontSize: "20px", fontWeight: 700, color: stat.color, fontFamily: "JetBrains Mono, monospace" }}>{stat.value}</div>
                </div>
              ))}
            </div>

            {selectedMember.clusters.length > 0 && (
              <>
                <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>
                  Spending Clusters
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {selectedMember.clusters.map((c, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: CLUSTER_COLORS[i] || "#64748b", flexShrink: 0 }} />
                      <div style={{ fontSize: "12px", color: "#cbd5e1", flex: 1 }}>{c.name}</div>
                      <div style={{ fontSize: "12px", fontFamily: "JetBrains Mono, monospace", color: "#64748b" }}>
                        ₹{c.total.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {selectedMember.clusters.length === 0 && (
              <div style={{ textAlign: "center", padding: "20px", color: "#475569", fontSize: "13px" }}>
                No spending data yet
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ padding: isMobile ? "68px 16px 100px" : "80px 32px 40px" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px", gap: "12px", flexWrap: "wrap" }}>
          <div>
            <h1 style={{ fontSize: isMobile ? "20px" : "24px", fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.5px" }}>
              👨‍👩‍👧‍👦 Family & Groups
            </h1>
            <p style={{ fontSize: "13px", color: "#475569", marginTop: "4px" }}>
              {groupData ? `${groupData.name} · ${groupData.member_count} members` : "Create or join a group to see combined finances"}
            </p>
          </div>
          {groupData && (
            <button onClick={handleLeave} style={{
              padding: "8px 16px", borderRadius: "8px", fontSize: "12px", fontWeight: 600,
              background: "rgba(239,68,68,0.08)", border: "0.5px solid rgba(239,68,68,0.2)",
              color: "#f87171", cursor: "pointer", fontFamily: "Outfit, sans-serif",
            }}>
              Leave Group
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: "#475569" }}>Loading...</div>
        ) : !groupData ? (

          /* ── No group — show Create/Join UI ── */
          <div style={{ maxWidth: "560px", margin: "0 auto" }}>

            {/* Tab switcher */}
            <div style={{
              display: "flex", gap: "4px", padding: "4px", marginBottom: "24px",
              background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "12px",
            }}>
              {(["create", "join"] as const).map(t => (
                <button key={t} onClick={() => { setTab(t); setError(""); setSuccess(""); }} style={{
                  flex: 1, padding: "10px", borderRadius: "8px", fontSize: "14px", fontWeight: 600,
                  border: "none", cursor: "pointer", fontFamily: "Outfit, sans-serif",
                  background: tab === t ? "rgba(99,102,241,0.2)" : "transparent",
                  color: tab === t ? "#818cf8" : "#64748b", transition: "all 0.15s",
                }}>
                  {t === "create" ? "➕ Create Group" : "🔗 Join Group"}
                </button>
              ))}
            </div>

            {tab === "create" && (
              <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "16px", padding: "28px" }}>
                <div style={{ marginBottom: "24px" }}>
                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#f1f5f9", marginBottom: "6px" }}>
                    Create a Family Group
                  </div>
                  <div style={{ fontSize: "13px", color: "#475569" }}>
                    Create a group and share the invite code with your family members
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Group Name
                  </label>
                  <input
                    value={groupName}
                    onChange={e => setGroupName(e.target.value)}
                    placeholder="e.g. Kumar Family, Team Finance..."
                    onKeyDown={e => e.key === "Enter" && handleCreate()}
                    style={{
                      width: "100%", background: "#16161f", border: "0.5px solid #2e2e3e",
                      borderRadius: "10px", padding: "13px 16px", color: "#f1f5f9",
                      fontSize: "14px", outline: "none", fontFamily: "Outfit, sans-serif",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                {error && (
                  <div style={{ padding: "10px 14px", borderRadius: "8px", background: "rgba(239,68,68,0.08)", border: "0.5px solid rgba(239,68,68,0.2)", fontSize: "12px", color: "#f87171", marginBottom: "14px" }}>
                    ⚠️ {error}
                  </div>
                )}

                <button onClick={handleCreate} disabled={creating} style={{
                  width: "100%", padding: "13px", borderRadius: "10px", fontSize: "14px",
                  fontWeight: 700, border: "none",
                  cursor: creating ? "not-allowed" : "pointer",
                  background: creating ? "#1e1e2e" : "linear-gradient(135deg, #6366f1, #818cf8)",
                  color: creating ? "#475569" : "#fff",
                  fontFamily: "Outfit, sans-serif", transition: "all 0.2s",
                }}>
                  {creating ? "Creating..." : "Create Group →"}
                </button>

                <div style={{ marginTop: "20px", padding: "16px", background: "rgba(99,102,241,0.05)", border: "0.5px solid rgba(99,102,241,0.15)", borderRadius: "10px" }}>
                  <div style={{ fontSize: "12px", color: "#818cf8", fontWeight: 600, marginBottom: "6px" }}>💡 How it works</div>
                  <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.6 }}>
                    After creating, you'll get a 6-character code. Share it with family members and they can join using the Join Group tab. Everyone's spending stays private — only totals are shared.
                  </div>
                </div>
              </div>
            )}

            {tab === "join" && (
              <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "16px", padding: "28px" }}>
                <div style={{ marginBottom: "24px" }}>
                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#f1f5f9", marginBottom: "6px" }}>
                    Join a Family Group
                  </div>
                  <div style={{ fontSize: "13px", color: "#475569" }}>
                    Enter the 6-character invite code shared by your family member
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Invite Code
                  </label>
                  <input
                    value={inviteCode}
                    onChange={e => { setInviteCode(e.target.value.toUpperCase()); setPreview(null); }}
                    onBlur={handlePreview}
                    placeholder="e.g. KUM4X9"
                    maxLength={6}
                    style={{
                      width: "100%", background: "#16161f", border: "0.5px solid #2e2e3e",
                      borderRadius: "10px", padding: "13px 16px", color: "#f1f5f9",
                      fontSize: "18px", outline: "none", fontFamily: "JetBrains Mono, monospace",
                      letterSpacing: "0.2em", textAlign: "center",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                {/* Preview */}
                {preview && (
                  <div style={{
                    padding: "14px 16px", borderRadius: "10px", marginBottom: "16px",
                    background: "rgba(16,185,129,0.06)", border: "0.5px solid rgba(16,185,129,0.2)",
                  }}>
                    <div style={{ fontSize: "12px", color: "#10b981", fontWeight: 600, marginBottom: "4px" }}>✅ Group found!</div>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "#f1f5f9" }}>{preview.name}</div>
                    <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>{preview.member_count} member{preview.member_count !== 1 ? "s" : ""} already in this group</div>
                  </div>
                )}

                {error && (
                  <div style={{ padding: "10px 14px", borderRadius: "8px", background: "rgba(239,68,68,0.08)", border: "0.5px solid rgba(239,68,68,0.2)", fontSize: "12px", color: "#f87171", marginBottom: "14px" }}>
                    ⚠️ {error}
                  </div>
                )}

                <button onClick={handleJoin} disabled={joining || !inviteCode.trim()} style={{
                  width: "100%", padding: "13px", borderRadius: "10px", fontSize: "14px",
                  fontWeight: 700, border: "none",
                  cursor: joining || !inviteCode.trim() ? "not-allowed" : "pointer",
                  background: joining || !inviteCode.trim() ? "#1e1e2e" : "linear-gradient(135deg, #10b981, #06b6d4)",
                  color: joining || !inviteCode.trim() ? "#475569" : "#fff",
                  fontFamily: "Outfit, sans-serif", transition: "all 0.2s",
                }}>
                  {joining ? "Joining..." : "Join Group →"}
                </button>
              </div>
            )}
          </div>

        ) : (

          /* ── Has group — show dashboard ── */
          <div>

            {/* Invite code banner */}
            <div style={{
              background: "rgba(99,102,241,0.06)", border: "0.5px solid rgba(99,102,241,0.2)",
              borderRadius: "14px", padding: "16px 20px", marginBottom: "20px",
              display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap",
            }}>
              <div>
                <div style={{ fontSize: "11px", color: "#818cf8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
                  {groupData.my_role === "admin" ? "👑 Your Group Invite Code" : "🔑 Group Code"}
                </div>
                <div style={{ fontSize: "24px", fontWeight: 800, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace", letterSpacing: "0.2em" }}>
                  {groupData.invite_code}
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", marginLeft: isMobile ? "0" : "auto", flexWrap: "wrap" }}>
                <button onClick={copyCode} style={{
                  padding: "8px 16px", borderRadius: "8px", fontSize: "12px", fontWeight: 600,
                  background: copied ? "rgba(16,185,129,0.15)" : "rgba(99,102,241,0.15)",
                  border: `0.5px solid ${copied ? "rgba(16,185,129,0.3)" : "rgba(99,102,241,0.3)"}`,
                  color: copied ? "#10b981" : "#818cf8", cursor: "pointer", fontFamily: "Outfit, sans-serif",
                }}>
                  {copied ? "✓ Copied!" : "📋 Copy Code"}
                </button>
                <button onClick={() => {
                  const msg = `Join my SpendLens family group "${groupData.name}"! Use code: ${groupData.invite_code} at localhost:3000/group`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`);
                }} style={{
                  padding: "8px 16px", borderRadius: "8px", fontSize: "12px", fontWeight: 600,
                  background: "rgba(37,211,102,0.1)", border: "0.5px solid rgba(37,211,102,0.25)",
                  color: "#25d366", cursor: "pointer", fontFamily: "Outfit, sans-serif",
                }}>
                  📱 Share on WhatsApp
                </button>
              </div>
            </div>

            {/* Group KPI cards */}
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: "10px", marginBottom: "20px" }}>
              {[
                { label: "Group Total", value: `₹${groupData.total_spent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, color: "#f87171", icon: "💰" },
                { label: "Members", value: groupData.member_count.toString(), color: "#818cf8", icon: "👥" },
                { label: "Transactions", value: groupData.transaction_count.toString(), color: "#10b981", icon: "💳" },
                { label: "Anomalies", value: groupData.anomaly_count.toString(), color: groupData.anomaly_count > 0 ? "#ef4444" : "#10b981", icon: "🔺" },
              ].map((kpi, i) => (
                <div key={i} style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: isMobile ? "14px" : "18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <div style={{ fontSize: "10px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>{kpi.label}</div>
                    <span style={{ fontSize: "16px" }}>{kpi.icon}</span>
                  </div>
                  <div style={{ fontSize: isMobile ? "20px" : "24px", fontWeight: 700, color: kpi.color, fontFamily: "JetBrains Mono, monospace", letterSpacing: "-0.5px" }}>
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Main grid */}
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "14px", marginBottom: "14px" }}>

              {/* Members spending breakdown */}
              <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "20px" }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9", marginBottom: "18px", display: "flex", justifyContent: "space-between" }}>
                  <span>Member Spending</span>
                  <span style={{ fontSize: "11px", color: "#475569", fontWeight: 400 }}>Tap to see details</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  {groupData.members
                    .sort((a, b) => b.total_spent - a.total_spent)
                    .map((member, i) => (
                      <div key={member.user_id}
                        onClick={() => setSelectedMember(member)}
                        style={{ cursor: "pointer", transition: "opacity 0.15s" }}
                        onMouseEnter={e => e.currentTarget.style.opacity = "0.8"}
                        onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                          <MemberAvatar name={member.name} size={32} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <div style={{ fontSize: "13px", fontWeight: 600, color: "#e2e8f0", display: "flex", alignItems: "center", gap: "6px" }}>
                                {member.name}
                                {member.role === "admin" && <span style={{ fontSize: "10px" }}>👑</span>}
                                {i === 0 && <span style={{ fontSize: "9px", padding: "1px 6px", borderRadius: "8px", background: "rgba(239,68,68,0.1)", color: "#f87171" }}>Top spender</span>}
                              </div>
                              <div style={{ fontSize: "13px", fontWeight: 700, color: "#f87171", fontFamily: "JetBrains Mono, monospace" }}>
                                ₹{member.total_spent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div style={{ height: "4px", background: "#1e1e2e", borderRadius: "2px", overflow: "hidden", marginLeft: "42px" }}>
                          <div style={{
                            height: "100%", borderRadius: "2px",
                            background: `linear-gradient(90deg, #6366f1, #818cf8)`,
                            width: `${(member.total_spent / maxMemberSpend) * 100}%`,
                            transition: "width 0.8s ease",
                          }} />
                        </div>
                        <div style={{ fontSize: "11px", color: "#475569", marginTop: "3px", marginLeft: "42px" }}>
                          {member.transaction_count} transactions · {groupData.total_spent > 0 ? ((member.total_spent / groupData.total_spent) * 100).toFixed(1) : 0}% of group total
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Group cluster breakdown */}
              <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "20px" }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9", marginBottom: "18px" }}>
                  Group Spending Clusters
                </div>
                {groupData.clusters.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "30px", color: "#475569", fontSize: "13px" }}>
                    No cluster data yet — members need to add transactions first
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    {groupData.clusters
                      .sort((a, b) => b.total - a.total)
                      .map((c, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: CLUSTER_COLORS[i] || "#64748b", flexShrink: 0 }} />
                          <div style={{ fontSize: "13px", color: "#cbd5e1", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {c.name}
                          </div>
                          <div style={{ flex: 2, height: "5px", borderRadius: "3px", background: "#1e1e2e", overflow: "hidden" }}>
                            <div style={{
                              height: "100%", borderRadius: "3px",
                              background: CLUSTER_COLORS[i] || "#64748b",
                              width: `${(c.total / maxClusterTotal) * 100}%`,
                              transition: "width 0.8s ease",
                            }} />
                          </div>
                          <div style={{ fontSize: "12px", fontFamily: "JetBrains Mono, monospace", color: "#64748b", minWidth: "60px", textAlign: "right" }}>
                            ₹{c.total.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>

            {/* Members grid */}
            <div style={{ background: "#111118", border: "0.5px solid #1e1e2e", borderRadius: "14px", padding: "20px" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#f1f5f9", marginBottom: "18px" }}>
                All Members
              </div>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(auto-fill, minmax(200px,1fr))", gap: "10px" }}>
                {groupData.members.map((member) => (
                  <div key={member.user_id}
                    onClick={() => setSelectedMember(member)}
                    style={{
                      background: "#16161f", border: "0.5px solid #1e1e2e",
                      borderRadius: "12px", padding: "16px", cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = "#2e2e3e"; e.currentTarget.style.background = "#1a1a2e"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "#1e1e2e"; e.currentTarget.style.background = "#16161f"; }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                      <MemberAvatar name={member.name} size={36} />
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: 600, color: "#e2e8f0" }}>{member.name}</div>
                        <div style={{ fontSize: "10px", color: "#475569" }}>
                          {member.role === "admin" ? "👑 Admin" : "👤 Member"}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: "18px", fontWeight: 700, color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace", letterSpacing: "-0.5px" }}>
                      ₹{member.total_spent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </div>
                    <div style={{ fontSize: "11px", color: "#475569", marginTop: "2px" }}>
                      {member.transaction_count} transactions
                    </div>
                    <div style={{ marginTop: "8px", height: "3px", background: "#1e1e2e", borderRadius: "2px", overflow: "hidden" }}>
                      <div style={{
                        height: "100%", background: "linear-gradient(90deg,#6366f1,#818cf8)",
                        width: `${groupData.total_spent > 0 ? (member.total_spent / groupData.total_spent) * 100 : 0}%`,
                        borderRadius: "2px",
                      }} />
                    </div>
                    <div style={{ fontSize: "10px", color: "#475569", marginTop: "3px" }}>
                      {groupData.total_spent > 0 ? ((member.total_spent / groupData.total_spent) * 100).toFixed(1) : 0}% of group
                    </div>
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