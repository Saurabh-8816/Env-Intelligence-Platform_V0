import { useQuery } from "@tanstack/react-query";
import { Heart, Users, Baby, Building2, Bike, Wind, Droplets, Thermometer, CloudRain, RefreshCw } from "lucide-react";

interface LiveData {
  source: string;
  location: string;
  updatedAt: string;
  aqi: { value: number; status: string; pm25: number; pm10: number; no2: number; co: number };
  weather: { temperature: number; windSpeed: number; humidity: number; precipitation: number; description: string; weatherCode: number };
}

interface CurrentMetrics {
  aqi: { value: number; status: string };
  water: { ph: number; do: number; bod: number; status: string };
}

interface Advisory {
  group: string;
  icon: React.ReactNode;
  guidance: string[];
  risk: "safe" | "caution" | "avoid";
}

function getAdvisories(aqi: number): Advisory[] {
  const isGood = aqi <= 50;
  const isModerate = aqi > 50 && aqi <= 100;
  const isSensitive = aqi > 100 && aqi <= 150;
  const isUnhealthy = aqi > 150 && aqi <= 200;
  const isVeryUnhealthy = aqi > 200 && aqi <= 300;
  const isHazardous = aqi > 300;

  return [
    {
      group: "General Population",
      icon: <Users size={18} />,
      risk: isGood || isModerate ? "safe" : isSensitive ? "caution" : "avoid",
      guidance: isGood
        ? ["Air quality is good. Enjoy outdoor activities freely.", "Ideal conditions for exercise and recreation."]
        : isModerate
        ? ["Air quality is acceptable.", "Unusually sensitive people should consider reducing prolonged outdoor exertion."]
        : isSensitive
        ? ["Reduce prolonged or heavy outdoor exertion.", "Take more breaks during outdoor activities.", "Watch for symptoms like coughing or shortness of breath."]
        : isUnhealthy
        ? ["Avoid prolonged outdoor exertion.", "Move activities indoors or reschedule.", "Wear N95 mask if outdoor exposure necessary."]
        : isVeryUnhealthy
        ? ["Avoid all outdoor activities.", "Stay indoors with windows closed.", "Use air purifier indoors if available."]
        : ["Emergency conditions — stay indoors.", "Seal windows and doors.", "Seek medical attention if experiencing respiratory distress."],
    },
    {
      group: "Children & Elderly",
      icon: <Baby size={18} />,
      risk: isGood ? "safe" : isModerate ? "safe" : isSensitive ? "caution" : "avoid",
      guidance: isGood || isModerate
        ? ["Safe for all outdoor activities.", "Normal school outdoor activities can proceed."]
        : isSensitive
        ? ["Children should avoid prolonged outdoor play.", "Elderly should limit outdoor time.", "School outdoor activities should be shortened."]
        : isUnhealthy
        ? ["Keep children indoors during peak hours (10am–4pm).", "Cancel outdoor sports events.", "Elderly should avoid all outdoor activities."]
        : ["All children and elderly must stay indoors.", "School outdoor activities cancelled.", "Medical monitoring recommended for high-risk individuals."],
    },
    {
      group: "Sensitive Groups (Asthma/Heart)",
      icon: <Heart size={18} />,
      risk: isGood ? "safe" : aqi > 50 ? "caution" : "safe",
      guidance: isGood
        ? ["Low risk. Normal activity permitted.", "Keep rescue inhaler accessible as routine precaution."]
        : isModerate
        ? ["People with asthma may be more sensitive.", "Keep rescue medication accessible.", "Monitor for early symptoms."]
        : isSensitive || isUnhealthy
        ? ["High risk. Significantly reduce outdoor activity.", "Use prescribed preventive medication.", "Avoid high-exertion activities completely.", "Stay indoors and use air purifier."]
        : ["Emergency risk for sensitive groups.", "Seek medical advice.", "Do not engage in any outdoor activity.", "Use nebulizer or medication as prescribed."],
    },
    {
      group: "Outdoor Workers",
      icon: <Building2 size={18} />,
      risk: isGood || isModerate ? "safe" : isSensitive ? "caution" : "avoid",
      guidance: isGood || isModerate
        ? ["Normal outdoor work can proceed.", "Standard PPE is sufficient."]
        : isSensitive
        ? ["Wear N95/FFP2 mask during outdoor work.", "Take frequent breaks in clean-air zones.", "Limit shift duration if possible."]
        : isUnhealthy || isVeryUnhealthy
        ? ["P100 respirator mandatory for outdoor workers.", "Rotate workers to reduce exposure time.", "Provide enclosed rest areas.", "Notify health officer per occupational safety protocol."]
        : ["Suspend all non-essential outdoor work.", "Full face respirator if work must proceed.", "File CPCB incident notification."],
    },
    {
      group: "Sports & Exercise",
      icon: <Bike size={18} />,
      risk: isGood || isModerate ? "safe" : isSensitive ? "caution" : "avoid",
      guidance: isGood
        ? ["Excellent conditions for outdoor sports.", "Marathon, cycling, and intensive training recommended."]
        : isModerate
        ? ["Good for most outdoor exercise.", "Very high-intensity training may be mildly affected."]
        : isSensitive
        ? ["Move training indoors or reduce intensity.", "Avoid cycling or running on main roads.", "Shorten workout duration."]
        : ["Cancel all outdoor sporting events.", "Indoor-only exercise recommended.", "Competitive events should be postponed."],
    },
  ];
}

