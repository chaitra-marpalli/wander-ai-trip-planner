/*
  destinations.js
  ---------------
  The fixed set of marketing destinations shown on the Home page (hero
  carousel + the two horizontal scroll rows). Real photos are NOT
  stored here — each consumer fetches one at render time via
  `getDestinationImage(name)` (see services/imageService.js), the same
  Unsplash-backed pipeline the Dashboard already uses, complete with
  its own graceful "no image" fallback.
*/
export const DESTINATIONS = [
  {
    id: "santorini",
    name: "Santorini",
    country: "Greece",
    tagline: "Whitewashed cliffs, endless sunsets",
    tags: "Romance • Views • Islands",
    rating: 4.9,
  },
  {
    id: "maldives",
    name: "Maldives",
    country: "Maldives",
    tagline: "Overwater villas, turquoise lagoons",
    tags: "Beaches • Luxury • Relax",
    rating: 4.9,
  },
  {
    id: "bali",
    name: "Bali",
    country: "Indonesia",
    tagline: "Temples, rice terraces, soulful beaches",
    tags: "Beaches • Culture • Nature",
    rating: 4.8,
  },
  {
    id: "paris",
    name: "Paris",
    country: "France",
    tagline: "Romance, art, and timeless charm",
    tags: "Romance • Art • Culture",
    rating: 4.8,
  },
  {
    id: "switzerland",
    name: "Switzerland",
    country: "Switzerland",
    tagline: "Alpine peaks and lakeside villages",
    tags: "Mountains • Lakes • Adventure",
    rating: 4.9,
  },
  {
    id: "dubai",
    name: "Dubai",
    country: "UAE",
    tagline: "Skyscrapers, desert luxury, endless nights",
    tags: "Luxury • City • Nightlife",
    rating: 4.7,
  },
  {
    id: "goa",
    name: "Goa",
    country: "India",
    tagline: "Golden beaches and laid-back vibes",
    tags: "Beaches • Nightlife • Food",
    rating: 4.6,
  },
  {
    id: "kyoto",
    name: "Kyoto",
    country: "Japan",
    tagline: "Ancient temples, cherry blossoms",
    tags: "Culture • History • Nature",
    rating: 4.8,
  },
  {
    id: "iceland",
    name: "Iceland",
    country: "Iceland",
    tagline: "Glaciers, geysers, northern lights",
    tags: "Nature • Adventure • Aurora",
    rating: 4.9,
  },
  {
    id: "cappadocia",
    name: "Cappadocia",
    country: "Turkey",
    tagline: "Fairy chimneys and hot air balloons",
    tags: "Adventure • Views • History",
    rating: 4.8,
  },
  {
    id: "tokyo",
    name: "Tokyo",
    country: "Japan",
    tagline: "Neon streets meet ancient tradition",
    tags: "City • Food • Culture",
    rating: 4.7,
  },
  {
    id: "rome",
    name: "Rome",
    country: "Italy",
    tagline: "Empires, espresso, and eternal streets",
    tags: "History • Food • Culture",
    rating: 4.7,
  },
];
