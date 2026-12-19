const ALLOWED = { weather: "weather", forecast: "forecast" };

module.exports = async (req, res) => {
  const key = process.env.OPENWEATHER_KEY;
  if (!key) return res.status(500).json({ error: "Server key missing" });

  const { type = "weather", city, lat, lon } = req.query;
  const endpoint = ALLOWED[type];
  if (!endpoint) return res.status(400).json({ error: "Bad type" });

  if (!city && (!lat || !lon)) {
    return res.status(400).json({ error: "Need city or lat/lon" });
  }

  const q = city
    ? `q=${encodeURIComponent(city)}`
    : `lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;

  const r = await fetch(
    `https://api.openweathermap.org/data/2.5/${endpoint}?${q}&appid=${key}&units=metric`
  );
  const data = await r.json();

  res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=300");
  res.status(r.status).json(data);
};
