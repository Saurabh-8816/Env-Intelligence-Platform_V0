import { Router } from "express";
import { db } from "@workspace/db";
import { sensorReadingsTable } from "@workspace/db";
import { desc, eq, gte } from "drizzle-orm";

const router = Router();

// Generate simulated current metrics (realistic values)
function getAqiStatus(aqi: number): string {
  if (aqi <= 50) return "good";
  if (aqi <= 100) return "moderate";
  if (aqi <= 150) return "unhealthy_sensitive";
  if (aqi <= 200) return "unhealthy";
  if (aqi <= 300) return "very_unhealthy";
  return "hazardous";
}

function getWaterStatus(ph: number, doVal: number): string {
  if (ph >= 6.5 && ph <= 8.5 && doVal >= 6) return "good";
  if (ph >= 6 && ph <= 9 && doVal >= 4) return "moderate";
  return "poor";
}

router.get("/metrics/current", async (req, res) => {
  try {
    const now = new Date();
    const hour = now.getHours();
    // Simulate realistic daily variation
    const aqiBase = 85 + Math.sin((hour / 24) * Math.PI * 2) * 30;
    const aqi = Math.round(aqiBase + (Math.random() - 0.5) * 20);
    const pm25 = +(aqi * 0.38 + Math.random() * 5).toFixed(1);
    const pm10 = +(aqi * 0.62 + Math.random() * 8).toFixed(1);
    const no2 = +(18 + Math.random() * 12).toFixed(1);
    const co = +(0.8 + Math.random() * 0.6).toFixed(2);

    const ph = +(7.1 + Math.random() * 0.6).toFixed(2);
    const doVal = +(6.2 + Math.random() * 1.8).toFixed(2);
    const bod = +(3.1 + Math.random() * 1.4).toFixed(2);
    const turbidity = +(4.2 + Math.random() * 2.8).toFixed(2);

    res.json({
      aqi: {
        value: aqi,
        status: getAqiStatus(aqi),
        location: "Delhi NCR, India",
        pm25,
        pm10,
        no2,
        co,
      },
      water: {
        ph,
        do: doVal,
        bod,
        turbidity,
        status: getWaterStatus(ph, doVal),
        location: "Yamuna River Basin",
      },
      updatedAt: now.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Failed to get current metrics");
    res.status(500).json({ error: "Failed to get metrics" });
  }
});

router.get("/metrics/history", async (req, res) => {
  try {
    const type = (req.query.type as string) || "aqi";
    const days = parseInt((req.query.days as string) || "7", 10);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const readings = await db
      .select()
      .from(sensorReadingsTable)
      .where(
        eq(sensorReadingsTable.type, type),
      )
      .orderBy(desc(sensorReadingsTable.recordedAt))
      .limit(200);

    // If no readings in DB yet, generate synthetic history
    if (readings.length === 0) {
      const synthetic = [];
      const totalHours = days * 24;
      for (let i = totalHours; i >= 0; i -= 4) {
        const ts = new Date(Date.now() - i * 60 * 60 * 1000);
        const hour = ts.getHours();
        if (type === "aqi") {
          const val = Math.round(75 + Math.sin((hour / 24) * Math.PI * 2) * 35 + Math.random() * 20);
          synthetic.push({
            id: i,
            type,
            location: "Delhi NCR",
            value: val,
            parameter: "aqi",
            unit: "AQI",
            status: getAqiStatus(val),
            recordedAt: ts.toISOString(),
          });
        } else {
          const val = +(6.0 + Math.random() * 2.5).toFixed(2);
          synthetic.push({
            id: i,
            type,
            location: "Yamuna River",
            value: val,
            parameter: "ph",
            unit: "pH",
            status: val >= 6.5 && val <= 8.5 ? "good" : "moderate",
            recordedAt: ts.toISOString(),
          });
        }
      }
      return res.json(synthetic);
    }

    res.json(readings);
  } catch (err) {
    req.log.error(err, "Failed to get metrics history");
    res.status(500).json({ error: "Failed to get history" });
  }
});

export default router;
