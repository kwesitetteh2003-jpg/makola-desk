import {
  SATURDAY_BUDGET,
  SATURDAY_STALLS,
  basketVerdict,
  cedis,
  readSaturdayOffer,
} from "./saturday-basket.js";

const trace = [];
const started = performance.now();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function logTrace(entry) {
  trace.push({
    t: ((performance.now() - started) / 1000).toFixed(2),
    ...entry,
  });
  renderTrace();
}

function renderTrace() {
  const list = document.querySelector("#inspector-trace");
  if (!list) return;
  list.replaceChildren();
  for (const entry of trace) {
    const item = document.createElement("li");
    const time = document.createElement("span");
    time.className = "trace-time";
    time.textContent = `+${entry.t}s`;
    const body = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = entry.title;
    const detail = document.createElement("p");
    detail.textContent = entry.detail;
    body.append(title, detail);
    item.append(time, body);
    list.append(item);
  }
  list.scrollTop = list.scrollHeight;
}

function cardFor(good) {
  return document.querySelector(`.quote-card[data-good="${good}"]`);
}

function paintCard(offer, state) {
  const card = cardFor(offer.good);
  if (!card) return;
  card.classList.remove("is-waiting", "is-quoted", "is-over", "is-final");
  card.classList.add(state);
  card.querySelector("h3").textContent = offer.vendor;
  card.querySelector(".quote-portion").textContent = offer.portion;
  card.querySelector(".quote-price").textContent = cedis(offer.priceGhs);
}

function setStatus(text) {
  document.querySelector("#basket-status").textContent = text;
}

function showTotal(kicker, verdict, note, tone) {
  const box = document.querySelector("#basket-total");
  box.hidden = false;
  box.dataset.tone = tone;
  document.querySelector("#total-kicker").textContent = kicker;
  document.querySelector("#total-figure").textContent = verdict.totalLabel;
  document.querySelector("#total-note").textContent = note;
}

async function fetchJson(url, label) {
  const t0 = performance.now();
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  const ms = Math.round(performance.now() - t0);
  if (!response.ok) {
    throw new Error(`${label} answered ${response.status}`);
  }
  const data = await response.json();
  return { data, ms, status: response.status };
}

async function discover(stall) {
  const manifestUrl = `${stall.origin}/agent-manifest.json`;
  if (!stall.manifest) {
    logTrace({
      title: `Desk → ${stall.agent}`,
      detail: `GET ${stall.board} · published sample board`,
    });
    return;
  }
  try {
    const { data, ms, status } = await fetchJson(manifestUrl, stall.agent);
    const network = data.networks?.[0]?.name || "published board";
    logTrace({
      title: `Desk → ${stall.agent}`,
      detail: `GET ${manifestUrl} · ${status} · ${ms} ms · network ${network}`,
    });
  } catch (error) {
    logTrace({
      title: `Desk → ${stall.agent}`,
      detail: `GET ${stall.board} · published sample board (no separate manifest)`,
    });
  }
}

async function quoteRound(stall, round) {
  const url = round === "rebalance" ? `${stall.board}?round=rebalance` : stall.board;
  const { data, ms, status } = await fetchJson(url, stall.agent);
  const offer = readSaturdayOffer(data, round);
  if (!offer.ok) {
    throw new Error(offer.reason);
  }
  logTrace({
    title: round === "opening" ? `${stall.agent} → Desk` : `${stall.agent} → Desk · rebalance`,
    detail: `GET ${url} · ${status} · ${ms} ms · ${offer.message}`,
  });
  return offer;
}

function renderFinal(opening, finalLines, openingVerdict, finalVerdict) {
  const panel = document.querySelector("#final-basket");
  panel.hidden = false;
  document.querySelector("#final-total").textContent = finalVerdict.totalLabel;
  const saved = openingVerdict.total - finalVerdict.total;
  const left = SATURDAY_BUDGET - finalVerdict.total;
  document.querySelector("#final-stats").replaceChildren();
  const stats = [
    ["Opening quotes", openingVerdict.totalLabel],
    ["Confirmed basket", finalVerdict.totalLabel],
    ["Saved by rebalance", cedis(saved)],
    ["Left of GHS 70", cedis(left)],
  ];
  for (const [label, value] of stats) {
    const stat = document.createElement("div");
    stat.className = "stat";
    const k = document.createElement("span");
    k.textContent = label;
    const v = document.createElement("strong");
    v.textContent = value;
    stat.append(k, v);
    document.querySelector("#final-stats").append(stat);
  }
  const body = document.querySelector("#breakdown tbody");
  body.replaceChildren();
  for (const line of finalLines) {
    const before = opening.find((item) => item.good === line.good);
    const row = document.createElement("tr");
    const change = before && (before.vendor !== line.vendor || before.portion !== line.portion)
      ? `Was ${before.vendor}, ${before.portion}, ${cedis(before.priceGhs)}`
      : "";
    row.innerHTML = "";
    const item = document.createElement("td");
    item.textContent = line.good;
    const stall = document.createElement("td");
    stall.textContent = line.vendor;
    if (change) {
      const note = document.createElement("small");
      note.textContent = change;
      stall.append(note);
    }
    const portion = document.createElement("td");
    portion.textContent = line.portion;
    const price = document.createElement("td");
    price.textContent = cedis(line.priceGhs);
    row.append(item, stall, portion, price);
    body.append(row);
  }
}

