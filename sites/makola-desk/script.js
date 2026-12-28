import { askConsent } from "./consent-gate.js";
import { LISTINGS, SAMPLE_NOTICE, normalizeGhanaPhone, publicListing } from "./js/catalog.js";
import { DeskStore } from "./js/desk-store.js";

/**
 * Makola Desk page. Buttons and the agent actions share App.page.
 */
export class App {
  static page = new DeskStore();

  static start() {
    if (typeof document === "undefined" || !document.querySelector("#need-form")) {
      return;
    }
    App.renderBoard();
    App.renderShortlist();
    App.bind();
  }

  static bind() {
    document.querySelector("#need-form").addEventListener("submit", (event) => {
      event.preventDefault();
      App.runCompare();
    });
    document.querySelector("#search-one").addEventListener("click", () => App.runSearch());
    document.querySelector("#hold-form").addEventListener("submit", (event) => {
      event.preventDefault();
      App.runHold();
    });
    document.querySelector("#ask-stall").addEventListener("click", () => App.askStall());
    document.querySelector("#agent-need")?.addEventListener("submit", (event) => {
      event.preventDefault();
      App.askAgentsToCompare();
    });
    for (const chip of document.querySelectorAll("[data-sample]")) {
      chip.addEventListener("click", () => {
        document.querySelector("#need-items").value = chip.dataset.sample;
        document.querySelector("#need-area").value = chip.dataset.area || "";
        if (chip.dataset.sample.includes(",")) {
          App.runCompare();
        } else {
          App.runSearch();
        }
      });
    }
  }

  static showError(id, message) {
    const node = document.querySelector(id);
    node.hidden = !message;
    node.textContent = message || "";
  }

  static runSearch() {
    const query = document.querySelector("#need-items").value;
    const area = document.querySelector("#need-area").value;
    const result = App.page.search(query, area);
    if (!result.ok) {
      App.showError("#need-error", result.reason);
      return;
    }
    App.showError("#need-error", "");
    App.renderSearch(result);
  }

