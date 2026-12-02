<div align="center">

# ✈️ SkyPulse BD — Bangladesh Airlines Live Intelligence

**An interactive, real-time aviation radar and executive analytics platform tracking US-Bangla Airlines, Air Astra, and NOVOAIR across domestic and international routes.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-059669?style=for-the-badge&logo=vercel&logoColor=white)](https://react-dashboard-steel.vercel.app/)
[![React](https://img.shields.io/badge/React-18-38BDF8?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Power BI](https://img.shields.io/badge/Power%20BI-DAX%20%26%20Star%20Schema-F2C811?style=for-the-badge&logo=powerbi&logoColor=black)](./powerbi/POWERBI_SETUP_GUIDE.md)
[![Python](https://img.shields.io/badge/Python-Data%20Pipeline-3776AB?style=for-the-badge&logo=python&logoColor=white)](./scripts/generate_airline_dataset.py)

**[🚀 Launch Live Dashboard](https://react-dashboard-steel.vercel.app/)**

</div>

---

## 📸 Dashboard Previews

### 🌙 Dark Cockpit Mode (Default Live Radar)
> 1-scan aviation cockpit featuring a live satellite flight network, carrier flight share ring, real-time 24-hour airborne flow curve, and carrier spotlight.

![SkyPulse BD Dark Cockpit](assets/screenshots/dark-cockpit.jpg)

### ☀️ Creamy Editorial Light Mode
> Warm, high-contrast executive theme combining creamy ivory surfaces with deep forest green and gold accents.

![SkyPulse BD Creamy Light Mode](assets/screenshots/light-creamy.jpg)

### 📊 Cross-Filtered Analytics & Route Intelligence
> Interactive airline passenger & income comparison, 30-day revenue trends, route distance vs. ticket fare scatter analysis, and load factor benchmarking.

![SkyPulse BD Analytics Charts](assets/screenshots/analytics-charts.jpg)

---

## ✨ Key Features

- **🛰️ Live Satellite & Vector Flight Network:** Real-time animated curved flight arcs and nose-aligned aircraft markers moving smoothly across Bangladesh and international hubs (`1x`, `5x`, `15x` playback + time scrubber).
- **🌓 Dual Theme Engine:** Instant toggle between **Dark Cockpit** (obsidian/cyan/magenta) and **Creamy Light Mode** (ivory/forest green/gold).
- **🛩️ Interactive Carrier Spotlight:** Clicking any carrier in the top slicers, map, or charts updates the right-side spotlight with aircraft photography, fleet breakdown, passenger volume, income (Crore BDT), load factor, and on-time performance.
- **🛫 Live Airport Schedule & Fare Board:** Click any airport marker on the map or airport pill (`DAC`, `CGP`, `CXB`, `ZYL`, `SPD`, `JSR`, `RJH`, `BZL`, and international hubs) to search live departures, arrival times, ticket fares (`৳ BDT`), and `● In Flight` status.
- **📱 Mobile-First Responsive Design:** Adaptive bento grid with a sticky bottom navigation bar (`Radar`, `Carriers`, `Airports`, `Charts`) for seamless mobile browsing.
- **📈 Power BI Companion Model:** Includes a full star-schema `.pbix` report, DAX measure library, and setup documentation.

---

## 🏢 Carriers & Dataset Coverage

| Airline | IATA / ICAO | Fleet | Route Scope |
| :--- | :---: | :--- | :--- |
| **US-Bangla Airlines** | `BS` / `UBG` | 24 Aircraft (ATR 72-600, B737-800, A330-300) | 7 Domestic + 14 International |
| **Air Astra** | `2A` / `AWA` | 6 Aircraft (ATR 72-600) | Domestic Bangladesh |
| **NOVOAIR** | `VQ` / `NVQ` | 5 Aircraft (ATR 72-500 / 600) | Domestic Bangladesh |

- **3,540** simulated 30-day flight operations (`flights_daily.csv`)
- **22** domestic and international airports with exact coordinates (`airports.csv`)
- **1,263** 10-minute interval radar snapshots across 24 hours (`flight_animation_frames.csv`)

---

## 🗂️ Repository Structure

```text
SkyPulse/
├── assets/screenshots/           # Dashboard previews for documentation
├── data/                         # Generated CSVs & React JSON dataset
├── powerbi/                      # Power BI setup guide & DAX measures
├── react-dashboard/              # Vite + React live web application
│   ├── public/planes/            # Carrier aircraft photography
│   └── src/components/           # LiveFlightMap, AirlineShowcase, AirportLivePanel, AnalyticsCharts
├── scripts/                      # Python dataset generator & JSON exporter
└── SkyPulse BD.pbix              # Power BI Desktop workbook
```

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Leaflet (Esri World Imagery & Vector Tiles), Recharts, Lucide Icons
- **BI & Modeling:** Power BI Desktop, DAX, Star Schema Data Modeling
- **Data Pipeline:** Python 3 (`generate_airline_dataset.py`, `export_react_data.py`)
- **Deployment:** Vercel

---

## 🚀 Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/Shahriarshihab5/SkyPulse.git
cd SkyPulse/react-dashboard

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

*(Optional) Regenerate the dataset from scratch:*
```bash
python scripts/generate_airline_dataset.py
python scripts/export_react_data.py
```

---

<div align="center">
  Built with ❤️ for Bangladesh Aviation Analytics • <a href="https://react-dashboard-steel.vercel.app/">Live Demo</a>
</div>
