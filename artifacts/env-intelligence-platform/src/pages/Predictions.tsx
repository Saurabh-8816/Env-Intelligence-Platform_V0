import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Wind, Droplets, Info } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  LineChart, Line, Legend, ReferenceLine
} from "recharts";

interface AqiForecast {
  date: string; aqi: number; pm25: number; pm10: number; status: string; confidence: number;
}
interface WaterForecast {
  date: string; ph: number; do: number; bod: number; turbidity: number; status: string; confidence: number;
}
interface AqiPredictions { location: string; model: string; forecast: AqiForecast[]; }
interface WaterPredictions { location: string; model: string; forecast: WaterForecast[]; }

const STATUS_COLOR: Record<string, string> = {
  good: "#22c55e", moderate: "#f59e0b", unhealthy_sensitive: "#f97316",
  unhealthy: "#ef4444", very_unhealthy: "#a855f7", hazardous: "#7f1d1d", poor: "#ef4444",
};
const STATUS_LABEL: Record<string, string> = {
  good: "Good", moderate: "Moderate", unhealthy_sensitive: "Unhealthy (Sensitive)",
  unhealthy: "Unhealthy", very_unhealthy: "Very Unhealthy", hazardous: "Hazardous", poor: "Poor",
};

function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLOR[status] ?? "#6b7280";
  return (
    <span style={{ fontSize: 11, fontWeight: 600, color, background: `${color}18`,
      padding: "2px 9px", borderRadius: 20, border: `1px solid ${color}33` }}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

function ForecastTable({ data, type }: { data: AqiForecast[] | WaterForecast[]; type: "aqi" | "water" }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ background: "#F8FAFC" }}>
            <th style={{ padding: "10px 14px", textAlign: "left", color: "#64748b", fontWeight: 600, fontSize: 11 }}>Date</th>
            {type === "aqi" ? (
              <>
                <th style={{ padding: "10px 14px", textAlign: "right", color: "#64748b", fontWeight: 600, fontSize: 11 }}>AQI</th>
                <th style={{ padding: "10px 14px", textAlign: "right", color: "#64748b", fontWeight: 600, fontSize: 11 }}>PM2.5</th>
                <th style={{ padding: "10px 14px", textAlign: "right", color: "#64748b", fontWeight: 600, fontSize: 11 }}>PM10</th>
              </>
            ) : (
              <>
                <th style={{ padding: "10px 14px", textAlign: "right", color: "#64748b", fontWeight: 600, fontSize: 11 }}>pH</th>
                <th style={{ padding: "10px 14px", textAlign: "right", color: "#64748b", fontWeight: 600, fontSize: 11 }}>DO (mg/L)</th>
                <th style={{ padding: "10px 14px", textAlign: "right", color: "#64748b", fontWeight: 600, fontSize: 11 }}>BOD (mg/L)</th>
                <th style={{ padding: "10px 14px", textAlign: "right", color: "#64748b", fontWeight: 600, fontSize: 11 }}>Turbidity</th>
              </>
            )}
            <th style={{ padding: "10px 14px", textAlign: "center", color: "#64748b", fontWeight: 600, fontSize: 11 }}>Status</th>
            <th style={{ padding: "10px 14px", textAlign: "right", color: "#64748b", fontWeight: 600, fontSize: 11 }}>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderTop: "1px solid #F1F5F9" }}>
              <td style={{ padding: "10px 14px", fontWeight: 600, color: "#1e293b" }}>
                {new Date(row.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })}
              </td>
              {type === "aqi" ? (
                <>
                  <td style={{ padding: "10px 14px", textAlign: "right", fontWeight: 700, color: STATUS_COLOR[(row as AqiForecast).status] }}>
                    {(row as AqiForecast).aqi}
                  </td>
                  <td style={{ padding: "10px 14px", textAlign: "right", color: "#475569" }}>{(row as AqiForecast).pm25}</td>
                  <td style={{ padding: "10px 14px", textAlign: "right", color: "#475569" }}>{(row as AqiForecast).pm10}</td>
                </>
              ) : (
                <>
                  <td style={{ padding: "10px 14px", textAlign: "right", color: "#475569" }}>{(row as WaterForecast).ph}</td>
                  <td style={{ padding: "10px 14px", textAlign: "right", color: "#475569" }}>{(row as WaterForecast).do}</td>
                  <td style={{ padding: "10px 14px", textAlign: "right", color: "#475569" }}>{(row as WaterForecast).bod}</td>
                  <td style={{ padding: "10px 14px", textAlign: "right", color: "#475569" }}>{(row as WaterForecast).turbidity}</td>
                </>
              )}
              <td style={{ padding: "10px 14px", textAlign: "center" }}>
                <StatusBadge status={row.status} />
              </td>
              <td style={{ padding: "10px 14px", textAlign: "right", color: "#64748b" }}>
                {Math.round(row.confidence * 100)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Predictions() {
  const { data: aqiPred, isLoading: aqiLoading } = useQuery<AqiPredictions>({
    queryKey: ["aqi-predictions"],
    queryFn: () => fetch("/api/predictions/aqi").then(r => r.json()),
  });
  const { data: waterPred, isLoading: waterLoading } = useQuery<WaterPredictions>({
    queryKey: ["water-predictions"],
    queryFn: () => fetch("/api/predictions/water").then(r => r.json()),
  });

  const aqiChartData = (aqiPred?.forecast ?? []).map(d => ({
    day: new Date(d.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short" }),
    AQI: d.aqi, PM25: d.pm25, PM10: d.pm10,
  }));

  const waterChartData = (waterPred?.forecast ?? []).map(d => ({
    day: new Date(d.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short" }),
    pH: d.ph, DO: d.do, BOD: d.bod,
  }));

  return (
    <div style={{ padding: "24px 28px" }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>ML Predictions</h1>
        <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>7-day forecasts from LSTM & XGBoost ensemble models</p>
      </div>

      {/* Model info banner */}
      <div style={{ background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: 10,
        padding: "10px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
        <Info size={14} color="#2563EB" style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 11.5, color: "#1D4ED8" }}>
          Models trained on CPCB Water Quality Dataset + OpenAQ Air Quality data.
          Confidence decreases with forecast horizon (day 1 ≈ 92%, day 7 ≈ 68%).
        </span>
      </div>

      {/* AQI Predictions */}
      <div style={{ background: "white", borderRadius: 14, padding: "20px 22px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #E2E8F0", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <Wind size={16} color="#2563EB" />
          <h2 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", margin: 0 }}>AQI Forecast — Next 7 Days</h2>
        </div>
        <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 16 }}>
          {aqiPred?.location} · {aqiPred?.model}
        </div>
        {aqiLoading ? <div style={{ color: "#94a3b8", fontSize: 13 }}>Loading predictions…</div> : (
          <>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={aqiChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 300]} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12 }} />
                <ReferenceLine y={100} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "Moderate (100)", fontSize: 10, fill: "#f59e0b" }} />
                <ReferenceLine y={200} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "Unhealthy (200)", fontSize: 10, fill: "#ef4444" }} />
                <Bar dataKey="AQI" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div style={{ marginTop: 16 }}>
              <ForecastTable data={aqiPred?.forecast ?? []} type="aqi" />
            </div>
          </>
        )}
      </div>

      {/* Water Quality Predictions */}
      <div style={{ background: "white", borderRadius: 14, padding: "20px 22px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #E2E8F0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <Droplets size={16} color="#0891B2" />
          <h2 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", margin: 0 }}>Water Quality Forecast — Next 7 Days</h2>
        </div>
        <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 16 }}>
          {waterPred?.location} · {waterPred?.model}
        </div>
        {waterLoading ? <div style={{ color: "#94a3b8", fontSize: 13 }}>Loading predictions…</div> : (
          <>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={waterChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12 }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <ReferenceLine y={6.5} stroke="#0891B2" strokeDasharray="4 4" />
                <ReferenceLine y={8.5} stroke="#0891B2" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="pH" stroke="#0891B2" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="DO" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="BOD" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
            <div style={{ marginTop: 16 }}>
              <ForecastTable data={waterPred?.forecast ?? []} type="water" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
