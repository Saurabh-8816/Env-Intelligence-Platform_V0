import { Router } from "express";

const router = Router();

const BASINS = {
  mahanadi: {
    id: "mahanadi",
    name: "Mahanadi",
    catchmentKm2: 141600,
    lengthKm: 858,
    states: ["Chhattisgarh", "Odisha"],
    origin: "Sihawa, Chhattisgarh",
    outfall: "Bay of Bengal",
    tributaries: ["Seonath", "Hasdeo", "Ib", "Jonk", "Tel", "Ong"],
    majorDams: ["Hirakud Dam", "Gangrel Dam", "Ravishankar Sagar"],
    mapCenter: [20.5, 82.5],
    mapZoom: 6,
    stations: [
      { id: "S1", name: "Basantpur", lat: 22.1, lon: 82.2, state: "CG", distFromOrigin: 120 },
      { id: "S2", name: "Kesinga", lat: 20.4, lon: 83.2, state: "OD", distFromOrigin: 480 },
      { id: "S3", name: "Tikarapara", lat: 20.7, lon: 83.0, state: "OD", distFromOrigin: 600 },
      { id: "S4", name: "Naraj", lat: 20.45, lon: 85.87, state: "OD", distFromOrigin: 760 },
      { id: "S5", name: "Basudebpur", lat: 20.3, lon: 86.5, state: "OD", distFromOrigin: 840 },
    ],
    dangerLevel: 15.0,
    warningLevel: 12.5,
    reservoirs: [
      { name: "Hirakud Reservoir", frl: 630.0, current: 612.4, deadStorage: 590.0, capacityMcm: 8105, live: 3900, lat: 21.52, lon: 83.87 },
      { name: "Gangrel Dam", frl: 346.0, current: 338.2, deadStorage: 320.0, capacityMcm: 909, live: 560, lat: 20.62, lon: 81.73 },
    ],
  },
  ganga: {
    id: "ganga",
    name: "Ganga",
    catchmentKm2: 861452,
    lengthKm: 2525,
    states: ["Uttarakhand", "UP", "Bihar", "Jharkhand", "West Bengal"],
    origin: "Gangotri Glacier, Uttarakhand",
    outfall: "Bay of Bengal",
    tributaries: ["Yamuna", "Ghaghra", "Gandak", "Kosi", "Son", "Chambal"],
    majorDams: ["Tehri Dam", "Farakka Barrage", "Narora Barrage"],
    mapCenter: [25.5, 83.0],
    mapZoom: 6,
    stations: [
      { id: "G1", name: "Haridwar", lat: 29.95, lon: 78.16, state: "UK", distFromOrigin: 250 },
      { id: "G2", name: "Allahabad", lat: 25.43, lon: 81.88, state: "UP", distFromOrigin: 1050 },
      { id: "G3", name: "Varanasi", lat: 25.32, lon: 82.97, state: "UP", distFromOrigin: 1140 },
      { id: "G4", name: "Patna", lat: 25.6, lon: 85.13, state: "BR", distFromOrigin: 1400 },
      { id: "G5", name: "Farakka", lat: 24.8, lon: 87.92, state: "WB", distFromOrigin: 2020 },
    ],
    dangerLevel: 16.0,
    warningLevel: 14.0,
    reservoirs: [
      { name: "Tehri Dam", frl: 830.0, current: 798.5, deadStorage: 740.0, capacityMcm: 3540, live: 2615, lat: 30.38, lon: 78.48 },
    ],
  },
  yamuna: {
    id: "yamuna",
    name: "Yamuna",
    catchmentKm2: 366223,
    lengthKm: 1376,
    states: ["Uttarakhand", "Himachal Pradesh", "Delhi", "Haryana", "UP"],
    origin: "Yamunotri Glacier, Uttarakhand",
    outfall: "Ganga at Allahabad (Sangam)",
    tributaries: ["Tons", "Hindon", "Chambal", "Sind", "Betwa", "Ken"],
    majorDams: ["Lakhwar Dam", "Renuka Dam", "Paonta Dam"],
    mapCenter: [27.0, 79.0],
    mapZoom: 6,
    stations: [
      { id: "Y1", name: "Yamunanagar", lat: 30.13, lon: 77.3, state: "HR", distFromOrigin: 200 },
      { id: "Y2", name: "Delhi (Palla)", lat: 28.72, lon: 77.22, state: "DL", distFromOrigin: 520 },
      { id: "Y3", name: "Delhi (Okhla)", lat: 28.53, lon: 77.29, state: "DL", distFromOrigin: 580 },
      { id: "Y4", name: "Mathura", lat: 27.5, lon: 77.67, state: "UP", distFromOrigin: 700 },
      { id: "Y5", name: "Agra", lat: 27.18, lon: 78.0, state: "UP", distFromOrigin: 770 },
    ],
    dangerLevel: 10.5,
    warningLevel: 9.0,
    reservoirs: [],
  },
  krishna: {
    id: "krishna",
    name: "Krishna",
    catchmentKm2: 258948,
    lengthKm: 1400,
    states: ["Maharashtra", "Karnataka", "Andhra Pradesh", "Telangana"],
    origin: "Mahabaleshwar, Maharashtra",
    outfall: "Bay of Bengal",
    tributaries: ["Bhima", "Tungabhadra", "Vedavathi", "Musi", "Koyna"],
    majorDams: ["Nagarjuna Sagar", "Srisailam", "Almatti Dam", "Koyna Dam"],
    mapCenter: [16.5, 78.0],
    mapZoom: 6,
    stations: [
      { id: "K1", name: "Sangli", lat: 16.86, lon: 74.57, state: "MH", distFromOrigin: 280 },
      { id: "K2", name: "Vijayawada", lat: 16.51, lon: 80.62, state: "AP", distFromOrigin: 1260 },
      { id: "K3", name: "Nuzividu", lat: 16.78, lon: 80.84, state: "AP", distFromOrigin: 1340 },
    ],
    dangerLevel: 12.0,
    warningLevel: 10.0,
    reservoirs: [
      { name: "Nagarjuna Sagar", frl: 179.83, current: 165.4, deadStorage: 120.0, capacityMcm: 11472, live: 6745, lat: 16.57, lon: 79.32 },
    ],
  },
  godavari: {
    id: "godavari",
    name: "Godavari",
    catchmentKm2: 312812,
    lengthKm: 1465,
    states: ["Maharashtra", "Telangana", "Andhra Pradesh", "Chhattisgarh", "Odisha"],
    origin: "Trimbakeshwar, Maharashtra",
    outfall: "Bay of Bengal",
    tributaries: ["Indravati", "Pranhita", "Manjira", "Sabari", "Wardha"],
    majorDams: ["Pochampad", "Sriramsagar", "Dowleswaram Barrage"],
    mapCenter: [18.0, 80.5],
    mapZoom: 6,
    stations: [
      { id: "GD1", name: "Nashik", lat: 20.0, lon: 73.79, state: "MH", distFromOrigin: 100 },
      { id: "GD2", name: "Polavaram", lat: 17.25, lon: 81.65, state: "AP", distFromOrigin: 1300 },
      { id: "GD3", name: "Dowleswaram", lat: 16.94, lon: 81.73, state: "AP", distFromOrigin: 1380 },
    ],
    dangerLevel: 17.0,
    warningLevel: 15.0,
    reservoirs: [
      { name: "Sriramsagar", frl: 492.5, current: 478.3, deadStorage: 450.0, capacityMcm: 3016, live: 2170, lat: 18.97, lon: 78.3 },
    ],
  },
  narmada: {
    id: "narmada",
    name: "Narmada",
    catchmentKm2: 98796,
    lengthKm: 1312,
    states: ["Madhya Pradesh", "Gujarat", "Maharashtra"],
    origin: "Amarkantak, Madhya Pradesh",
    outfall: "Gulf of Khambhat, Arabian Sea",
    tributaries: ["Burhner", "Banjar", "Sher", "Shakkar", "Dudhi", "Hiran"],
    majorDams: ["Sardar Sarovar Dam", "Indira Sagar Dam", "Omkareshwar Dam", "Bargi Dam"],
    mapCenter: [22.5, 77.0],
    mapZoom: 6,
    stations: [
      { id: "N1", name: "Dindori", lat: 22.95, lon: 81.08, state: "MP", distFromOrigin: 80 },
      { id: "N2", name: "Jabalpur", lat: 23.18, lon: 79.94, state: "MP", distFromOrigin: 250 },
      { id: "N3", name: "Hoshangabad", lat: 22.75, lon: 77.73, state: "MP", distFromOrigin: 640 },
      { id: "N4", name: "Bharuch", lat: 21.7, lon: 73.0, state: "GJ", distFromOrigin: 1250 },
    ],
    dangerLevel: 13.5,
    warningLevel: 12.0,
    reservoirs: [
      { name: "Sardar Sarovar", frl: 138.68, current: 128.5, deadStorage: 110.64, capacityMcm: 9460, live: 5860, lat: 21.83, lon: 73.75 },
      { name: "Indira Sagar", frl: 262.13, current: 254.8, deadStorage: 210.0, capacityMcm: 12220, live: 9030, lat: 22.28, lon: 76.42 },
    ],
  },
};

