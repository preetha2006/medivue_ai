import { FileText, Trash2, Calendar, TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function ReportHistory({ reports, onSelect, onDelete, selectedId }) {
  if (!reports || reports.length === 0) return (
    <div style={{
      padding: "32px 20px", textAlign: "center",
      background: "rgba(255,255,255,0.02)",
      border: "1px dashed rgba(255,255,255,0.1)",
      borderRadius: "14px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <FileText size={32} color="rgba(255,255,255,0.15)" style={{ marginBottom: "10px" }} />
      <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "13px", margin: 0 }}>
        No reports uploaded yet.<br />Upload at least 2 reports to see trends.
      </p>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "'DM Sans', sans-serif" }}>
      {reports.map((report, i) => {
        const isSelected = report.id === selectedId;
        const trend = report.trend;

        return (
          <div
            key={report.id}
            onClick={() => onSelect && onSelect(report)}
            style={{
              display: "flex", alignItems: "center", gap: "12px",
              padding: "12px 14px",
              background: isSelected ? "rgba(0,212,170,0.08)" : "rgba(255,255,255,0.03)",
              border: `1px solid ${isSelected ? "rgba(0,212,170,0.25)" : "rgba(255,255,255,0.07)"}`,
              borderRadius: "12px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            <div style={{
              width: "38px", height: "38px",
              background: isSelected ? "rgba(0,212,170,0.15)" : "rgba(255,255,255,0.05)",
              borderRadius: "10px",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <FileText size={16} color={isSelected ? "#00d4aa" : "rgba(255,255,255,0.4)"} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Report name / number */}
              <p style={{
                margin: 0, color: "#fff", fontSize: "13px", fontWeight: "500",
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              }}>
                {report.name || `Report ${i + 1}`}
              </p>

              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "2px" }}>
                <Calendar size={10} color="rgba(255,255,255,0.3)" />
                {/* Show filename if available, fallback to date */}
                <span style={{
                  color: "rgba(255,255,255,0.35)", fontSize: "11px",
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  maxWidth: "160px",
                }}>
                  {report.fileName || report.date}
                </span>

                {report.abnormalCount > 0 && (
                  <span style={{
                    background: "rgba(255,159,67,0.12)", border: "1px solid rgba(255,159,67,0.2)",
                    borderRadius: "6px", padding: "1px 6px",
                    fontSize: "10px", color: "#ff9f43", flexShrink: 0,
                  }}>
                    {report.abnormalCount} abnormal
                  </span>
                )}
              </div>
            </div>

            {trend && (
              <div style={{ color: trend === "up" ? "#ff6b6b" : trend === "down" ? "#00d4aa" : "rgba(255,255,255,0.3)" }}>
                {trend === "up" ? <TrendingUp size={14} /> : trend === "down" ? <TrendingDown size={14} /> : <Minus size={14} />}
              </div>
            )}

            <button
              onClick={(e) => { e.stopPropagation(); onDelete && onDelete(report.id); }}
              style={{
                background: "none", border: "none",
                color: "rgba(255,100,100,0.4)", cursor: "pointer",
                padding: "4px", borderRadius: "6px",
                display: "flex", alignItems: "center",
                transition: "color 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.color = "#ff6b6b"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,100,100,0.4)"}
            >
              <Trash2 size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}