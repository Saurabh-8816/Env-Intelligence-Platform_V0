import { useQuery } from "@tanstack/react-query";
import { Wind, Droplets, AlertTriangle, TrendingUp, RefreshCw, MapPin, Clock, Thermometer, CloudRain, ExternalLink } from "lucide-react";
import {
  RadialBarChart, RadialBar, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from "recharts";

interface CurrentMetrics {
  aqi: { value: number; status: string; location: string; pm25: number; pm10: number; no2: number; co: number };
  water: { ph: number; do: number; bod: number; turbidity: number; status: string; location: string };
  updatedAt: string;
}

interface HistoryPoint {
  recordedAt: string;
  value: number;
  status: string;
}

const AQI_STATUS_COLOR: Record<string, { bg: string; text: string; label: string }> = {
  good: { bg: "#22c55e", text: "Good", label: "#15803d" },
  moderate: { bg: "#f59e0b", text: "Moderate", label: "#92400e" },
  unhealthy_sensitive: { bg: "#f97316", text: "Unhealthy for Sensitive", label: "#7c2d12" },
  unhealthy: { bg: "#ef4444", text: "Unhealthy", label: "#991b1b" },
  very_unhealthy: { bg: "#a855f7", text: "Very Unhealthy", label: "#581c87" },
  hazardous: { bg: "#7f1d1d", text: "Hazardous", label: "#fff" },
};

const WATER_STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  good: { bg: "#22c55e", text: "Good" },
  moderate: { bg: "#f59e0b", text: "Moderate" },
  poor: { bg: "#ef4444", text: "Poor" },
};

function MetricCard({ title, value, unit, icon, color, sublabel }: {
  title: string; value: string | number; unit: string; icon: React.ReactNode;
  color: string; sublabel?: string;
}) {
  return (
    <div style={{
      background: "white", borderRadius: 14, padding: "18px 20px",
      boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #E2E8F0", flex: 1, minWidth: 130,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <span style={{ fontSize: 11.5, color: "#64748b", fontWeight: 500 }}>{title}</span>
        <div style={{ background: `${color}18`, borderRadius: 8, padding: 6, display: "flex" }}>{icon}</div>
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: "#1e293b", lineHeight: 1 }}>
        {value}<span style={{ fontSize: 13, fontWeight: 500, color: "#94a3b8", marginLeft: 3 }}>{unit}</span>
      </div>
      {sublabel && <div style={{ fontSize: 10.5, color: "#94a3b8", marginTop: 4 }}>{sublabel}</div>}
    </div>
  );
}

function AqiGauge({ value, status }: { value: number; status: string }) {
  const s = AQI_STATUS_COLOR[status] ?? { bg: "#6b7280", text: status, label: "#fff" };
  const pct = Math.min(100, (value / 500) * 100);
  const data = [{ value: pct, fill: s.bg }, { value: 100 - pct, fill: "#f1f5f9" }];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative", width: 160, height: 80 }}>
        <ResponsiveContainer width="100%" height={160}>
          <RadialBarChart cx="50%" cy="100%" innerRadius="60%" outerRadius="100%"
            startAngle={180} endAngle={0} data={data}>
            <RadialBar dataKey="value" cornerRadius={6} background={false} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: s.bg, lineHeight: 1 }}>{value}</div>
          <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 500 }}>AQI</div>
        </div>
      </div>
      <span style={{ marginTop: 8, fontSize: 11.5, fontWeight: 600, color: s.bg,
        background: `${s.bg}18`, padding: "3px 10px", borderRadius: 20 }}>
        {s.text}
      </span>
    </div>
  );
}

interface LiveData {
  source: string; location: string; updatedAt: string;
  aqi: { value: number; status: string; pm25: number; pm10: number; no2: number; co: number };
  weather: { temperature: number; windSpeed: number; humidity: number; precipitation: number; description: string; weatherCode: number };
}

function weatherIcon(code: number) {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 49) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  return "⛈️";
}