function rnd(base: number, variance: number) {
  return +(base + (Math.random() - 0.5) * variance).toFixed(2);
}

function stationReadings(stationId: string, basinId: string) {
  const seed = stationId.charCodeAt(0) + basinId.charCodeAt(0);
  const hour = new Date().getHours();
  const seasonFactor = Math.sin((new Date().getMonth() - 5) * 0.5) * 0.3;

  const baseDischarge = (seed * 47) % 2000 + 300 + seasonFactor * 800;
  const baseLevel = (seed * 13) % 6 + 4 + seasonFactor * 3;

  return {
    discharge: rnd(baseDischarge, 200),
    waterLevel: rnd(baseLevel, 0.5),
    velocity: rnd(1.2 + seasonFactor, 0.3),
    sedimentLoad: rnd(baseDischarge * 0.8, 100),
    turbidity: rnd(45 + seasonFactor * 20, 15),
    ph: rnd(7.4, 0.4),
    do: rnd(7.2, 1.5),
    bod: rnd(3.8, 2.0),
    cod: rnd(18, 8),
    tds: rnd(320, 80),
    conductivity: rnd(480, 60),
    coliform: rnd(1200, 800),
    temperature: rnd(28 - hour * 0.2, 3),
    floodRisk: baseLevel > 8 ? "high" : baseLevel > 6 ? "moderate" : "low",
  };
}

