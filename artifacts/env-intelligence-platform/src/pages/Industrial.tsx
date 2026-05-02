import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from "recharts";
import { CheckCircle, XCircle, Factory, AlertTriangle, FileText } from "lucide-react";

interface Industry {
  id: string; name: string; type: string; lat: number; lon: number;
  basin: string; state: string; category: string; capacity: string;
  emissions: Emissions;
  trend?: TrendPoint[];
}
interface Emissions {
  pm_stack: number; so2_stack: number; nox_stack: number; co_stack: number; mercury: number;
  pm_limit: number; so2_limit: number; nox_limit: number; co_limit: number; hg_limit: number;
  pm_status: string; so2_status: string; nox_status: string; co_status: string;
  effluent_ph: number; effluent_tss: number; effluent_cod: number; effluent_flow: number;
  co2eq: number; lastInspection: string; consentStatus: string; consentExpiry: string;
}
interface TrendPoint { month: string; pm: number; so2: number; nox: number }

const BASIN_OPTS = [
  { id: "", label: "All Basins" },
  { id: "mahanadi", label: "Mahanadi" },
  { id: "ganga", label: "Ganga" },
  { id: "yamuna", label: "Yamuna" },
  { id: "godavari", label: "Godavari" },
  { id: "krishna", label: "Krishna" },
];

function Stat({ value, label, color = "#1e293b" }: { value: string; label: string; color?: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 20, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 9.5, color: "#94a3b8", marginTop: 2 }}>{label}</div>
    </div>
  );
}

