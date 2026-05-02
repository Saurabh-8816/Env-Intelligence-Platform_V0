import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from "recharts";
import { CheckCircle, XCircle, AlertTriangle, Droplets, TrendingDown, TrendingUp, Minus } from "lucide-react";

interface District {
  id: string; district: string; state: string; basin: string;
  lat: number; lon: number; aquiferType: string;
  preMonsoon: number; postMonsoon: number; trend: string; waterTableDiff: number;
  quality: QualityParams;
  monthlyLevel?: MonthlyLevel[];
  compliance?: Record<string, string>;
}
interface QualityParams {
  tds: number; ph: number; hardness: number; nitrate: number;
  fluoride: number; arsenic: number; iron: number; chloride: number;
  alkalinity: number; turbidity: number;
}
interface MonthlyLevel { month: string; depth: number }

const BASIN_OPTS = [
  { id: "", label: "All Basins" },
  { id: "mahanadi", label: "Mahanadi" },
  { id: "ganga", label: "Ganga" },
  { id: "yamuna", label: "Yamuna" },
  { id: "krishna", label: "Krishna" },
  { id: "godavari", label: "Godavari" },
  { id: "narmada", label: "Narmada" },
];

function TrendIcon({ trend }: { trend: string }) {
  if (trend === "declining") return <TrendingDown size={14} color="#DC2626" />;
  if (trend === "rising") return <TrendingUp size={14} color="#16A34A" />;
  return <Minus size={14} color="#D97706" />;
}

function StatusBadge({ status }: { status: string }) {
  const cfg = status === "pass" ? { icon: <CheckCircle size={12} color="#16A34A" />, label: "Pass", color: "#16A34A", bg: "#F0FDF4" }
    : status === "acceptable" ? { icon: <AlertTriangle size={12} color="#D97706" />, label: "Acceptable", color: "#D97706", bg: "#FFFBEB" }
    : { icon: <XCircle size={12} color="#DC2626" />, label: "Exceed", color: "#DC2626", bg: "#FEF2F2" };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, background: cfg.bg,
      padding: "2px 8px", borderRadius: 6, width: "fit-content" }}>
      {cfg.icon}
      <span style={{ fontSize: 10.5, fontWeight: 600, color: cfg.color }}>{cfg.label}</span>
    </div>
  );
}

const BIS_LIMITS = [
  { key: "tds", param: "TDS", unit: "mg/L", acceptable: 500, permissible: 2000 },
  { key: "ph", param: "pH", unit: "", acceptable: "6.5–8.5", permissible: "No relaxation" },
  { key: "hardness", param: "Total Hardness", unit: "mg/L", acceptable: 300, permissible: 600 },
  { key: "nitrate", param: "Nitrate", unit: "mg/L", acceptable: 45, permissible: 45 },
  { key: "fluoride", param: "Fluoride", unit: "mg/L", acceptable: 1.0, permissible: 1.5 },
  { key: "arsenic", param: "Arsenic", unit: "mg/L", acceptable: 0.01, permissible: 0.01 },
  { key: "iron", param: "Iron", unit: "mg/L", acceptable: 0.3, permissible: 1.0 },
  { key: "chloride", param: "Chloride", unit: "mg/L", acceptable: 250, permissible: 1000 },
  { key: "turbidity", param: "Turbidity", unit: "NTU", acceptable: 1, permissible: 5 },
];

