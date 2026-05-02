import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend, ReferenceLine
} from "recharts";
import { BarChart2, Wind, Droplets } from "lucide-react";

const PARAMS = {
  aqi: [
    { key: "aqi", label: "AQI Index", color: "#2563EB", unit: "AQI", reference: [{ y: 100, label: "Moderate", color: "#f59e0b" }, { y: 200, label: "Unhealthy", color: "#ef4444" }] },
  ],
  water_quality: [
    { key: "ph", label: "pH", color: "#0891B2", unit: "pH", reference: [{ y: 6.5, label: "Min pH", color: "#0891B2" }, { y: 8.5, label: "Max pH", color: "#0891B2" }] },
    { key: "do", label: "Dissolved Oxygen", color: "#22c55e", unit: "mg/L", reference: [{ y: 4, label: "Min DO", color: "#ef4444" }] },
  ],
};

const CHART_TYPES = [
  { id: "line", label: "Line" },
  { id: "bar", label: "Bar" },
  { id: "area", label: "Area" },
];

const DAYS_OPTIONS = [1, 3, 7, 14, 30];

function StatCard({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) {
  return (
    <div style={{ background: "white", border: "1px solid #E2E8F0", borderRadius: 10,
      padding: "14px 16px", flex: 1, minWidth: 100 }}>
      <div style={{ fontSize: 10.5, color: "#94a3b8", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color, lineHeight: 1 }}>
        {value}<span style={{ fontSize: 11, color: "#94a3b8", marginLeft: 3 }}>{unit}</span>
      </div>
    </div>
  );
}

export default function DataExplorer() {
  const [dataType, setDataType] = useState<"aqi" | "water_quality">("aqi");
  const [days, setDays] = useState(7);
  const [chartType, setChartType] = useState("line");

  const { data: history = [], isLoading } = useQuery<any[]>({
    queryKey: ["history", dataType, days],
    queryFn: () => fetch(`/api/metrics/history?type=${dataType}&days=${days}`).then(r => r.json()),
  });

  const chartData = history.slice(-72).map(h => ({
    time: new Date(h.recordedAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
    value: Math.round(h.value * 100) / 100,
    status: h.status,
  }));

  const vals = chartData.map(d => d.value);
  const stats = vals.length > 0 ? {
    min: Math.min(...vals).toFixed(2),
    max: Math.max(...vals).toFixed(2),
    avg: (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2),
    latest: vals[vals.length - 1]?.toFixed(2) ?? "–",
  } : { min: "–", max: "–", avg: "–", latest: "–" };

  const params = PARAMS[dataType];
  const currentParam = params[0];

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      children: (
        <>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={Math.floor(chartData.length / 8)} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: number) => [`${v} ${currentParam.unit}`, currentParam.label]} />
          {currentParam.reference?.map((r: any) => (
            <ReferenceLine key={r.y} y={r.y} stroke={r.color} strokeDasharray="4 4"
              label={{ value: r.label, fontSize: 9, fill: r.color, position: "insideTopRight" }} />
          ))}
        </>
      )
    };

    if (chartType === "bar") return (
      <BarChart data={chartData}>
        {commonProps.children}
        <Bar dataKey="value" fill={currentParam.color} radius={[2, 2, 0, 0]} name={currentParam.label} />
      </BarChart>
    );
    if (chartType === "area") return (
      <AreaChart data={chartData}>
        {commonProps.children}
        <Area type="monotone" dataKey="value" stroke={currentParam.color}
          fill={`${currentParam.color}18`} strokeWidth={2} dot={false} name={currentParam.label} />
      </AreaChart>
    );
    return (
      <LineChart data={chartData}>
        {commonProps.children}
        <Line type="monotone" dataKey="value" stroke={currentParam.color}
          strokeWidth={2} dot={false} name={currentParam.label} />
      </LineChart>
    );
  };

  return (
    <div style={{ padding: "24px 28px" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Data Explorer</h1>
        <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>Visualise historical environmental sensor data</p>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        {/* Data type */}
        <div style={{ display: "flex", gap: 6 }}>
          {[
            { id: "aqi", label: "Air Quality", icon: <Wind size={13} /> },
            { id: "water_quality", label: "Water Quality", icon: <Droplets size={13} /> },
          ].map(opt => (
            <button key={opt.id} data-testid={`button-type-${opt.id}`}
              onClick={() => setDataType(opt.id as "aqi" | "water_quality")}
              style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px",
                fontSize: 12, fontWeight: 500, borderRadius: 9, cursor: "pointer",
                background: dataType === opt.id ? "#1D4ED8" : "white",
                color: dataType === opt.id ? "white" : "#475569",
                border: dataType === opt.id ? "1px solid #1D4ED8" : "1px solid #E2E8F0" }}>
              {opt.icon}{opt.label}
            </button>
          ))}
        </div>

        {/* Days */}
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <span style={{ fontSize: 11, color: "#94a3b8", marginRight: 4 }}>Period:</span>
          {DAYS_OPTIONS.map(d => (
            <button key={d} data-testid={`button-days-${d}`}
              onClick={() => setDays(d)}
              style={{ padding: "5px 10px", fontSize: 11, borderRadius: 7, cursor: "pointer",
                background: days === d ? "#EFF6FF" : "white",
                color: days === d ? "#1D4ED8" : "#475569",
                border: days === d ? "1px solid #BFDBFE" : "1px solid #E2E8F0", fontWeight: days === d ? 600 : 400 }}>
              {d}d
            </button>
          ))}
        </div>

        {/* Chart type */}
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <span style={{ fontSize: 11, color: "#94a3b8", marginRight: 4 }}>Chart:</span>
          {CHART_TYPES.map(ct => (
            <button key={ct.id} data-testid={`button-chart-${ct.id}`}
              onClick={() => setChartType(ct.id)}
              style={{ padding: "5px 10px", fontSize: 11, borderRadius: 7, cursor: "pointer",
                background: chartType === ct.id ? "#F0FDF4" : "white",
                color: chartType === ct.id ? "#15803D" : "#475569",
                border: chartType === ct.id ? "1px solid #86EFAC" : "1px solid #E2E8F0",
                fontWeight: chartType === ct.id ? 600 : 400 }}>
              {ct.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <StatCard label="Latest" value={stats.latest} unit={currentParam.unit} color={currentParam.color} />
        <StatCard label="Average" value={stats.avg} unit={currentParam.unit} color="#64748b" />
        <StatCard label="Minimum" value={stats.min} unit={currentParam.unit} color="#22c55e" />
        <StatCard label="Maximum" value={stats.max} unit={currentParam.unit} color="#ef4444" />
        <StatCard label="Data Points" value={String(chartData.length)} unit="samples" color="#8B5CF6" />
      </div>

      {/* Chart */}
      <div style={{ background: "white", borderRadius: 14, padding: "20px 22px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #E2E8F0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <BarChart2 size={15} color={currentParam.color} />
          <h3 style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", margin: 0 }}>
            {currentParam.label} — Last {days} day{days !== 1 ? "s" : ""}
          </h3>
        </div>
        {isLoading ? (
          <div style={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 13 }}>
            Loading data…
          </div>
        ) : chartData.length === 0 ? (
          <div style={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 13 }}>
            No data available for this period
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            {renderChart()}
          </ResponsiveContainer>
        )}
      </div>

      {/* Parameter info */}
      <div style={{ marginTop: 16, background: "#F0F9FF", border: "1px solid #BAE6FD",
        borderRadius: 10, padding: "12px 16px" }}>
        <div style={{ fontSize: 11.5, fontWeight: 600, color: "#0369A1", marginBottom: 6 }}>
          📊 Data Source & Standards
        </div>
        {dataType === "aqi" ? (
          <div style={{ fontSize: 11.5, color: "#0C4A6E", lineHeight: 1.7 }}>
            <strong>Source:</strong> OpenAQ + CPCB monitoring stations · <strong>Model:</strong> LSTM ensemble<br />
            AQI 0–50: Good · 51–100: Moderate · 101–150: Unhealthy (Sensitive) · 151–200: Unhealthy · 201–300: Very Unhealthy · 301+: Hazardous
          </div>
        ) : (
          <div style={{ fontSize: 11.5, color: "#0C4A6E", lineHeight: 1.7 }}>
            <strong>Source:</strong> CPCB Water Quality Monitoring Network · <strong>Standard:</strong> IS 2296<br />
            pH: 6.5–8.5 (Class B) · DO: ≥4 mg/L (minimum) · BOD: ≤3 mg/L (Class B) · Turbidity: &lt;1 NTU (drinking water)
          </div>
        )}
      </div>
    </div>
  );
}
