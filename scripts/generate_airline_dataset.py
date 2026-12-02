"""
Generate a realistic, animation-ready Bangladesh Airlines dataset for
US-Bangla Airlines, Air Astra, and NOVOAIR.

Outputs (in ./data/):
  - airlines.csv                  (Airline reference table)
  - airports.csv                  (Airport coordinates & metadata)
  - flights_daily.csv             (30-day flight operations & fares)
  - flight_animation_frames.csv   (24h 10-min interval positions for Power BI Play Axis)
  - flights_react.json            (Compact JSON bundle for React live flow map)
"""

import csv
import json
import math
import os
import random
from datetime import datetime, timedelta

SEED = 42
random.seed(SEED)

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
os.makedirs(OUT_DIR, exist_ok=True)

AIRLINES = [
    {
        "airline_id": "UBG",
        "airline_name": "US-Bangla Airlines",
        "iata_code": "BS",
        "icao_code": "UBG",
        "fleet_size": 24,
        "primary_aircraft": "ATR 72-600 / B737-800 / A330-300",
        "brand_color_hex": "#0052A5",
        "accent_color_hex": "#E31837",
        "headquarters": "Dhaka, Bangladesh",
    },
    {
        "airline_id": "AWA",
        "airline_name": "Air Astra",
        "iata_code": "2A",
        "icao_code": "AWA",
        "fleet_size": 6,
        "primary_aircraft": "ATR 72-600",
        "brand_color_hex": "#00A8E8",
        "accent_color_hex": "#003459",
        "headquarters": "Dhaka, Bangladesh",
    },
    {
        "airline_id": "NVQ",
        "airline_name": "NOVOAIR",
        "iata_code": "VQ",
        "icao_code": "NVQ",
        "fleet_size": 5,
        "primary_aircraft": "ATR 72-500 / ATR 72-600",
        "brand_color_hex": "#F58220",
        "accent_color_hex": "#1B365D",
        "headquarters": "Dhaka, Bangladesh",
    },
]