export default function Groundwater() {
  const [basinFilter, setBasinFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: districts = [] } = useQuery<District[]>({
    queryKey: ["groundwater", basinFilter],
    queryFn: () => fetch(`/api/groundwater/districts${basinFilter ? `?basin=${basinFilter}` : ""}`).then(r => r.json()),
  });

  const { data: detail } = useQuery<District>({
    queryKey: ["groundwater-detail", selectedId],
    queryFn: () => fetch(`/api/groundwater/${selectedId}`).then(r => r.json()),
    enabled: !!selectedId,
  });

  const selected = detail ?? (selectedId ? districts.find(d => d.id === selectedId) : null);

  return (
    <div style={{ padding: "24px 28px" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Groundwater Monitoring</h1>
        <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>Water table depth · BIS 10500 drinking water standards · Aquifer health</p>
      </div>

      {/* Basin filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
        {BASIN_OPTS.map(b => (
          <button key={b.id} onClick={() => setBasinFilter(b.id)}
            style={{ padding: "6px 14px", borderRadius: 20, fontSize: 11.5, fontWeight: 600, cursor: "pointer",
              background: basinFilter === b.id ? "#0F3460" : "white",
              color: basinFilter === b.id ? "white" : "#475569",
              border: `1.5px solid ${basinFilter === b.id ? "#0F3460" : "#E2E8F0"}` }}>
            {b.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 16 }}>
        {/* District list */}
        <div style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 8, maxHeight: 620, overflowY: "auto" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 2 }}>
            MONITORING WELLS ({districts.length})
          </div>
          {districts.map(d => {
            const trendColor = d.trend === "declining" ? "#DC2626" : d.trend === "rising" ? "#16A34A" : "#D97706";
            const isSelected = selectedId === d.id;
            return (
              <div key={d.id} onClick={() => setSelectedId(d.id)}
                style={{ background: isSelected ? "#EFF6FF" : "white", border: `1.5px solid ${isSelected ? "#BFDBFE" : "#E2E8F0"}`,
                  borderRadius: 10, padding: "10px 12px", cursor: "pointer", transition: "all 0.15s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>{d.district}</div>
                  <TrendIcon trend={d.trend} />
                </div>
                <div style={{ fontSize: 11, color: "#64748b" }}>{d.state} · {d.aquiferType}</div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#EF4444" }}>{d.preMonsoon}m</div>
                    <div style={{ fontSize: 9, color: "#94a3b8" }}>Pre-Monsoon</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#22C55E" }}>{d.postMonsoon}m</div>
                    <div style={{ fontSize: 9, color: "#94a3b8" }}>Post-Monsoon</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: trendColor }}>
                      {d.trend === "declining" ? "▼" : d.trend === "rising" ? "▲" : "─"} {Math.abs(d.waterTableDiff)}m
                    </div>
                    <div style={{ fontSize: 9, color: "#94a3b8" }}>Seasonal Δ</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        {selected ? (
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Header */}
            <div style={{ background: "#EFF6FF", border: "1.5px solid #BFDBFE", borderRadius: 14, padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#1e293b" }}>{selected.district}, {selected.state}</div>
                  <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>
                    Basin: <strong>{selected.basin}</strong> · Aquifer: <strong>{selected.aquiferType}</strong>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  {[["Pre-Monsoon Depth", `${selected.preMonsoon} m bgl`, "#EF4444"],
                    ["Post-Monsoon Depth", `${selected.postMonsoon} m bgl`, "#22C55E"],
                    ["Trend", selected.trend, selected.trend === "declining" ? "#DC2626" : selected.trend === "rising" ? "#16A34A" : "#D97706"]
                  ].map(([label, value, color]) => (
                    <div key={String(label)} style={{ textAlign: "center", background: "white", borderRadius: 10, padding: "8px 14px", border: "1px solid #E2E8F0" }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: String(color) }}>{value}</div>
                      <div style={{ fontSize: 9.5, color: "#94a3b8" }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Monthly depth chart */}
            {detail?.monthlyLevel && (
              <div style={{ background: "white", borderRadius: 14, padding: "16px 20px",
                border: "1px solid #E2E8F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b", marginBottom: 12 }}>
                  📈 Water Table Depth (m below ground level) — Annual Cycle
                </div>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={detail.monthlyLevel}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis reversed tick={{ fontSize: 11 }} label={{ value: "Depth (m bgl)", angle: -90, position: "insideLeft", style: { fontSize: 10 } }} />
                    <Tooltip formatter={(v: number) => [`${v} m bgl`, "Depth"]} contentStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="depth" stroke="#1D4ED8" strokeWidth={2.5} dot={{ r: 3 }} />
                    <ReferenceLine y={selected.preMonsoon} stroke="#EF4444" strokeDasharray="4 4" label={{ value: "Pre-Monsoon", position: "right", style: { fontSize: 9 } }} />
                    <ReferenceLine y={selected.postMonsoon} stroke="#22C55E" strokeDasharray="4 4" label={{ value: "Post-Monsoon", position: "right", style: { fontSize: 9 } }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Quality parameters */}
            {selected.quality && (
              <div style={{ background: "white", borderRadius: 14, border: "1px solid #E2E8F0",
                overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
                <div style={{ padding: "12px 16px", borderBottom: "1px solid #F1F5F9",
                  fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>
                  🧪 Water Quality — BIS 10500 Drinking Water Standards
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC" }}>
                      {["Parameter", "Measured", "BIS Acceptable", "BIS Permissible", "Status"].map(h => (
                        <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontSize: 10.5, color: "#64748b", fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {BIS_LIMITS.map(row => {
                      const val = selected.quality![row.key as keyof QualityParams];
                      const status = detail?.compliance?.[row.key] ?? "pass";
                      return (
                        <tr key={row.key} style={{ borderTop: "1px solid #F1F5F9" }}>
                          <td style={{ padding: "9px 12px", fontSize: 12, fontWeight: 600, color: "#1e293b" }}>{row.param}</td>
                          <td style={{ padding: "9px 12px", fontSize: 12.5, fontWeight: 700,
                            color: status === "pass" ? "#16A34A" : status === "acceptable" ? "#D97706" : "#DC2626" }}>
                            {val} {row.unit}
                          </td>
                          <td style={{ padding: "9px 12px", fontSize: 11.5, color: "#475569" }}>{row.acceptable} {row.unit}</td>
                          <td style={{ padding: "9px 12px", fontSize: 11.5, color: "#475569" }}>{row.permissible} {row.unit}</td>
                          <td style={{ padding: "9px 12px" }}><StatusBadge status={status} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div style={{ padding: "10px 14px", background: "#F8FAFC", fontSize: 10.5, color: "#64748b" }}>
                  Standards: BIS 10500:2012 · WHO Guidelines for Drinking Water Quality · CGWB Norms
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
            background: "white", borderRadius: 14, border: "2px dashed #E2E8F0", color: "#94a3b8", fontSize: 13 }}>
            ← Select a monitoring well to view details
          </div>
        )}
      </div>
    </div>
  );
}
