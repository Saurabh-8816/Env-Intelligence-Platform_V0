import { useQuery } from "@tanstack/react-query";
import { CheckCircle, XCircle, AlertTriangle, Info, FileText, Download } from "lucide-react";

interface LiveData {
  aqi: { value: number; pm25: number; pm10: number; no2: number; co: number; status: string };
  water?: { ph: number; do: number; bod: number; turbidity: number };
  source?: string;
  updatedAt?: string;
}

interface CurrentMetrics {
  aqi: { value: number; pm25: number; pm10: number; no2: number; co: number; status: string };
  water: { ph: number; do: number; bod: number; turbidity: number };
}

interface Standard {
  parameter: string;
  value: number;
  unit: string;
  limit: number;
  limitLabel: string;
  authority: string;
  category: "air" | "water";
  lowerIsBetter: boolean;
  warningLimit?: number;
}

function getStatus(value: number, limit: number, lowerIsBetter: boolean, warning?: number): "pass" | "warning" | "fail" {
  if (lowerIsBetter) {
    if (value <= limit) return "pass";
    if (warning && value <= warning) return "warning";
    return "fail";
  } else {
    if (value >= limit) return "pass";
    if (warning && value >= warning) return "warning";
    return "fail";
  }
}

function StatusIcon({ status }: { status: "pass" | "warning" | "fail" }) {
  if (status === "pass") return <CheckCircle size={16} color="#16A34A" />;
  if (status === "warning") return <AlertTriangle size={16} color="#D97706" />;
  return <XCircle size={16} color="#DC2626" />;
}

function ProgressBar({ value, limit, max, status }: { value: number; limit: number; max: number; status: string }) {
  const pct = Math.min(100, (value / max) * 100);
  const limitPct = Math.min(100, (limit / max) * 100);
  const color = status === "pass" ? "#22C55E" : status === "warning" ? "#F59E0B" : "#EF4444";
  return (
    <div style={{ position: "relative", height: 8, background: "#F1F5F9", borderRadius: 4, overflow: "visible" }}>
      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.5s" }} />
      <div style={{ position: "absolute", top: -2, left: `${limitPct}%`, width: 2, height: 12, background: "#64748B", borderRadius: 1 }} />
    </div>
  );
}