let running = false;

async function runSaturday() {
  if (running) return;
  running = true;
  const button = document.querySelector("#start-saturday");
  button.disabled = true;
  trace.length = 0;
  document.querySelector("#final-basket").hidden = true;
  document.querySelector("#rebalance-note").hidden = true;
  document.querySelector("#basket-total").hidden = true;
  for (const stall of SATURDAY_STALLS) {
    const card = cardFor(stall.good);
    card.className = "quote-card is-waiting";
    card.querySelector("h3").textContent = "Asking the stall…";
    card.querySelector(".quote-portion").textContent = stall.agent;
    card.querySelector(".quote-price").textContent = "—";
  }

  setStatus("Efua's Saturday basket loaded: tilapia, local rice, kontomire, and tomatoes. Budget GHS 70.");
  logTrace({
    title: "Shopper → Desk",
    detail: "Saturday basket: tilapia, local rice, kontomire, tomatoes. Budget GHS 70.00. Keep all 4 items.",
  });
  await sleep(1800);

  setStatus("Asking each stall agent for its opening quote…");
  const opening = [];
  for (const stall of SATURDAY_STALLS) {
    await discover(stall);
    const offer = await quoteRound(stall, "opening");
    opening.push(offer);
    paintCard(offer, "is-quoted");
    const partial = basketVerdict(opening);
    setStatus(`${offer.agent} quoted ${offer.good}: ${offer.portion}, ${cedis(offer.priceGhs)}.`);
    if (opening.length === SATURDAY_STALLS.length) {
      showTotal(
        "Opening quotes",
        partial,
        `${cedis(partial.total - SATURDAY_BUDGET)} over the GHS 70 budget.`,
        "over",
      );
    }
    await sleep(2500);
  }

  const openingVerdict = basketVerdict(opening);
  for (const offer of opening) paintCard(offer, "is-over");
  setStatus(`Opening quotes total ${openingVerdict.totalLabel}, over the GHS 70 budget. Asking the stalls to rebalance.`);
  logTrace({
    title: "Desk · budget check",
    detail: `Opening total ${openingVerdict.totalLabel} is ${cedis(openingVerdict.total - SATURDAY_BUDGET)} over GHS 70.00. Start rebalance. Do not drop an item.`,
  });
  const note = document.querySelector("#rebalance-note");
  note.hidden = false;
  note.textContent = "Over budget. The desk asks each stall agent for a counteroffer so all 4 items can stay.";
  await sleep(2800);

  setStatus("Rebalancing across the stall agents, including Kojo Mensah Tomato Stall…");
  const finalLines = [];
  for (const stall of SATURDAY_STALLS) {
    logTrace({
      title: `Desk → ${stall.agent} · rebalance`,
      detail: `Ask for a counteroffer on ${stall.good}. Basket is ${openingVerdict.totalLabel} against GHS 70.00. Keep the item.`,
    });
    const offer = await quoteRound(stall, "rebalance");
    finalLines.push(offer);
    paintCard(offer, "is-final");
    setStatus(`${offer.agent}: ${offer.message}`);
    await sleep(2300);
  }

  const finalVerdict = basketVerdict(finalLines);
  showTotal(
    "Confirmed basket",
    finalVerdict,
    `Under the GHS 70 budget. ${cedis(SATURDAY_BUDGET - finalVerdict.total)} left. Saved ${cedis(openingVerdict.total - finalVerdict.total)}.`,
    "under",
  );
  note.hidden = true;
  renderFinal(opening, finalLines, openingVerdict, finalVerdict);
  setStatus(`Confirmed basket ${finalVerdict.totalLabel}. All 4 items stay, under GHS 70.`);
  logTrace({
    title: "Desk · confirmed",
    detail: `Final basket ${finalVerdict.totalLabel}, under GHS 70.00. All 4 items kept. Saved ${cedis(openingVerdict.total - finalVerdict.total)} from the opening quotes.`,
  });
  button.disabled = false;
  button.textContent = "Price the Saturday basket again";
  running = false;
  window.__saturdayDone = { opening: openingVerdict.total, final: finalVerdict.total, items: finalLines.length };
}

function setInspector(open) {
  const drawer = document.querySelector("#agent-inspector");
  const toggle = document.querySelector("#inspector-toggle");
  drawer.hidden = !open;
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  document.body.classList.toggle("inspector-open", open);
  if (open) {
    renderTrace();
    const list = document.querySelector("#inspector-trace");
    if (list) list.scrollTop = list.scrollHeight;
    document.querySelector("#saturday")?.scrollIntoView({ block: "start" });
  } else {
    document.querySelector("#final-basket")?.scrollIntoView({ block: "end" });
  }
}

function bind() {
  document.querySelector("#start-saturday")?.addEventListener("click", () => {
    runSaturday().catch((error) => {
      running = false;
      document.querySelector("#start-saturday").disabled = false;
      setStatus(error.message || "A stall site could not be reached.");
    });
  });
  document.querySelector("#inspector-toggle")?.addEventListener("click", () => {
    const open = document.querySelector("#agent-inspector").hidden;
    setInspector(open);
  });
  document.querySelector("#inspector-close")?.addEventListener("click", () => setInspector(false));
}

if (typeof document !== "undefined") {
  bind();
}
