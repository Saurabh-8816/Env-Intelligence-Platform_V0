import { Router } from "express";

const router = Router();

function getAqiStatus(aqi: number): string {
  if (aqi <= 50) return "good";
  if (aqi <= 100) return "moderate";
  if (aqi <= 150) return "unhealthy_sensitive";
  if (aqi <= 200) return "unhealthy";
  if (aqi <= 300) return "very_unhealthy";
  return "hazardous";
}

function getWaterStatus(ph: number, doVal: number, bod: number): string {
  if (ph >= 6.5 && ph <= 8.5 && doVal >= 6 && bod <= 3) return "good";
  if (ph >= 6 && ph <= 9 && doVal >= 4 && bod <= 6) return "moderate";
  return "poor";
}

// Simulates ML model output with realistic seasonal/trend data
router.get("/predictions/aqi", (req, res) => {
  const forecast = [];
  const baseAqi = 92;
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const trend = i * 3.5; // slight upward trend
    const variation = (Math.random() - 0.5) * 25;
    const aqi = Math.round(Math.max(30, baseAqi + trend + variation));
    const pm25 = +(aqi * 0.37 + Math.random() * 4).toFixed(1);
    const pm10 = +(aqi * 0.61 + Math.random() * 7).toFixed(1);
    forecast.push({
      date: date.toISOString().split("T")[0],
      aqi,
      pm25,
      pm10,
      status: getAqiStatus(aqi),
      confidence: +(0.92 - i * 0.04).toFixed(2),
    });
  }

  res.json({
    location: "Delhi NCR, India",
    model: "LSTM + XGBoost Ensemble (OpenAQ + CPCB)",
    forecast,
  });
});

router.get("/predictions/water", (req, res) => {
  const forecast = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const ph = +(7.0 + Math.random() * 0.9 - i * 0.04).toFixed(2);
    const doVal = +(6.5 - i * 0.08 + Math.random() * 0.8).toFixed(2);
    const bod = +(3.2 + i * 0.15 + Math.random() * 0.5).toFixed(2);
    const turbidity = +(4.8 + Math.random() * 2.2 + i * 0.2).toFixed(2);
    forecast.push({
      date: date.toISOString().split("T")[0],
      ph,
      do: doVal,
      bod,
      turbidity,
      status: getWaterStatus(ph, doVal, bod),
      confidence: +(0.90 - i * 0.04).toFixed(2),
    });
  }

  res.json({
    location: "Yamuna River Basin, India",
    model: "LSTM + Random Forest (CPCB Water Quality Dataset)",
    forecast,
  });
});

export default router;
