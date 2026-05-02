import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin, RefreshCw, Loader2 } from "lucide-react";

interface Station {
  name: string; lat: number; lon: number;
  aqi: number; pm25: number; pm10: number; status: string; updatedAt: string;
}

const AQI_COLORS: Record<string, { bg: string; border: string; text: string; label: string }> = {
  good:               { bg: "#22c55e", border: "#16a34a", text: "#fff", label: "Good" },
  moderate:           { bg: "#f59e0b", border: "#d97706", text: "#fff", label: "Moderate" },
  unhealthy_sensitive:{ bg: "#f97316", border: "#ea580c", text: "#fff", label: "Unhealthy (Sensitive)" },
  unhealthy:          { bg: "#ef4444", border: "#dc2626", text: "#fff", label: "Unhealthy" },
  very_unhealthy:     { bg: "#a855f7", border: "#9333ea", text: "#fff", label: "Very Unhealthy" },
  hazardous:          { bg: "#7f1d1d", border: "#991b1b", text: "#fff", label: "Hazardous" },
};

function getColor(status: string) {
  return AQI_COLORS[status] ?? { bg: "#6b7280", border: "#4b5563", text: "#fff", label: status };
}

function LeafletMap({ stations }: { stations: Station[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    import("leaflet").then((L) => {
      // Fix default icon paths broken by bundlers
      delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(containerRef.current!, { zoomControl: true, scrollWheelZoom: true });
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
      }).addTo(map);

      stations.forEach((station) => {
        const c = getColor(station.status);
        const icon = L.divIcon({
          className: "",
          html: `<div style="
            background:${c.bg};border:2.5px solid ${c.border};
            color:${c.text};border-radius:50%;width:42px;height:42px;
            display:flex;flex-direction:column;align-items:center;justify-content:center;
            box-shadow:0 2px 8px rgba(0,0,0,0.25);font-family:Inter,sans-serif;
            cursor:pointer;transition:transform 0.15s;
          ">
            <span style="font-size:12px;font-weight:800;line-height:1">${station.aqi}</span>
            <span style="font-size:7px;font-weight:600;opacity:0.9">AQI</span>
          </div>`,
          iconSize: [42, 42],
          iconAnchor: [21, 21],
        });

        const marker = L.marker([station.lat, station.lon], { icon });
        marker.bindPopup(`
          <div style="font-family:Inter,sans-serif;min-width:180px">
            <div style="font-size:13px;font-weight:700;color:#1e293b;margin-bottom:8px">${station.name}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:11px">
              <span style="color:#64748b">AQI</span><span style="font-weight:600;color:${c.bg}">${station.aqi} — ${c.label}</span>
              <span style="color:#64748b">PM2.5</span><span style="font-weight:600">${station.pm25} µg/m³</span>
              <span style="color:#64748b">PM10</span><span style="font-weight:600">${station.pm10} µg/m³</span>
              <span style="color:#64748b">Updated</span><span style="font-weight:500">${new Date(station.updatedAt).toLocaleTimeString()}</span>
            </div>
          </div>
        `, { maxWidth: 220 });

        marker.addTo(map);
      });

      if (stations.length > 0) {
        const bounds = L.latLngBounds(stations.map(s => [s.lat, s.lon]));
        map.fitBounds(bounds, { padding: [40, 40] });
      } else {
        map.setView([22.0, 78.5], 5);
      }
    });

    return () => {
      if (mapRef.current) {
        (mapRef.current as { remove: () => void }).remove();
        mapRef.current = null;
      }
    };
  }, [stations]);

  return (
    <>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <div ref={containerRef} style={{ width: "100%", height: "100%", borderRadius: 12 }} />
    </>
  );
}

export default function EnvMap() {
  const [selected, setSelected] = useState<Station | null>(null);

  const { data: stations = [], isLoading, refetch, isFetching } = useQuery<Station[]>({
    queryKey: ["stations"],
    queryFn: () => fetch("/api/realdata/stations").then(r => r.json()),
    refetchInterval: 600000,
    staleTime: 300000,
  });

  return (
    <div style={{ padding: "24px 28px", height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Environmental Map</h1>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>
            Live AQI across Indian cities · Open-Meteo · Updated every 10 min
          </p>
        </div>
        <button data-testid="button-refresh-map" onClick={() => refetch()}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
            background: "#1D4ED8", color: "white", border: "none", borderRadius: 9,
            fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
          {isFetching
            ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />
            : <RefreshCw size={13} />}
          Refresh
        </button>
      </div>

      <div style={{ display: "flex", gap: 14, flex: 1, minHeight: 0 }}>
        {/* Map */}
        <div style={{ flex: 1, borderRadius: 14, border: "1px solid #E2E8F0",
          overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", minHeight: 450 }}>
          {isLoading ? (
            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 13 }}>
              <Loader2 size={20} style={{ animation: "spin 1s linear infinite", marginRight: 8 }} /> Loading live data…
            </div>
          ) : (
            <LeafletMap stations={stations} />
          )}
        </div>

        {/* Station list */}
        <div style={{ width: 240, display: "flex", flexDirection: "column", gap: 8, overflowY: "auto" }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#64748b", marginBottom: 2 }}>
            MONITORING STATIONS ({stations.length})
          </div>
          {stations
            .slice()
            .sort((a, b) => b.aqi - a.aqi)
            .map((s) => {
              const c = getColor(s.status);
              return (
                <div key={s.name} data-testid={`station-card-${s.name.replace(/\s+/g, "-").toLowerCase()}`}
                  onClick={() => setSelected(selected?.name === s.name ? null : s)}
                  style={{ background: selected?.name === s.name ? "#EFF6FF" : "white",
                    border: `1.5px solid ${selected?.name === s.name ? "#BFDBFE" : "#E2E8F0"}`,
                    borderRadius: 10, padding: "10px 12px", cursor: "pointer",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.05)", transition: "all 0.15s" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <MapPin size={11} color="#94a3b8" />
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#1e293b" }}>{s.name}</span>
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 800, color: c.bg }}>{s.aqi}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 10, fontWeight: 600, color: c.bg,
                      background: `${c.bg}18`, padding: "2px 7px", borderRadius: 10, border: `1px solid ${c.bg}33` }}>
                      {c.label}
                    </span>
                    <span style={{ fontSize: 10, color: "#94a3b8" }}>PM2.5: {s.pm25}</span>
                  </div>
                </div>
              );
            })}

          {/* AQI Legend */}
          <div style={{ marginTop: 8, background: "white", borderRadius: 10,
            border: "1px solid #E2E8F0", padding: "10px 12px" }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: "#64748b", marginBottom: 6 }}>AQI LEGEND</div>
            {Object.entries(AQI_COLORS).map(([key, val]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <div style={{ width: 12, height: 12, borderRadius: "50%", background: val.bg, flexShrink: 0 }} />
                <span style={{ fontSize: 10, color: "#475569" }}>{val.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
