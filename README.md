# Saheli

Saheli ("friend" in Hindi) connects women who work from home in Hope Town, Selaqui (Dehradun) with factories and shops nearby that need work done. It runs in Hindi and English, on a phone or a laptop.

Built for the CII Young Indians Yuva Innovation Challenge 2026, National Grand Finale. I led the team.

| A Saheli's page | The shop | The administrator's page |
|---|---|---|
| ![Factory work, deliveries and score](docs/screenshots/my-work.png) | ![Products from four shops](docs/screenshots/shop.png) | ![Money coming in by month, and customer ratings](docs/screenshots/admin.png) |

## What it does

**A Saheli** takes factory work, sends a photo when it is finished and gets paid when the factory approves it. She can also deliver shop orders, and share a shop link that earns her money when someone orders through it. Her score shows exactly which work it came from.

**A factory** posts work with a number of pieces, a rate and a deadline. It checks the photo, then approves it or sends it back with a reason.

**A shop** accepts or refuses orders, changes its prices and marks things as sold out.

**A customer** buys from several shops in one cart, follows each order to the door and rates it. There is a short survey about what the home needs.

**The administrator** sees the map, the scores, the money and the survey answers.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm run setup      # installs, builds and fills in the demo data
npm start          # http://localhost:4000
```

The sign-in page has one button for each kind of user. To see the whole thing work, open two browsers:

1. As the **Customer**, add bread to the cart and place the order.
2. As the **Local shop**, accept it.
3. As the **Saheli**, accept the delivery and press Delivered.
4. As the **Administrator**, watch the numbers change.

`npm run seed` resets the demo. While changing the code, run `npm run dev:api` and `npm run dev:web` in two terminals and open http://localhost:3000.

To start without demo data, skip the seed and make an administrator with `npm run admin --prefix backend -- "Your Name" you@example.com`.

## What is real and what is not

- **The demo data is made up.** That includes the people, the orders, the earnings, the ratings, the survey answers and the work shown under company names. The app says so on the administrator's page. Every total on screen is counted from the database, so it changes as you use the app.
- **No money moves.** Customers pay on delivery. The shop's monthly plan has a "pretend to pay" button, because no payment company is connected.
- **The WhatsApp chat is a written example** of an idea for later. No WhatsApp account is connected.

## How it works

```
Browser (React)  <-- JSON -->  Express server  <-->  SQLite file
frontend/src                   backend/src           backend/saheli.db
```

| File | What is in it |
|---|---|
| `backend/src/rules.js` | Every fee, payment and score rule, in one place |
| `backend/src/db/schema.js` | The tables, and the view that counts each Saheli's totals |
| `backend/src/auth.js` | Who is signed in and what their role may do |
| `backend/src/routes/` | `shop.js` for orders and products, `work.js` for factory work and deliveries, `admin.js` for the dashboard |
| `frontend/src/pages/` | One file for each page |
| `frontend/src/voice.js` | Turns "order honey" or "शहद ऑर्डर करो" into an action |

An order moves through these steps: placed, confirmed by the shop, taken by a Saheli, delivered. Factory work goes: open, being done, photo sent, approved. The server checks the current step before each move, so two Sahelis can never take the same work.

### Safety choices

- The list of Sahelis and where they live is shown to the administrator only. A factory sees the name of the Saheli who took its work, and a customer sees who is bringing the order.
- A customer's name and phone number are hidden from Sahelis until one of them accepts the delivery.
- Prices come from the database. Whatever price a browser sends is ignored.
- Photos are checked to be real images. The place, time and phone details that a phone hides inside a photo are removed before it is saved. Only the factory, the Saheli who sent the photo and the administrator can open it.
- Passwords are stored as bcrypt hashes. One that is longer than bcrypt can read is refused. Sign-in attempts are limited.

### Settings

All optional, in `backend/.env` (see `backend/.env.example`): `PORT`, `HOST`, `DB_PATH`, `UPLOAD_DIR` and `JWT_SECRET`.

## Tests

```bash
npm test
```

The server tests follow an order from the cart to the door and factory work from posting to payment, and then try to break the rules: naming your own price, taking work twice, opening someone else's photo, reading the admin page as a customer. The voice commands have their own tests in both languages.

Voice works in Chrome and Edge. The map uses OpenStreetMap, with satellite pictures from Esri and terrain from OpenTopoMap, and needs the internet. Everything else works offline.
