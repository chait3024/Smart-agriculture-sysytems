import React, { useState, useEffect } from "react";

const PHCalculator = () => {
  const [crop, setCrop] = useState("Tomato");
  const [currentPH, setCurrentPH] = useState("");
  const [area, setArea] = useState(10);
  const [soilType, setSoilType] = useState("loamy");
  const [solutionConc, setSolutionConc] = useState(10);
  const [result, setResult] = useState(null);
  const [location, setLocation] = useState({ lat: null, lon: null });
  const [weather, setWeather] = useState(null);

  // Get user's location
  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      setLocation({ lat: latitude, lon: longitude });
    });
  }, []);

  // Fetch weather automatically
  useEffect(() => {
    if (location.lat && location.lon) {
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lon}&units=metric&appid=${process.env.REACT_APP_WEATHER_API_KEY}`
      )
        .then((res) => res.json())
        .then((data) => setWeather(data));
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await fetch("http://localhost:5000/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        crop,
        current_pH: parseFloat(currentPH),
        soil_type: soilType,
        area_sqm: parseFloat(area),
        solution_concentration: parseFloat(solutionConc),
      }),
    });
    const data = await response.json();
    setResult(data);
  };

  return (
    <div>
      <h2>Soil pH Adjustment Calculator</h2>
      <form onSubmit={handleSubmit}>
        <label>Crop:</label>
        <select value={crop} onChange={(e) => setCrop(e.target.value)}>
          <option>Tomato</option>
          <option>Potato</option>
          <option>Spinach</option>
          <option>Cabbage</option>
          <option>Carrot</option>
        </select>

        <label>Current Soil pH:</label>
        <input
          type="number"
          step="0.1"
          value={currentPH}
          onChange={(e) => setCurrentPH(e.target.value)}
          required
        />

        <label>Soil Type:</label>
        <select value={soilType} onChange={(e) => setSoilType(e.target.value)}>
          <option>sandy</option>
          <option>loamy</option>
          <option>clay</option>
        </select>

        <label>Area (m²):</label>
        <input
          type="number"
          value={area}
          onChange={(e) => setArea(e.target.value)}
        />

        <label>Solution Concentration (%):</label>
        <input
          type="number"
          step="0.1"
          value={solutionConc}
          onChange={(e) => setSolutionConc(e.target.value)}
        />

        <button type="submit">Calculate</button>
      </form>

      {weather && (
        <div>
          <h3>Current Weather</h3>
          <p>Temperature: {weather.main.temp} °C</p>
          <p>Humidity: {weather.main.humidity} %</p>
          <p>Conditions: {weather.weather[0].description}</p>
        </div>
      )}

      {result && (
        <div>
          <h3>Result</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default PHCalculator;
