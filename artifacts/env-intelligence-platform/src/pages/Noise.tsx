import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Volume2, VolumeX, RefreshCw, MapPin } from "lucide-react";

interface Zone {
  id: string; name: string; type: string; city: string; lat: number; lon: number; basin: string;
  currentDb: number; dayLimit: number; nightLimit: number;
  status: string; isDaytime: boolean; exceedance: number;
  hourly?: HourlyPoint[];
}
interface HourlyPoint { hour: string; db: number; limit: number }

const ZONE_TYPES = ["", "Silence", "Residential", "Commercial", "Industrial"];
const TYPE_COLORS: Record<string, string> = {
  Silence: "#6366F1", Residential: "#22C55E", Commercial: "#F59E0B", Industrial: "#EF4444",
};
const TYPE_ICONS: Record<string, string> = {
  Silence: "🔇", Residential: "🏠", Commercial: "🏬", Industrial: "🏭",
};

function DbGauge({ value, limit }: { value: number; limit: number }) {
  const pct = Math.min(100, (value / 90) * 100);
  const limitPct = Math.min(100, (limit / 90) * 100);
  const color = value <= limit ? "#22C55E" : value <= limit + 5 ? "#F59E0B" : "#EF4444";
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 28, fontWeight: 900, color, lineHeight: 1 }}>{value}</span>
        <span style={{ fontSize: 11, color: "#94a3b8", alignSelf: "flex-end" }}>dB(A)</span>
      </div>
      <div style={{ position: "relative", height: 10, background: "#F1F5F9", borderRadius: 5 }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: `${pct}%`, height: "100%",
          background: `linear-gradient(90deg, #22C55E, ${color})`, borderRadius: 5 }} />
        <div style={{ position: "absolute", top: -3, left: `${limitPct}%`, width: 2.5, height: 16,
          background: "#1e293b", borderRadius: 1, transform: "translateX(-50%)" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9.5, color: "#94a3b8", marginTop: 3 }}>
        <span>40 dB</span><span style={{ color: "#475569" }}>Limit: {limit} dB</span><span>90 dB</span>
      </div>
    </div>
  );
}

