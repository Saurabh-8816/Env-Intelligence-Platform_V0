import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import { Calculator, Leaf, Download, Info } from "lucide-react";

interface CalcResult {
  lineItems: LineItem[];
  totalKgCO2e: number;
  totalTonneCO2e: number;
  byCategory: { category: string; kgCO2e: number; pct: number }[];
  treesEquivalent: number;
  offsetArea_ha: number;
  recommendation: string;
}
interface LineItem {
  item: string; quantity: number; unit: string; factor: number; kgCO2e: number; category: string;
}

const CATEGORY_COLORS = ["#3B82F6", "#F97316", "#22C55E", "#EF4444", "#8B5CF6", "#F59E0B", "#06B6D4"];

const INPUTS: { key: string; label: string; unit: string; hint: string; group: string; placeholder: string }[] = [
  // Materials
  { key: "concrete_m3", label: "Concrete (M25)", unit: "m³", hint: "350 kg CO₂e/m³", group: "Materials", placeholder: "e.g. 5000" },
  { key: "steel_tonne", label: "Structural Steel", unit: "tonnes", hint: "1800 kg CO₂e/t", group: "Materials", placeholder: "e.g. 800" },
  { key: "cement_bag", label: "Cement", unit: "50kg bags", hint: "44 kg CO₂e/bag", group: "Materials", placeholder: "e.g. 10000" },
  { key: "bricks_1000", label: "Bricks", unit: "per 1000", hint: "385 kg CO₂e/1000", group: "Materials", placeholder: "e.g. 500" },
  { key: "aggregate_tonne", label: "Aggregate", unit: "tonnes", hint: "6.7 kg CO₂e/t", group: "Materials", placeholder: "e.g. 2000" },
  // Earthwork
  { key: "excavation_m3", label: "Excavation", unit: "m³", hint: "2.1 kg CO₂e/m³", group: "Earthwork", placeholder: "e.g. 50000" },
  { key: "compaction_m3", label: "Compaction", unit: "m³", hint: "1.4 kg CO₂e/m³", group: "Earthwork", placeholder: "e.g. 30000" },
  // Transport
  { key: "heavy_truck_tkm", label: "Road Transport", unit: "tonne-km", hint: "0.25 kg CO₂e/t-km", group: "Transport", placeholder: "e.g. 100000" },
  { key: "barge_tkm", label: "River Barge", unit: "tonne-km", hint: "0.031 kg CO₂e/t-km (8× greener)", group: "Transport", placeholder: "e.g. 50000" },
  // Energy
  { key: "diesel_litre", label: "Diesel", unit: "litres", hint: "2.68 kg CO₂e/L", group: "Energy", placeholder: "e.g. 20000" },
  { key: "electricity_kwh", label: "Electricity (Grid)", unit: "kWh", hint: "0.716 kg CO₂e/kWh", group: "Energy", placeholder: "e.g. 150000" },
  // Operations
  { key: "treatment_m3", label: "Water/Sewage Treatment", unit: "m³/day × 365", hint: "0.52 kg CO₂e/m³", group: "Operations", placeholder: "e.g. 1000" },
  // River/Civil specific
  { key: "dam_concrete_m3", label: "Dam/Barrage Concrete", unit: "m³", hint: "310 kg CO₂e/m³", group: "Infrastructure", placeholder: "e.g. 200000" },
  { key: "deforestation_ha", label: "Forest Clearance", unit: "hectares", hint: "250,000 kg CO₂e/ha", group: "Land Use", placeholder: "e.g. 10" },
  { key: "wetland_loss_ha", label: "Wetland Loss", unit: "hectares", hint: "65,000 kg CO₂e/ha", group: "Land Use", placeholder: "e.g. 5" },
];

const GROUPS = ["Materials", "Earthwork", "Transport", "Energy", "Operations", "Infrastructure", "Land Use"];
const GROUP_COLORS: Record<string, string> = {
  Materials: "#3B82F6", Earthwork: "#F97316", Transport: "#22C55E",
  Energy: "#EF4444", Operations: "#8B5CF6", Infrastructure: "#F59E0B", "Land Use": "#06B6D4",
};

// Preset project templates
const PRESETS: Record<string, Record<string, number>> = {
  "River Embankment (10km)": { excavation_m3: 80000, compaction_m3: 60000, concrete_m3: 2000, steel_tonne: 200, heavy_truck_tkm: 80000, diesel_litre: 15000 },
  "Small Dam (100 MCM)": { dam_concrete_m3: 150000, steel_tonne: 800, excavation_m3: 200000, heavy_truck_tkm: 300000, diesel_litre: 50000, deforestation_ha: 20 },
  "Urban STP (10 MLD)": { concrete_m3: 3000, steel_tonne: 150, treatment_m3: 3650, electricity_kwh: 200000, diesel_litre: 5000 },
  "Road Bridge (200m)": { concrete_m3: 5000, steel_tonne: 600, aggregate_tonne: 1500, heavy_truck_tkm: 120000, diesel_litre: 8000 },
};