export default function Dashboard() {
  const { data: metrics, isLoading, refetch, isFetching } = useQuery<CurrentMetrics>({
    queryKey: ["current-metrics"],
    queryFn: () => fetch("/api/metrics/current").then(r => r.json()),
    refetchInterval: 30000,
  });

  const { data: live } = useQuery<LiveData>({
    queryKey: ["live-data"],
    queryFn: () => fetch("/api/realdata/live").then(r => r.json()),
    refetchInterval: 600000,
    staleTime: 300000,
  });

  const { data: aqiHistory } = useQuery<HistoryPoint[]>({
    queryKey: ["aqi-history"],
    queryFn: () => fetch("/api/metrics/history?type=aqi&days=3").then(r => r.json()),
  });

  const chartData = (aqiHistory ?? []).slice(-18).map(h => ({
    time: new Date(h.recordedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    AQI: Math.round(h.value),
  }));

  const waterS = metrics ? WATER_STATUS_COLOR[metrics.water.status] ?? { bg: "#6b7280", text: metrics.water.status } : null;

  return (
    <div style={{ padding: "24px 28px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: 0 }}>Environmental Dashboard</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
            <Clock size={12} color="#94a3b8" />
            <span style={{ fontSize: 11.5, color: "#94a3b8" }}>
              {metrics ? `Updated ${new Date(metrics.updatedAt).toLocaleTimeString()}` : "Loading…"}
            </span>
          </div>
        </div>
        <button data-testid="button-refresh" onClick={() => refetch()}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
            background: "#1D4ED8", color: "white", border: "none", borderRadius: 9,
            fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
          <RefreshCw size={13} style={{ animation: isFetching ? "spin 1s linear infinite" : "none" }} />
          Refresh
        </button>
      </div>

      {/* Live data banner */}
      {live && (
        <div style={{ display: "flex", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
          {/* Live AQI strip */}
          <div style={{ flex: 2, minWidth: 260, background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
            border: "1.5px solid #BFDBFE", borderRadius: 12, padding: "12px 16px",
            display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ background: "#1D4ED8", borderRadius: 8, padding: "6px 10px", textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 900, color: "white", lineHeight: 1 }}>{live.aqi.value}</div>
              <div style={{ fontSize: 8, color: "rgba(255,255,255,0.8)", fontWeight: 600 }}>LIVE AQI</div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: "#1D4ED8" }}>
                🌐 Open-Meteo Live · {live.location}
              </div>
              <div style={{ fontSize: 11, color: "#3B82F6", marginTop: 2 }}>
                PM2.5: <strong>{live.aqi.pm25}</strong> µg/m³ &nbsp;·&nbsp;
                PM10: <strong>{live.aqi.pm10}</strong> µg/m³ &nbsp;·&nbsp;
                NO₂: <strong>{live.aqi.no2}</strong> ppb
              </div>
              <div style={{ fontSize: 10, color: "#93C5FD", marginTop: 2 }}>
                Copernicus Atmosphere Monitoring Service · {new Date(live.updatedAt).toLocaleTimeString("en-IN")}
              </div>
            </div>
          </div>
          {/* Weather widget */}
          <div style={{ flex: 1, minWidth: 200, background: "white", border: "1.5px solid #E2E8F0",
            borderRadius: 12, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12,
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 30 }}>{weatherIcon(live.weather.weatherCode)}</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#1e293b", lineHeight: 1 }}>
                {live.weather.temperature}°C
              </div>
              <div style={{ fontSize: 10.5, color: "#64748b", marginTop: 2 }}>{live.weather.description}</div>
              <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 3 }}>
                💨 {live.weather.windSpeed} km/h &nbsp;·&nbsp; 💧 {live.weather.humidity}%
              </div>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300 }}>
          <div style={{ fontSize: 14, color: "#94a3b8" }}>Loading metrics…</div>
        </div>
      ) : metrics ? (
        <>
          {/* AQI Section */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
              <Wind size={16} color="#2563EB" />
              <h2 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", margin: 0 }}>Air Quality</h2>
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#64748b" }}>
                <MapPin size={10} /> {metrics.aqi.location}
              </span>
            </div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <div style={{ background: "white", borderRadius: 14, padding: "20px 24px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #E2E8F0" }}>
                <AqiGauge value={live?.aqi.value ?? metrics.aqi.value} status={live?.aqi.status ?? metrics.aqi.status} />
              </div>
              <MetricCard title="PM2.5" value={live?.aqi.pm25 ?? metrics.aqi.pm25} unit="µg/m³" color="#3B82F6"
                icon={<Wind size={14} color="#3B82F6" />}
                sublabel={`Safe: <12 µg/m³ (WHO)`} />
              <MetricCard title="PM10" value={live?.aqi.pm10 ?? metrics.aqi.pm10} unit="µg/m³" color="#8B5CF6"
                icon={<Wind size={14} color="#8B5CF6" />} sublabel="Safe: <45 µg/m³" />
              <MetricCard title="NO₂" value={live?.aqi.no2 ?? metrics.aqi.no2} unit="ppb" color="#F59E0B"
                icon={<TrendingUp size={14} color="#F59E0B" />} sublabel="Standard: <53 ppb" />
              <MetricCard title="CO" value={live?.aqi.co ?? metrics.aqi.co} unit="mg/m³" color="#EF4444"
                icon={<AlertTriangle size={14} color="#EF4444" />} sublabel="Standard: <4 mg/m³" />
            </div>
          </div>

          {/* Water Quality Section */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
              <Droplets size={16} color="#0891B2" />
              <h2 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", margin: 0 }}>Water Quality</h2>
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#64748b" }}>
                <MapPin size={10} /> {metrics.water.location}
              </span>
              {waterS && (
                <span style={{ fontSize: 11, fontWeight: 600, color: waterS.bg,
                  background: `${waterS.bg}18`, padding: "2px 9px", borderRadius: 20 }}>
                  {waterS.text}
                </span>
              )}
            </div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <MetricCard title="pH Level" value={metrics.water.ph} unit="pH" color="#0891B2"
                icon={<Droplets size={14} color="#0891B2" />} sublabel="Optimal: 6.5–8.5" />
              <MetricCard title="Dissolved Oxygen" value={metrics.water.do} unit="mg/L" color="#22C55E"
                icon={<Droplets size={14} color="#22C55E" />} sublabel="Min: 4 mg/L (CPCB)" />
              <MetricCard title="BOD" value={metrics.water.bod} unit="mg/L" color="#F97316"
                icon={<TrendingUp size={14} color="#F97316" />} sublabel="Class B: ≤3 mg/L" />
              <MetricCard title="Turbidity" value={metrics.water.turbidity} unit="NTU" color="#A855F7"
                icon={<Droplets size={14} color="#A855F7" />} sublabel="Drinking: <1 NTU" />
            </div>
          </div>

          {/* AQI Trend Chart */}
          {chartData.length > 0 && (
            <div style={{ background: "white", borderRadius: 14, padding: "20px 22px",
              boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #E2E8F0" }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", margin: "0 0 16px" }}>
                AQI Trend — Last 72 Hours
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 300]} tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="AQI" stroke="#2563EB" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      ) : null}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
