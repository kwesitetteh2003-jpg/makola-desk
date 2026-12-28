import { App } from "./script.js";

/**
 * Makola Desk actions. Each one wraps a method the page already uses.
 */
class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.searchAction());
    actions.register(SiteActions.compareAction());
    actions.register(SiteActions.addShortlistAction());
    actions.register(SiteActions.holdAction());
  }

  static readStateAction() {
    return {
      name: "get_desk_state",
      description: "Read the sample board, shortlist and its version, the latest demo hold, whether a phone number was consented on the page, and the stall partner link. The full phone number is never returned. Call it before answering about the board or shortlist, and again in each turn that needs it.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static searchAction() {
    return {
      name: "search_listings",
      description: "Search the sample board for one good. Pass query, and optionally area as Makola, Agbogbloshie or Kaneshie. Returns matches, unavailable listings, or an empty result. Does not invent goods. Changes the visible results.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["query"],
        properties: {
          query: { type: "string", minLength: 1, maxLength: 80, description: "The good to look for, such as tomatoes." },
          area: { type: "string", maxLength: 40, description: "Optional pickup area: Makola, Agbogbloshie or Kaneshie." },
        },
      },
      execute: (args) => {
        const result = App.page.search(args.query, args.area || "");
        if (result.ok && typeof document !== "undefined" && document.querySelector("#results")) {
          App.renderSearch(result);
        }
        return result;
      },
    };
  }

  static compareAction() {
    return {
      name: "compare_listings",
      description: "Compare sample stalls for a shopping need. Pass items as a comma-separated list, optional area, and optional budgetGhs. The desk calculates the cheapest basket, the total, and the budget check. Returns spoken, the sentence to repeat, plus ranked baskets. Does not contact another site.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["items"],
        properties: {
          items: { type: "string", minLength: 1, maxLength: 80, description: "Goods to compare, such as tomatoes, onions, pepper." },
          area: { type: "string", maxLength: 40, description: "Optional pickup area." },
          budgetGhs: { type: "number", minimum: 0, description: "Optional budget in Ghana cedis." },
        },
      },
      execute: (args) => {
        const result = App.page.compare(args);
        if (result.ok && typeof document !== "undefined" && document.querySelector("#results")) {
          App.renderCompare(result);
        }
        return result;
      },
    };
  }

  static addShortlistAction() {
    return {
      name: "add_to_shortlist",
      description: "Call only when the visitor asks. Add a quantity of one available listing id from the sample board to the visible shortlist. Returns the new version, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["listingId", "quantity"],
        properties: {
          listingId: { type: "string", minLength: 1, maxLength: 40, description: "Listing id from the sample board." },
          quantity: { type: "integer", minimum: 1, maximum: 20, description: "How many units to add." },
        },
      },
      execute: (args) => {
        const result = App.page.addToShortlist(args.listingId, args.quantity);
        if (result.ok && typeof document !== "undefined" && document.querySelector("#shortlist")) {
          App.renderShortlist();
        }
        return result;
      },
    };
  }

  static holdAction() {
    return {
      name: "request_demo_hold",
      description: "Record a demo hold for the current shortlist. First ask the visitor to enter their name, and to enter a phone number on the page and allow sharing it there. Do not ask them to type the phone number into the chat. In the turn you call it, first call website_get_desk_state and wait for its result, then pass that version as expectedVersion. The browser asks the visitor to confirm. The site refuses a missing consent, a bad name, an empty shortlist, or a stale version. The hold stays in this browser. Nothing is paid or reserved at a real stall.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["shopperName", "expectedVersion"],
        properties: {
          shopperName: { type: "string", minLength: 1, maxLength: 80, description: "The shopper name given for the demo hold." },
          expectedVersion: { type: "integer", minimum: 0, description: "The latest desk version from website_get_desk_state in this turn." },
        },
      },
      execute: (args) => {
        const result = App.page.requestHold(args);
        if (result.ok && typeof document !== "undefined") {
          const receipt = document.querySelector("#hold-receipt");
          if (receipt) {
            receipt.hidden = false;
            receipt.textContent = `Demo hold ${result.hold.id} for ${result.hold.shopperName}. Phone on the slip: ${result.hold.phoneMasked}. ${result.hold.total}.`;
          }
          App.renderShortlist();
        }
        return result;
      },
    };
  }
}

export const registerActions = SiteActions.registerActions;
