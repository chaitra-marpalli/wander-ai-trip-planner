/*
  trendingTrips.js
  ----------------
  Illustrative example itineraries for the "Trending Trips" row —
  marketing/placeholder content (like the stats section), not real
  user trips. `destinationName` drives the photo lookup (reuses the
  same getDestinationImage pipeline as everything else), it doesn't
  need to be unique per trip.
*/
export const TRENDING_TRIPS = [
  {
    id: "trip-bali-romantic",
    title: "Romantic Getaway in Bali",
    destinationName: "Bali",
    days: 5,
    travellerIcon: "👤",
    travellerLabel: "2 People",
    price: "₹45,000",
  },
  {
    id: "trip-switzerland-adventure",
    title: "Swiss Adventure",
    destinationName: "Switzerland",
    days: 7,
    travellerIcon: "👪",
    travellerLabel: "Family",
    price: "₹1,20,000",
  },
  {
    id: "trip-paris-spring",
    title: "Paris in Spring",
    destinationName: "Paris",
    days: 4,
    travellerIcon: "💑",
    travellerLabel: "Couple",
    price: "₹80,000",
  },
  {
    id: "trip-maldives-escape",
    title: "Maldives Escape",
    destinationName: "Maldives",
    days: 6,
    travellerIcon: "👤",
    travellerLabel: "2 People",
    price: "₹95,000",
  },
  {
    id: "trip-iceland-explorer",
    title: "Iceland Explorer",
    destinationName: "Iceland",
    days: 5,
    travellerIcon: "🧍",
    travellerLabel: "Solo",
    price: "₹1,10,000",
  },
  {
    id: "trip-santorini-honeymoon",
    title: "Santorini Honeymoon",
    destinationName: "Santorini",
    days: 6,
    travellerIcon: "💑",
    travellerLabel: "Couple",
    price: "₹1,35,000",
  },
];
