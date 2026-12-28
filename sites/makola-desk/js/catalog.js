/**
 * Sample Makola listings used by the desk.
 * These records are demo data. They are not live market prices.
 */

export const SAMPLE_NOTICE = "Sample listings for this demo. They are not live Makola prices, and no stall is contacted from this board alone.";

export const PICKUP_AREAS = ["Makola", "Agbogbloshie", "Kaneshie"];

export const STALLS = [
  {
    id: "ama-pepper",
    name: "Ama Serwaa Pepper Stall",
    area: "Makola",
    lane: "Lane 4",
    agentSite: true,
    agentPage: "https://ama-pepper-stall-pastorrufus5858-5739s-projects.vercel.app/",
    agentNetwork: "https://ama-pepper-stall-pastorrufus5858-5739s-projects.vercel.app/ama_pepper_stall",
  },
  {
    id: "kojo-tomato",
    name: "Kojo Mensah Tomato Stall",
    area: "Makola",
    lane: "Lane 2",
    agentSite: true,
    agentPage: "https://kojo-tomato-stall-pastorrufus5858-5739s-projects.vercel.app/",
    agentNetwork: "https://kojo-tomato-stall-pastorrufus5858-5739s-projects.vercel.app/kojo_tomato_stall",
  },
  {
    id: "efua-fish",
    name: "Efua's Fish Stall",
    area: "Makola",
    lane: "Cold store",
    agentSite: false,
  },
  {
    id: "adwoa-grain",
    name: "Adwoa Grain Stall",
    area: "Makola",
    lane: "Lane 7",
    agentSite: true,
    agentPage: "https://adwoa-grain-stall-pastorrufus5858-5739s-projects.vercel.app/",
    agentNetwork: "https://adwoa-grain-stall-pastorrufus5858-5739s-projects.vercel.app/adwoa_grain_stall",
  },
  {
    id: "yaw-onion",
    name: "Yaw Onion Stall",
    area: "Agbogbloshie",
    lane: "Onion row",
    agentSite: false,
  },
  {
    id: "abena-leaf",
    name: "Abena Leaf Stall",
    area: "Kaneshie",
    lane: "Market gate",
    agentSite: false,
  },
];

export const LISTINGS = [
  { id: "ama-scotch", stallId: "ama-pepper", good: "Scotch bonnet pepper", aliases: ["pepper", "scotch bonnet", "kpakpo"], unit: "olonka", priceGhs: 18, available: true },
  { id: "ama-fresh", stallId: "ama-pepper", good: "Fresh pepper", aliases: ["pepper", "fresh pepper"], unit: "olonka", priceGhs: 12, available: true },
  { id: "kojo-tomato", stallId: "kojo-tomato", good: "Tomatoes", aliases: ["tomato", "tomatoes"], unit: "olonka", priceGhs: 25, available: true },
  { id: "kojo-garden", stallId: "kojo-tomato", good: "Garden eggs", aliases: ["garden egg", "garden eggs", "eggplant"], unit: "olonka", priceGhs: 15, available: false },
  { id: "efua-tilapia", stallId: "efua-fish", good: "Tilapia", aliases: ["tilapia", "fish"], unit: "piece", priceGhs: 35, available: true },
  { id: "adwoa-onion", stallId: "adwoa-grain", good: "Onions", aliases: ["onion", "onions"], unit: "kg", priceGhs: 16, available: true },
  { id: "adwoa-rice", stallId: "adwoa-grain", good: "Local rice", aliases: ["rice", "local rice"], unit: "kg", priceGhs: 22, available: true },
  { id: "yaw-onion", stallId: "yaw-onion", good: "Onions", aliases: ["onion", "onions"], unit: "kg", priceGhs: 14, available: true },
  { id: "abena-kontomire", stallId: "abena-leaf", good: "Kontomire", aliases: ["kontomire", "cocoyam leaves", "leaves"], unit: "bunch", priceGhs: 8, available: true },
];

export function stallById(stallId) {
  return STALLS.find((stall) => stall.id === stallId) || null;
}

export function listingById(listingId) {
  return LISTINGS.find((listing) => listing.id === listingId) || null;
}

export function formatCedis(amount) {
  return `GHS ${Number(amount).toFixed(2)}`;
}

export function publicListing(listing) {
  const stall = stallById(listing.stallId);
  return {
    id: listing.id,
    good: listing.good,
    unit: listing.unit,
    priceGhs: listing.available ? listing.priceGhs : null,
    price: listing.available ? formatCedis(listing.priceGhs) : null,
    available: listing.available,
    stallId: stall.id,
    stallName: stall.name,
    pickupArea: stall.area,
    lane: stall.lane,
    sample: true,
  };
}