export default function Industrial() {
  const [basin, setBasin] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: industries = [] } = useQuery<Industry[]>({
    queryKey: ["industrial", basin],
    queryFn: () => fetch(`/api/industrial/list${basin ? `?basin=${basin}` : ""}`).then(r => r.json()),
  });

  const { data: detail } = useQuery<Industry>({
    queryKey: ["industrial-detail", selectedId],
    queryFn: () => fetch(`/api/industrial/${selectedId}`).then(r => r.json()),
    enabled: !!selectedId,
  });

  const selected = detail ?? industries.find(i => i.id === selectedId);
  const violations = industries.filter(i =>
    i.emissions.pm_status === "violation" || i.emissions.so2_status === "violation" ||
    i.emissions.nox_status === "violation" || i.emissions.consentStatus === "expired"
  ).length;

  const stackParams = selected ? [
    { param: "PM", measured: selected.emissions.pm_stack, limit: selected.emissions.pm_limit, unit: "mg/Nm³", status: selected.emissions.pm_status },
    { param: "SO₂", measured: selected.emissions.so2_stack, limit: selected.emissions.so2_limit, unit: "mg/Nm³", status: selected.emissions.so2_status },
    { param: "NOₓ", measured: selected.emissions.nox_stack, limit: selected.emissions.nox_limit, unit: "mg/Nm³", status: selected.emissions.nox_status },
    { param: "CO", measured: selected.emissions.co_stack, limit: selected.emissions.co_limit, unit: "mg/Nm³", status: selected.emissions.co_status },
  ] : [];

  return (
    <div style={{ padding: "24px 28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Industrial Stack Emissions</h1>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>CPCB Stack Emission Standards · Effluent Quality · Consent to Operate</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 10, padding: "8px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#DC2626" }}>{violations}</div>
            <div style={{ fontSize: 9.5, color: "#94a3b8" }}>Non-Compliant</div>
          </div>
          <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 10, padding: "8px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#16A34A" }}>{industries.length - violations}</div>
            <div style={{ fontSize: 9.5, color: "#94a3b8" }}>Compliant</div>
          </div>
        </div>
      </div>

      {/* Basin filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {BASIN_OPTS.map(b => (
          <button key={b.id} onClick={() => setBasin(b.id)}
            style={{ padding: "6px 14px", borderRadius: 20, fontSize: 11.5, fontWeight: 600, cursor: "pointer",
              background: basin === b.id ? "#0F3460" : "white", color: basin === b.id ? "white" : "#475569",
              border: `1.5px solid ${basin === b.id ? "#0F3460" : "#E2E8F0"}` }}>
            {b.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 16 }}>
        {/* Industry list */}
        <div style={{ width: 290, flexShrink: 0, maxHeight: 680, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          {industries.map(ind => {
            const em = ind.emissions;
            const hasViol = em.pm_status === "violation" || em.so2_status === "violation" || em.nox_status === "violation";
            const expired = em.consentStatus === "expired";
            const isSelected = selectedId === ind.id;
            return (
              <div key={ind.id} onClick={() => setSelectedId(ind.id)}
                style={{ background: isSelected ? "#EFF6FF" : "white",
                  border: `1.5px solid ${isSelected ? "#BFDBFE" : hasViol || expired ? "#FECACA" : "#E2E8F0"}`,
                  borderRadius: 10, padding: "10px 12px", cursor: "pointer", transition: "all 0.15s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>{ind.name}</div>
                  {(hasViol || expired) && <AlertTriangle size={13} color="#DC2626" />}
                </div>
                <div style={{ fontSize: 10.5, color: "#64748b", marginBottom: 6 }}>{ind.type} · {ind.state} · {ind.capacity}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {[
                    { label: "PM", status: em.pm_status, val: em.pm_stack },
                    { label: "SO₂", status: em.so2_status, val: em.so2_stack },
                    { label: "NOₓ", status: em.nox_status, val: em.nox_stack },
                  ].map(p => (
                    <span key={p.label} style={{ fontSize: 9.5, fontWeight: 700,
                      background: p.status === "compliant" ? "#DCFCE7" : "#FEE2E2",
                      color: p.status === "compliant" ? "#166534" : "#991B1B",
                      padding: "2px 6px", borderRadius: 5 }}>
                      {p.label}: {p.val}
                    </span>
                  ))}
                  {expired && (
                    <span style={{ fontSize: 9.5, fontWeight: 700, background: "#FEF3C7", color: "#92400E", padding: "2px 6px", borderRadius: 5 }}>
                      CONSENT EXPIRED
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 5 }}>
                  CO₂eq: {em.co2eq} t/yr · Inspection: {em.lastInspection}
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        {selected ? (
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: "#F8FAFC", border: "1.5px solid #E2E8F0", borderRadius: 14, padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#1e293b" }}>{selected.name}</div>
                  <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>
                    {selected.type} · {selected.state} · {selected.capacity} · Basin: {selected.basin}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ background: selected.emissions.consentStatus === "active" ? "#F0FDF4" : "#FEF2F2",
                    border: `1px solid ${selected.emissions.consentStatus === "active" ? "#BBF7D0" : "#FECACA"}`,
                    borderRadius: 10, padding: "6px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: selected.emissions.consentStatus === "active" ? "#16A34A" : "#DC2626" }}>
                      Consent: {selected.emissions.consentStatus.toUpperCase()}
                    </div>
                    <div style={{ fontSize: 9.5, color: "#94a3b8" }}>Expiry: {selected.emissions.consentExpiry}</div>
                  </div>
                  <div style={{ background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: 10, padding: "6px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#0369A1" }}>{selected.emissions.co2eq}</div>
                    <div style={{ fontSize: 9.5, color: "#94a3b8" }}>tCO₂eq/yr</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stack emission chart */}
            <div style={{ background: "white", borderRadius: 14, padding: "16px 20px",
              border: "1px solid #E2E8F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b", marginBottom: 14 }}>
                🏭 Stack Emission Parameters vs. CPCB Limits (mg/Nm³)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
                {stackParams.map(p => {
                  const pct = Math.min(150, (p.measured / p.limit) * 100);
                  const color = p.status === "compliant" ? "#22C55E" : "#EF4444";
                  return (
                    <div key={p.param} style={{ background: p.status === "compliant" ? "#F0FDF4" : "#FEF2F2",
                      border: `1.5px solid ${p.status === "compliant" ? "#BBF7D0" : "#FECACA"}`, borderRadius: 10, padding: "12px 14px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{p.param}</span>
                        <span style={{ fontSize: 13, fontWeight: 800, color }}>{p.measured} {p.unit}</span>
                      </div>
                      <div style={{ height: 8, background: "#E2E8F0", borderRadius: 4, marginBottom: 6, position: "relative" }}>
                        <div style={{ width: `${Math.min(100, pct)}%`, height: "100%", background: color, borderRadius: 4 }} />
                        <div style={{ position: "absolute", top: -2, left: "66.7%", width: 2, height: 12, background: "#64748b", borderRadius: 1 }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#64748b" }}>
                        <span>Limit: {p.limit} {p.unit}</span>
                        <span style={{ color, fontWeight: 600 }}>
                          {p.status === "compliant" ? "✓ Compliant" : `✗ Exceeds by ${(p.measured - p.limit).toFixed(0)}`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trend chart */}
            {detail?.trend && (
              <div style={{ background: "white", borderRadius: 14, padding: "16px 20px",
                border: "1px solid #E2E8F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b", marginBottom: 12 }}>
                  📈 Stack Emission Trend — Last 6 Months
                </div>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={detail.trend} barCategoryGap="30%">
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ fontSize: 11 }} />
                    <ReferenceLine y={selected.emissions.pm_limit} stroke="#EF4444" strokeDasharray="4 4" label={{ value: "PM Limit", position: "right", style: { fontSize: 9 } }} />
                    <Bar dataKey="pm" name="PM (mg/Nm³)" fill="#3B82F6" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="so2" name="SO₂ (mg/Nm³)" fill="#F97316" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="nox" name="NOₓ (mg/Nm³)" fill="#8B5CF6" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Effluent */}
            <div style={{ background: "white", borderRadius: 14, border: "1px solid #E2E8F0",
              boxShadow: "0 1px 4px rgba(0,0,0,0.05)", overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #F1F5F9",
                fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>
                💧 Effluent Discharge Parameters (Treated)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 0 }}>
                {[
                  { label: "pH", value: selected.emissions.effluent_ph, limit: "6.0–8.5", pass: selected.emissions.effluent_ph >= 6 && selected.emissions.effluent_ph <= 8.5 },
                  { label: "TSS (mg/L)", value: selected.emissions.effluent_tss, limit: "≤100", pass: selected.emissions.effluent_tss <= 100 },
                  { label: "COD (mg/L)", value: selected.emissions.effluent_cod, limit: "≤250", pass: selected.emissions.effluent_cod <= 250 },
                  { label: "Flow (KLD)", value: selected.emissions.effluent_flow, limit: "Consented", pass: true },
                ].map((item, i) => (
                  <div key={item.label} style={{ padding: "12px 16px", borderRight: i < 3 ? "1px solid #F1F5F9" : "none",
                    background: !item.pass ? "#FEF2F2" : "white" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: item.pass ? "#1e293b" : "#DC2626" }}>{item.value}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "#475569" }}>{item.label}</div>
                    <div style={{ fontSize: 10, color: "#94a3b8" }}>Limit: {item.limit}</div>
                    <div style={{ marginTop: 4 }}>
                      {item.pass ? <CheckCircle size={12} color="#16A34A" /> : <XCircle size={12} color="#DC2626" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
            background: "white", borderRadius: 14, border: "2px dashed #E2E8F0", color: "#94a3b8", fontSize: 13 }}>
            ← Select an industry to view detailed emissions
          </div>
        )}
      </div>
    </div>
  );
}