AIRPORTS = [
    # Domestic (Bangladesh)
    {"iata_code": "DAC", "airport_name": "Hazrat Shahjalal International Airport", "city": "Dhaka", "country": "Bangladesh", "region_type": "Domestic", "latitude": 23.8433, "longitude": 90.3978},
    {"iata_code": "CGP", "airport_name": "Shah Amanat International Airport", "city": "Chattogram", "country": "Bangladesh", "region_type": "Domestic", "latitude": 22.2496, "longitude": 91.8133},
    {"iata_code": "CXB", "airport_name": "Cox's Bazar Airport", "city": "Cox's Bazar", "country": "Bangladesh", "region_type": "Domestic", "latitude": 21.4522, "longitude": 91.9639},
    {"iata_code": "ZYL", "airport_name": "Osmani International Airport", "city": "Sylhet", "country": "Bangladesh", "region_type": "Domestic", "latitude": 24.9632, "longitude": 91.8668},
    {"iata_code": "SPD", "airport_name": "Saidpur Airport", "city": "Saidpur", "country": "Bangladesh", "region_type": "Domestic", "latitude": 25.7592, "longitude": 88.9089},
    {"iata_code": "JSR", "airport_name": "Jashore Airport", "city": "Jashore", "country": "Bangladesh", "region_type": "Domestic", "latitude": 23.1838, "longitude": 89.1608},
    {"iata_code": "RJH", "airport_name": "Shah Makhdum Airport", "city": "Rajshahi", "country": "Bangladesh", "region_type": "Domestic", "latitude": 24.4372, "longitude": 88.6165},
    {"iata_code": "BZL", "airport_name": "Barishal Airport", "city": "Barishal", "country": "Bangladesh", "region_type": "Domestic", "latitude": 22.8010, "longitude": 90.3012},
    # International (US-Bangla network)
    {"iata_code": "CCU", "airport_name": "Netaji Subhas Chandra Bose International", "city": "Kolkata", "country": "India", "region_type": "International", "latitude": 22.6547, "longitude": 88.4467},
    {"iata_code": "MAA", "airport_name": "Chennai International Airport", "city": "Chennai", "country": "India", "region_type": "International", "latitude": 12.9941, "longitude": 80.1709},
    {"iata_code": "MLE", "airport_name": "Velana International Airport", "city": "Malé", "country": "Maldives", "region_type": "International", "latitude": 4.1918, "longitude": 73.5291},
    {"iata_code": "MCT", "airport_name": "Muscat International Airport", "city": "Muscat", "country": "Oman", "region_type": "International", "latitude": 23.5933, "longitude": 58.2844},
    {"iata_code": "DOH", "airport_name": "Hamad International Airport", "city": "Doha", "country": "Qatar", "region_type": "International", "latitude": 25.2731, "longitude": 51.6081},
    {"iata_code": "DXB", "airport_name": "Dubai International Airport", "city": "Dubai", "country": "UAE", "region_type": "International", "latitude": 25.2532, "longitude": 55.3657},
    {"iata_code": "SHJ", "airport_name": "Sharjah International Airport", "city": "Sharjah", "country": "UAE", "region_type": "International", "latitude": 25.3286, "longitude": 55.5172},
    {"iata_code": "AUH", "airport_name": "Zayed International Airport", "city": "Abu Dhabi", "country": "UAE", "region_type": "International", "latitude": 24.4330, "longitude": 54.6511},
    {"iata_code": "JED", "airport_name": "King Abdulaziz International Airport", "city": "Jeddah", "country": "Saudi Arabia", "region_type": "International", "latitude": 21.6796, "longitude": 39.1565},
    {"iata_code": "RUH", "airport_name": "King Khalid International Airport", "city": "Riyadh", "country": "Saudi Arabia", "region_type": "International", "latitude": 24.9576, "longitude": 46.6988},
    {"iata_code": "KUL", "airport_name": "Kuala Lumpur International Airport", "city": "Kuala Lumpur", "country": "Malaysia", "region_type": "International", "latitude": 2.7456, "longitude": 101.7072},
    {"iata_code": "SIN", "airport_name": "Singapore Changi Airport", "city": "Singapore", "country": "Singapore", "region_type": "International", "latitude": 1.3644, "longitude": 103.9915},
    {"iata_code": "BKK", "airport_name": "Suvarnabhumi Airport", "city": "Bangkok", "country": "Thailand", "region_type": "International", "latitude": 13.6900, "longitude": 100.7501},
    {"iata_code": "CAN", "airport_name": "Guangzhou Baiyun International Airport", "city": "Guangzhou", "country": "China", "region_type": "International", "latitude": 23.3924, "longitude": 113.2988},
]

AIRPORT_MAP = {a["iata_code"]: a for a in AIRPORTS}
AIRLINE_MAP = {a["airline_id"]: a for a in AIRLINES}

