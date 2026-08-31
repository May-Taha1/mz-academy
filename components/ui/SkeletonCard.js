export function SkeletonCard() {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #E5E7EB",
        borderRadius: 14,
        overflow: "hidden",
        padding: 0,
      }}
    >
      {/* Top bar */}
      <div className="skel" style={{ height: 4 }} />
      <div style={{ padding: "22px 24px" }}>
        {/* Title */}
        <div className="skel" style={{ height: 17, width: "60%", borderRadius: 6, marginBottom: 14 }} />
        {/* Lines */}
        <div className="skel" style={{ height: 12, width: "100%", borderRadius: 4, marginBottom: 8 }} />
        <div className="skel" style={{ height: 12, width: "88%", borderRadius: 4, marginBottom: 8 }} />
        <div className="skel" style={{ height: 12, width: "72%", borderRadius: 4, marginBottom: 24 }} />
        {/* Button */}
        <div className="skel" style={{ height: 38, width: "100%", borderRadius: 8 }} />
      </div>
    </div>
  );
}

export function SkeletonStatCard() {
  return (
    <div style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 12, padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <div className="skel" style={{ height: 10, width: "55%", borderRadius: 4, marginBottom: 14 }} />
          <div className="skel" style={{ height: 32, width: "40%", borderRadius: 6 }} />
        </div>
        <div className="skel" style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0 }} />
      </div>
    </div>
  );
}
