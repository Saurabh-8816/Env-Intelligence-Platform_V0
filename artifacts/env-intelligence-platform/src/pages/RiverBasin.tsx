import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, ReferenceLine, Cell, Legend
} from "recharts";
import { Droplets, AlertTriangle, Info, MapPin, RefreshCw, Loader2, Activity } from "lucide-react";

const BASINS = [
  { id: "mahanadi", name: "Mahanadi", states: "CG · OD", color: "#0EA5E9" },
  { id: "ganga", name: "Ganga", states: "UK · UP · BR · WB", color: "#6366F1" },
  { id: "yamuna", name: "Yamuna", states: "UK · DL · HR · UP", color: "#8B5CF6" },
  { id: "krishna", name: "Krishna", states: "MH · KA · AP · TG", color: "#22C55E" },
  { id: "godavari", name: "Godavari", states: "MH · TG · AP · OD", color: "#F97316" },
  { id: "narmada", name: "Narmada", states: "MP · GJ · MH", color: "#EF4444" },
];

interface Basin {
  id: string; name: string; catchmentKm2: number; lengthKm: number;
  states: string[]; origin: string; outfall: string;
  tributaries: string[]; majorDams: string[];
  mapCenter: number[]; mapZoom: number;
  dangerLevel: number; warningLevel: number; floodRisk: string;
  stations: Station[]; monthlyFlow: MonthlyFlow[];
  reservoirs: Reservoir[]; updatedAt: string;
}
interface Station {
  id: string; name: string; lat: number; lon: number;
  state: string; distFromOrigin: number;
  readings: { discharge: number; waterLevel: number; velocity: number; sedimentLoad: number;
    turbidity: number; ph: number; do: number; bod: number; tds: number; floodRisk: string };
}
interface MonthlyFlow { month: string; discharge: number; label: string }
interface Reservoir { name: string; frl: number; current: number; deadStorage: number; capacityMcm: number; live: number; lat: number; lon: number }

function RiverMap({ basin }: { basin: Basin }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (mapRef.current) { (mapRef.current as { remove: () => void }).remove(); mapRef.current = null; }

    import("leaflet").then((L) => {
      delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
      const map = L.map(ref.current!, { zoomControl: true });
      mapRef.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors", maxZoom: 18,
      }).addTo(map);
      map.setView(basin.mapCenter as [number, number], basin.mapZoom);

      // Station markers
      basin.stations.forEach(s => {
        const risk = s.readings.floodRisk;
        const bg = risk === "high" ? "#EF4444" : risk === "moderate" ? "#F59E0B" : "#22C55E";
        const icon = L.divIcon({
          className: "",
          html: `<div style="background:${bg};color:#fff;border:2px solid white;border-radius:50%;width:34px;height:34px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-family:Inter,sans-serif">
            <span style="font-size:10px;font-weight:700;line-height:1">${s.readings.waterLevel}m</span>
          </div>`,
          iconSize: [34, 34], iconAnchor: [17, 17],
        });
        const m = L.marker([s.lat, s.lon], { icon });
        m.bindPopup(`
          <div style="font-family:Inter,sans-serif;min-width:200px">
            <div style="font-weight:700;font-size:13px;margin-bottom:8px">📍 ${s.name} (${s.state})</div>
            <div style="font-size:11px;color:#475569;margin-bottom:6px">${s.distFromOrigin} km from origin</div>
            <table style="font-size:11px;border-collapse:collapse;width:100%">
              <tr><td style="color:#64748b">Water Level</td><td style="font-weight:600">${s.readings.waterLevel} m</td></tr>
              <tr><td style="color:#64748b">Discharge</td><td style="font-weight:600">${s.readings.discharge} cumecs</td></tr>
              <tr><td style="color:#64748b">Velocity</td><td style="font-weight:600">${s.readings.velocity} m/s</td></tr>
              <tr><td style="color:#64748b">pH</td><td style="font-weight:600">${s.readings.ph}</td></tr>
              <tr><td style="color:#64748b">DO</td><td style="font-weight:600">${s.readings.do} mg/L</td></tr>
              <tr><td style="color:#64748b">BOD</td><td style="font-weight:600">${s.readings.bod} mg/L</td></tr>
              <tr><td style="color:#64748b">TDS</td><td style="font-weight:600">${s.readings.tds} mg/L</td></tr>
              <tr><td style="color:#64748b">Flood Risk</td><td style="font-weight:600;color:${bg}">${risk.toUpperCase()}</td></tr>
            </table>
          </div>`);
        m.addTo(map);
      });

      // Reservoir markers
      basin.reservoirs.forEach(r => {
        const pct = Math.round(((r.current - r.deadStorage) / (r.frl - r.deadStorage)) * 100);
        const icon = L.divIcon({
          className: "",
          html: `<div style="background:#1D4ED8;color:#fff;border:2px solid white;border-radius:6px;width:44px;height:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-family:Inter,sans-serif">
            <span style="font-size:9px;font-weight:800;line-height:1">${pct}%</span>
            <span style="font-size:7px;opacity:0.8">FULL</span>
          </div>`,
          iconSize: [44, 32], iconAnchor: [22, 16],
        });
        const m = L.marker([r.lat, r.lon], { icon });
        m.bindPopup(`<div style="font-family:Inter,sans-serif;min-width:180px">
          <div style="font-weight:700;font-size:13px;margin-bottom:8px">🏞️ ${r.name}</div>
          <table style="font-size:11px;border-collapse:collapse;width:100%">
            <tr><td style="color:#64748b">Current Level</td><td style="font-weight:600">${r.current} m (RL)</td></tr>
            <tr><td style="color:#64748b">FRL</td><td style="font-weight:600">${r.frl} m</td></tr>
            <tr><td style="color:#64748b">Live Storage</td><td style="font-weight:600">${r.live} MCM</td></tr>
            <tr><td style="color:#64748b">Total Capacity</td><td style="font-weight:600">${r.capacityMcm} MCM</td></tr>
            <tr><td style="color:#64748b">% Full</td><td style="font-weight:600;color:#1D4ED8">${pct}%</td></tr>
          </table></div>`);
        m.addTo(map);
      });
    });
    return () => { if (mapRef.current) { (mapRef.current as { remove: () => void }).remove(); mapRef.current = null; } };
  }, [basin.id]);

  return (
    <>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <div ref={ref} style={{ width: "100%", height: "100%" }} />
    </>
  );
}

