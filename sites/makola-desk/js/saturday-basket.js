/**
 * Efua's Saturday basket: four goods, GHS 70.
 * Opening quotes and rebalance offers are read from each stall site's published board.
 * Sample data only.
 */

export const SATURDAY_BUDGET = 70;

export const SATURDAY_STALLS = [
  {
    key: "tilapia",
    good: "Tilapia",
    agent: "Efua's Fish Stall agent",
    origin: "http://localhost:8084",
    board: "http://localhost:8084/board.json",
    manifest: false,
  },
  {
    key: "rice",
    good: "Local rice",
    agent: "Adwoa Grain Stall agent",
    origin: "http://[::1]:8083",
    board: "http://[::1]:8083/board.json",
    manifest: true,
  },
  {
    key: "kontomire",
    good: "Kontomire",
    agent: "Abena Leaf Stall agent",
    origin: "http://[::1]:8085",
    board: "http://[::1]:8085/board.json",
    manifest: false,
  },
  {
    key: "tomatoes",
    good: "Tomatoes",
    agent: "Kojo Mensah Tomato Stall agent",
    origin: "http://[::1]:8082",
    board: "http://[::1]:8082/board.json",
    manifest: true,
  },
];

export function cedis(amount) {
  return `GHS ${Number(amount).toFixed(2)}`;
}

export function sumQuotes(lines) {
  return lines.reduce((sum, line) => sum + Number(line.priceGhs), 0);
}

export function readSaturdayOffer(board, round) {
  const quote = board && board.saturdayBasket && board.saturdayBasket[round];
  if (!quote || typeof quote.priceGhs !== "number") {
    return { ok: false, reason: "This stall board has no Saturday quote." };
  }
  return {
    ok: true,
    good: quote.good,
    vendor: quote.vendor,
    portion: quote.portion,
    priceGhs: quote.priceGhs,
    message: quote.message,
    agent: board.saturdayBasket.agent,
    stall: board.saturdayBasket.stall,
  };
}

export function basketVerdict(lines, budget = SATURDAY_BUDGET) {
  const total = sumQuotes(lines);
  return {
    total,
    totalLabel: cedis(total),
    budget,
    over: total > budget,
    under: total <= budget,
    gap: Math.abs(budget - total),
  };
}