export default function Noise() {
  const [typeFilter, setTypeFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: zones = [], refetch, isFetching } = useQuery<Zone[]>({
    queryKey: ["noise-zones"],
    queryFn: () => fetch("/api/noise/zones").then(r => r.json()),
    refetchInterval: 60000,
  });

  const { data: detail } = useQuery<Zone>({
    queryKey: ["noise-detail", selectedId],
    queryFn: () => fetch(`/api/noise/${selectedId}`).then(r => r.json()),
    enabled: !!selectedId,
    refetchInterval: 30000,
  });

  const filtered = typeFilter ? zones.filter(z => z.type === typeFilter) : zones;
  const violations = filtered.filter(z => z.status === "violation").length;
  const selected = detail ?? (selectedId ? zones.find(z => z.id === selectedId) : null);

  const CPCB_STANDARDS = [
    { zone: "Silence Zone", day: 50, night: 40, eg: "Hospitals, Schools, Courts" },
    { zone: "Residential", day: 55, night: 45, eg: "Colonies, residential areas" },
    { zone: "Commercial", day: 65, night: 55, eg: "Markets, business areas" },
    { zone: "Industrial", day: 75, night: 70, eg: "MIDC, industrial estates" },
  ];

  return (
    <div style={{ padding: "24px 28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Noise Pollution Tracker</h1>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>CPCB Noise Standards · Day/Night Limits · Zone Classification</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ background: violations > 0 ? "#FEF2F2" : "#F0FDF4",
            border: `1px solid ${violations > 0 ? "#FECACA" : "#BBF7D0"}`, borderRadius: 10, padding: "7px 14px", textAlign: "center" }}>
            <span style={{ fontSize: 16, fontWeight: 800, color: violations > 0 ? "#DC2626" : "#16A34A" }}>{violations}</span>
            <span style={{ fontSize: 10, color: "#94a3b8", display: "block" }}>Violations</span>
          </div>
          <button onClick={() => refetch()}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
              background: "#1D4ED8", color: "white", border: "none", borderRadius: 9, fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
            <RefreshCw size={13} style={{ animation: isFetching ? "spin 1s linear infinite" : "none" }} />
            Refresh
          </button>
        </div>
      </div>

      {/* Zone type filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {ZONE_TYPES.map(t => (
          <button key={t} onClick={() => setTypeFilter(t)}
            style={{ padding: "6px 14px", borderRadius: 20, fontSize: 11.5, fontWeight: 600, cursor: "pointer",
              background: typeFilter === t ? (t ? TYPE_COLORS[t] : "#0F3460") : "white",
              color: typeFilter === t ? "white" : "#475569",
              border: `1.5px solid ${typeFilter === t ? (t ? TYPE_COLORS[t] : "#0F3460") : "#E2E8F0"}` }}>
            {t ? `${TYPE_ICONS[t]} ${t}` : "All Zones"}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 16 }}>
        {/* Zone cards */}
        <div style={{ width: 280, flexShrink: 0, maxHeight: 680, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map(z => {
            const color = TYPE_COLORS[z.type] ?? "#6B7280";
            const isSelected = selectedId === z.id;
            const isViolation = z.status === "violation";
            return (
              <div key={z.id} onClick={() => setSelectedId(z.id)}
                style={{ background: isSelected ? "#EFF6FF" : "white",
                  border: `1.5px solid ${isSelected ? "#BFDBFE" : isViolation ? "#FECACA" : "#E2E8F0"}`,
                  borderRadius: 10, padding: "11px 13px", cursor: "pointer", transition: "all 0.15s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>{z.name}</div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "white", background: color,
                    padding: "2px 7px", borderRadius: 6 }}>{TYPE_ICONS[z.type]} {z.type}</span>
                </div>
                <div style={{ fontSize: 10.5, color: "#64748b", marginBottom: 6 }}>
                  <MapPin size={9} style={{ verticalAlign: "middle", marginRight: 2 }} />{z.city}
                </div>
                <DbGauge value={z.currentDb} limit={z.isDaytime ? z.dayLimit : z.nightLimit} />
                <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 10, color: "#94a3b8" }}>{z.isDaytime ? "☀️ Daytime" : "🌙 Night"}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 700,
                    color: isViolation ? "#DC2626" : "#16A34A",
                    background: isViolation ? "#FEE2E2" : "#DCFCE7",
                    padding: "2px 8px", borderRadius: 6 }}>
                    {isViolation ? `+${z.exceedance} dB over limit` : "Compliant"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
          {selected ? (
            <>
              {/* Header */}
              <div style={{ background: `${TYPE_COLORS[selected.type] ?? "#6B7280"}10`,
                border: `1.5px solid ${TYPE_COLORS[selected.type] ?? "#6B7280"}33`,
                borderRadius: 14, padding: "16px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#1e293b" }}>
                      {TYPE_ICONS[selected.type]} {selected.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>
                      {selected.city} · {selected.type} Zone · Basin: {selected.basin}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12 }}>
                    {[
                      ["Current", `${selected.currentDb} dB(A)`, selected.status === "violation" ? "#DC2626" : "#16A34A"],
                      ["Day Limit", `${selected.dayLimit} dB(A)`, "#475569"],
                      ["Night Limit", `${selected.nightLimit} dB(A)`, "#475569"],
                    ].map(([label, value, color]) => (
                      <div key={String(label)} style={{ textAlign: "center", background: "white", borderRadius: 10, padding: "8px 14px", border: "1px solid #E2E8F0" }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: String(color) }}>{value}</div>
                        <div style={{ fontSize: 9.5, color: "#94a3b8" }}>{label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Hourly chart */}
              {detail?.hourly && (
                <div style={{ background: "white", borderRadius: 14, padding: "16px 20px",
                  border: "1px solid #E2E8F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b", marginBottom: 12 }}>
                    📈 24-Hour Noise Profile — {selected.name}
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={detail.hourly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                      <XAxis dataKey="hour" tick={{ fontSize: 10 }} interval={2} />
                      <YAxis domain={[35, 85]} tick={{ fontSize: 10 }} unit=" dB" />
                      <Tooltip formatter={(v: number) => [`${v} dB(A)`, ""]} contentStyle={{ fontSize: 11 }} />
                      <ReferenceLine y={selected.dayLimit} stroke="#F59E0B" strokeDasharray="5 5"
                        label={{ value: `Day Limit (${selected.dayLimit})`, position: "right", style: { fontSize: 9 } }} />
                      <ReferenceLine y={selected.nightLimit} stroke="#8B5CF6" strokeDasharray="5 5"
                        label={{ value: `Night (${selected.nightLimit})`, position: "right", style: { fontSize: 9 } }} />
                      <ReferenceLine x="06:00" stroke="#FCD34D" strokeDasharray="3 3" />
                      <ReferenceLine x="22:00" stroke="#FCD34D" strokeDasharray="3 3" />
                      <Line type="monotone" dataKey="db" stroke="#3B82F6" strokeWidth={2.5} dot={false} name="Noise Level" />
                    </LineChart>
                  </ResponsiveContainer>
                  <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 4 }}>
                    Yellow dashed lines: Daytime window (06:00–22:00) · Orange: Day limit · Purple: Night limit
                  </div>
                </div>
              )}

              {/* CPCB Standards table */}
              <div style={{ background: "white", borderRadius: 14, border: "1px solid #E2E8F0",
                overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
                <div style={{ padding: "12px 16px", borderBottom: "1px solid #F1F5F9",
                  fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>
                  📋 CPCB Noise Standards (EP Act Rules 2000)
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC" }}>
                      {["Zone", "Daytime (dB)", "Nighttime (dB)", "Examples"].map(h => (
                        <th key={h} style={{ padding: "8px 14px", textAlign: "left", fontSize: 10.5, color: "#64748b", fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CPCB_STANDARDS.map(s => (
                      <tr key={s.zone} style={{ borderTop: "1px solid #F1F5F9",
                        background: s.zone === selected.type ? "#EFF6FF" : "white" }}>
                        <td style={{ padding: "9px 14px", fontWeight: s.zone === selected.type ? 700 : 500, color: "#1e293b", fontSize: 12 }}>
                          {TYPE_ICONS[s.zone]} {s.zone}
                          {s.zone === selected.type && <span style={{ fontSize: 9, background: "#BFDBFE", color: "#1D4ED8", borderRadius: 4, padding: "1px 5px", marginLeft: 6 }}>CURRENT</span>}
                        </td>
                        <td style={{ padding: "9px 14px", fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{s.day} dB(A)</td>
                        <td style={{ padding: "9px 14px", fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{s.night} dB(A)</td>
                        <td style={{ padding: "9px 14px", fontSize: 11, color: "#64748b" }}>{s.eg}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ padding: "9px 14px", background: "#F8FAFC", fontSize: 10.5, color: "#64748b" }}>
                  Source: CPCB Noise Pollution (Regulation & Control) Rules 2000 · The Environment (Protection) Act 1986
                </div>
              </div>
            </>
          ) : (
            <>
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
                background: "white", borderRadius: 14, border: "2px dashed #E2E8F0",
                color: "#94a3b8", fontSize: 13, minHeight: 200 }}>
                ← Select a monitoring zone to view the 24-hour noise profile
              </div>
              {/* CPCB reference table always visible */}
              <div style={{ background: "white", borderRadius: 14, border: "1px solid #E2E8F0", overflow: "hidden" }}>
                <div style={{ padding: "12px 16px", borderBottom: "1px solid #F1F5F9",
                  fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>
                  📋 CPCB Noise Standards Reference
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC" }}>
                      {["Zone", "Daytime dB(A)", "Nighttime dB(A)", "Examples"].map(h => (
                        <th key={h} style={{ padding: "8px 14px", textAlign: "left", fontSize: 10.5, color: "#64748b", fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CPCB_STANDARDS.map(s => (
                      <tr key={s.zone} style={{ borderTop: "1px solid #F1F5F9" }}>
                        <td style={{ padding: "9px 14px", fontWeight: 600, fontSize: 12, color: TYPE_COLORS[s.zone] }}>
                          {TYPE_ICONS[s.zone]} {s.zone}
                        </td>
                        <td style={{ padding: "9px 14px", fontSize: 13, fontWeight: 700 }}>{s.day}</td>
                        <td style={{ padding: "9px 14px", fontSize: 13, fontWeight: 700 }}>{s.night}</td>
                        <td style={{ padding: "9px 14px", fontSize: 11, color: "#64748b" }}>{s.eg}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }`}</style>
    </div>
  );
}
