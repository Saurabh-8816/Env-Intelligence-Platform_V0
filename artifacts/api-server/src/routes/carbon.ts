import { Router } from "express";

const router = Router();

// Emission factors (kg CO2e per unit) from IPCC/MoEFCC
const FACTORS = {
  // Construction materials
  concrete_m3: 350,       // kg CO2e per m³ (M25 grade)
  steel_tonne: 1800,      // kg CO2e per tonne (structural)
  cement_bag: 44,         // kg CO2e per 50kg bag
  bricks_1000: 385,       // kg CO2e per 1000 bricks
  aggregate_tonne: 6.7,   // kg CO2e per tonne
  // Earthwork
  excavation_m3: 2.1,     // kg CO2e per m³ (diesel excavator)
  compaction_m3: 1.4,     // kg CO2e per m³
  // Transport
  heavy_truck_km: 0.25,   // kg CO2e per tonne-km (heavy truck)
  light_vehicle_km: 0.21, // kg CO2e per km
  barge_tkm: 0.031,       // kg CO2e per tonne-km (river barge — lower!)
  // Energy
  diesel_litre: 2.68,
  electricity_kwh: 0.716, // kg CO2e per kWh (India grid 2024)
  // Operational
  pump_kwh: 0.716,
  treatment_m3: 0.52,     // kg CO2e per m³ (WTP/STP)
  // River basin specific
  dam_concrete_m3: 310,
  deforestation_ha: 250000, // kg CO2e per ha (tropical forest cleared)
  wetland_loss_ha: 65000,   // kg CO2e per ha (wetland carbon release)
};

router.get("/carbon/factors", (_req, res) => {
  res.json(FACTORS);
});

router.post("/carbon/calculate", (req, res) => {
  const inputs = req.body as Record<string, number>;
  const results: Array<{ item: string; quantity: number; unit: string; factor: number; kgCO2e: number; category: string }> = [];
  let total = 0;

  const add = (key: keyof typeof FACTORS, qty: number, label: string, unit: string, category: string) => {
    if (!qty || qty <= 0) return;
    const factor = FACTORS[key];
    const kgCO2e = qty * factor;
    total += kgCO2e;
    results.push({ item: label, quantity: qty, unit, factor, kgCO2e: +kgCO2e.toFixed(0), category });
  };

  add("concrete_m3", inputs.concrete_m3, "Concrete (M25)", "m³", "Materials");
  add("steel_tonne", inputs.steel_tonne, "Structural Steel", "tonne", "Materials");
  add("cement_bag", inputs.cement_bag, "Cement", "bags (50kg)", "Materials");
  add("bricks_1000", inputs.bricks_1000, "Bricks", "per 1000", "Materials");
  add("aggregate_tonne", inputs.aggregate_tonne, "Aggregate", "tonne", "Materials");
  add("excavation_m3", inputs.excavation_m3, "Excavation (diesel)", "m³", "Earthwork");
  add("compaction_m3", inputs.compaction_m3, "Compaction", "m³", "Earthwork");
  add("heavy_truck_km", inputs.heavy_truck_tkm, "Road Transport", "tonne-km", "Transport");
  add("barge_tkm", inputs.barge_tkm, "River Barge Transport", "tonne-km", "Transport");
  add("diesel_litre", inputs.diesel_litre, "Diesel Consumption", "litres", "Energy");
  add("electricity_kwh", inputs.electricity_kwh, "Electricity (India grid)", "kWh", "Energy");
  add("treatment_m3", inputs.treatment_m3, "Water/Sewage Treatment", "m³/day × 365", "Operations");
  add("dam_concrete_m3", inputs.dam_concrete_m3, "Dam Concrete", "m³", "Infrastructure");
  add("deforestation_ha", inputs.deforestation_ha, "Forest Clearance", "hectares", "Land Use");
  add("wetland_loss_ha", inputs.wetland_loss_ha, "Wetland Loss", "hectares", "Land Use");

  const byCategory: Record<string, number> = {};
  results.forEach(r => { byCategory[r.category] = (byCategory[r.category] ?? 0) + r.kgCO2e; });

  const tonneCO2e = total / 1000;
  const treesEquivalent = Math.round(total / 21);
  const offsetArea_ha = +(total / 250000).toFixed(2);

  res.json({
    lineItems: results,
    totalKgCO2e: +total.toFixed(0),
    totalTonneCO2e: +tonneCO2e.toFixed(1),
    byCategory: Object.entries(byCategory).map(([cat, val]) => ({ category: cat, kgCO2e: +val.toFixed(0), pct: +((val / total) * 100).toFixed(1) })),
    treesEquivalent,
    offsetArea_ha,
    recommendation: tonneCO2e > 10000
      ? "High-impact project. Mandatory EIA carbon chapter required. Consider green concrete, electric equipment, and reforestation."
      : tonneCO2e > 1000
      ? "Moderate carbon footprint. Optimise transport logistics and consider blended cement."
      : "Low carbon footprint. Standard mitigation measures sufficient.",
  });
});

export default router;
