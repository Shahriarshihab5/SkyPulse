# SkyPulse BD — Bangladesh Airlines Live Intelligence

Interactive **Power BI** and **React** aviation analytics dashboard tracking **US-Bangla Airlines**, **Air Astra**, and **NOVOAIR** across domestic and international routes.

## Project Structure
- `data/` — Generated 30-day flight operations, airport coordinates, airline metadata, and 24-hour animation frames (`flights_daily.csv`, `flight_animation_frames.csv`, `airports.csv`, `airlines.csv`, `flights_react.json`)
- `powerbi/` — Power BI setup guide, DAX measures (`dax_measures.dax`), and `.pbix` report
- `react-dashboard/` — Vite + React live radar dashboard featuring:
  - Live Satellite & Vector flight flow map with animated curved arcs and nose-aligned aircraft
  - Dark Cockpit & Creamy Light theme toggle
  - Carrier Spotlight with aircraft photography & KPIs
  - Live Airport Schedule & Fare Board with search
  - Cross-filtered Bar, Line, Donut, and Scatter charts
- `scripts/` — Python data generation and React JSON export scripts

## Run React Dashboard Locally
```bash
cd react-dashboard
npm install
npm run dev
```
