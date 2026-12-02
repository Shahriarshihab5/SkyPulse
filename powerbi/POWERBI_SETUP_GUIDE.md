# Power BI Live & Animated Flight Dashboard Guide
**Airlines:** US-Bangla Airlines (`UBG`), Air Astra (`AWA`), NOVOAIR (`NVQ`)

---

## Step 1: Import the 4 CSV Files into Power BI Desktop
1. Open **Power BI Desktop** -> **Get Data** -> **Text/CSV**.
2. Load all four files from `data/`:
   - `airlines.csv`
   - `airports.csv`
   - `flights_daily.csv`
   - `flight_animation_frames.csv`
3. In **Power Query Editor** (Transform Data):
   - Verify `latitude`, `longitude`, `origin_lat`, `origin_lon`, `dest_lat`, `dest_lon`, `current_lat`, `current_lon` are **Decimal Number**.
   - Verify `frame_index`, `passengers`, `altitude_ft`, `speed_kmh`, `delay_mins` are **Whole Number**.
   - **Data Category** (in Table/Model view):
     - Set `origin_lat`, `dest_lat`, `current_lat`, `latitude` -> **Latitude**
     - Set `origin_lon`, `dest_lon`, `current_lon`, `longitude` -> **Longitude**
     - Set `origin_city`, `dest_city`, `city` -> **City**
     - Set `country` -> **Country**
   - **Important for Play Axis sorting:**
     - Select `flight_animation_frames[frame_time]` -> **Column tools** -> **Sort by column** -> choose `frame_index`. (This ensures `00:00` -> `23:50` plays in chronological order.)

---

## Step 2: Build the Data Model (Relationships)
In **Model view**, create these Many-to-One (`*:1`) single-direction relationships:
1. `flights_daily[airline_id]` -> `airlines[airline_id]`
2. `flight_animation_frames[airline_id]` -> `airlines[airline_id]`
3. `flights_daily[origin_iata]` -> `airports[iata_code]`

*(If Power BI auto-creates inactive relationships, leave `origin_iata -> iata_code` active.)*

---

## Step 3: Add DAX Measures
1. Create a blank table (`Enter Data` -> name it `_Measures`).
2. Copy the measures from `powerbi/dax_measures.dax` into `_Measures`.

---

## Step 4: Get the Free Animation & Flow Visuals (AppSource)
In the **Visualizations** pane, click `...` -> **Get more visuals** and add:
1. **Play Axis (Dynamic Slicer)** — drives the video-like animation loop.
2. **Icon Map** (by James Dales) *or* **Flow Map** — draws curved flight lines/arcs AND moving aircraft points.

---

## Step 5: Configure the "Moving Lines / Radar" Map
### Option A: Using **Icon Map** (Best for Moving Planes + Route Lines)
1. Add **Icon Map** to the canvas (dark map style looks best: **Formatting -> Background -> Mapbox/CartoDB Dark Matter**).
2. Bind fields from `flight_animation_frames`:
   - **Category**: `flight_id`
   - **Latitude**: `current_lat`
   - **Longitude**: `current_lon`
   - **Destination Latitude**: `dest_lat` *(enables route lines from current position to destination)*
   - **Destination Longitude**: `dest_lon`
   - **Size**: `passengers`
   - **Color / Legend**: `airline_name` (or bind to `[Airline Brand Color]`)
   - **Tooltips**: `flight_number`, `route_code`, `aircraft_type`, `altitude_ft`, `speed_kmh`, `progress_pct`
3. In **Icon Map Formatting**:
   - Turn **Lines** ON -> enable **Curved / Great Circle** lines, set line width `2` and opacity `60%`.
   - Turn **Circles / Images** ON -> shows the moving aircraft dot at `(current_lat, current_lon)` at the tip of the line!

### Option B: Using **Azure Maps** (Built-in Power BI Visual)
1. Add **Azure Maps** -> set Style to **Night** or **Dark Gray**.
2. Drag `current_lat` -> **Latitude**, `current_lon` -> **Longitude**, `airline_name` -> **Legend**, `passengers` -> **Size**.
3. Use **Play Axis** to animate the aircraft moving across the map.

---

## Step 6: Configure the **Play Axis** (Video Playback)
1. Add **Play Axis (Dynamic Slicer)** to the top/bottom of the canvas.
2. Drag `flight_animation_frames[frame_time]` into **Field**.
3. In **Format visual -> Animation Settings**:
   - **Auto Start**: `On`
   - **Loop**: `On`
   - **Time (ms)**: `500` (0.5 seconds per 10-minute frame = smooth video-like motion; use `300` for faster playback)
4. Every time Play Axis ticks to the next `frame_time`, the map, **Active Flights in Air** card, **Passengers Currently Airborne** card, and **Avg Cruise Altitude** update live!

---

## Step 7: Recommended Dashboard Layout (16:9 Dark Theme)
- **Top Bar:** Title + Slicers (`airline_name`, `route_type` [Domestic/International], `aircraft_type`) + **Play Axis** + **Current Frame Time** card.
- **Left/Center (60% width):** Live Animated **Icon Map** showing Bangladesh & international arcs.
- **Top-Right KPI Cards:** `Active Flights in Air`, `Passengers Currently Airborne`, `On-Time Performance %`, `Avg Load Factor %`, `Estimated Revenue (Crore BDT)`.
- **Bottom-Right Charts:**
  - Clustered Bar: **Passengers & Flights by Airline** (US-Bangla vs Air Astra vs NOVOAIR)
  - Stacked Bar: **Top Routes (`route_code`) by Load Factor %**
  - Donut/Treemap: **Fleet Mix (`aircraft_type`)**