  static runCompare() {
    const result = App.page.compare({
      items: document.querySelector("#need-items").value,
      area: document.querySelector("#need-area").value,
      budgetGhs: document.querySelector("#need-budget").value,
    });
    if (!result.ok) {
      App.showError("#need-error", result.reason);
      return;
    }
    App.showError("#need-error", "");
    App.renderCompare(result);
    document.querySelector("#results-heading")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  static renderBoard() {
    const board = document.querySelector("#board");
    board.replaceChildren();
    for (const listing of LISTINGS.map(publicListing)) {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = "";
      const title = document.createElement("h3");
      title.textContent = listing.good;
      const meta = document.createElement("p");
      meta.className = "meta";
      meta.textContent = `${listing.stallName} · ${listing.pickupArea}, ${listing.lane} · ${listing.unit}`;
      const price = document.createElement("p");
      price.className = "price";
      price.textContent = listing.available ? listing.price : "Unavailable on this sample board";
      const unit = document.createElement("span");
      unit.className = "unit";
      unit.textContent = listing.unit;
      card.append(title, meta, price, unit);
      if (!listing.available) {
        card.classList.add("unavailable");
      }
      if (listing.available) {
        const add = document.createElement("button");
        add.type = "button";
        add.textContent = "Add to shortlist";
        add.addEventListener("click", () => {
          const result = App.page.addToShortlist(listing.id, 1);
          if (!result.ok) {
            App.showError("#hold-error", result.reason);
          }
          App.renderShortlist();
        });
        card.append(add);
      }
      board.append(card);
    }
  }

  static renderSearch(result) {
    const status = document.querySelector("#results-status");
    const results = document.querySelector("#results");
    results.replaceChildren();
    if (!result.matches.length) {
      status.textContent = "No available sample listing matched.";
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = result.unavailable.length
        ? `${result.unavailable[0].good} is listed but unavailable. The desk does not invent a price.`
        : `No sample listing matches "${result.query}".`;
      results.append(empty);
      if (result.suggestions.length) {
        const note = document.createElement("p");
        note.textContent = "Nearby goods on the sample board:";
        results.append(note);
        for (const listing of result.suggestions) {
          results.append(App.listingCard(listing));
        }
      }
      return;
    }
    status.textContent = `${result.matches.length} sample listing${result.matches.length === 1 ? "" : "s"} · ${result.area}`;
    for (const listing of result.matches) {
      results.append(App.listingCard(listing));
    }
  }

  static askAgentsToCompare() {
    const items = document.querySelector("#agent-items").value.trim();
    const area = document.querySelector("#agent-area").value;
    const budget = document.querySelector("#agent-budget").value.trim();
    if (!items) {
      App.showError("#agent-need-error", "Type the goods to compare, such as tilapia, local rice, kontomire.");
      return;
    }
    const badge = document.querySelector(".ns-llmbadge")?.textContent || "";
    if (/model needed/i.test(badge) || !document.querySelector("#ns-send")) {
      App.showError("#agent-need-error", "Turn on the free public model, or add your own key, before asking the agents.");
      return;
    }
    App.showError("#agent-need-error", "");
    const areaText = area ? ` Pickup area ${area}.` : " Any pickup area.";
    const budgetText = budget ? ` Budget ${budget} cedis.` : "";
    const prompt = `Compare ${items}.${areaText}${budgetText} Use the desk calculation.`;
    const input = document.querySelector("#ns-input");
    input.value = prompt;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector("#ns-send").click();
    document.querySelector("#assistant")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  static renderCompare(result) {
    const status = document.querySelector("#results-status");
    const results = document.querySelector("#results");
    results.replaceChildren();
    App.renderAgentCompare(result);
    if (result.missing.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = `No available sample listing for: ${result.missing.join(", ")}.`;
      results.append(empty);
    }
    if (result.combined.lines.length) {
      const combined = document.createElement("article");
      combined.className = result.combined.complete ? "card best" : "card";
      const title = document.createElement("h3");
      title.textContent = result.combined.complete ? "Best sample basket across stalls" : "Partial sample basket";
      const meta = document.createElement("p");
      meta.className = "meta";
      meta.textContent = `Pickup areas: ${result.combined.pickupAreas.join(", ") || "none"}. Units stay as each stall listed them.`;
      const price = document.createElement("p");
      price.className = "price";
      price.textContent = result.combined.total;
      const lines = document.createElement("ul");
      lines.className = "lines";
      for (const line of result.combined.lines) {
        const item = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = `${line.good} · ${line.unit} · ${line.stallName}, ${line.lane}`;
        const amount = document.createElement("strong");
        amount.textContent = line.price;
        item.append(name, amount);
        lines.append(item);
      }
      combined.append(title, meta, price);
      if (result.combined.complete) {
        const basket = document.createElement("button");
        basket.type = "button";
        basket.className = "basket-action";
        basket.textContent = "Shortlist this basket";
        basket.addEventListener("click", () => {
          const saved = App.page.shortlistBasket(result.combined.lines.map((line) => line.id));
          if (!saved.ok) {
            App.showError("#need-error", saved.reason);
            return;
          }
          App.renderShortlist();
          document.querySelector("#shortlist-heading")?.scrollIntoView({ block: "start", behavior: "smooth" });
        });
        combined.append(basket);
      }
      combined.append(lines);
      if (result.budget) {
        const budgetNote = document.createElement("p");
        budgetNote.className = "meta";
        if (result.withinBudget === false) {
          budgetNote.textContent = `Above the ${result.budget} sample budget.`;
        } else if (result.withinBudget === true) {
          const left = result.budgetGhs - result.combined.totalGhs;
          budgetNote.textContent = `Within the ${result.budget} sample budget. GHS ${left.toFixed(2)} left.`;
        } else {
          budgetNote.textContent = `Sample budget ${result.budget}. This basket is incomplete, so it is not scored against the budget.`;
        }
        combined.append(budgetNote);
      }
      const calc = document.createElement("p");
      calc.className = "calc-note";
      calc.textContent = "Calculated by the desk from the sample board. The agents cannot change this total.";
      combined.append(calc);
      results.append(combined);
    }
    if (!result.baskets.length) {
      status.textContent = "No stall on the sample board can fill that need.";
      return;
    }
    status.textContent = `${result.baskets.length} stall basket${result.baskets.length === 1 ? "" : "s"} · ${result.area}`;
    const table = document.createElement("div");
    table.className = "stall-compare";
    for (const basket of result.baskets) {
      const row = document.createElement("article");
      row.className = basket.complete ? "stall-row complete" : "stall-row";
      const title = document.createElement("h3");
      title.textContent = basket.stallName;
      const meta = document.createElement("p");
      meta.className = "meta";
      const agent = basket.lines.some((line) => line.stallId && App.stallHasAgent(basket.stallId)) ? " · own agent site" : "";
      meta.textContent = `${basket.pickupArea}, ${basket.lane}${agent} · ${basket.complete ? "Can fill the list" : `Missing ${basket.missing.join(", ")}`}`;
      const price = document.createElement("p");
      price.className = "price";
      price.textContent = basket.complete ? basket.total : `${basket.total} for the goods it has`;
      row.append(title, meta, price);
      table.append(row);
    }
    results.append(table);
  }

  static stallHasAgent(stallId) {
    return ["ama-pepper", "kojo-tomato", "adwoa-grain"].includes(stallId);
  }

  static renderAgentCompare(result) {
    const panel = document.querySelector("#agent-results");
    if (!panel) {
      return;
    }
    panel.hidden = false;
    panel.replaceChildren();
    const title = document.createElement("h3");
    title.textContent = "Desk calculation";
    const note = document.createElement("p");
    note.className = "meta";
    note.textContent = "Calculated by the desk from the sample board. The agents cannot change this total.";
    panel.append(title, note);
    if (result.combined?.lines?.length) {
      const lines = document.createElement("ul");
      lines.className = "lines";
      for (const line of result.combined.lines) {
        const item = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = `${line.good} · ${line.unit} · ${line.stallName}`;
        const amount = document.createElement("strong");
        amount.textContent = line.price;
        item.append(name, amount);
        lines.append(item);
      }
      const total = document.createElement("p");
      total.className = "price";
      total.textContent = result.combined.total;
      panel.append(lines, total);
    } else {
      const empty = document.createElement("p");
      empty.textContent = result.spoken || "The desk could not calculate that list.";
      panel.append(empty);
    }
    if (result.combined?.complete) {
      const basket = document.createElement("button");
      basket.type = "button";
      basket.textContent = "Shortlist this basket";
      basket.addEventListener("click", () => {
        const saved = App.page.shortlistBasket(result.combined.lines.map((line) => line.id));
        if (!saved.ok) {
          App.showError("#agent-need-error", saved.reason);
          return;
        }
        App.renderShortlist();
      });
      panel.append(basket);
    }
    App.watchDeskCalculation(result);
  }

  static watchDeskCalculation(result) {
    const correction = document.querySelector("#desk-correction");
    const root = document.querySelector("#agent-app");
    if (!correction || !root || !result?.combined?.total) {
      return;
    }
    const check = () => {
      const status = document.querySelector("#ns-status-text")?.textContent || "";
      if (!/Done/i.test(status)) {
        return;
      }
      const reply = document.querySelector("#ns-msgs .ns-msg.bot:last-of-type")?.textContent || "";
      if (!reply || reply.includes(result.combined.total)) {
        correction.hidden = true;
        return;
      }
      if (/GHS\s*\d/.test(reply)) {
        correction.hidden = false;
        correction.textContent = `The desk calculation is ${result.combined.total}. Use that total. The chat reply did not repeat it.`;
      }
    };
    window.setTimeout(check, 400);
    window.setTimeout(check, 1600);
  }

  static listingCard(listing) {
    const card = document.createElement("article");
    card.className = "card";
    const title = document.createElement("h3");
    title.textContent = listing.good;
    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = `${listing.stallName} · ${listing.pickupArea} · ${listing.unit}`;
    const price = document.createElement("p");
    price.className = "price";
    price.textContent = listing.available === false ? "Unavailable on this sample board" : listing.price;
    const unit = document.createElement("span");
    unit.className = "unit";
    unit.textContent = listing.unit;
    card.append(title, meta, price, unit);
    if (listing.available !== false) {
      const add = document.createElement("button");
      add.type = "button";
      add.textContent = "Add to shortlist";
      add.addEventListener("click", () => {
        App.page.addToShortlist(listing.id, 1);
        App.renderShortlist();
      });
      card.append(add);
    }
    return card;
  }

  static renderShortlist() {
    const list = document.querySelector("#shortlist");
    const status = document.querySelector("#shortlist-status");
    const total = document.querySelector("#shortlist-total");
    if (!list) {
      return;
    }
    list.replaceChildren();
    const state = App.page.getState();
    if (!state.shortlist.length) {
      status.textContent = "Nothing shortlisted.";
    } else {
      status.textContent = `${state.shortlist.length} line${state.shortlist.length === 1 ? "" : "s"} · version ${state.version}`;
    }
    for (const line of state.shortlist) {
      const item = document.createElement("li");
      const text = document.createElement("span");
      text.textContent = `${line.quantity} × ${line.good} · ${line.stallName} · ${line.price}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "ghost";
      remove.textContent = "Remove";
      remove.addEventListener("click", () => {
        App.page.removeFromShortlist(line.listingId);
        App.renderShortlist();
      });
      item.append(text, remove);
      list.append(item);
    }
    total.textContent = `Total ${state.shortlistTotal}`;
  }

  static async runHold() {
    const name = document.querySelector("#shopper-name").value.trim();
    const phone = document.querySelector("#shopper-phone").value;
    if (!App.page.shortlist.length) {
      App.showError("#hold-error", "Add at least one available listing to the shortlist before a demo hold.");
      return;
    }
    if (name.length < 2 || name.length > 80) {
      App.showError("#hold-error", "Enter the shopper name, from 2 to 80 characters.");
      return;
    }
    const parsed = normalizeGhanaPhone(phone);
    if (!parsed.ok) {
      App.showError("#hold-error", parsed.reason);
      return;
    }
    App.showError("#hold-error", "");
    const answer = await askConsent({
      title: "Share this phone number for the demo hold?",
      destination: "This browser's demo hold slip only. The stall agent site is not contacted.",
      purpose: "The hold slip needs a number so the sample stall could call about pickup. Declining keeps the number off the slip.",
      payload: parsed.phone,
      allowLabel: "Share the number",
      declineLabel: "Keep the number private",
    });
    const saved = App.page.savePhone(parsed.phone, answer === "allow");
    if (!saved.ok) {
      App.showError("#hold-error", saved.reason);
      return;
    }
    const result = App.page.requestHold({
      shopperName: name,
      expectedVersion: App.page.version,
    });
    if (!result.ok) {
      App.showError("#hold-error", result.reason);
      return;
    }
    App.showError("#hold-error", "");
    const receipt = document.querySelector("#hold-receipt");
    receipt.hidden = false;
    receipt.replaceChildren();
    const slipTitle = document.createElement("strong");
    slipTitle.textContent = `Demo hold ${result.hold.id}`;
    const slipBody = document.createElement("p");
    slipBody.textContent = `${result.hold.shopperName}. Phone on the slip: ${result.hold.phoneMasked}. ${result.hold.total}. ${SAMPLE_NOTICE}`;
    receipt.append(slipTitle, slipBody);
    const phoneField = document.querySelector("#shopper-phone");
    if (phoneField) {
      phoneField.value = result.hold.phoneMasked;
    }
    App.renderShortlist();
    receipt.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  static async askStall() {
    const request = "What pepper do you have today, in which unit, and at what sample price?";
    const answer = await askConsent({
      title: "Contact Ama Serwaa Pepper Stall?",
      destination: "https://ama-pepper-stall-pastorrufus5858-5739s-projects.vercel.app",
      purpose: "The desk will read that stall's published sample board. Your name and phone number are not included.",
      payload: request,
      allowLabel: "Ask the stall",
      declineLabel: "Do not contact the stall",
    });
    const panel = document.querySelector("#stall-answer");
    panel.hidden = false;
    if (answer !== "allow") {
      App.page.recordConsult({ ok: false, declined: true, reason: "You declined. Nothing was sent to the stall site." });
      panel.textContent = "You declined. Nothing was sent to the stall site.";
      panel.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    try {
      const response = await fetch("https://ama-pepper-stall-pastorrufus5858-5739s-projects.vercel.app/board.json");
      if (!response.ok) {
        throw new Error(`The stall site answered ${response.status}.`);
      }
      const board = await response.json();
      App.page.recordConsult({ ok: true, board });
      panel.replaceChildren();
      const notice = document.createElement("p");
      notice.textContent = board.notice;
      const list = document.createElement("ul");
      for (const listing of board.listings || []) {
        const item = document.createElement("li");
        item.textContent = listing.available
          ? `${listing.good}: ${listing.unit}, ${listing.price}`
          : `${listing.good}: unavailable on this sample board`;
        list.append(item);
      }
      panel.append(notice, list);
    } catch (error) {
      App.page.recordConsult({ ok: false, reason: "The stall site could not be read." });
      panel.textContent = "The stall site could not be read. Start it on https://ama-pepper-stall-pastorrufus5858-5739s-projects.vercel.app and try again.";
    }
    panel.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

if (typeof document !== "undefined") {
  App.start();
}
