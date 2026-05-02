import { Router } from "express";

const router = Router();

const ZONES = [
  { id: "NZ01", name: "AIIMS Hospital Zone", type: "Silence", city: "Delhi", lat: 28.57, lon: 77.21, basin: "yamuna" },
  { id: "NZ02", name: "Connaught Place", type: "Commercial", city: "Delhi", lat: 28.63, lon: 77.22, basin: "yamuna" },
  { id: "NZ03", name: "Janakpuri Residential", type: "Residential", city: "Delhi", lat: 28.62, lon: 77.09, basin: "yamuna" },
  { id: "NZ04", name: "Okhla Industrial Area", type: "Industrial", city: "Delhi", lat: 28.54, lon: 77.28, basin: "yamuna" },
  { id: "NZ05", name: "Raipur Industrial Sector", type: "Industrial", city: "Raipur", lat: 21.25, lon: 81.65, basin: "mahanadi" },
  { id: "NZ06", name: "Raipur Civil Lines", type: "Residential", city: "Raipur", lat: 21.23, lon: 81.63, basin: "mahanadi" },
  { id: "NZ07", name: "Korba Mine Site", type: "Industrial", city: "Korba", lat: 22.35, lon: 82.69, basin: "mahanadi" },
  { id: "NZ08", name: "Cuttack Market", type: "Commercial", city: "Cuttack", lat: 20.47, lon: 85.88, basin: "mahanadi" },
  { id: "NZ09", name: "Bhubaneswar IT Park", type: "Commercial", city: "Bhubaneswar", lat: 20.30, lon: 85.85, basin: "mahanadi" },
  { id: "NZ10", name: "Mumbai Dharavi", type: "Residential", city: "Mumbai", lat: 19.04, lon: 72.85, basin: "godavari" },
  { id: "NZ11", name: "Pune MIDC Bhosari", type: "Industrial", city: "Pune", lat: 18.63, lon: 73.85, basin: "krishna" },
  { id: "NZ12", name: "Varanasi Ghat Area", type: "Silence", city: "Varanasi", lat: 25.31, lon: 83.01, basin: "ganga" },
];

const LIMITS: Record<string, { day: number; night: number }> = {
  Silence: { day: 50, night: 40 },
  Residential: { day: 55, night: 45 },
  Commercial: { day: 65, night: 55 },
  Industrial: { day: 75, night: 70 },
};

function getCurrentNoise(zone: typeof ZONES[0]) {
  const seed = zone.id.charCodeAt(2) + zone.id.charCodeAt(3);
  const hour = new Date().getHours();
  const isDaytime = hour >= 6 && hour < 22;
  const limits = LIMITS[zone.type];
  const base = isDaytime ? limits.day - 2 : limits.night - 3;
  const traffic = isDaytime ? (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20) ? 8 : 2 : 0;
  const current = +((base + (seed % 12) - 4 + traffic + Math.random() * 3).toFixed(1));
  const status = current <= limits[isDaytime ? "day" : "night"] ? "compliant" : "violation";

  return {
    currentDb: current,
    dayLimit: limits.day,
    nightLimit: limits.night,
    status,
    isDaytime,
    exceedance: status === "violation" ? +(current - limits[isDaytime ? "day" : "night"]).toFixed(1) : 0,
  };
}

function hourlyData(zoneId: string, zoneType: string) {
  const seed = zoneId.charCodeAt(2) + zoneId.charCodeAt(3);
  const limits = LIMITS[zoneType];
  return Array.from({ length: 24 }, (_, h) => {
    const base = h >= 6 && h < 22 ? limits.day - 2 : limits.night - 3;
    const traffic = (h >= 8 && h <= 10) || (h >= 17 && h <= 20) ? 7 : 1;
    const db = +(base + (seed % 10) - 3 + traffic).toFixed(1);
    return { hour: `${String(h).padStart(2, "0")}:00`, db, limit: h >= 6 && h < 22 ? limits.day : limits.night };
  });
}

router.get("/noise/zones", (req, res) => {
  const basin = req.query.basin as string | undefined;
  const list = basin ? ZONES.filter(z => z.basin === basin) : ZONES;
  res.json(list.map(z => ({ ...z, ...getCurrentNoise(z) })));
});

router.get("/noise/:id", (req, res) => {
  const zone = ZONES.find(z => z.id === req.params.id);
  if (!zone) return res.status(404).json({ error: "Zone not found" });
  const current = getCurrentNoise(zone);
  const hourly = hourlyData(zone.id, zone.type);
  res.json({ ...zone, ...current, hourly });
});

export default router;
