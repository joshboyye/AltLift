# AltLift

[**Open the live AltLift app**](https://altlift.vercel.app/)

AltLift helps you keep a workout going when the equipment you planned to use is taken or unavailable. Build a routine, set the equipment you have access to, and find a replacement exercise that fits the same movement pattern.

Built for CSCI 39548 at Hunter College.

## Features

- **Exercise library** — Browse exercises, see their muscle groups and equipment requirements, and save favorites.
- **Workout builder** — Create named routines, add exercises, and edit sets and reps. The workout builder stores routines in the current browser.
- **Exercise swaps** — Find alternatives that match the original movement pattern and fit your available equipment and movement preferences.
- **Accounts and training preferences** — Register or sign in, edit your profile, and save equipment and movement preferences. Signed-in users can save favorite exercises through the API.
- **Sample workout preview** — Open `/#workout-preview` to try the local workout generator. It uses exercise templates and filtering rules.

## Tech stack

| Area | Tools |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, and CSS |
| Backend | Node.js and Express |
| Database | MongoDB and Mongoose |
| Authentication | JSON Web Tokens (JWT) and bcrypt |

## Run locally

You’ll need Git, npm, Node.js 22.12 or newer, and a MongoDB database. A local MongoDB instance or a MongoDB Atlas connection works.

1. Clone the repository and install the dependencies.

   ```bash
   git clone https://github.com/joshboyye/AltLift.git
   cd AltLift
   npm --prefix server ci
   npm --prefix client ci
   ```

2. Create `server/.env` with the following variables. Replace the example values with your MongoDB connection string and a long, random JWT secret. Keep this file out of Git.

   ```dotenv
   MONGO_URI=mongodb://127.0.0.1:27017/altlift
   JWT_SECRET=replace-with-a-long-random-secret
   PORT=5000
   ```

3. Populate the exercise library in your development database.

   ```bash
   npm --prefix server run seed:exercises
   ```

4. Start the API and frontend in separate terminals. Run each command from the `AltLift` folder.

   ```bash
   # Terminal 1
   npm --prefix server run dev
   ```

   ```bash
   # Terminal 2
   npm --prefix client run dev
   ```

5. Open the URL printed by Vite, usually [http://localhost:5173](http://localhost:5173). Check [http://localhost:5000/api/health](http://localhost:5000/api/health) if you want to confirm the API is running.

The frontend uses `http://localhost:5000` as its default API address. If your API runs on a different port or host, set `VITE_API_URL` in `client/.env` to the API’s base URL, without `/api`, then restart Vite.

## Project structure

| Path | Purpose |
| --- | --- |
| `client/src/components/` | Account forms, exercise library, workout builder, and training preferences |
| `client/src/api.js` | API base URL and authentication headers |
| `server/routes/` and `server/controllers/` | Express API routes and request handlers |
| `server/models/` | Mongoose database models |
| `server/seed/` | Scripts for populating development data |
