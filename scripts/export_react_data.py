"""Export compact aggregated + daily + live flight JSON for React dashboard."""
import csv
import json
import os
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "data")
OUT_PATH = os.path.join(ROOT, "react-dashboard", "src", "data", "dashboardData.json")
os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)

with open(os.path.join(DATA_DIR, "flights_react.json"), encoding="utf-8") as f:
    react_base = json.load(f)

with open(os.path.join(DATA_DIR, "flights_daily.csv"), encoding="utf-8") as f:
    daily_rows = list(csv.DictReader(f))

# 1. Compact daily records for scatter, line chart, KPIs, and airline comparison
# Group by date + airline + route_type for fast 30-day trend line
trend_map = defaultdict(lambda: {"flights": 0, "passengers": 0, "capacity": 0, "revenueBdt": 0, "onTime": 0})
route_stats = defaultdict(lambda: {"flights": 0, "passengers": 0, "capacity": 0, "revenueBdt": 0, "distanceKm": 0, "fareSum": 0, "delaySum": 0, "onTime": 0})

for r in daily_rows:
    pax = int(r["passengers"])
    cap = int(r["seat_capacity"])
    fare = int(r["total_fare_bdt"])
    rev = pax * fare
    delay = int(r["delay_mins"])
    on_time = 1 if r["status"] == "On Time" else 0
    dist = float(r["distance_km"])

    t_key = (r["flight_date"], r["airline_id"], r["route_type"])
    t = trend_map[t_key]
    t["flights"] += 1
    t["passengers"] += pax
    t["capacity"] += cap
    t["revenueBdt"] += rev
    t["onTime"] += on_time

    r_key = (r["airline_id"], r["airline_name"], r["route_code"], r["route_type"], r["origin_city"], r["dest_city"], r["aircraft_type"])
    rs = route_stats[r_key]
    rs["flights"] += 1
    rs["passengers"] += pax
    rs["capacity"] += cap
    rs["revenueBdt"] += rev
    rs["distanceKm"] = dist
    rs["fareSum"] += fare
    rs["delaySum"] += delay
    rs["onTime"] += on_time

daily_trend = [
    {
        "date": k[0],
        "airlineId": k[1],
        "routeType": k[2],
        **v,
    }
    for k, v in sorted(trend_map.items())
]

routes_summary = [
    {
        "airlineId": k[0],
        "airlineName": k[1],
        "routeCode": k[2],
        "routeType": k[3],
        "originCity": k[4],
        "destCity": k[5],
        "aircraft": k[6],
        "flights": v["flights"],
        "passengers": v["passengers"],
        "capacity": v["capacity"],
        "revenueBdt": v["revenueBdt"],
        "distanceKm": v["distanceKm"],
        "avgFareBdt": round(v["fareSum"] / v["flights"]),
        "avgDelayMins": round(v["delaySum"] / v["flights"], 1),
        "loadFactorPct": round((v["passengers"] / v["capacity"]) * 100, 1),
        "onTimePct": round((v["onTime"] / v["flights"]) * 100, 1),
    }
    for k, v in route_stats.items()
]

output = {
    "airlines": react_base["airlines"],
    "airports": react_base["airports"],
    "liveFlights": react_base["flights"],
    "dailyTrend": daily_trend,
    "routesSummary": routes_summary,
}

with open(OUT_PATH, "w", encoding="utf-8") as f:
    json.dump(output, f)

print(f"Exported {OUT_PATH}: {len(daily_trend)} trend rows, {len(routes_summary)} route summaries, {len(react_base['flights'])} live flights")

