# AETHERIS — Weather Intelligence

**SyntecxHub | Project 1: Weather App**

A responsive, cinematic weather dashboard built with React, TypeScript, Tailwind CSS, Vite, Three.js, Framer Motion, Leaflet, Recharts, and Lucide icons.

## Quick start (compiled version)

Extract the ZIP, open the **SyntecxHub_AETHERIS** folder in VS Code, and run:

```sh
npm start
```

Open http://localhost:4173. Node.js 18+ is required, but no dependency installation is required for this ready-to-run build. The browser must load the app from a local server, not by double-clicking dist/index.html.

## Development

```sh
npm install
npm run dev
```

Open the localhost URL printed by Vite.

```sh
npm run build
npm test
```

The test script uses Node.js 22.6+ TypeScript stripping; Node.js 24 is recommended.

## OpenWeatherMap setup (internship requirement)

1. Get your own API key from [OpenWeatherMap account API keys](https://home.openweathermap.org/api_keys).
2. In AETHERIS, open the top-right Settings button.
3. Select **OpenWeatherMap · API key**, paste your key, and save.
4. Search for a city or select a saved location. Current conditions, 5-day / 3-hour forecasts, and air-pollution data use OpenWeatherMap endpoints.
5. In Weather map, switch from Base map to one of the weather layers. Weather-layer availability depends on the API key and plan.

New keys may need activation time. Invalid keys, rate limits, missing data, requests that fail, and unavailable map tiles are handled. The key is entered by the user and stored in sessionStorage for that tab session, not hard-coded in the repository. For a production service, protect any private API credential and quota with a backend proxy and server-managed key. This frontend directly calls public provider endpoints and the user's API key is visible to their own browser/network developer tools.

## Three data modes

- **Open-Meteo**: default key-free weather and geocoding mode for personal/educational use; internet access required. Check provider terms before commercial deployment.
- **OpenWeatherMap**: assignment-aligned mode, configured with the user's own API key. Forecast points are every 3 hours. Daily high/low values are computed from those samples, not official daily extremes. The current/5-day endpoint does not provide UV; the UI reports it as unavailable.
- **Illustrative demo**: a completely labelled sample forecast dated June 2026, useful for exploring the dashboard and changing weather animations without an API key. Sample values are **not live weather**. If the selected API fails before any data is available, the UI shows an explicit failure banner and demo preview, never silently claims that demo values are live.

## Features

- Dynamic city search, unambiguous city selection and popular-city fallback.
- Optional browser geolocation; location is requested only when the user presses My location. Requires permission and a secure context (HTTPS or localhost).
- Current temperature, feels-like, humidity, wind direction/speed, pressure, visibility, cloud cover and UV when provided.
- Hourly or 3-hour temperature chart, precipitation probabilities, and 5-day forecast.
- Air quality with correctly labelled US AQI or OpenWeatherMap's separate 1–5 scale, PM2.5, PM10.
- Local sunrise, sunset, and a daylight diagram.
- Three.js animated procedural sky with clouds, celestial lighting, rain particles, snow, fog and storm effects; CSS fallback and reduced-motion support.
- Interactive Leaflet map with OpenStreetMap base layer and optional OpenWeatherMap overlays. Tiles require internet; offline status is displayed if tiles fail.
- Responsive dark and light themes, Celsius/Fahrenheit conversion, saved cities and preferences persisted in browser localStorage.
- Abortable fetches, refresh, loading states, error handling, and explicit source/status labels.

## Project structure

```
src/
  main.tsx          React dashboard, settings, search, preferences
  weather.ts        API adapters, data normalization, sample data
  WeatherScene.tsx  Three.js shader and animated precipitation
  WeatherChart.tsx  Recharts temperature chart
  WeatherMap.tsx    Leaflet map and weather layers
  styles.css        Tailwind + custom responsive design
tests/
  weather.test.mjs  Unit tests for formatting and API normalization
dist/               Precompiled deployable static website
serve.mjs           Dependency-free local static server
```

## Deployment & GitHub

Repository name: **SyntecxHub_AETHERIS**

For Vercel: select the Vite framework, build command `npm run build`, output directory `dist`. Alternatively upload the prebuilt dist/ folder to any static hosting service. The project uses relative asset paths for static hosting.

```sh
git init
git add .
git commit -m "Build AETHERIS cinematic weather dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/SyntecxHub_AETHERIS.git
git push -u origin main
```

## API references

- [OpenWeather current conditions](https://openweathermap.org/api/current)
- [OpenWeather 5-day / 3-hour forecast](https://openweathermap.org/api/forecast5)
- [OpenWeather air pollution](https://openweathermap.org/api/air-pollution)
- [OpenWeather geocoding](https://openweathermap.org/api/geocoding-api)
- [OpenWeather weather maps](https://openweathermap.org/api/weathermaps)
- [Open-Meteo forecast](https://open-meteo.com/en/docs)
- [Open-Meteo air quality](https://open-meteo.com/en/docs/air-quality-api)
- [Open-Meteo geocoding](https://open-meteo.com/en/docs/geocoding-api)
- Map attribution: OpenStreetMap contributors, OpenWeatherMap (when overlays enabled).

Forecasts are informational and may change; this app is not an official severe-weather warning or emergency alert service.
