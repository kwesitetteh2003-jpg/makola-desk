export const SAMPLE_NOTICE = "Sample stall board for this demo. These are not live Makola prices.";

export const STALL = {
  "name": "Kojo Mensah Tomato Stall",
  "area": "Makola",
  "lane": "Lane 2",
  "pickup": "Same-day pickup at the stall, sample hours 7:00 to 17:00."
};

export const LISTINGS = [
  {
    "id": "kojo-tomato",
    "good": "Tomatoes",
    "unit": "olonka",
    "priceGhs": 25,
    "price": "GHS 25.00",
    "available": true
  },
  {
    "id": "kojo-garden",
    "good": "Garden eggs",
    "unit": "olonka",
    "available": false
  }
];

export function stallBoard() {
  return {
    sample: true,
    notice: SAMPLE_NOTICE,
    stall: { ...STALL },
    listings: LISTINGS.map((listing) => ({ ...listing })),
  };
}