function FloodRiskBadge({ risk }: { risk: string }) {
  const cfg = risk === "high" ? { bg: "#FEE2E2", color: "#DC2626", border: "#FECACA", label: "🔴 HIGH FLOOD RISK" }
    : risk === "moderate" ? { bg: "#FEF3C7", color: "#D97706", border: "#FDE68A", label: "🟡 MODERATE RISK" }
    : { bg: "#F0FDF4", color: "#16A34A", border: "#BBF7D0", label: "🟢 LOW RISK" };
  return (
    <span style={{ fontSize: 11, fontWeight: 700, color: cfg.color,
      background: cfg.bg, padding: "4px 12px", borderRadius: 20, border: `1.5px solid ${cfg.border}` }}>
      {cfg.label}
    </span>
  );
}

function WaterClassBadge({ cl }: { cl: string }) {
  const cfg: Record<string, { bg: string; color: string }> = {
    A: { bg: "#D1FAE5", color: "#065F46" }, B: { bg: "#DBEAFE", color: "#1E40AF" },
    C: { bg: "#FEF3C7", color: "#92400E" }, D: { bg: "#FEE2E2", color: "#991B1B" },
  };
  const c = cfg[cl] ?? cfg.D;
  return <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 6, background: c.bg, color: c.color }}>Class {cl}</span>;
}

