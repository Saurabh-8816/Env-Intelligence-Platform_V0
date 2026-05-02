import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Predictions from "@/pages/Predictions";
import EIAChat from "@/pages/EIAChat";
import Alerts from "@/pages/Alerts";
import DataExplorer from "@/pages/DataExplorer";
import Compliance from "@/pages/Compliance";
import EnvMap from "@/pages/EnvMap";
import HealthAdvisory from "@/pages/HealthAdvisory";
import { LayoutDashboard, TrendingUp, MessageSquare, Bell, BarChart2, Leaf, ShieldCheck, Map, HeartPulse } from "lucide-react";

const queryClient = new QueryClient();

const NAV = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/predictions", label: "Predictions", icon: TrendingUp },
  { path: "/compliance", label: "Compliance", icon: ShieldCheck },
  { path: "/map", label: "Env Map", icon: Map },
  { path: "/health", label: "Health Advisory", icon: HeartPulse },
  { path: "/chat", label: "EIA Chat", icon: MessageSquare },
  { path: "/alerts", label: "Alerts", icon: Bell },
  { path: "/explorer", label: "Data Explorer", icon: BarChart2 },
];

function Sidebar() {
  const [location] = useLocation();
  return (
    <aside
      style={{
        width: 220,
        background: "linear-gradient(180deg, #0F3460 0%, #1a4a7a 50%, #0d3d2f 100%)",
        display: "flex",
        flexDirection: "column",
        padding: "0",
        flexShrink: 0,
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      {/* Logo */}
      <div style={{ padding: "20px 18px 16px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ background: "rgba(34,197,94,0.2)", borderRadius: 10, padding: 7, display: "flex" }}>
            <Leaf size={20} color="#4ade80" />
          </div>
          <div>
            <div style={{ color: "white", fontSize: 13, fontWeight: 700, lineHeight: 1.2 }}>
              EnvIntel
            </div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 9.5, fontWeight: 500 }}>
              Environmental Intelligence
            </div>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ padding: "12px 10px", flex: 1 }}>
        {NAV.map(({ path, label, icon: Icon }) => {
          const active = location === path || (path !== "/" && location.startsWith(path));
          return (
            <Link key={path} href={path}>
              <div
                data-testid={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 12px",
                  borderRadius: 9,
                  marginBottom: 3,
                  cursor: "pointer",
                  background: active ? "rgba(74, 222, 128, 0.15)" : "transparent",
                  border: active ? "1px solid rgba(74,222,128,0.3)" : "1px solid transparent",
                  transition: "all 0.15s",
                }}
              >
                <Icon size={16} color={active ? "#4ade80" : "rgba(255,255,255,0.6)"} />
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: active ? 600 : 400,
                    color: active ? "#4ade80" : "rgba(255,255,255,0.7)",
                  }}
                >
                  {label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: "12px 14px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ fontSize: 9.5, color: "rgba(255,255,255,0.3)", lineHeight: 1.5 }}>
          Live: Open-Meteo · CPCB Standards
        </div>
      </div>
    </aside>
  );
}

function Layout() {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: "auto" }}>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/predictions" component={Predictions} />
          <Route path="/compliance" component={Compliance} />
          <Route path="/map" component={EnvMap} />
          <Route path="/health" component={HealthAdvisory} />
          <Route path="/chat" component={EIAChat} />
          <Route path="/alerts" component={Alerts} />
          <Route path="/explorer" component={DataExplorer} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Layout />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