/**
 * Search sample listings. An empty query is refused. A query with no match
 * returns an empty list and nearby goods the board actually has.
 */
export function searchListings(query, area) {
  const text = String(query || "").trim().toLowerCase();
  if (!text) {
    return { ok: false, reason: "Type what you need, such as tomatoes or pepper.", field: "query" };
  }
  if (text.length > 80) {
    return { ok: false, reason: "Keep the search under 80 characters.", field: "query" };
  }
  const areaFilter = String(area || "").trim();
  if (areaFilter && !PICKUP_AREAS.includes(areaFilter)) {
    return { ok: false, reason: "Choose Makola, Agbogbloshie, Kaneshie, or any pickup area.", field: "area" };
  }

  const matches = LISTINGS.filter((listing) => {
    const stall = stallById(listing.stallId);
    if (areaFilter && stall.area !== areaFilter) {
      return false;
    }
    const haystack = [listing.good, listing.unit, stall.name, stall.area, ...(listing.aliases || [])]
      .join(" ")
      .toLowerCase();
    return text.split(/\s+/).every((word) => haystack.includes(word));
  }).map(publicListing);

  const available = matches.filter((listing) => listing.available);
  const unavailable = matches.filter((listing) => !listing.available);
  return {
    ok: true,
    sample: true,
    notice: SAMPLE_NOTICE,
    query: text,
    area: areaFilter || "Any pickup area",
    matches: available,
    unavailable,
    suggestions: available.length ? [] : nearbyGoods(text),
  };
}

function nearbyGoods(query) {
  const words = query.split(/\s+/);
  return LISTINGS.filter((listing) => listing.available)
    .filter((listing) => words.some((word) => listing.good.toLowerCase().includes(word) || (listing.aliases || []).some((alias) => alias.includes(word))))
    .slice(0, 3)
    .map(publicListing);
}

/**
 * Compare sample stalls for a shopping need.
 * items is a list of goods. Each stall is scored only from listings on this board.
 */
export function compareNeed(input) {
  const items = normalizeItems(input && input.items);
  if (!items.ok) {
    return items;
  }
  const area = String((input && input.area) || "").trim();
  if (area && !PICKUP_AREAS.includes(area)) {
    return { ok: false, reason: "Choose Makola, Agbogbloshie, Kaneshie, or any pickup area.", field: "area" };
  }
  let budget = null;
  if (input && input.budgetGhs !== undefined && input.budgetGhs !== null && String(input.budgetGhs).trim() !== "") {
    budget = Number(input.budgetGhs);
    if (!Number.isFinite(budget) || budget <= 0) {
      return { ok: false, reason: "Enter a budget in Ghana cedis greater than zero, or leave it blank.", field: "budgetGhs" };
    }
  }

  const baskets = STALLS.map((stall) => basketForStall(stall, items.value, area)).filter(Boolean);
  baskets.sort((left, right) => {
    if (left.complete !== right.complete) {
      return left.complete ? -1 : 1;
    }
    if (area) {
      const leftNear = left.pickupArea === area ? 0 : 1;
      const rightNear = right.pickupArea === area ? 0 : 1;
      if (leftNear !== rightNear) {
        return leftNear - rightNear;
      }
    }
    return left.totalGhs - right.totalGhs;
  });

  const ranked = baskets.map((basket, index) => ({
    ...basket,
    rank: index + 1,
    withinBudget: budget === null
      ? null
      : basket.totalGhs > budget
        ? false
        : basket.complete
          ? true
          : null,
  }));

  const missing = items.value.filter((item) => !LISTINGS.some((listing) => listing.available && matchesGood(listing, item)));
  const combined = combinedBasket(items.value, area);
  const result = {
    ok: true,
    sample: true,
    notice: SAMPLE_NOTICE,
    items: items.value,
    area: area || "Any pickup area",
    budget: budget === null ? null : formatCedis(budget),
    budgetGhs: budget,
    combined,
    withinBudget: budget === null || !combined.complete ? null : combined.totalGhs <= budget,
    baskets: ranked,
    missing,
    calculatedBy: "desk",
    spoken: "",
  };
  result.spoken = spokenBasket(result);
  return result;
}

/**
 * The only basket wording the agents should repeat. Prices and the total
 * come from this comparison, not from the model.
 */