export default function Compliance() {
  const { data: live } = useQuery<LiveData>({
    queryKey: ["live-data"],
    queryFn: () => fetch("/api/realdata/live").then(r => r.json()),
    refetchInterval: 600000,
  });

  const { data: metrics } = useQuery<CurrentMetrics>({
    queryKey: ["current-metrics"],
    queryFn: () => fetch("/api/metrics/current").then(r => r.json()),
  });

  const pm25 = live?.aqi.pm25 ?? metrics?.aqi.pm25 ?? 0;
  const pm10 = live?.aqi.pm10 ?? metrics?.aqi.pm10 ?? 0;
  const no2 = live?.aqi.no2 ?? metrics?.aqi.no2 ?? 0;
  const co = live?.aqi.co ?? metrics?.aqi.co ?? 0;
  const ph = metrics?.water.ph ?? 7.2;
  const doVal = metrics?.water.do ?? 6.5;
  const bod = metrics?.water.bod ?? 3.2;
  const turbidity = metrics?.water.turbidity ?? 4.8;

  const standards: Standard[] = [
    { parameter: "PM2.5", value: pm25, unit: "µg/m³", limit: 60, limitLabel: "NAAQS 24hr: 60", authority: "CPCB / NAAQS", category: "air", lowerIsBetter: true, warningLimit: 40 },
    { parameter: "PM2.5", value: pm25, unit: "µg/m³", limit: 15, limitLabel: "WHO 24hr: 15", authority: "WHO 2021", category: "air", lowerIsBetter: true, warningLimit: 10 },
    { parameter: "PM10", value: pm10, unit: "µg/m³", limit: 100, limitLabel: "NAAQS 24hr: 100", authority: "CPCB / NAAQS", category: "air", lowerIsBetter: true, warningLimit: 75 },
    { parameter: "PM10", value: pm10, unit: "µg/m³", limit: 45, limitLabel: "WHO 24hr: 45", authority: "WHO 2021", category: "air", lowerIsBetter: true, warningLimit: 30 },
    { parameter: "NO₂", value: no2, unit: "ppb", limit: 80, limitLabel: "NAAQS Annual: 80", authority: "CPCB / NAAQS", category: "air", lowerIsBetter: true, warningLimit: 60 },
    { parameter: "CO", value: co, unit: "mg/m³", limit: 4, limitLabel: "NAAQS 8hr: 4", authority: "CPCB / NAAQS", category: "air", lowerIsBetter: true, warningLimit: 2 },
    { parameter: "pH", value: ph, unit: "pH", limit: 6.5, limitLabel: "Class B min: 6.5", authority: "CPCB IS:2296", category: "water", lowerIsBetter: false, warningLimit: 7.0 },
    { parameter: "pH (max)", value: ph, unit: "pH", limit: 8.5, limitLabel: "Class B max: 8.5", authority: "CPCB IS:2296", category: "water", lowerIsBetter: true, warningLimit: 9.0 },
    { parameter: "Dissolved Oxygen", value: doVal, unit: "mg/L", limit: 4, limitLabel: "Class B min: 4 mg/L", authority: "CPCB IS:2296", category: "water", lowerIsBetter: false, warningLimit: 5 },
    { parameter: "BOD", value: bod, unit: "mg/L", limit: 3, limitLabel: "Class B max: 3 mg/L", authority: "CPCB IS:2296", category: "water", lowerIsBetter: true, warningLimit: 2 },
    { parameter: "Turbidity", value: turbidity, unit: "NTU", limit: 10, limitLabel: "Bathing max: 10 NTU", authority: "CPCB IS:2296", category: "water", lowerIsBetter: true, warningLimit: 5 },
  ];

  const airStandards = standards.filter(s => s.category === "air");
  const waterStandards = standards.filter(s => s.category === "water");

  const allStatuses = standards.map(s => getStatus(s.value, s.limit, s.lowerIsBetter, s.warningLimit));
  const passes = allStatuses.filter(s => s === "pass").length;
  const warnings = allStatuses.filter(s => s === "warning").length;
  const fails = allStatuses.filter(s => s === "fail").length;
  const overallScore = Math.round((passes / standards.length) * 100);

  const handleExport = () => {
    const lines = [
      "ENVIRONMENTAL COMPLIANCE REPORT",
      `Generated: ${new Date().toLocaleString("en-IN")}`,
      `Data Source: ${live?.source ?? "Simulated"} | Location: Delhi NCR`,
      "",
      "=== AIR QUALITY COMPLIANCE ===",
      ...airStandards.map(s => {
        const st = getStatus(s.value, s.limit, s.lowerIsBetter, s.warningLimit);
        return `${s.parameter} | Value: ${s.value} ${s.unit} | Limit: ${s.limitLabel} | Authority: ${s.authority} | Status: ${st.toUpperCase()}`;
      }),
      "",
      "=== WATER QUALITY COMPLIANCE ===",
      ...waterStandards.map(s => {
        const st = getStatus(s.value, s.limit, s.lowerIsBetter, s.warningLimit);
        return `${s.parameter} | Value: ${s.value} ${s.unit} | Limit: ${s.limitLabel} | Authority: ${s.authority} | Status: ${st.toUpperCase()}`;
      }),
      "",
      `SUMMARY: ${passes} passed, ${warnings} warnings, ${fails} violations | Compliance Score: ${overallScore}%`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `compliance-report-${new Date().toISOString().split("T")[0]}.txt`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: "24px 28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Compliance Checker</h1>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>
            CPCB NAAQS · IS:2296 · WHO 2021 standards · {live ? "Live data" : "Sensor data"}
          </p>
        </div>
        <button data-testid="button-export-report" onClick={handleExport}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px",
            background: "#0F3460", color: "white", border: "none", borderRadius: 9,
            fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
          <Download size={13} /> Export Report
        </button>
      </div>

      {/* Score card */}
      <div style={{ display: "flex", gap: 12, marginBottom: 22, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 180, background: "white", borderRadius: 14, padding: "18px 22px",
          border: "1px solid #E2E8F0", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 6 }}>Overall Compliance Score</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: overallScore >= 80 ? "#16A34A" : overallScore >= 60 ? "#D97706" : "#DC2626", lineHeight: 1 }}>
            {overallScore}%
          </div>
          <div style={{ marginTop: 10, height: 6, background: "#F1F5F9", borderRadius: 3 }}>
            <div style={{ width: `${overallScore}%`, height: "100%", borderRadius: 3,
              background: overallScore >= 80 ? "#22C55E" : overallScore >= 60 ? "#F59E0B" : "#EF4444" }} />
          </div>
        </div>
        {[
          { label: "Standards Met", count: passes, color: "#22C55E", bg: "#F0FDF4", border: "#BBF7D0" },
          { label: "Warnings", count: warnings, color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
          { label: "Violations", count: fails, color: "#DC2626", bg: "#FEF2F2", border: "#FECACA" },
        ].map(item => (
          <div key={item.label} style={{ background: item.bg, border: `1.5px solid ${item.border}`,
            borderRadius: 14, padding: "18px 22px", textAlign: "center", flex: 1, minWidth: 100 }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: item.color, lineHeight: 1 }}>{item.count}</div>
            <div style={{ fontSize: 11, color: item.color, fontWeight: 600, marginTop: 4 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Air standards */}
      <ComplianceTable title="🌬️ Air Quality Standards" standards={airStandards} />
      <div style={{ marginBottom: 16 }} />
      <ComplianceTable title="💧 Water Quality Standards" standards={waterStandards} />

      <div style={{ marginTop: 16, background: "#F8FAFC", border: "1px solid #E2E8F0",
        borderRadius: 10, padding: "12px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
          <Info size={13} color="#64748b" />
          <span style={{ fontSize: 11, fontWeight: 600, color: "#475569" }}>Standards Reference</span>
        </div>
        <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.7 }}>
          <strong>CPCB NAAQS</strong> — Central Pollution Control Board, National Ambient Air Quality Standards (2009) ·
          <strong> CPCB IS:2296</strong> — Water Quality Standards for Surface Water Bodies ·
          <strong> WHO 2021</strong> — World Health Organization Global Air Quality Guidelines
        </div>
      </div>
    </div>
  );
}

function ComplianceTable({ title, standards }: { title: string; standards: Standard[] }) {
  return (
    <div style={{ background: "white", borderRadius: 14, border: "1px solid #E2E8F0",
      boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden" }}>
      <div style={{ padding: "14px 18px", borderBottom: "1px solid #F1F5F9",
        fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{title}</div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#F8FAFC" }}>
            {["Parameter", "Measured Value", "Limit", "Authority", "Progress", "Status"].map(h => (
              <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontSize: 10.5, color: "#64748b", fontWeight: 600 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {standards.map((s, i) => {
            const status = getStatus(s.value, s.limit, s.lowerIsBetter, s.warningLimit);
            const maxVal = s.lowerIsBetter ? s.limit * 2 : s.limit * 1.5;
            return (
              <tr key={i} style={{ borderTop: "1px solid #F1F5F9",
                background: status === "fail" ? "#FFF8F8" : status === "warning" ? "#FFFDF0" : "white" }}>
                <td style={{ padding: "10px 14px", fontSize: 12.5, fontWeight: 600, color: "#1e293b" }}>{s.parameter}</td>
                <td style={{ padding: "10px 14px", fontSize: 13, fontWeight: 700,
                  color: status === "pass" ? "#16A34A" : status === "warning" ? "#D97706" : "#DC2626" }}>
                  {s.value} <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 400 }}>{s.unit}</span>
                </td>
                <td style={{ padding: "10px 14px", fontSize: 11.5, color: "#475569" }}>{s.limitLabel}</td>
                <td style={{ padding: "10px 14px" }}>
                  <span style={{ fontSize: 10, background: "#EFF6FF", color: "#1D4ED8",
                    padding: "2px 7px", borderRadius: 6, fontWeight: 500 }}>{s.authority}</span>
                </td>
                <td style={{ padding: "10px 14px", width: 120 }}>
                  <ProgressBar value={s.value} limit={s.limit} max={maxVal} status={status} />
                </td>
                <td style={{ padding: "10px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <StatusIcon status={status} />
                    <span style={{ fontSize: 11, fontWeight: 600,
                      color: status === "pass" ? "#16A34A" : status === "warning" ? "#D97706" : "#DC2626" }}>
                      {status === "pass" ? "Pass" : status === "warning" ? "Warning" : "Violation"}
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
