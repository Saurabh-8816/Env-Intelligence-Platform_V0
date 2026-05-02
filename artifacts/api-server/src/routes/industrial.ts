import { Router } from "express";

const router = Router();

const INDUSTRIES = [
  { id: "I01", name: "Raipur Steel Plant", type: "Steel & Iron", lat: 21.27, lon: 81.60, basin: "mahanadi", state: "CG", category: "Red", capacity: "2.5 MTPA" },
  { id: "I02", name: "Korba Thermal Power", type: "Thermal Power", lat: 22.35, lon: 82.69, basin: "mahanadi", state: "CG", category: "Red", capacity: "2000 MW" },
  { id: "I03", name: "Hirakud Aluminium", type: "Aluminium Smelter", lat: 21.52, lon: 83.87, basin: "mahanadi", state: "OD", category: "Red", capacity: "460 KTPA" },
  { id: "I04", name: "Paradeep Fertiliser", type: "Fertiliser", lat: 20.32, lon: 86.61, basin: "mahanadi", state: "OD", category: "Red", capacity: "300 KTPA" },
  { id: "I05", name: "Angul Nalco Plant", type: "Aluminium Refinery", lat: 20.84, lon: 85.09, basin: "mahanadi", state: "OD", category: "Red", capacity: "525 KTPA" },
  { id: "I06", name: "Kanpur Tanneries Cluster", type: "Leather/Tannery", lat: 26.47, lon: 80.33, basin: "ganga", state: "UP", category: "Red", capacity: "400 Units" },
  { id: "I07", name: "Mathura Refinery", type: "Petroleum Refinery", lat: 27.49, lon: 77.64, basin: "yamuna", state: "UP", category: "Red", capacity: "8 MTPA" },
  { id: "I08", name: "Singrauli Coal Mine", type: "Coal Mining", lat: 24.2, lon: 82.64, basin: "ganga", state: "MP", category: "Red", capacity: "100 MTPA" },
  { id: "I09", name: "Nashik Pharma Cluster", type: "Pharmaceuticals", lat: 20.02, lon: 73.81, basin: "godavari", state: "MH", category: "Red", capacity: "150 Units" },
  { id: "I10", name: "Vizag Steel Plant", type: "Steel & Iron", lat: 17.66, lon: 83.25, basin: "godavari", state: "AP", category: "Red", capacity: "3.0 MTPA" },
];

function getEmissions(industryId: string) {
  const seed = industryId.charCodeAt(1) + industryId.charCodeAt(2);
  const pm = +((seed * 7) % 80 + 20).toFixed(1);
  const so2 = +((seed * 11) % 400 + 100).toFixed(0);
  const nox = +((seed * 13) % 350 + 80).toFixed(0);
  const co = +((seed * 5) % 200 + 50).toFixed(0);
  const hg = +(0.01 + (seed % 5) * 0.005).toFixed(3);

  return {
    pm_stack: pm, so2_stack: so2, nox_stack: nox, co_stack: co, mercury: hg,
    pm_limit: 150, so2_limit: 600, nox_limit: 600, co_limit: 500, hg_limit: 0.03,
    pm_status: pm <= 150 ? "compliant" : "violation",
    so2_status: so2 <= 600 ? "compliant" : "violation",
    nox_status: nox <= 600 ? "compliant" : "violation",
    co_status: co <= 500 ? "compliant" : "violation",
    effluent_ph: +(6.5 + (seed % 30) * 0.1).toFixed(1),
    effluent_tss: +((seed * 6) % 80 + 30).toFixed(0),
    effluent_cod: +((seed * 9) % 180 + 60).toFixed(0),
    effluent_flow: +((seed * 3) % 500 + 100).toFixed(0),
    co2eq: +((seed * 23) % 800 + 200).toFixed(0),
    lastInspection: `2026-0${(seed % 4) + 1}-${(seed % 20) + 5}`,
    consentStatus: seed % 5 === 0 ? "expired" : "active",
    consentExpiry: `2026-${12 - (seed % 3)}-31`,
  };
}

router.get("/industrial/list", (req, res) => {
  const basin = req.query.basin as string | undefined;
  const list = basin ? INDUSTRIES.filter(i => i.basin === basin) : INDUSTRIES;
  res.json(list.map(i => ({ ...i, emissions: getEmissions(i.id) })));
});

router.get("/industrial/:id", (req, res) => {
  const ind = INDUSTRIES.find(i => i.id === req.params.id);
  if (!ind) return res.status(404).json({ error: "Industry not found" });

  const emissions = getEmissions(ind.id);
  const trend = [0, 1, 2, 3, 4, 5].map(i => ({
    month: ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"][i],
    pm: +(emissions.pm_stack + (i - 3) * 4).toFixed(0),
    so2: +(emissions.so2_stack + (i - 3) * 20).toFixed(0),
    nox: +(emissions.nox_stack + (i - 3) * 15).toFixed(0),
  }));

  res.json({ ...ind, emissions, trend });
});

export default router;
