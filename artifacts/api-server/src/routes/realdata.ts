import { Router } from "express";

const router = Router();

// In-memory cache: key → { data, expiry }
const cache = new Map<string, { data: unknown; expiry: number }>();
const TTL = 10 * 60 * 1000; // 10 minutes

async function cachedFetch<T>(key: string, url: string): Promise<T> {
  const now = Date.now();
  const cached = cache.get(key);
  if (cached && cached.expiry > now) return cached.data as T;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${url}`);
  const data = (await res.json()) as T;
  cache.set(key, { data, expiry: now + TTL });
  return data;
}

interface OpenMeteoAQResponse {
  current: {
    time: string;
    pm2_5: number;
    pm10: number;
    carbon_monoxide: number;
    nitrogen_dioxide: number;
    european_aqi: number;
    us_aqi: number;
  };
}

interface OpenMeteoWeatherResponse {
  current: {
    time: string;
    temperature_2m: number;
    wind_speed_10m: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
  };
}

// Indian cities with monitoring coordinates
const CITIES = [
  { name: "Delhi NCR", lat: 28.6, lon: 77.2 },
  { name: "Mumbai", lat: 19.07, lon: 72.87 },
  { name: "Bengaluru", lat: 12.97, lon: 77.59 },
  { name: "Chennai", lat: 13.08, lon: 80.27 },
  { name: "Hyderabad", lat: 17.38, lon: 78.48 },
  { name: "Kolkata", lat: 22.57, lon: 88.36 },
  { name: "Pune", lat: 18.52, lon: 73.86 },
  { name: "Ahmedabad", lat: 23.02, lon: 72.57 },
];

function aqiStatus(aqi: number) {
  if (aqi <= 50) return "good";
  if (aqi <= 100) return "moderate";
  if (aqi <= 150) return "unhealthy_sensitive";
  if (aqi <= 200) return "unhealthy";
  if (aqi <= 300) return "very_unhealthy";
  return "hazardous";
}

function weatherDesc(code: number) {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 49) return "Foggy / Haze";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Showers";
  return "Thunderstorm";
}

// GET /api/realdata/live — live AQ + weather for Delhi (primary dashboard)
router.get("/realdata/live", async (req, res) => {
  try {
    const city = CITIES[0]; // Delhi NCR as default
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,european_aqi,us_aqi&timezone=Asia/Kolkata`;
    const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,wind_speed_10m,relative_humidity_2m,precipitation,weather_code&wind_speed_unit=kmh&timezone=Asia/Kolkata`;

    const [aq, wx] = await Promise.all([
      cachedFetch<OpenMeteoAQResponse>("live_aq", aqUrl),
      cachedFetch<OpenMeteoWeatherResponse>("live_wx", wxUrl),
    ]);

    const usAqi = aq.current.us_aqi;

    res.json({
      source: "Open-Meteo (live)",
      location: city.name,
      updatedAt: aq.current.time,
      aqi: {
        value: usAqi,
        european_aqi: aq.current.european_aqi,
        status: aqiStatus(usAqi),
        pm25: +(aq.current.pm2_5).toFixed(1),
        pm10: +(aq.current.pm10).toFixed(1),
        no2: +(aq.current.nitrogen_dioxide).toFixed(1),
        co: +(aq.current.carbon_monoxide / 1000).toFixed(2), // convert µg/m³ to mg/m³ approx
      },
      weather: {
        temperature: wx.current.temperature_2m,
        windSpeed: wx.current.wind_speed_10m,
        humidity: wx.current.relative_humidity_2m,
        precipitation: wx.current.precipitation,
        description: weatherDesc(wx.current.weather_code),
        weatherCode: wx.current.weather_code,
      },
    });
  } catch (err) {
    req.log.error(err, "Failed to fetch live data");
    res.status(502).json({ error: "Failed to fetch live environmental data" });
  }
});

// GET /api/realdata/stations — multi-city AQ snapshot for map
router.get("/realdata/stations", async (req, res) => {
  try {
    const results = await Promise.allSettled(
      CITIES.map(async (city) => {
        const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=pm2_5,pm10,european_aqi,us_aqi&timezone=Asia/Kolkata`;
        const data = await cachedFetch<OpenMeteoAQResponse>(`station_${city.name}`, url);
        const usAqi = data.current.us_aqi;
        return {
          name: city.name,
          lat: city.lat,
          lon: city.lon,
          aqi: usAqi,
          pm25: +(data.current.pm2_5).toFixed(1),
          pm10: +(data.current.pm10).toFixed(1),
          status: aqiStatus(usAqi),
          updatedAt: data.current.time,
        };
      })
    );

    const stations = results
      .filter((r) => r.status === "fulfilled")
      .map((r) => (r as PromiseFulfilledResult<unknown>).value);

    res.json(stations);
  } catch (err) {
    req.log.error(err, "Failed to fetch station data");
    res.status(502).json({ error: "Failed to fetch station data" });
  }
});

// GET /api/realdata/hourly — hourly forecast for charts (Delhi)
router.get("/realdata/hourly", async (req, res) => {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.6&longitude=77.2&hourly=pm2_5,pm10,us_aqi&timezone=Asia/Kolkata&forecast_days=3`;
    const data = await cachedFetch<{
      hourly: { time: string[]; pm2_5: number[]; pm10: number[]; us_aqi: number[] };
    }>("hourly_aq", url);

    const points = data.hourly.time.slice(0, 72).map((t, i) => ({
      time: t,
      aqi: data.hourly.us_aqi[i] ?? 0,
      pm25: +(data.hourly.pm2_5[i] ?? 0).toFixed(1),
      pm10: +(data.hourly.pm10[i] ?? 0).toFixed(1),
    }));

    res.json(points);
  } catch (err) {
    req.log.error(err, "Failed to fetch hourly data");
    res.status(502).json({ error: "Failed to fetch hourly data" });
  }
});

export default router;