function monthlyFlow(basinId: string) {
  const base: Record<string, number[]> = {
    mahanadi:  [220, 180, 160, 140, 220, 1800, 8500, 12000, 7200, 2100, 500, 300],
    ganga:     [800, 700, 650, 600, 900, 4500, 25000, 38000, 22000, 5500, 1800, 1000],
    yamuna:    [300, 260, 240, 200, 320, 1800, 9000, 14000, 8200, 2100, 600, 380],
    krishna:   [100, 80, 70, 90, 180, 500, 5000, 12000, 8500, 1800, 300, 150],
    godavari:  [400, 350, 300, 280, 400, 2500, 18000, 32000, 16000, 3500, 900, 500],
    narmada:   [150, 130, 120, 110, 160, 1200, 9000, 15000, 9500, 1800, 400, 200],
  };
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const flows = base[basinId] ?? base.mahanadi;
  return months.map((m, i) => ({ month: m, discharge: flows[i], label: flows[i] > 5000 ? "Monsoon" : flows[i] > 1000 ? "Post-Monsoon" : "Lean" }));
}

router.get("/riverbasin/list", (_req, res) => {
  res.json(Object.values(BASINS).map(b => ({
    id: b.id, name: b.name, catchmentKm2: b.catchmentKm2,
    lengthKm: b.lengthKm, states: b.states, mapCenter: b.mapCenter,
  })));
});

router.get("/riverbasin/:id", (req, res) => {
  const basin = BASINS[req.params.id as keyof typeof BASINS];
  if (!basin) return res.status(404).json({ error: "Basin not found" });

  const stationsWithData = basin.stations.map(s => ({
    ...s,
    readings: stationReadings(s.id, basin.id),
  }));

  const overallFloodRisk = stationsWithData.some(s => s.readings.floodRisk === "high")
    ? "high" : stationsWithData.some(s => s.readings.floodRisk === "moderate")
    ? "moderate" : "low";

  res.json({
    ...basin,
    stations: stationsWithData,
    monthlyFlow: monthlyFlow(basin.id),
    floodRisk: overallFloodRisk,
    updatedAt: new Date().toISOString(),
  });
});

router.get("/riverbasin/:id/waterquality", (req, res) => {
  const basin = BASINS[req.params.id as keyof typeof BASINS];
  if (!basin) return res.status(404).json({ error: "Basin not found" });

  const data = basin.stations.map(s => {
    const r = stationReadings(s.id, basin.id);
    return {
      station: s.name,
      state: s.state,
      distKm: s.distFromOrigin,
      ph: r.ph,
      do: r.do,
      bod: r.bod,
      cod: r.cod,
      tds: r.tds,
      turbidity: r.turbidity,
      coliform: r.coliform,
      waterClass: r.bod < 2 ? "A" : r.bod < 3 ? "B" : r.bod < 6 ? "C" : "D",
    };
  });
  res.json(data);
});

export default router;
