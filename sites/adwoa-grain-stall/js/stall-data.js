export const SAMPLE_NOTICE = "Sample stall board for this demo. These are not live Makola prices.";

export const STALL = {
  "name": "Adwoa Grain Stall",
  "area": "Makola",
  "lane": "Lane 7",
  "pickup": "Same-day pickup at the stall, sample hours 7:00 to 17:00."
};

export const LISTINGS = [
  {
    "id": "adwoa-onion",
    "good": "Onions",
    "unit": "kg",
    "priceGhs": 16,
    "price": "GHS 16.00",
    "available": true
  },
  {
    "id": "adwoa-rice",
    "good": "Local rice",
    "unit": "kg",
    "priceGhs": 22,
    "price": "GHS 22.00",
    "available": true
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
