import { useState } from "react";
import { ChevronDown, ChevronUp, Info } from "lucide-react";

const statusConfig = {
  normal:   { color: "#00d4aa", bg: "rgba(0,212,170,0.1)",  border: "rgba(0,212,170,0.25)",  label: "Normal",   dot: "#00d4aa" },
  high:     { color: "#ff9f43", bg: "rgba(255,159,67,0.1)", border: "rgba(255,159,67,0.25)", label: "High",     dot: "#ff9f43" },
  low:      { color: "#ff6b6b", bg: "rgba(255,107,107,0.1)",border: "rgba(255,107,107,0.25)",label: "Low",      dot: "#ff6b6b" },
  critical: { color: "#ff4757", bg: "rgba(255,71,87,0.15)", border: "rgba(255,71,87,0.3)",   label: "Critical", dot: "#ff4757" },
};

function StatusBadge({ status }) {
  const cfg = statusConfig[status] || statusConfig.normal;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "5px",
      background: cfg.bg,
      border: `1px solid ${cfg.border}`,
      borderRadius: "20px",
      padding: "3px 10px",
      fontSize: "11px",
      fontWeight: "600",
      color: cfg.color,
      letterSpacing: "0.3px",
    }}>
      <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
      {cfg.label}
    </span>
  );
}

function BiomarkerRow({ marker, index }) {
  const [expanded, setExpanded] = useState(false);
  const status = marker.status?.toLowerCase() || "normal";
  const cfg = statusConfig[status] || statusConfig.normal;
  const isAbnormal = status !== "normal";

  return (
    <>
      <tr
        onClick={() => setExpanded(!expanded)}
        style={{
          cursor: "pointer",
          background: expanded ? "rgba(0,212,170,0.04)" : isAbnormal ? `${cfg.bg}` : "transparent",
          borderLeft: isAbnormal ? `3px solid ${cfg.dot}` : "3px solid transparent",
          transition: "background 0.2s",
        }}
      >
        <td style={{ padding: "14px 16px", color: "#fff", fontSize: "14px", fontWeight: "500" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {marker.name}
            {marker.explanation && <Info size={12} color="rgba(255,255,255,0.3)" />}
          </div>
        </td>
        <td style={{ padding: "14px 16px", color: cfg.color, fontSize: "14px", fontWeight: "600", textAlign: "right" }}>
          {marker.value} <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", fontWeight: "400" }}>{marker.unit}</span>
        </td>
        <td style={{ padding: "14px 16px", color: "rgba(255,255,255,0.4)", fontSize: "13px", textAlign: "center" }}>
          {marker.referenceRange || "—"}
        </td>
        <td style={{ padding: "14px 16px", textAlign: "center" }}>
          <StatusBadge status={status} />
        </td>
        <td style={{ padding: "14px 16px", textAlign: "center" }}>
          {expanded ? <ChevronUp size={14} color="rgba(255,255,255,0.4)" /> : <ChevronDown size={14} color="rgba(255,255,255,0.4)" />}
        </td>
      </tr>
      {expanded && marker.explanation && (
        <tr style={{ background: "rgba(0,0,0,0.2)" }}>
          <td colSpan={5} style={{ padding: "12px 16px 16px 16px" }}>
            <div style={{
              background: "rgba(0,212,170,0.05)",
              border: "1px solid rgba(0,212,170,0.15)",
              borderRadius: "10px",
              padding: "14px 16px",
              fontSize: "13px",
              color: "rgba(255,255,255,0.7)",
              lineHeight: "1.6",
            }}>
              <strong style={{ color: "#00d4aa", display: "block", marginBottom: "6px", fontSize: "12px", letterSpacing: "0.5px", textTransform: "uppercase" }}>
                What this means
              </strong>
              {marker.explanation}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function BiomarkerTable({ biomarkers }) {
  if (!biomarkers || biomarkers.length === 0) return null;

  const abnormal = biomarkers.filter(b => b.status?.toLowerCase() !== "normal");
  const normal = biomarkers.filter(b => b.status?.toLowerCase() === "normal");

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {abnormal.length > 0 && (
        <div style={{
          display: "flex", alignItems: "center", gap: "8px",
          marginBottom: "12px",
          padding: "10px 14px",
          background: "rgba(255,159,67,0.08)",
          border: "1px solid rgba(255,159,67,0.2)",
          borderRadius: "10px",
          fontSize: "13px",
          color: "#ff9f43",
        }}>
          ⚠️ <strong>{abnormal.length} abnormal value{abnormal.length > 1 ? "s" : ""} detected</strong>
          <span style={{ color: "rgba(255,255,255,0.4)" }}>— click any row to see explanation</span>
        </div>
      )}

      <div style={{
        background: "rgba(6,15,30,0.6)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "14px",
        overflow: "hidden",
      }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "rgba(0,0,0,0.3)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              {["Biomarker", "Value", "Reference Range", "Status", ""].map((h, i) => (
                <th key={i} style={{
                  padding: "12px 16px",
                  textAlign: i === 1 ? "right" : i === 2 || i === 3 ? "center" : "left",
                  fontSize: "11px",
                  fontWeight: "600",
                  color: "rgba(255,255,255,0.3)",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  fontFamily: "'Syne', sans-serif",
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...abnormal, ...normal].map((marker, i) => (
              <BiomarkerRow key={i} marker={marker} index={i} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}