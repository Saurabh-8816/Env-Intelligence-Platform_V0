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
import RiverBasin from "@/pages/RiverBasin";
import Groundwater from "@/pages/Groundwater";
import Industrial from "@/pages/Industrial";
import Carbon from "@/pages/Carbon";
import Noise from "@/pages/Noise";
import {
  LayoutDashboard, TrendingUp, MessageSquare, Bell, BarChart2, Leaf,
  ShieldCheck, Map, HeartPulse, Waves, Droplets, Factory, Wind, Calculator
} from "lucide-react";

const queryClient = new QueryClient();

const NAV_SECTIONS = [
  {
    label: "MONITORING",
    items: [
      { path: "/", label: "Dashboard", icon: LayoutDashboard },
      { path: "/map", label: "Env Map", icon: Map },
      { path: "/health", label: "Health Advisory", icon: HeartPulse },
      { path: "/alerts", label: "Alerts", icon: Bell },
    ],
  },
  {
    label: "HYDROLOGY & WATER",
    items: [
      { path: "/river-basin", label: "River Basins", icon: Waves },
      { path: "/groundwater", label: "Groundwater", icon: Droplets },
    ],
  },
  {
    label: "ENGINEERING TOOLS",
    items: [
      { path: "/compliance", label: "Compliance", icon: ShieldCheck },
      { path: "/industrial", label: "Stack Emissions", icon: Factory },
      { path: "/noise", label: "Noise Pollution", icon: Wind },
      { path: "/carbon", label: "Carbon Calculator", icon: Calculator },
    ],
  },
  {
    label: "ANALYSIS & AI",
    items: [
      { path: "/predictions", label: "ML Predictions", icon: TrendingUp },
      { path: "/chat", label: "EIA Chat", icon: MessageSquare },
      { path: "/explorer", label: "Data Explorer", icon: BarChart2 },
    ],
  },
];

function Sidebar() {
  const [location] = useLocation();
  return (
    <aside style={{
      width: 230, flexShrink: 0, height: "100vh", position: "sticky", top: 0,
      background: "linear-gradient(180deg, #0F3460 0%, #1a4a7a 60%, #0d3d2f 100%)",
      display: "flex", flexDirection: "column",
    }}>
      {/* Logo */}
      <div style={{ padding: "18px 16px 14px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ background: "rgba(34,197,94,0.2)", borderRadius: 10, padding: 7, display: "flex" }}>
            <Leaf size={18} color="#4ade80" />
          </div>
          <div>
            <div style={{ color: "white", fontSize: 13, fontWeight: 700, lineHeight: 1.2 }}>EnvIntel</div>
            <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 9, fontWeight: 500 }}>Environmental Intelligence</div>
          </div>
        </div>
      </div>

      {/* Nav sections */}
      <nav style={{ padding: "10px 8px", flex: 1, overflowY: "auto" }}>
        {NAV_SECTIONS.map(section => (
          <div key={section.label} style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 8.5, fontWeight: 700, color: "rgba(255,255,255,0.3)",
              padding: "4px 10px 2px", letterSpacing: "0.08em" }}>{section.label}</div>
            {section.items.map(({ path, label, icon: Icon }) => {
              const active = location === path || (path !== "/" && location.startsWith(path));
              return (
                <Link key={path} href={path}>
                  <div data-testid={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
                    style={{ display: "flex", alignItems: "center", gap: 9, padding: "8px 10px",
                      borderRadius: 8, marginBottom: 1, cursor: "pointer",
                      background: active ? "rgba(74,222,128,0.15)" : "transparent",
                      border: active ? "1px solid rgba(74,222,128,0.3)" : "1px solid transparent",
                      transition: "all 0.15s" }}>
                    <Icon size={14} color={active ? "#4ade80" : "rgba(255,255,255,0.55)"} />
                    <span style={{ fontSize: 12, fontWeight: active ? 600 : 400,
                      color: active ? "#4ade80" : "rgba(255,255,255,0.7)" }}>{label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div style={{ padding: "10px 14px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", lineHeight: 1.6 }}>
          Live: Open-Meteo · CPCB / WHO / BIS Standards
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
          <Route path="/river-basin" component={RiverBasin} />
          <Route path="/groundwater" component={Groundwater} />
          <Route path="/industrial" component={Industrial} />
          <Route path="/carbon" component={Carbon} />
          <Route path="/noise" component={Noise} />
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
