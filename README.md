# Route Planner

Split up to 150 stops into 1–7 efficient routes, with each route ordered so there's no driving back and forth.

**Open the app:** https://vinnyleis.github.io/route-planner/ (on iPhone: Safari → Share → Add to Home Screen)

<p>
  <img src="docs/desktop.png" width="640" alt="Desktop view">
  <img src="docs/phone.png" width="220" alt="Phone view">
</p>

## What it does

- Paste up to 150 addresses, one per line (or `lat, lng` coordinates).
- Or tap **Speak** and say your stops out loud. Pause after each address (or say "next") to start a new line. Say "scratch that" to remove the last one, "4 routes" to set the number of routes, and "optimize" when you're done.
- Choose 1–7 routes and whether to balance them by **stop count** or **time**.
- Every route starts and ends at the home base (7084 Route 209, Stroudsburg, PA, next to the Sunoco). You can change this under **Start & end**.
- Each route gets its own color on the map, numbered stops in driving order, the real roads drawn, and miles and minutes for every leg.
- **Navigate** opens each route in Google Maps. Long routes are split into parts of up to 10 stops.
- **Copy spreadsheet** copies every route into Excel or Google Sheets.

## How it works

| Step | Service | Cost |
|---|---|---|
| Find addresses | US Census Bureau geocoder (house-level), OpenStreetMap Nominatim as backup | Free |
| Drive times between all stops | OSRM road routing (OpenStreetMap data) | Free |
| Split and order routes | Built-in solver running in your browser (`src/solver.js`) | Free |
| Map | OpenStreetMap tiles with Leaflet | Free |

The solver tries several balanced groupings, orders each route with 2-opt and Or-opt moves, then keeps improving by moving and swapping stops between routes (relocate, swap and 2-opt* moves with iterated local search).

**Testing:**
- On small cases it matched the exact optimum 40 of 40 times.
- On 150-stop tests it averaged about 26% less driving than a simple nearest-next-stop approach.
- Compared with Google OR-Tools on the same data, it gave equal or shorter routes in every case tested.

Addresses that are found are saved in your browser, so later runs are faster.

## Development

```bash
npm install          # Leaflet
python3 build.py     # builds index.html from src/
node test/stress.js  # solver correctness and stress tests
```
