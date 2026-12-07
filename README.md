# Astro Project — Restructured

## Folder structure

```
astro_project/
├── server.js
├── package.json
├── .env.example
└── src/
    ├── app.js
    ├── config/
    │   ├── db.config.js
    │   ├── redis.config.js
    │   ├── cloudinary.config.js
    │   ├── email.config.js
    │   └── swagger.config.js
    ├── models/
    │   ├── user.model.js
    │   ├── astrologyProfile.model.js
    │   └── kundali.model.js
    ├── middlewares/
    │   └── auth.middleware.js
    ├── validations/
    │   ├── index.js
    │   └── auth.validation.js
    ├── services/
    │   ├── kundli.service.js            (heavy astrology math — unchanged)
    │   ├── kundliCache.service.js       (NEW — runs the heavy calc once per user)
    │   ├── vimshottariDasha.service.js  (dasha tree calculation — unchanged)
    │   └── dasha.service.js             (NEW — filters the dasha tree)
    ├── controllers/
    │   ├── auth/auth.controller.js
    │   ├── astrology/astrology.controller.js
    │   └── kundali/
    │       ├── kundali.controller.js
    │       └── dasha.controller.js      (NEW — split out of kundali.controller.js)
    ├── routes/
    │   ├── index.js
    │   ├── auth.routes.js
    │   └── astrology.routes.js
    └── utils/
        ├── apiResponse.js               (NEW)
        └── asyncHandler.js              (NEW)
```

Renames from the original zip: `controller/` → `controllers/`, `model/` → `models/`,
`middleware/` → `middlewares/`, `validation/` → `validations/`, `auth.route.js` →
`auth.routes.js`, `swaggar.js` → `swagger.config.js` (typo fixed), `dbcon.js` →
`db.config.js`, `redisClient.js` → `redis.config.js`, `cloudinary.js` →
`cloudinary.config.js`, `email.js` → `email.config.js`. This matches the
plural/`*.config.js`/`*.service.js`/`*.model.js`/`*.controller.js` naming already
used elsewhere in the project, so every file's role is obvious from its name.

## The main fix: controllers were doing heavy work on every request

In the original `kundali.controller.js`, **every single endpoint**
(`getPlanetPositions`, `getHouseDetails`, `getLagnaDetails`, `getRashiDetails`,
`getNakshatraDetails`, `getPlanetaryStrength`, `getPlanetaryAspects`, `getYogas`,
`getDoshas`, `getChartData`, `getDasha`) independently:

1. Queried `AstrologyProfile` from MongoDB, then
2. Called `calculateKundli(...)` — the full astrology calculation — **from scratch**.

So one profile page with 10 widgets triggered the same heavy ephemeris
calculation 10 times.

### Fix — `services/kundliCache.service.js`

`getUserKundli(userId)` now runs `calculateKundli()` **once**, caches the result
in Redis (falls back to a small in-memory cache if Redis is down), and every
controller method just reads the cached object and returns the one small slice
it needs:

```js
getLagnaDetails = asyncHandler(async (req, res) => {
  const { kundli } = await getUserKundli(req.user.id);
  return apiSuccess(res, "Lagna details fetched successfully", { lagna: kundli.lagna });
});
```

The cache is invalidated automatically in `astrology.controller.js` whenever a
user updates their birth details, so it never goes stale.

## Dasha: split into summary + on-demand detail

The old `GET /astrology/dasha` sent **everything** in one response: 9
mahadasha periods, 72 antardasha periods, and 350+ pratyantardasha periods —
one big JSON payload on every load.

Now `dasha.controller.js` exposes four endpoints instead of one:

| Endpoint | Returns | When to call |
|---|---|---|
| `GET /astrology/dasha/summary` | current* + 9 mahadasha entries | on page load (default) |
| `GET /astrology/dasha/antardasha?mahadasha=Jupiter` | that mahadasha's antardasha only | when the user expands a mahadasha row |
| `GET /astrology/dasha/pratyantardasha?mahadasha=Jupiter&antardasha=Jupiter` | that combination's pratyantardasha only | when the user expands an antardasha row |
| `GET /astrology/dasha/full` | the whole tree | only for export/PDF, not normal UI |

## Other small fixes bundled in

- `helmet` was already a dependency but was never wired into `app.js` — added.
- `compression` (gzip) added to `app.js` and `package.json` — shrinks every
  JSON response, dasha especially.
- Removed leftover `console.log(JSON.stringify(...))` debug statements from
  the old `kundali.controller.js`.
- `utils/asyncHandler.js` + `utils/apiResponse.js` remove the repeated
  try/catch and `res.status().json({...})` boilerplate from every controller
  method.
- `swagger.config.js` (renamed from the typo'd `swaggar.js`) had its `apis[]`
  paths pointed at route files that didn't exist under those names, and its
  `info.title`/schema were leftover copy from an unrelated "Product
  Management System" project — fixed and cleaned up.

## Setup

```bash
cp .env.example .env   # fill in real values
npm install
npm run dev
```