export default function Carbon() {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CalcResult | null>(null);

  const calcMut = useMutation({
    mutationFn: (data: Record<string, number>) =>
      fetch("/api/carbon/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(r => r.json()),
    onSuccess: (data: CalcResult) => setResult(data),
  });

  const handleCalc = () => {
    const parsed: Record<string, number> = {};
    Object.entries(inputs).forEach(([k, v]) => { const n = parseFloat(v); if (n > 0) parsed[k] = n; });
    calcMut.mutate(parsed);
  };

  const loadPreset = (name: string) => {
    const preset = PRESETS[name];
    setInputs(Object.fromEntries(Object.entries(preset).map(([k, v]) => [k, String(v)])));
    setResult(null);
  };

  const handleExport = () => {
    if (!result) return;
    const lines = [
      "CARBON FOOTPRINT CALCULATION REPORT",
      `Generated: ${new Date().toLocaleString("en-IN")}`,
      "",
      "=== LINE ITEMS ===",
      ...result.lineItems.map(l => `${l.item} | ${l.quantity} ${l.unit} × ${l.factor} kg CO₂e = ${l.kgCO2e.toLocaleString()} kg CO₂e`),
      "",
      "=== CATEGORY BREAKDOWN ===",
      ...result.byCategory.map(c => `${c.category}: ${c.kgCO2e.toLocaleString()} kg CO₂e (${c.pct}%)`),
      "",
      `TOTAL: ${result.totalTonneCO2e.toLocaleString()} tCO₂e`,
      `Tree Equivalent: ${result.treesEquivalent.toLocaleString()} trees for 20 years`,
      `Offset Reforestation: ${result.offsetArea_ha} hectares`,
      "",
      `RECOMMENDATION: ${result.recommendation}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url;
    a.download = `carbon-footprint-${Date.now()}.txt`; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: "24px 28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Carbon Footprint Calculator</h1>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>
            IPCC / MoEFCC emission factors · Construction · River engineering · Land use
          </p>
        </div>
        {result && (
          <button onClick={handleExport}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px",
              background: "#0F3460", color: "white", border: "none", borderRadius: 9, fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
            <Download size={13} /> Export Report
          </button>
        )}
      </div>

      {/* Presets */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 8 }}>QUICK LOAD — PROJECT TEMPLATES</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {Object.keys(PRESETS).map(name => (
            <button key={name} onClick={() => loadPreset(name)}
              style={{ padding: "7px 14px", background: "#EFF6FF", color: "#1D4ED8", border: "1.5px solid #BFDBFE",
                borderRadius: 8, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
              {name}
            </button>
          ))}
          <button onClick={() => { setInputs({}); setResult(null); }}
            style={{ padding: "7px 14px", background: "#F8FAFC", color: "#64748b", border: "1.5px solid #E2E8F0",
              borderRadius: 8, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
            Clear All
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        {/* Input form */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {GROUPS.map(group => {
            const groupInputs = INPUTS.filter(i => i.group === group);
            return (
              <div key={group} style={{ background: "white", borderRadius: 12, border: "1px solid #E2E8F0",
                marginBottom: 12, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
                <div style={{ padding: "10px 16px", background: `${GROUP_COLORS[group]}10`,
                  borderBottom: "1px solid #F1F5F9", display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: GROUP_COLORS[group] }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#1e293b" }}>{group}</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 0 }}>
                  {groupInputs.map((inp, i) => (
                    <div key={inp.key} style={{ padding: "10px 14px", borderRight: i % 2 === 0 ? "1px solid #F1F5F9" : "none" }}>
                      <label style={{ fontSize: 11.5, fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>
                        {inp.label}
                        <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 400, marginLeft: 5 }}>({inp.unit})</span>
                      </label>
                      <input
                        type="number" min="0" placeholder={inp.placeholder}
                        value={inputs[inp.key] ?? ""}
                        onChange={e => setInputs(prev => ({ ...prev, [inp.key]: e.target.value }))}
                        style={{ width: "100%", padding: "7px 10px", border: "1.5px solid #E2E8F0", borderRadius: 7,
                          fontSize: 13, outline: "none", boxSizing: "border-box",
                          borderColor: inputs[inp.key] ? "#93C5FD" : "#E2E8F0" }}
                      />
                      <div style={{ fontSize: 9.5, color: "#94a3b8", marginTop: 2 }}>{inp.hint}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          <button onClick={handleCalc} disabled={calcMut.isPending}
            style={{ width: "100%", padding: "13px", background: "#0F3460", color: "white",
              border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Calculator size={16} />
            {calcMut.isPending ? "Calculating…" : "Calculate Carbon Footprint"}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div style={{ width: 360, flexShrink: 0, display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Total */}
            <div style={{ background: result.totalTonneCO2e > 10000 ? "#FEF2F2" : result.totalTonneCO2e > 1000 ? "#FFFBEB" : "#F0FDF4",
              border: `2px solid ${result.totalTonneCO2e > 10000 ? "#FECACA" : result.totalTonneCO2e > 1000 ? "#FDE68A" : "#BBF7D0"}`,
              borderRadius: 14, padding: "20px 24px", textAlign: "center" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6 }}>TOTAL CARBON FOOTPRINT</div>
              <div style={{ fontSize: 42, fontWeight: 900, color: result.totalTonneCO2e > 10000 ? "#DC2626" : result.totalTonneCO2e > 1000 ? "#D97706" : "#16A34A", lineHeight: 1 }}>
                {result.totalTonneCO2e.toLocaleString()}
              </div>
              <div style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>tonne CO₂e</div>
              <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 12 }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#16A34A" }}>🌳 {result.treesEquivalent.toLocaleString()}</div>
                  <div style={{ fontSize: 10, color: "#94a3b8" }}>trees (20 yr offset)</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#0891B2" }}>🌿 {result.offsetArea_ha} ha</div>
                  <div style={{ fontSize: 10, color: "#94a3b8" }}>reforestation needed</div>
                </div>
              </div>
            </div>

            {/* Recommendation */}
            <div style={{ background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: 12, padding: "12px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <Info size={13} color="#0369A1" />
                <span style={{ fontSize: 11.5, fontWeight: 700, color: "#0369A1" }}>Engineer's Note</span>
              </div>
              <p style={{ fontSize: 11.5, color: "#0C4A6E", margin: 0, lineHeight: 1.6 }}>{result.recommendation}</p>
            </div>

            {/* Pie chart */}
            <div style={{ background: "white", borderRadius: 12, border: "1px solid #E2E8F0", padding: "14px 16px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", marginBottom: 10 }}>Breakdown by Category</div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={result.byCategory} dataKey="kgCO2e" nameKey="category"
                    cx="50%" cy="50%" outerRadius={70} innerRadius={35}>
                    {result.byCategory.map((entry, i) => (
                      <Cell key={entry.category} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`${(v / 1000).toFixed(1)} tCO₂e`, ""]} contentStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {result.byCategory.map((c, i) => (
                  <div key={c.category} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: CATEGORY_COLORS[i % CATEGORY_COLORS.length], flexShrink: 0 }} />
                    <span style={{ fontSize: 10, color: "#475569" }}>{c.category}: {c.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bar chart */}
            <div style={{ background: "white", borderRadius: 12, border: "1px solid #E2E8F0", padding: "14px 16px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", marginBottom: 10 }}>tCO₂e by Category</div>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={result.byCategory.map(c => ({ ...c, tonne: +(c.kgCO2e / 1000).toFixed(1) }))} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="category" tick={{ fontSize: 10 }} width={80} />
                  <Tooltip formatter={(v: number) => [`${v} tCO₂e`, ""]} contentStyle={{ fontSize: 11 }} />
                  <Bar dataKey="tonne" radius={[0, 4, 4, 0]}>
                    {result.byCategory.map((_, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Line items */}
            <div style={{ background: "white", borderRadius: 12, border: "1px solid #E2E8F0", overflow: "hidden" }}>
              <div style={{ padding: "10px 14px", borderBottom: "1px solid #F1F5F9", fontSize: 12, fontWeight: 700, color: "#1e293b" }}>
                Emission Inventory
              </div>
              <div style={{ maxHeight: 240, overflowY: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC" }}>
                      {["Activity", "Qty", "kgCO₂e"].map(h => (
                        <th key={h} style={{ padding: "6px 10px", textAlign: "left", color: "#64748b", fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.lineItems.sort((a, b) => b.kgCO2e - a.kgCO2e).map((item, i) => (
                      <tr key={i} style={{ borderTop: "1px solid #F1F5F9" }}>
                        <td style={{ padding: "6px 10px", fontWeight: 500 }}>{item.item}</td>
                        <td style={{ padding: "6px 10px", color: "#64748b" }}>{item.quantity.toLocaleString()}</td>
                        <td style={{ padding: "6px 10px", fontWeight: 700, color: "#EF4444" }}>{item.kgCO2e.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
