# Skyline — live weather dashboard

**Live:** https://ziadtaham.github.io/live-weather-radar/

A weather dashboard that reads live data. Current conditions, a 24-hour temperature curve with chance-of-rain bars, and a seven-day outlook for any city.

## What it does

- **Search** any place by name (Open-Meteo geocoding, debounced).
- **Current conditions**: temperature, feels-like, high/low, humidity, wind speed and direction, pressure, rain.
- **24-hour chart**: temperature line and precipitation-probability bars, drawn as inline SVG.
- **Seven days**: daily icon, high/low, and a shared-scale range bar.
- **Units** switch between °C and °F without refetching.
- **Geolocation** button uses the browser's position when the visitor allows it.
- Remembers the last city in `localStorage`.

## Data

All weather data comes from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), which needs no API key. Nothing is stored on a server: the page fetches directly from the browser.

## Run locally

```bash
npx serve .
```

Static HTML, CSS and JavaScript. No build step, no dependencies.