export function spokenBasket(result) {
  if (!result.combined.lines.length) {
    const missing = result.missing.length ? result.missing.join(", ") : "that list";
    return `The desk found no available sample listing for ${missing}. No price was invented.`;
  }
  const lines = result.combined.lines
    .map((line) => `${line.good}, ${line.unit}, ${line.stallName}, ${line.price}`)
    .join("; ");
  const missing = result.missing.length ? ` Missing: ${result.missing.join(", ")}.` : "";
  let budget = "";
  if (result.budget && result.withinBudget === true) {
    budget = ` Within the ${result.budget} budget.`;
  } else if (result.budget && result.withinBudget === false) {
    budget = ` Above the ${result.budget} budget.`;
  } else if (result.budget) {
    budget = ` Budget ${result.budget}. The basket is incomplete, so it is not scored against the budget.`;
  }
  return `Desk calculation from the sample board: ${lines}. Total ${result.combined.total}.${budget}${missing} Sample data, not live Makola prices.`;
}

/**
 * Build one shopping basket across stalls. Each good comes from the cheapest
 * available sample listing, preferring the requested pickup area.
 */
function combinedBasket(items, area) {
  const lines = [];
  const missing = [];
  for (const item of items) {
    const candidates = LISTINGS
      .filter((listing) => listing.available && matchesGood(listing, item))
      .map(publicListing)
      .sort((left, right) => {
        if (area) {
          const leftNear = left.pickupArea === area ? 0 : 1;
          const rightNear = right.pickupArea === area ? 0 : 1;
          if (leftNear !== rightNear) {
            return leftNear - rightNear;
          }
        }
        return left.priceGhs - right.priceGhs;
      });
    if (!candidates.length) {
      missing.push(item);
    } else {
      lines.push({ ...candidates[0], requested: item });
    }
  }
  const totalGhs = lines.reduce((sum, line) => sum + line.priceGhs, 0);
  return {
    complete: missing.length === 0 && lines.length === items.length,
    missing,
    lines,
    totalGhs,
    total: formatCedis(totalGhs),
    pickupAreas: [...new Set(lines.map((line) => line.pickupArea))],
    sample: true,
  };
}

function normalizeItems(items) {
  const list = Array.isArray(items)
    ? items
    : String(items || "").split(/,| and /i);
  const cleaned = list.map((item) => String(item).trim().toLowerCase()).filter(Boolean);
  if (!cleaned.length) {
    return { ok: false, reason: "Name at least one good to compare, such as tomatoes, onions and pepper.", field: "items" };
  }
  if (cleaned.length > 6) {
    return { ok: false, reason: "Compare up to 6 goods at a time.", field: "items" };
  }
  if (cleaned.some((item) => item.length > 40)) {
    return { ok: false, reason: "Keep each good under 40 characters.", field: "items" };
  }
  return { ok: true, value: cleaned };
}

function basketForStall(stall, items, area) {
  const lines = [];
  const missing = [];
  for (const item of items) {
    const listing = LISTINGS
      .filter((entry) => entry.stallId === stall.id && entry.available && matchesGood(entry, item))
      .sort((left, right) => left.priceGhs - right.priceGhs)[0];
    if (!listing) {
      missing.push(item);
    } else {
      lines.push(publicListing(listing));
    }
  }
  if (!lines.length) {
    return null;
  }
  const totalGhs = lines.reduce((sum, line) => sum + line.priceGhs, 0);
  return {
    stallId: stall.id,
    stallName: stall.name,
    pickupArea: stall.area,
    lane: stall.lane,
    preferredArea: !area || stall.area === area,
    complete: missing.length === 0,
    missing,
    lines,
    totalGhs,
    total: formatCedis(totalGhs),
    sample: true,
  };
}

function matchesGood(listing, item) {
  const needle = item.toLowerCase();
  if (listing.good.toLowerCase().includes(needle) || needle.includes(listing.good.toLowerCase())) {
    return true;
  }
  return (listing.aliases || []).some((alias) => alias === needle || needle.includes(alias) || alias.includes(needle));
}

/**
 * Accept a Ghana phone number in local or +233 form.
 */
export function normalizeGhanaPhone(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return { ok: false, reason: "Enter a Ghana phone number on the hold form.", field: "phone" };
  }
  const compact = raw.replace(/[\s-]/g, "");
  if (/^0\d{9}$/.test(compact)) {
    return { ok: true, phone: compact, masked: `${compact.slice(0, 3)}****${compact.slice(-3)}` };
  }
  if (/^\+233\d{9}$/.test(compact)) {
    const local = `0${compact.slice(4)}`;
    return { ok: true, phone: local, masked: `${local.slice(0, 3)}****${local.slice(-3)}` };
  }
  return { ok: false, reason: "Use a Ghana number such as 0244123456 or +233244123456.", field: "phone" };
}
