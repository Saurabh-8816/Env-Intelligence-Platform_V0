import { Router } from "express";
import { db } from "@workspace/db";
import { alertsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

// Seed some initial alerts if none exist
async function seedAlertsIfNeeded() {
  const existing = await db.select().from(alertsTable).limit(1);
  if (existing.length > 0) return;

  await db.insert(alertsTable).values([
    {
      type: "aqi",
      severity: "high",
      title: "PM2.5 Exceeds Safe Limit",
      message: "PM2.5 levels at Delhi NCR have exceeded 150 µg/m³, which is 6x the WHO guideline. Vulnerable populations should avoid outdoor activities.",
      location: "Delhi NCR",
      acknowledged: false,
    },
    {
      type: "water",
      severity: "medium",
      title: "BOD Level Rising in Yamuna",
      message: "Biochemical Oxygen Demand (BOD) in Yamuna River has increased to 4.8 mg/L, above the Class B standard of 3 mg/L. Industrial discharge may be contributing.",
      location: "Yamuna River — Okhla",
      acknowledged: false,
    },
    {
      type: "aqi",
      severity: "critical",
      title: "Hazardous AQI Forecast",
      message: "Weather models predict AQI > 300 (Hazardous) in the next 48 hours due to calm winds and crop burning. Emergency health advisory recommended.",
      location: "NCR — Northwest Sector",
      acknowledged: false,
    },
    {
      type: "regulation",
      severity: "low",
      title: "CPCB Compliance Review Due",
      message: "Quarterly Environmental Compliance Report submission deadline is in 7 days. Ensure all air and water quality data is compiled.",
      location: "All Monitoring Stations",
      acknowledged: false,
    },
    {
      type: "water",
      severity: "high",
      title: "Low Dissolved Oxygen Detected",
      message: "Dissolved Oxygen (DO) dropped to 3.2 mg/L at monitoring point MP-7, indicating possible algal bloom or industrial effluent. Below the minimum 4 mg/L standard.",
      location: "Yamuna — Mathura Section",
      acknowledged: false,
    },
  ]);
}

router.get("/alerts", async (req, res) => {
  try {
    await seedAlertsIfNeeded();
    const alerts = await db
      .select()
      .from(alertsTable)
      .orderBy(desc(alertsTable.createdAt));
    res.json(alerts);
  } catch (err) {
    req.log.error(err, "Failed to get alerts");
    res.status(500).json({ error: "Failed to get alerts" });
  }
});

router.post("/alerts/:id/acknowledge", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await db.update(alertsTable).set({ acknowledged: true }).where(eq(alertsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err, "Failed to acknowledge alert");
    res.status(500).json({ error: "Failed to acknowledge alert" });
  }
});

export default router;
