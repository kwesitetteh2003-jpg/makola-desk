export const SAMPLE_NOTICE = "Sample stall board for this demo. These are not live Makola prices.";

export const STALL = {
  name: "Ama Serwaa Pepper Stall",
  area: "Makola",
  lane: "Lane 4",
  pickup: "Same-day pickup at the stall, sample hours 7:00 to 17:00.",
};

export const LISTINGS = [
  { id: "ama-scotch", good: "Scotch bonnet pepper", unit: "olonka", priceGhs: 18, price: "GHS 18.00", available: true },
  { id: "ama-fresh", good: "Fresh pepper", unit: "olonka", priceGhs: 12, price: "GHS 12.00", available: true },
  { id: "ama-dried", good: "Dried pepper", unit: "olonka", available: false },
];

export function stallBoard() {
  return {
    sample: true,
    notice: SAMPLE_NOTICE,
    stall: { ...STALL },
    listings: LISTINGS.map((listing) => ({ ...listing })),
  };
}
