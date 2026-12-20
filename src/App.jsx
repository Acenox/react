import { useEffect, useState } from "react";

const DEFAULT_CITY = import.meta.env.VITE_DEFAULT_CITY || "Mumbai";
const APP_TITLE = import.meta.env.VITE_APP_TITLE || "SkyPulse Weather";
const API_BASE = (import.meta.env.VITE_WEATHER_API_BASE || "https://api.open-meteo.com/v1").replace(/\/$/, "");

const WMO = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Rime fog", 51: "Light drizzle", 61: "Light rain",
  63: "Moderate rain", 65: "Heavy rain", 71: "Light snow", 80: "Rain showers", 95: "Thunderstorm",
};

export default function App() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("Loading...");

  const loadWeather = async (city) => {
    setStatus(`Loading weather for ${city}...`);
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
      const geo = await geoRes.json();
      if (!geo.results?.length) throw new Error(`City "${city}" not found.`);
      const { latitude, longitude, name, country } = geo.results[0];
      const wxRes = await fetch(
        `${API_BASE}/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=5`
      );
      const wx = await wxRes.json();
      setData({ name, country, wx });
      setStatus("");
    } catch (err) {
      setStatus(err.message || "Failed to load weather.");
    }
  };

  useEffect(() => { loadWeather(DEFAULT_CITY); }, []);

  return (
    <main className="shell">
      <header className="top">
        <div>
          <span className="badge">React + Vite · Open-Meteo</span>
          <h1>{APP_TITLE}</h1>
        </div>
        <form className="search" onSubmit={(e) => { e.preventDefault(); if (query.trim()) loadWeather(query.trim()); }}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search city..." required />
          <button type="submit">Search</button>
        </form>
      </header>
      {status && <p className="desc">{status}</p>}
      {data && (
        <>
          <section className="card current">
            <div>
              <p className="place">{data.name}, {data.country}</p>
              <p className="desc">{WMO[data.wx.current.weather_code] || "Weather update"}</p>
            </div>
            <div className="temp-wrap">
              <span className="temp">{Math.round(data.wx.current.temperature_2m)}°C</span>
              <span className="meta">Humidity {data.wx.current.relative_humidity_2m}% · Wind {data.wx.current.wind_speed_10m} km/h</span>
            </div>
          </section>
          <section className="forecast">
            {data.wx.daily.time.map((t, i) => (
              <div key={t} className="day">
                <div className="d">{new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</div>
                <div className="hi">{Math.round(data.wx.daily.temperature_2m_max[i])}°C</div>
                <div className="lo">Low {Math.round(data.wx.daily.temperature_2m_min[i])}°C</div>
              </div>
            ))}
          </section>
        </>
      )}
      <p className="env-note">Env: VITE_DEFAULT_CITY={DEFAULT_CITY} · VITE_WEATHER_API_BASE={API_BASE}</p>
    </main>
  );
}