# Route templates: (airline_id, origin, dest, daily_pairs, duration_mins, aircraft, capacity, base_fare_bdt, dep_hours)
ROUTE_TEMPLATES = [
    # --- US-Bangla Domestic ---
    ("UBG", "DAC", "CGP", 5, 55, "ATR 72-600", 72, 4200, [7, 10, 13, 16, 19]),
    ("UBG", "DAC", "CXB", 4, 65, "Boeing 737-800", 164, 5100, [8, 11, 14, 17]),
    ("UBG", "DAC", "ZYL", 3, 50, "ATR 72-600", 72, 4100, [7, 13, 18]),
    ("UBG", "DAC", "SPD", 4, 60, "ATR 72-600", 72, 4400, [7, 11, 15, 18]),
    ("UBG", "DAC", "JSR", 3, 45, "ATR 72-600", 72, 3900, [8, 13, 17]),
    ("UBG", "DAC", "RJH", 2, 50, "ATR 72-600", 72, 4000, [9, 15]),
    ("UBG", "CGP", "CXB", 1, 35, "ATR 72-600", 72, 3500, [12]),

    # --- Air Astra Domestic ---
    ("AWA", "DAC", "CXB", 4, 65, "ATR 72-600", 72, 4800, [7, 10, 14, 17]),
    ("AWA", "DAC", "CGP", 3, 55, "ATR 72-600", 72, 4000, [8, 13, 18]),
    ("AWA", "DAC", "ZYL", 2, 50, "ATR 72-600", 72, 3900, [9, 16]),
    ("AWA", "DAC", "SPD", 2, 60, "ATR 72-600", 72, 4200, [7, 15]),

    # --- NOVOAIR Domestic ---
    ("NVQ", "DAC", "CGP", 3, 55, "ATR 72-500", 68, 4100, [7, 12, 18]),
    ("NVQ", "DAC", "CXB", 3, 65, "ATR 72-500", 68, 4950, [8, 13, 16]),
    ("NVQ", "DAC", "JSR", 2, 45, "ATR 72-500", 68, 3850, [9, 16]),
    ("NVQ", "DAC", "SPD", 2, 60, "ATR 72-500", 68, 4300, [8, 15]),
    ("NVQ", "DAC", "BZL", 1, 45, "ATR 72-500", 68, 3700, [11]),

    # --- US-Bangla International ---
    ("UBG", "DAC", "CCU", 2, 55, "Boeing 737-800", 164, 11500, [9, 16]),
    ("UBG", "DAC", "MAA", 1, 175, "Boeing 737-800", 164, 24500, [10]),
    ("UBG", "DAC", "MLE", 1, 250, "Boeing 737-800", 164, 38000, [8]),
    ("UBG", "DAC", "BKK", 1, 155, "Boeing 737-800", 164, 26000, [11]),
    ("UBG", "DAC", "KUL", 1, 240, "Airbus A330-300", 436, 34000, [13]),
    ("UBG", "DAC", "SIN", 1, 255, "Boeing 737-800", 164, 36500, [22]),
    ("UBG", "DAC", "CAN", 1, 235, "Airbus A330-300", 436, 48000, [21]),
    ("UBG", "DAC", "DXB", 1, 320, "Airbus A330-300", 436, 52000, [19]),
    ("UBG", "DAC", "DOH", 1, 330, "Boeing 737-800", 164, 51000, [18]),
    ("UBG", "DAC", "MCT", 1, 300, "Boeing 737-800", 164, 46000, [20]),
    ("UBG", "DAC", "SHJ", 1, 325, "Boeing 737-800", 164, 49500, [1]),
    ("UBG", "DAC", "AUH", 1, 325, "Boeing 737-800", 164, 50500, [2]),
    ("UBG", "DAC", "JED", 1, 410, "Airbus A330-300", 436, 68000, [15]),
    ("UBG", "DAC", "RUH", 1, 370, "Airbus A330-300", 436, 62000, [17]),
]


def haversine_km(lat1, lon1, lat2, lon2):
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 1)


def bearing_deg(lat1, lon1, lat2, lon2):
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dl = math.radians(lon2 - lon1)
    x = math.sin(dl) * math.cos(p2)
    y = math.cos(p1) * math.sin(p2) - math.sin(p1) * math.cos(p2) * math.cos(dl)
    return round((math.degrees(math.atan2(x, y)) + 360) % 360, 1)


