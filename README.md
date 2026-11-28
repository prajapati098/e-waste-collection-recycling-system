# E-Waste Collection & Recycling System ♻️

A web application that connects residents who have old electronics with
collectors who pick them up for safe recycling. A resident lists an
e-waste item and schedules a pickup; a collector claims the pickup and
marks it complete; an admin watches everything on a dashboard.

This is the new project for the BCS752 training report, built on the
technology stack of the NoviTech R&D 30-day Full Stack Development
MasterClass (15 June – 18 July 2026): HTML, CSS, JavaScript, React,
Node.js, Express and MongoDB.

## What it does (requirements from the synopsis)

- **FR1** — A new user can register and log in (resident, collector or admin).
- **FR2** — A resident can list an e-waste item with type, quantity,
  condition and description.
- **FR3** — A resident can schedule a pickup date and time for a listed item.
- **FR4** — A collector can view open pickups and claim one.
- **FR5** — A collector can mark a claimed pickup as complete.
- **FR6** — An administrator can view all pickups and total quantities on
  a dashboard.
- **FR7** — Users can search and filter listed items by type and status.

## Technology used

| Layer | Technology |
|---|---|
| Front end | React (Vite), HTML, CSS, JavaScript |
| Back end | Node.js, Express.js (REST API) |
| Database | MongoDB collections by design; JSON files in `data/` for the demonstration build (MongoDB is not installed on the demonstration machine) |
| Tools | Git, GitHub, Visual Studio Code |

## Project structure

```
e-waste-collection-recycling-system/
├── README.md
├── client/              # React front end (Vite)
│   ├── index.html
│   └── src/
│       ├── App.jsx          # page switching + menu by role
│       ├── api.js           # helper for calling the back-end API
│       ├── index.css
│       └── pages/
│           ├── Home.jsx            # home page
│           ├── Auth.jsx            # login and register
│           ├── ListItem.jsx        # resident lists an item
│           ├── MyPickups.jsx       # resident schedules + tracks pickups
│           ├── Collector.jsx       # collector claims + completes pickups
│           └── Admin.jsx           # admin dashboard
├── server/              # Node.js + Express back end
│   ├── package.json
│   └── server.js        # REST API + serves the built front end
└── data/                # JSON data store (users, items, pickups)
    ├── users.json
    ├── items.json
    └── pickups.json
```

## How to run

You need Node.js installed on your laptop.

```bash
# 1. Install the back-end packages
cd server
npm install

# 2. Install the front-end packages and build the React app
cd ../client
npm install
npm run build

# 3. Start the server (from the server folder)
cd ../server
npm start
```

Then open **http://localhost:5000** in your browser.

## Demo accounts (created automatically on the first run)

| Role | Email | Password |
|---|---|---|
| Admin | admin@ewaste.in | admin123 |
| Resident | resident@example.com | resident123 |
| Collector | collector@example.com | collector123 |

Passwords are stored hashed (bcrypt), never in plain text.

## How the demo flow works

1. Log in as the **resident** → list an old phone → schedule a pickup.
2. Log in as the **collector** → open the Collector Dashboard → claim the
   pickup → mark it complete after collecting.
3. Log in as the **admin** → open the Admin Dashboard → see all pickups
   and the total quantities collected.

## Author

**Archana Prajapati** — B.Tech, Computer Science & Engineering,
SR Institute of Management and Technology, Lucknow.
