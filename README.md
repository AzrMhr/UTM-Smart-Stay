# UTM Smart Stay — Clickable HTML Prototype (v2)

> **Project:** SCSE2243 Application Development Project I (UTM MJIIT)
> This branch holds a **separate version** of UTM Smart Stay: a clickable HTML/JS prototype (UI + navigation only, no backend).
> The main React/Vite app is on the [`main`](../../tree/main) branch and is unchanged.

## How to run
No install needed. Open `index.html` in a browser (or serve the folder, e.g. `npx serve .`).

| Page | Portal |
|---|---|
| `index.html` | Student marketplace |
| `admin.html` | Housing management admin |
| `sysadmin.html` | System administrator console |

Shared styles and sample data are in `assets/` (`style.css`, `data.js`). State is kept in the browser's localStorage.

## Demo tips
- Student OTP code: **123456**
- Booking hold: use the "let the hold expire now" link to demo expiry.
- Waitlist: in Admin, *Waitlist → Release a room → Send offer*, then check *My Bookings* as the student.
- Reset everything: Sysadmin → *Backup → reset to seed*.
- All users and residences are sample data.

## Tests
`tests/sprint2.spec.js` (Playwright): `npx playwright test`