def write_csv(path, rows, fieldnames):
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def main():
    # 1. Write airlines.csv
    write_csv(
        os.path.join(OUT_DIR, "airlines.csv"),
        AIRLINES,
        ["airline_id", "airline_name", "iata_code", "icao_code", "fleet_size", "primary_aircraft", "brand_color_hex", "accent_color_hex", "headquarters"],
    )

    # 2. Write airports.csv
    write_csv(
        os.path.join(OUT_DIR, "airports.csv"),
        AIRPORTS,
        ["iata_code", "airport_name", "city", "country", "region_type", "latitude", "longitude"],
    )

    # 3. Generate 30 days of flights (outbound + return legs)
    start_date = datetime(2026, 11, 1)
    num_days = 30
    daily_flights = []
    flight_counter = 100
    reference_day_flights = []  # Day 0 used for 24h animation frames & React JSON

    for day_idx in range(num_days):
        cur_date = start_date + timedelta(days=day_idx)
        date_str = cur_date.strftime("%Y-%m-%d")
        is_weekend = cur_date.weekday() in (3, 4)  # Thu/Fri peak in BD
        seasonality = "Winter Peak" if cur_date.day >= 15 else "Regular"

        for airline_id, orig, dest, _, dur_mins, aircraft, cap, base_fare, dep_hours in ROUTE_TEMPLATES:
            airline = AIRLINE_MAP[airline_id]
            o_ap = AIRPORT_MAP[orig]
            d_ap = AIRPORT_MAP[dest]
            route_type = "International" if (o_ap["region_type"] == "International" or d_ap["region_type"] == "International") else "Domestic"
            dist_km = haversine_km(o_ap["latitude"], o_ap["longitude"], d_ap["latitude"], d_ap["longitude"])

            for leg_idx, dep_hr in enumerate(dep_hours):
                # Outbound + Return leg
                legs = [
                    (orig, dest, dep_hr, random.randint(0, 45)),
                    (dest, orig, (dep_hr + max(2, (dur_mins // 60) + 1)) % 24, random.randint(0, 45)),
                ]
                for l_orig, l_dest, l_hr, l_min in legs:
                    flight_counter += 1
                    lo_ap = AIRPORT_MAP[l_orig]
                    ld_ap = AIRPORT_MAP[l_dest]
                    dep_dt = cur_date.replace(hour=l_hr, minute=l_min)
                    delay = 0 if random.random() < 0.78 else random.choice([10, 15, 20, 25, 35, 45])
                    arr_dt = dep_dt + timedelta(minutes=dur_mins + delay)

                    lf = random.uniform(0.76, 0.96) if is_weekend else random.uniform(0.64, 0.91)
                    pax = min(cap, max(18, int(round(cap * lf))))
                    fare_mult = 1.12 if is_weekend else 1.0
                    b_fare = int(round(base_fare * fare_mult * random.uniform(0.92, 1.15), -1))
                    tax = int(round(b_fare * (0.22 if route_type == "International" else 0.12), -1))

                    fnum = f"{airline['iata_code']}{100 + (flight_counter % 899)}"
                    rec = {
                        "flight_id": f"{date_str}-{fnum}-{l_orig}{l_dest}",
                        "flight_number": fnum,
                        "airline_id": airline_id,
                        "airline_name": airline["airline_name"],
                        "iata_code": airline["iata_code"],
                        "route_code": f"{l_orig}-{l_dest}",
                        "route_type": route_type,
                        "origin_iata": l_orig,
                        "origin_city": lo_ap["city"],
                        "origin_lat": lo_ap["latitude"],
                        "origin_lon": lo_ap["longitude"],
                        "dest_iata": l_dest,
                        "dest_city": ld_ap["city"],
                        "dest_lat": ld_ap["latitude"],
                        "dest_lon": ld_ap["longitude"],
                        "aircraft_type": aircraft,
                        "seat_capacity": cap,
                        "passengers": pax,
                        "load_factor_pct": round((pax / cap) * 100, 1),
                        "flight_date": date_str,
                        "dep_time_local": dep_dt.strftime("%H:%M"),
                        "arr_time_local": arr_dt.strftime("%H:%M"),
                        "duration_mins": dur_mins,
                        "distance_km": dist_km,
                        "base_fare_bdt": b_fare,
                        "tax_bdt": tax,
                        "total_fare_bdt": b_fare + tax,
                        "delay_mins": delay,
                        "status": "Delayed" if delay >= 15 else "On Time",
                        "seasonality": seasonality,
                    }
                    daily_flights.append(rec)
                    if day_idx == 0:
                        dep_mins = l_hr * 60 + l_min
                        reference_day_flights.append((rec, dep_mins, dur_mins))

    write_csv(
        os.path.join(OUT_DIR, "flights_daily.csv"),
        daily_flights,
        list(daily_flights[0].keys()),
    )

    # 4. Generate 24h 10-minute animation frames for Power BI Play Axis / Map visuals
    frames = []
    for frame_idx in range(144):  # 0..143 (every 10 mins)
        t_mins = frame_idx * 10
        hh, mm = divmod(t_mins, 60)
        frame_time = f"{hh:02d}:{mm:02d}"

        for rec, dep_mins, dur_mins in reference_day_flights:
            # Handle wrap-around midnight
            elapsed = t_mins - dep_mins
            if elapsed < 0:
                elapsed += 1440
            if 0 <= elapsed <= dur_mins:
                progress = elapsed / max(1, dur_mins)
                o_lat, o_lon = rec["origin_lat"], rec["origin_lon"]
                d_lat, d_lon = rec["dest_lat"], rec["dest_lon"]

                # Slight great-circle-like arc offset for visual separation
                arc_offset = math.sin(progress * math.pi) * (0.12 if rec["route_type"] == "Domestic" else 0.85)
                cur_lat = round(o_lat + (d_lat - o_lat) * progress + arc_offset * 0.35, 5)
                cur_lon = round(o_lon + (d_lon - o_lon) * progress, 5)

                cruise_alt = 18000 if rec["route_type"] == "Domestic" else 36000
                alt_ft = int(cruise_alt * math.sin(progress * math.pi))
                speed_kmh = 510 if "ATR" in rec["aircraft_type"] else 840
                hdg = bearing_deg(o_lat, o_lon, d_lat, d_lon)

                frames.append({
                    "frame_index": frame_idx,
                    "frame_time": frame_time,
                    "flight_id": rec["flight_id"],
                    "flight_number": rec["flight_number"],
                    "airline_id": rec["airline_id"],
                    "airline_name": rec["airline_name"],
                    "brand_color_hex": AIRLINE_MAP[rec["airline_id"]]["brand_color_hex"],
                    "route_code": rec["route_code"],
                    "route_type": rec["route_type"],
                    "origin_iata": rec["origin_iata"],
                    "dest_iata": rec["dest_iata"],
                    "origin_lat": o_lat,
                    "origin_lon": o_lon,
                    "dest_lat": d_lat,
                    "dest_lon": d_lon,
                    "current_lat": cur_lat,
                    "current_lon": cur_lon,
                    "progress_pct": round(progress * 100, 1),
                    "altitude_ft": alt_ft,
                    "speed_kmh": speed_kmh,
                    "heading_deg": hdg,
                    "aircraft_type": rec["aircraft_type"],
                    "passengers": rec["passengers"],
                })

    write_csv(
        os.path.join(OUT_DIR, "flight_animation_frames.csv"),
        frames,
        list(frames[0].keys()),
    )

    # 5. Export compact JSON bundle for React
    react_flights = []
    for rec, dep_mins, dur_mins in reference_day_flights:
        react_flights.append({
            "id": rec["flight_id"],
            "flightNumber": rec["flight_number"],
            "airlineId": rec["airline_id"],
            "airlineName": rec["airline_name"],
            "color": AIRLINE_MAP[rec["airline_id"]]["brand_color_hex"],
            "routeCode": rec["route_code"],
            "routeType": rec["route_type"],
            "origin": rec["origin_iata"],
            "originCity": rec["origin_city"],
            "originCoords": [rec["origin_lon"], rec["origin_lat"]],
            "dest": rec["dest_iata"],
            "destCity": rec["dest_city"],
            "destCoords": [rec["dest_lon"], rec["dest_lat"]],
            "aircraft": rec["aircraft_type"],
            "passengers": rec["passengers"],
            "capacity": rec["seat_capacity"],
            "fareBdt": rec["total_fare_bdt"],
            "depMins": dep_mins,
            "durationMins": dur_mins,
            "depTime": rec["dep_time_local"],
            "arrTime": rec["arr_time_local"],
            "status": rec["status"],
        })

    react_bundle = {
        "generatedAt": datetime.now().isoformat(timespec="seconds"),
        "airlines": AIRLINES,
        "airports": AIRPORTS,
        "flights": react_flights,
    }
    with open(os.path.join(OUT_DIR, "flights_react.json"), "w", encoding="utf-8") as f:
        json.dump(react_bundle, f, indent=2)

    print(f"Generated in {OUT_DIR}:")
    print(f"  airlines.csv: {len(AIRLINES)} rows")
    print(f"  airports.csv: {len(AIRPORTS)} rows")
    print(f"  flights_daily.csv: {len(daily_flights)} rows")
    print(f"  flight_animation_frames.csv: {len(frames)} rows")
    print(f"  flights_react.json: {len(react_flights)} daily flights")


if __name__ == "__main__":
    main()

