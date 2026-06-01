import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

const COLORS = ["#00d4aa", "#0077ff", "#ff9f43", "#ff6b6b", "#a29bfe", "#fd79a8"];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(6,15,30,0.95)",
      border: "1px solid rgba(0,212,170,0.2)",
      borderRadius: "10px",
      padding: "10px 14px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "11px", margin: "0 0 6px" }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontSize: "13px", fontWeight: "600", margin: "2px 0" }}>
          {p.name}: {p.value} {p.payload?.unit || ""}
        </p>
      ))}
    </div>
  );
};

export default function TrendChart({ data, markers, title }) {
  if (!data || data.length === 0) return null;

  return (
    <div style={{
      background: "rgba(6,15,30,0.7)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "16px",
      padding: "20px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ marginBottom: "16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h3 style={{
          color: "#fff", fontSize: "15px", fontWeight: "600",
          margin: 0, fontFamily: "'Syne', sans-serif",
        }}>
          {title || "Health Trend"}
        </h3>
        <span style={{
          background: "rgba(0,212,170,0.1)", border: "1px solid rgba(0,212,170,0.2)",
          borderRadius: "20px", padding: "3px 10px",
          fontSize: "11px", color: "#00d4aa",
        }}>
          {data.length} reports
        </span>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="date"
            tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
            axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          {markers?.map((marker, i) => (
            <Line
              key={marker}
              type="monotone"
              dataKey={marker}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2.5}
              dot={{ fill: COLORS[i % COLORS.length], r: 4, strokeWidth: 0 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      {/* Legend */}
      {markers && markers.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "12px" }}>
          {markers.map((marker, i) => (
            <div key={marker} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "20px", height: "2px", background: COLORS[i % COLORS.length], borderRadius: "2px" }} />
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>{marker}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}