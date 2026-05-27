from flask import Flask, request, jsonify
from soil_ph_calculator import calculate_pH_adjustment
from flask_cors import CORS
import requests, os
from dotenv import load_dotenv

load_dotenv()  # load WEATHER_API_KEY from .env

app = Flask(__name__)
CORS(app)  # Allow React frontend to call backend

# helper function to fetch weather from OpenWeatherMap
def fetch_weather(lat, lon):
    api_key = os.getenv("WEATHER_API_KEY")
    if not api_key:
        return {"error": "Missing WEATHER_API_KEY in backend .env"}

    url = "https://api.openweathermap.org/data/2.5/weather"
    params = {"lat": lat, "lon": lon, "units": "metric", "appid": api_key}
    try:
        r = requests.get(url, params=params, timeout=10)
        r.raise_for_status()
        data = r.json()
        return {
            "temperature_C": data["main"]["temp"],
            "humidity_percent": data["main"]["humidity"],
            "weather_desc": data["weather"][0]["description"],
        }
    except Exception as e:
        return {"error": str(e)}

@app.route('/calculate', methods=['POST'])
def calculate():
    data = request.json
    current_pH = data.get("current_pH")
    crop = data.get("crop")
    soil_type = data.get("soil_type")
    area_sqm = data.get("area_sqm")
    solution_concentration = data.get("solution_concentration")
    lat = data.get("lat")
    lon = data.get("lon")

    # 1. pH adjustment calculation
    result = calculate_pH_adjustment(
        current_pH, crop, soil_type, area_sqm, solution_concentration
    )

    # 2. Weather info if location is provided
    weather = None
    if lat and lon:
        weather = fetch_weather(lat, lon)

    # 3. Combine results
    response = {
        "ph_result": result,
        "weather": weather
    }
    return jsonify(response)

if __name__ == '__main__':
    app.run(debug=True)