const RISK_CONFIG = {
  safe: { bg: "#F0FDF4", border: "#86EFAC", color: "#16A34A", badge: "#DCFCE7", badgeBorder: "#BBF7D0", label: "Safe" },
  caution: { bg: "#FFFBEB", border: "#FDE68A", color: "#D97706", badge: "#FEF3C7", badgeBorder: "#FDE68A", label: "Use Caution" },
  avoid: { bg: "#FEF2F2", border: "#FECACA", color: "#DC2626", badge: "#FEE2E2", badgeBorder: "#FECACA", label: "Avoid Outdoors" },
};

function weatherIcon(code: number) {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 49) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌦️";
  return "⛈️";
}

export default function HealthAdvisory() {
  const { data: live, isLoading, refetch, isFetching } = useQuery<LiveData>({
    queryKey: ["live-data"],
    queryFn: () => fetch("/api/realdata/live").then(r => r.json()),
    refetchInterval: 600000,
  });

  const { data: metrics } = useQuery<CurrentMetrics>({
    queryKey: ["current-metrics"],
    queryFn: () => fetch("/api/metrics/current").then(r => r.json()),
  });

  const aqi = live?.aqi.value ?? metrics?.aqi.value ?? 0;
  const advisories = getAdvisories(aqi);

  const aqiLabel = aqi <= 50 ? "Good" : aqi <= 100 ? "Moderate" : aqi <= 150 ? "Unhealthy for Sensitive" : aqi <= 200 ? "Unhealthy" : aqi <= 300 ? "Very Unhealthy" : "Hazardous";
  const aqiColor = aqi <= 50 ? "#22c55e" : aqi <= 100 ? "#f59e0b" : aqi <= 150 ? "#f97316" : aqi <= 200 ? "#ef4444" : aqi <= 300 ? "#a855f7" : "#7f1d1d";

  return (
    <div style={{ padding: "24px 28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Health Advisory</h1>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>
            {live ? `Live — Open-Meteo · ${live.location}` : "Loading live data…"}
          </p>
        </div>
        <button data-testid="button-refresh-health" onClick={() => refetch()}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
            background: "#1D4ED8", color: "white", border: "none", borderRadius: 9,
            fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
          {isFetching ? <RefreshCw size={13} style={{ animation: "spin 1s linear infinite" }} /> : <RefreshCw size={13} />}
          Refresh
        </button>
      </div>

      {/* AQI banner + weather */}
      <div style={{ display: "flex", gap: 14, marginBottom: 22, flexWrap: "wrap" }}>
        {/* AQI banner */}
        <div style={{ flex: 2, minWidth: 260, background: `${aqiColor}12`, border: `2px solid ${aqiColor}44`,
          borderRadius: 14, padding: "20px 24px", display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 56, fontWeight: 900, color: aqiColor, lineHeight: 1 }}>{aqi}</div>
            <div style={{ fontSize: 11, color: aqiColor, fontWeight: 600 }}>US AQI</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: aqiColor, marginBottom: 4 }}>{aqiLabel}</div>
            <div style={{ fontSize: 12, color: "#475569" }}>
              PM2.5: <strong>{live?.aqi.pm25 ?? "–"} µg/m³</strong> &nbsp;·&nbsp;
              PM10: <strong>{live?.aqi.pm10 ?? "–"} µg/m³</strong>
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
              {live ? `Last updated: ${new Date(live.updatedAt).toLocaleString("en-IN")}` : "Loading…"}
            </div>
            {live && (
              <div style={{ marginTop: 6, fontSize: 10.5, color: "#0369A1",
                background: "#E0F2FE", padding: "2px 8px", borderRadius: 6, display: "inline-block" }}>
                🌐 Live data — Open-Meteo Air Quality API
              </div>
            )}
          </div>
        </div>

        {/* Weather widget */}
        {live?.weather && (
          <div style={{ flex: 1, minWidth: 200, background: "white", border: "1px solid #E2E8F0",
            borderRadius: 14, padding: "18px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 10 }}>
              🌤 CURRENT WEATHER · {live.location}
            </div>
            <div style={{ fontSize: 32, marginBottom: 4 }}>{weatherIcon(live.weather.weatherCode)}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#1e293b" }}>{live.weather.temperature}°C</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2, marginBottom: 10 }}>{live.weather.description}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {[
                { icon: <Wind size={11} color="#64748b" />, label: "Wind", value: `${live.weather.windSpeed} km/h` },
                { icon: <Droplets size={11} color="#64748b" />, label: "Humidity", value: `${live.weather.humidity}%` },
                { icon: <CloudRain size={11} color="#64748b" />, label: "Precip.", value: `${live.weather.precipitation} mm` },
                { icon: <Thermometer size={11} color="#64748b" />, label: "Feels", value: `${live.weather.temperature}°C` },
              ].map(item => (
                <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  {item.icon}
                  <span style={{ fontSize: 10.5, color: "#64748b" }}>{item.label}: <strong>{item.value}</strong></span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Advisory cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 14 }}>
        {advisories.map((adv) => {
          const rc = RISK_CONFIG[adv.risk];
          return (
            <div key={adv.group} data-testid={`advisory-${adv.group.replace(/\s+/g, "-").toLowerCase()}`}
              style={{ background: rc.bg, border: `1.5px solid ${rc.border}`, borderRadius: 12, padding: "16px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ color: rc.color }}>{adv.icon}</div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{adv.group}</span>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: rc.color,
                  background: rc.badge, padding: "3px 9px", borderRadius: 12, border: `1px solid ${rc.badgeBorder}` }}>
                  {rc.label}
                </span>
              </div>
              <ul style={{ margin: 0, padding: "0 0 0 16px" }}>
                {adv.guidance.map((g, i) => (
                  <li key={i} style={{ fontSize: 12, color: "#374151", marginBottom: 4, lineHeight: 1.5 }}>{g}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 16, background: "#F0F9FF", border: "1px solid #BAE6FD",
        borderRadius: 10, padding: "10px 16px", fontSize: 11, color: "#0369A1" }}>
        ℹ️ Advisory based on US AQI scale. Data source: <strong>Open-Meteo Air Quality API</strong> (Copernicus Atmosphere Monitoring Service).
        For health emergencies, contact your local environmental health authority or call 112.
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
