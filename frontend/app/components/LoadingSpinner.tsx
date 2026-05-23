export default function LoadingSpinner() {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      height: "100vh", background: "#0a0a0f", flexDirection: "column", gap: "16px",
    }}>
      <div style={{
        width: "40px", height: "40px", borderRadius: "50%",
        border: "3px solid #1e1e2e",
        borderTop: "3px solid #6366f1",
        animation: "spin 0.8s linear infinite",
      }} />
      <div style={{ fontSize: "13px", color: "#475569", fontFamily: "Outfit, sans-serif" }}>
        Loading SpendLens...
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}