import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Wind, Droplets, FileText, CheckCircle, AlertTriangle, AlertOctagon, Info } from "lucide-react";

interface Alert {
  id: number; type: string; severity: string; title: string;
  message: string; location: string; acknowledged: boolean; createdAt: string;
}

const SEVERITY_CONFIG: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode; label: string }> = {
  critical: { color: "#991B1B", bg: "#FEF2F2", border: "#FECACA", icon: <AlertOctagon size={14} color="#DC2626" />, label: "Critical" },
  high: { color: "#7C2D12", bg: "#FFF7ED", border: "#FED7AA", icon: <AlertTriangle size={14} color="#EA580C" />, label: "High" },
  medium: { color: "#713F12", bg: "#FEFCE8", border: "#FDE68A", icon: <AlertTriangle size={14} color="#D97706" />, label: "Medium" },
  low: { color: "#14532D", bg: "#F0FDF4", border: "#BBF7D0", icon: <Info size={14} color="#16A34A" />, label: "Low" },
};

const TYPE_ICON: Record<string, React.ReactNode> = {
  aqi: <Wind size={13} color="#2563EB" />,
  water: <Droplets size={13} color="#0891B2" />,
  regulation: <FileText size={13} color="#7C3AED" />,
};

const TYPE_LABEL: Record<string, string> = {
  aqi: "Air Quality", water: "Water Quality", regulation: "Regulation",
};

function AlertCard({ alert, onAck }: { alert: Alert; onAck: (id: number) => void }) {
  const s = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.low;
  return (
    <div style={{
      background: alert.acknowledged ? "#F8FAFC" : s.bg,
      border: `1.5px solid ${alert.acknowledged ? "#E2E8F0" : s.border}`,
      borderRadius: 12, padding: "16px 18px", opacity: alert.acknowledged ? 0.65 : 1,
      transition: "all 0.2s",
    }} data-testid={`alert-card-${alert.id}`}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            {s.icon}
            <span style={{ fontSize: 13, fontWeight: 700, color: alert.acknowledged ? "#94a3b8" : s.color }}>
              {alert.title}
            </span>
            <span style={{ fontSize: 10, fontWeight: 600, color: s.color,
              background: `${s.border}`, padding: "2px 8px", borderRadius: 12, border: `1px solid ${s.border}` }}>
              {s.label}
            </span>
          </div>
          <p style={{ fontSize: 12.5, color: alert.acknowledged ? "#94a3b8" : "#475569",
            margin: "0 0 8px", lineHeight: 1.6 }}>
            {alert.message}
          </p>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5,
              color: "#94a3b8", background: "white", padding: "2px 8px", borderRadius: 8, border: "1px solid #E2E8F0" }}>
              {TYPE_ICON[alert.type]}
              {TYPE_LABEL[alert.type]}
            </span>
            <span style={{ fontSize: 10.5, color: "#94a3b8" }}>📍 {alert.location}</span>
            <span style={{ fontSize: 10.5, color: "#94a3b8" }}>
              {new Date(alert.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>
        <div>
          {alert.acknowledged ? (
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#22c55e" }}>
              <CheckCircle size={14} /> Acknowledged
            </div>
          ) : (
            <button data-testid={`button-ack-${alert.id}`} onClick={() => onAck(alert.id)}
              style={{ fontSize: 11.5, fontWeight: 500, background: "white", color: "#1D4ED8",
                border: "1px solid #BFDBFE", borderRadius: 8, padding: "6px 14px", cursor: "pointer" }}>
              Acknowledge
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Alerts() {
  const qc = useQueryClient();

  const { data: alerts = [], isLoading } = useQuery<Alert[]>({
    queryKey: ["alerts"],
    queryFn: () => fetch("/api/alerts").then(r => r.json()),
    refetchInterval: 60000,
  });

  const ackMutation = useMutation({
    mutationFn: (id: number) => fetch(`/api/alerts/${id}/acknowledge`, { method: "POST" }).then(r => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
  });

  const active = alerts.filter(a => !a.acknowledged);
  const acknowledged = alerts.filter(a => a.acknowledged);

  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  active.forEach(a => { if (a.severity in counts) counts[a.severity as keyof typeof counts]++; });

  return (
    <div style={{ padding: "24px 28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Environmental Alerts</h1>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>Real-time monitoring alerts from CPCB and AQI stations</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: "white", padding: "8px 14px",
          borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12, color: "#64748b" }}>
          <Bell size={13} />
          {active.length} active alert{active.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Summary strip */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        {(["critical", "high", "medium", "low"] as const).map(sev => {
          const s = SEVERITY_CONFIG[sev];
          return (
            <div key={sev} style={{ background: s.bg, border: `1.5px solid ${s.border}`,
              borderRadius: 10, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 100 }}>
              {s.icon}
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: s.color, lineHeight: 1 }}>{counts[sev]}</div>
                <div style={{ fontSize: 10, color: s.color, fontWeight: 600 }}>{s.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {isLoading ? (
        <div style={{ color: "#94a3b8", fontSize: 13, padding: 20 }}>Loading alerts…</div>
      ) : (
        <>
          {/* Active alerts */}
          {active.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", marginBottom: 12 }}>
                Active Alerts ({active.length})
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {active
                  .sort((a, b) => {
                    const order = { critical: 0, high: 1, medium: 2, low: 3 };
                    return (order[a.severity as keyof typeof order] ?? 9) - (order[b.severity as keyof typeof order] ?? 9);
                  })
                  .map(alert => (
                    <AlertCard key={alert.id} alert={alert} onAck={id => ackMutation.mutate(id)} />
                  ))}
              </div>
            </div>
          )}

          {/* Acknowledged alerts */}
          {acknowledged.length > 0 && (
            <div>
              <h2 style={{ fontSize: 13, fontWeight: 700, color: "#94a3b8", marginBottom: 12 }}>
                Acknowledged ({acknowledged.length})
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {acknowledged.map(alert => (
                  <AlertCard key={alert.id} alert={alert} onAck={id => ackMutation.mutate(id)} />
                ))}
              </div>
            </div>
          )}

          {alerts.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
              <CheckCircle size={40} color="#CBD5E1" style={{ marginBottom: 12 }} />
              <div style={{ fontSize: 15, fontWeight: 600 }}>All clear</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>No environmental alerts at this time</div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
