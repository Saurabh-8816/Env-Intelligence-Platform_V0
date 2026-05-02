import { Router } from "express";

const router = Router();

const DISTRICTS = [
  { id: "GW01", district: "Raipur", state: "Chhattisgarh", basin: "mahanadi", lat: 21.25, lon: 81.63,
    preMonsoon: 12.4, postMonsoon: 7.2, trend: "stable", aquiferType: "Alluvial" },
  { id: "GW02", district: "Durg", state: "Chhattisgarh", basin: "mahanadi", lat: 21.19, lon: 81.28,
    preMonsoon: 14.1, postMonsoon: 8.8, trend: "declining", aquiferType: "Basaltic" },
  { id: "GW03", district: "Bhubaneswar", state: "Odisha", basin: "mahanadi", lat: 20.3, lon: 85.83,
    preMonsoon: 9.8, postMonsoon: 4.5, trend: "stable", aquiferType: "Alluvial" },
  { id: "GW04", district: "Cuttack", state: "Odisha", basin: "mahanadi", lat: 20.46, lon: 85.88,
    preMonsoon: 6.2, postMonsoon: 2.8, trend: "rising", aquiferType: "Alluvial" },
  { id: "GW05", district: "Sambalpur", state: "Odisha", basin: "mahanadi", lat: 21.47, lon: 83.97,
    preMonsoon: 11.5, postMonsoon: 5.8, trend: "declining", aquiferType: "Granitic" },
  { id: "GW06", district: "Lucknow", state: "Uttar Pradesh", basin: "ganga", lat: 26.85, lon: 80.95,
    preMonsoon: 18.3, postMonsoon: 12.1, trend: "declining", aquiferType: "Alluvial" },
  { id: "GW07", district: "Varanasi", state: "Uttar Pradesh", basin: "ganga", lat: 25.32, lon: 82.97,
    preMonsoon: 15.7, postMonsoon: 9.4, trend: "declining", aquiferType: "Alluvial" },
  { id: "GW08", district: "Patna", state: "Bihar", basin: "ganga", lat: 25.6, lon: 85.13,
    preMonsoon: 8.9, postMonsoon: 3.6, trend: "stable", aquiferType: "Alluvial" },
  { id: "GW09", district: "Delhi", state: "Delhi", basin: "yamuna", lat: 28.61, lon: 77.23,
    preMonsoon: 22.5, postMonsoon: 15.8, trend: "declining", aquiferType: "Alluvial" },
  { id: "GW10", district: "Pune", state: "Maharashtra", basin: "krishna", lat: 18.52, lon: 73.86,
    preMonsoon: 16.8, postMonsoon: 10.2, trend: "stable", aquiferType: "Basaltic" },
  { id: "GW11", district: "Nashik", state: "Maharashtra", basin: "godavari", lat: 20.0, lon: 73.79,
    preMonsoon: 13.2, postMonsoon: 7.9, trend: "rising", aquiferType: "Basaltic" },
  { id: "GW12", district: "Jabalpur", state: "Madhya Pradesh", basin: "narmada", lat: 23.18, lon: 79.94,
    preMonsoon: 11.8, postMonsoon: 6.5, trend: "stable", aquiferType: "Granitic" },
];

function getQualityParams(districtId: string) {
  const seed = districtId.charCodeAt(2) + districtId.charCodeAt(3);
  return {
    tds: +((seed * 17) % 600 + 280).toFixed(0),
    ph: +(6.8 + (seed % 20) * 0.05).toFixed(1),
    hardness: +((seed * 11) % 350 + 150).toFixed(0),
    nitrate: +((seed * 7) % 38 + 4).toFixed(1),
    fluoride: +(0.3 + (seed % 15) * 0.12).toFixed(2),
    arsenic: +(0.002 + (seed % 8) * 0.001).toFixed(3),
    iron: +(0.05 + (seed % 20) * 0.04).toFixed(2),
    chloride: +((seed * 9) % 180 + 60).toFixed(0),
    alkalinity: +((seed * 13) % 200 + 100).toFixed(0),
    turbidity: +(0.5 + (seed % 10) * 0.3).toFixed(1),
  };
}

router.get("/groundwater/districts", (_req, res) => {
  const basin = (_req.query.basin as string) || null;
  const list = basin ? DISTRICTS.filter(d => d.basin === basin) : DISTRICTS;
  res.json(list.map(d => ({
    ...d,
    quality: getQualityParams(d.id),
    waterTableDiff: +(d.preMonsoon - d.postMonsoon).toFixed(1),
  })));
});

router.get("/groundwater/:id", (req, res) => {
  const d = DISTRICTS.find(x => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: "District not found" });

  const quality = getQualityParams(d.id);
  const monthlyLevel = [
    { month: "Jan", depth: d.preMonsoon * 0.95 },
    { month: "Feb", depth: d.preMonsoon * 1.02 },
    { month: "Mar", depth: d.preMonsoon * 1.08 },
    { month: "Apr", depth: d.preMonsoon * 1.12 },
    { month: "May", depth: d.preMonsoon },
    { month: "Jun", depth: d.preMonsoon * 0.85 },
    { month: "Jul", depth: d.preMonsoon * 0.65 },
    { month: "Aug", depth: d.postMonsoon * 1.1 },
    { month: "Sep", depth: d.postMonsoon },
    { month: "Oct", depth: d.postMonsoon * 1.05 },
    { month: "Nov", depth: d.postMonsoon * 1.2 },
    { month: "Dec", depth: d.postMonsoon * 1.35 },
  ].map(m => ({ ...m, depth: +m.depth.toFixed(1) }));

  const compliance = {
    tds: quality.tds <= 500 ? "pass" : quality.tds <= 2000 ? "acceptable" : "fail",
    ph: quality.ph >= 6.5 && quality.ph <= 8.5 ? "pass" : "fail",
    hardness: quality.hardness <= 300 ? "pass" : "fail",
    nitrate: quality.nitrate <= 45 ? "pass" : "fail",
    fluoride: quality.fluoride <= 1.5 ? "pass" : "fail",
    arsenic: quality.arsenic <= 0.01 ? "pass" : "fail",
    iron: quality.iron <= 0.3 ? "pass" : "fail",
  };

  res.json({ ...d, quality, monthlyLevel, compliance });
});

export default router;
