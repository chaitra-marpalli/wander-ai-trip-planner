# Wander — AI Trip Planner

This is my submission for the frontend internship assignment. It's a trip planner where you answer a few questions (destination, days, number of people, budget, travel style, interests, where you want to stay) through a step-by-step wizard, and it uses Gemini to generate a full itinerary for you — hotels, restaurants, attractions, a day-by-day plan, packing tips, all of it. Everything is generated live, no hardcoded/mock trip data anywhere.

**Author:** Chaitra Marpalli
**Hours spent:** ~7 hours

## What's in it

- Home page with a hero section, then a "Plan My Trip" button that opens the wizard
- 7-question wizard, one question per screen, with a progress bar and a review screen at the end before it actually generates anything
- Currency auto-detect — if you type an Indian destination the budget question switches to ₹ automatically, otherwise it's $. This is done by asking Gemini which country the destination is in (I tried a free geocoding API first but it kept getting things wrong — it thought "Goa" was "Genoa, Italy" — so I switched to just asking Gemini, which handles it correctly)
- The dashboard shows the destination, overview, best time to visit, budget, weather, currency, local language, time zone, hotels, restaurants, attractions, itinerary (expandable day cards), packing/travel tips, emergency numbers, and a button that opens the destination in Google Maps
- A real photo of the destination on the dashboard, pulled from Unsplash. If it can't find a relevant one it just shows a gradient background instead of a broken image
- My Places page — you can save attractions from a trip, mark them as visited, or remove them. This now runs through Supabase so it's not just stuck in one browser, but if Supabase isn't set up (or is down) it just quietly uses localStorage instead, same as before
- Also started logging generated trips and wizard submissions to Supabase in the background (no signup needed, it uses Supabase's anonymous auth). There's no page to actually look at that history yet, I just wanted the data being captured
- Dark mode toggle
- Handles errors properly — loading state, timeout, network failure, retry button, and if you somehow trigger two trip generations at once the older one won't overwrite the newer one

## Stack

React 19 + Vite for the frontend, plain CSS (no Tailwind, just CSS variables in one theme file), Express for the backend, Gemini API for the actual trip generation and for the currency detection, Unsplash for the hero photo. Added Supabase for saved places / trip history / search history — it falls back to localStorage automatically if it's not set up or the connection drops, so the app never actually depends on it. Theme choice is still just localStorage, didn't see a reason to move that.

## How to run it

**Backend:**
```
cd backend
npm install
cp .env.example .env
```
Then open `.env` and add your own keys:
```
GEMINI_API_KEY=...
UNSPLASH_ACCESS_KEY=...
PORT=5000
```
Gemini key: https://aistudio.google.com (free)
Unsplash key: https://unsplash.com/developers — make an app, use the Access Key

```
npm run dev
```
This runs on localhost:5000.

**Frontend:**
```
cd frontend
npm install
npm run dev
```
Runs on localhost:5173, calls the backend at localhost:5000 by default.

**Supabase (optional):** you can skip this whole section — with no `.env` here, saved places / history just quietly fall back to localStorage like they always did. If you do want it hooked up:
```
cd frontend
cp .env.example .env
```
Grab `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project (Settings → Data API) and drop them in. Then two things in the Supabase dashboard itself: paste `supabase/schema.sql` (repo root) into the SQL Editor and run it, and flip on Authentication → Providers → Anonymous. That last one matters — without it the app can't create its silent per-browser user and just falls back to localStorage anyway (which, to be fair, means it still works, it just won't be using Supabase like you wanted).

## Things worth knowing

- Gemini's free tier only gives you 20 requests a day per model. I ran into this myself while testing — the app doesn't crash, it shows a proper error with a retry button, but if you're testing a lot in one day you might hit the limit.
- The localStorage fallback isn't a sync with Supabase, it's just a fallback. So if something got saved to Supabase and then, say, your wifi drops, the next thing you save goes to localStorage instead — it won't magically show up next to the Supabase stuff. Didn't build a merge for that, felt like overkill for what this needed.
- Unsplash doesn't tell you when a photo isn't actually relevant to what you searched — it just returns its best guess even for garbage input. I tried filtering results by checking if the destination name showed up in the photo's caption/tags, but that ended up rejecting real, correct photos too (a lot of photos just aren't captioned with the place name), so I removed that check. It's a tradeoff I'm aware of, not something I missed.
- No automated tests. I tested everything manually as I built it, phase by phase, plus a couple of real browser test runs near the end to check the UI actually rendered correctly.

## Folder structure

```
frontend/src/
  components/   Navbar, Hero, TripWizard, Dashboard, etc.
  pages/        Home, MyPlaces, About, Contact
  hooks/        useTripPlanner, useDestinationCurrency
  services/     API calls to the backend, supabaseClient.js (client + anonymous auth)
  utils/        savedPlacesStorage / tripHistoryStorage / searchHistoryStorage (Supabase + localStorage fallback)
  data/         wizard option lists
  styles/       theme.css — all the colors/spacing/radius as CSS variables

backend/src/
  routes/       /api/trip, /api/location, /api/image
  controllers/  request validation
  services/     Gemini + Unsplash calls, with basic in-memory caching
  data/         the schema Gemini has to return JSON in

supabase/
  schema.sql    tables + Row Level Security policies for saved places / trip history / search history
```

The theme went through a few redesigns while I was building this (started green/teal, then a dark indigo theme, ended up on the current beige/taupe/sage one) — having all the colors as CSS variables in one file is the only reason I could change the whole look without editing every component.