export default function RiverBasin() {
  const [selected, setSelected] = useState("mahanadi");

  const { data: basin, isLoading, refetch, isFetching } = useQuery<Basin>({
    queryKey: ["basin", selected],
    queryFn: () => fetch(`/api/riverbasin/${selected}`).then(r => r.json()),
    staleTime: 300000,
  });

  const basinColor = BASINS.find(b => b.id === selected)?.color ?? "#0EA5E9";

  return (
    <div style={{ padding: "24px 28px", minHeight: "100%" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>River Basin Dashboard</h1>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>Hydrology · Water Quality · Flood Risk · Reservoir Levels</p>
        </div>
        <button onClick={() => refetch()} style={{ display: "flex", alignItems: "center", gap: 6,
          padding: "8px 14px", background: "#1D4ED8", color: "white", border: "none",
          borderRadius: 9, fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
          {isFetching ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : <RefreshCw size={13} />}
          Refresh
        </button>
      </div>

      {/* Basin selector */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {BASINS.map(b => (
          <button key={b.id} onClick={() => setSelected(b.id)}
            style={{ padding: "7px 16px", borderRadius: 20, cursor: "pointer", fontSize: 12, fontWeight: 600, transition: "all 0.15s",
              background: selected === b.id ? b.color : "white",
              color: selected === b.id ? "white" : "#475569",
              border: `2px solid ${selected === b.id ? b.color : "#E2E8F0"}`,
              boxShadow: selected === b.id ? `0 2px 8px ${b.color}44` : "none" }}>
            {b.name}
            <span style={{ fontSize: 9, display: "block", fontWeight: 400, opacity: 0.8 }}>{b.states}</span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "#94a3b8" }}>
          <Loader2 size={24} style={{ animation: "spin 1s linear infinite", marginRight: 10 }} /> Loading basin data…
        </div>
      ) : basin ? (
        <>
          {/* Basin info + flood risk */}
          <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
            <div style={{ flex: 3, minWidth: 280, background: `${basinColor}0E`, border: `1.5px solid ${basinColor}33`,
              borderRadius: 14, padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: basinColor }}>{basin.name} River Basin</div>
                  <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{basin.origin} → {basin.outfall}</div>
                </div>
                <FloodRiskBadge risk={basin.floodRisk} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                {[
                  { label: "Catchment", value: `${(basin.catchmentKm2 / 1000).toFixed(0)}K km²` },
                  { label: "Length", value: `${basin.lengthKm} km` },
                  { label: "States", value: basin.states.join(", ") },
                  { label: "Danger Level", value: `${basin.dangerLevel} m` },
                ].map(item => (
                  <div key={item.label} style={{ background: "white", borderRadius: 8, padding: "8px 12px", border: "1px solid #E2E8F0" }}>
                    <div style={{ fontSize: 9.5, color: "#94a3b8", fontWeight: 600 }}>{item.label}</div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b", marginTop: 2 }}>{item.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 10, fontSize: 11, color: "#64748b" }}>
                <strong>Major Dams:</strong> {basin.majorDams.join(" · ")} &nbsp;|&nbsp;
                <strong>Tributaries:</strong> {basin.tributaries.join(", ")}
              </div>
            </div>

            {/* Reservoir levels */}
            {basin.reservoirs.length > 0 && (
              <div style={{ flex: 2, minWidth: 220, background: "white", border: "1px solid #E2E8F0",
                borderRadius: 14, padding: "14px 16px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", marginBottom: 10 }}>🏞️ Reservoir Levels</div>
                {basin.reservoirs.map(res => {
                  const pct = Math.round(((res.current - res.deadStorage) / (res.frl - res.deadStorage)) * 100);
                  const color = pct > 70 ? "#22C55E" : pct > 40 ? "#F59E0B" : "#EF4444";
                  return (
                    <div key={res.name} style={{ marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                        <span style={{ fontSize: 11.5, fontWeight: 600, color: "#1e293b" }}>{res.name}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color }}>{pct}% full</span>
                      </div>
                      <div style={{ height: 8, background: "#F1F5F9", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.5s" }} />
                      </div>
                      <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>
                        {res.current}m RL / FRL {res.frl}m · Live: {res.live} MCM
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Map + stations */}
          <div style={{ display: "flex", gap: 14, marginBottom: 16 }}>
            {/* Map */}
            <div style={{ flex: 2, minWidth: 300, height: 380, borderRadius: 14, overflow: "hidden",
              border: "1px solid #E2E8F0", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <RiverMap basin={basin} />
            </div>

            {/* Stations table */}
            <div style={{ flex: 1.5, background: "white", borderRadius: 14, border: "1px solid #E2E8F0",
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #F1F5F9",
                fontSize: 12, fontWeight: 700, color: "#1e293b", display: "flex", alignItems: "center", gap: 6 }}>
                <Activity size={14} color="#64748b" /> Monitoring Stations — Live Readings
              </div>
              <div style={{ overflowY: "auto", maxHeight: 340 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC" }}>
                      {["Station", "State", "Level (m)", "Flow (cumecs)", "pH", "DO", "BOD", "Risk"].map(h => (
                        <th key={h} style={{ padding: "8px 10px", textAlign: "left", color: "#64748b", fontWeight: 600, fontSize: 10 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {basin.stations.map(s => {
                      const risk = s.readings.floodRisk;
                      const riskColor = risk === "high" ? "#DC2626" : risk === "moderate" ? "#D97706" : "#16A34A";
                      const wc = s.readings.bod < 2 ? "A" : s.readings.bod < 3 ? "B" : s.readings.bod < 6 ? "C" : "D";
                      return (
                        <tr key={s.id} style={{ borderTop: "1px solid #F1F5F9" }}>
                          <td style={{ padding: "8px 10px", fontWeight: 600, color: "#1e293b" }}>
                            {s.name}<div style={{ fontSize: 9.5, color: "#94a3b8" }}>{s.distFromOrigin} km</div>
                          </td>
                          <td style={{ padding: "8px 10px", color: "#64748b" }}>{s.state}</td>
                          <td style={{ padding: "8px 10px", fontWeight: 700,
                            color: s.readings.waterLevel > basin.dangerLevel ? "#DC2626" : s.readings.waterLevel > basin.warningLevel ? "#D97706" : "#16A34A" }}>
                            {s.readings.waterLevel}
                          </td>
                          <td style={{ padding: "8px 10px" }}>{s.readings.discharge}</td>
                          <td style={{ padding: "8px 10px" }}>{s.readings.ph}</td>
                          <td style={{ padding: "8px 10px",
                            color: s.readings.do < 4 ? "#DC2626" : s.readings.do < 6 ? "#D97706" : "#16A34A",
                            fontWeight: 600 }}>{s.readings.do}</td>
                          <td style={{ padding: "8px 10px" }}><WaterClassBadge cl={wc} /></td>
                          <td style={{ padding: "8px 10px" }}>
                            <span style={{ fontSize: 10, fontWeight: 700, color: riskColor }}>{risk.toUpperCase()}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Monthly flow chart */}
          <div style={{ background: "white", borderRadius: 14, padding: "18px 22px",
            border: "1px solid #E2E8F0", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", marginBottom: 14 }}>
              📊 Mean Monthly Discharge (m³/s) — {basin.name} Basin
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={basin.monthlyFlow}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v)} />
                <Tooltip formatter={(v: number) => [`${v.toLocaleString()} m³/s`, "Discharge"]}
                  contentStyle={{ fontSize: 11 }} />
                <Bar dataKey="discharge" radius={[4, 4, 0, 0]}>
                  {basin.monthlyFlow.map((m) => (
                    <Cell key={m.month} fill={m.label === "Monsoon" ? basinColor : m.label === "Post-Monsoon" ? `${basinColor}99` : `${basinColor}44`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", gap: 16, marginTop: 8, justifyContent: "center" }}>
              {[["Monsoon", 1], ["Post-Monsoon", 0.6], ["Lean Season", 0.27]].map(([label, opacity]) => (
                <div key={String(label)} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 12, height: 12, borderRadius: 2, background: basinColor, opacity: opacity as number }} />
                  <span style={{ fontSize: 10.5, color: "#64748b" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Water quality parameters */}
          <div style={{ background: "white", borderRadius: 14, border: "1px solid #E2E8F0",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid #F1F5F9",
              fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
              💧 Water Quality Profile — {basin.name} (CPCB Class B Standards)
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#F8FAFC" }}>
                  {["Station", "Dist. (km)", "pH", "DO (mg/L)", "BOD (mg/L)", "COD (mg/L)", "TDS (mg/L)", "Turbidity (NTU)", "Coliform (MPN)", "Water Class"].map(h => (
                    <th key={h} style={{ padding: "8px 10px", textAlign: "left", fontSize: 10, color: "#64748b", fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {basin.stations.map(s => {
                  const r = s.readings;
                  const wc = r.bod < 2 ? "A" : r.bod < 3 ? "B" : r.bod < 6 ? "C" : "D";
                  const doFail = r.do < 4; const bodFail = r.bod > 3;
                  return (
                    <tr key={s.id} style={{ borderTop: "1px solid #F1F5F9" }}>
                      <td style={{ padding: "8px 10px", fontWeight: 600, fontSize: 12, color: "#1e293b" }}>{s.name}</td>
                      <td style={{ padding: "8px 10px", fontSize: 11.5, color: "#64748b" }}>{s.distFromOrigin}</td>
                      <td style={{ padding: "8px 10px", fontSize: 11.5 }}>{r.ph}</td>
                      <td style={{ padding: "8px 10px", fontSize: 11.5, color: doFail ? "#DC2626" : "#16A34A", fontWeight: doFail ? 700 : 400 }}>{r.do}</td>
                      <td style={{ padding: "8px 10px", fontSize: 11.5, color: bodFail ? "#DC2626" : "#16A34A", fontWeight: bodFail ? 700 : 400 }}>{r.bod}</td>
                      <td style={{ padding: "8px 10px", fontSize: 11.5 }}>{r.cod}</td>
                      <td style={{ padding: "8px 10px", fontSize: 11.5 }}>{r.tds}</td>
                      <td style={{ padding: "8px 10px", fontSize: 11.5 }}>{r.turbidity}</td>
                      <td style={{ padding: "8px 10px", fontSize: 11.5, color: r.coliform > 500 ? "#DC2626" : "#64748b" }}>{r.coliform}</td>
                      <td style={{ padding: "8px 10px" }}><WaterClassBadge cl={wc} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div style={{ padding: "10px 16px", background: "#F8FAFC", fontSize: 10.5, color: "#64748b" }}>
              CPCB Water Quality Classes: A = Drinking w/o treatment · B = Outdoor bathing · C = Drinking w/ treatment · D = Wildlife/fisheries
            </div>
          </div>
        </>
      ) : null}
      <style>{`@keyframes spin { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }`}</style>
    </div>
  );
}
