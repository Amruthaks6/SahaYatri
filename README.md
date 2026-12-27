# SAHAYATRI – Your Journey, Your Way

A full-stack travel companion web application designed to help travellers visiting unfamiliar cities find **accommodations**, **public bus routes (direct & one-transfer)**, and **nearby essentials** on one interactive map.

Currently seeded for **Tumakuru, Karnataka** and architected to expand city-by-city via the `cities` table in MySQL.

---

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Plus Jakarta Sans, Lucide Icons, Leaflet + OpenStreetMap (`react-leaflet`)
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS
- **Database:** MySQL 8.0+ (`mysql2/promise`)

---

## Project Structure

```text
SahaYatri/
├── database/
│   ├── schema.sql          # MySQL tables (cities, users, accommodations, bus_stops, bus_routes, route_stops, nearby_places, saved_trips)
│   └── seed.sql            # Tumakuru sample data + demo user/admin accounts
├── backend/
│   ├── .env.example        # Environment variable template
│   ├── package.json
│   ├── src/
│   │   ├── app.js          # Express app & route mounting
│   │   ├── server.js       # Server entrypoint
│   │   ├── config/db.js    # MySQL connection pool
│   │   ├── middleware/     # JWT auth, admin guard, error handler
│   │   ├── routes/         # auth, cities, accommodations, busRoutes, nearbyPlaces, trips, admin
│   │   └── services/
│   │       └── routeFinder.js  # Direct & one-transfer route search algorithm
│   └── tests/
│       └── routeFinder.test.js # Unit tests for route search
└── frontend/
    ├── package.json
    ├── tailwind.config.js  # SAHAYATRI color palette & Plus Jakarta Sans
    └── src/
        ├── api/client.js   # Fetch wrapper with JWT & error handling
        ├── context/        # AuthContext & CityContext
        ├── components/     # Navbar, Footer, AuthModal, CityMap, SampleDataBanner
        └── pages/          # Home, Accommodations, BusRoutes, NearbyPlaces, MapExplorer, SavedTrips, AdminDashboard
```

---

## Setup Instructions

### 1. Database Setup (MySQL)

Make sure MySQL Server is running, then execute the schema and seed scripts:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials and a strong JWT_SECRET
npm install
npm run dev
```

The API server runs on `http://localhost:5000` by default.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## Demo Accounts (Sample Data)

Both seeded accounts use the password **`Sahayatri@123`**:
- **Admin:** `admin@sahayatri.in`
- **Traveller:** `traveller@sahayatri.in`

---

## Sample Data Disclaimer

All bus routes, schedules, fare ranges, accommodation price estimates, and nearby places included in `database/seed.sql` are **illustrative sample data** for Tumakuru. Always verify live bus timings, hotel availability, and prices locally.

---

## Running Tests

```bash
cd backend
npm test
```
