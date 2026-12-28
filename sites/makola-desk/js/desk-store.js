import {
  LISTINGS,
  PICKUP_AREAS,
  SAMPLE_NOTICE,
  STALLS,
  compareNeed,
  formatCedis,
  listingById,
  normalizeGhanaPhone,
  publicListing,
  searchListings,
  stallById,
} from "./catalog.js";

/**
 * Page state for Makola Desk. The buttons and the agent actions call these methods.
 */
export class DeskStore {
  constructor() {
    this.version = 1;
    this.shortlist = [];
    this.lastSearch = null;
    this.lastCompare = null;
    this.lastHold = null;
    this.phoneConsent = false;
    this.stallConsult = null;
    this.holdPhone = null;
    this.restoreShortlist();
  }

  /**
   * Keep the shortlist in this tab if the shopper opens the stall site and comes back.
   * The phone number is not written here.
   */
  restoreShortlist() {
    if (typeof sessionStorage === "undefined") {
      return;
    }
    try {
      const saved = JSON.parse(sessionStorage.getItem("makola-desk-shortlist") || "[]");
      if (!Array.isArray(saved)) {
        return;
      }
      for (const line of saved) {
        const listing = listingById(line.listingId);
        const quantity = Number(line.quantity);
        if (listing?.available && Number.isInteger(quantity) && quantity >= 1 && quantity <= 20) {
          this.addToShortlist(listing.id, quantity);
        }
      }
    } catch {
      sessionStorage.removeItem("makola-desk-shortlist");
    }
  }

  saveShortlist() {
    if (typeof sessionStorage === "undefined") {
      return;
    }
    sessionStorage.setItem("makola-desk-shortlist", JSON.stringify(this.shortlist.map((line) => ({
      listingId: line.listingId,
      quantity: line.quantity,
    }))));
  }

  bump() {
    this.version += 1;
  }

  getState() {
    return {
      sample: true,
      notice: SAMPLE_NOTICE,
      version: this.version,
      pickupAreas: PICKUP_AREAS.slice(),
      stalls: STALLS.map((stall) => ({ ...stall })),
      listings: LISTINGS.map(publicListing),
      shortlist: this.shortlist.map((line) => ({ ...line })),
      shortlistTotal: formatCedis(this.shortlistTotal()),
      lastSearch: this.lastSearch,
      lastCompare: this.lastCompare,
      lastHold: this.publicHold(),
      stallConsult: this.stallConsult,
      phoneSaved: Boolean(this.holdPhone),
      phoneMasked: this.holdPhone ? this.holdPhone.masked : null,
      phoneConsent: this.phoneConsent,
      partner: {
        name: "Ama Serwaa Pepper Stall",
        page: DeskStore.partnerPage(),
        network: DeskStore.partnerNetwork(),
        ask: "What pepper do you have today, in which unit, and at what sample price?",
      },
      partners: STALLS.filter((stall) => stall.agentSite).map((stall) => ({
        name: stall.name,
        page: stall.agentPage,
        network: stall.agentNetwork,
      })),
      cannot: [
        "take payment or mobile money",
        "deliver outside a pickup",
        "promise live stall stock",
        "share a phone number without consent",
      ],
    };
  }

  static partnerPage() {
    return "https://ama-pepper-stall-pastorrufus5858-5739s-projects.vercel.app/";
  }

  static partnerNetwork() {
    return "https://ama-pepper-stall-pastorrufus5858-5739s-projects.vercel.app/ama_pepper_stall";
  }

  search(query, area) {
    const result = searchListings(query, area);
    if (!result.ok) {
      return result;
    }
    this.lastSearch = result;
    this.bump();
    return result;
  }

  compare(input) {
    const result = compareNeed(input);
    if (!result.ok) {
      return result;
    }
    this.lastCompare = result;
    this.bump();
    return result;
  }

  addToShortlist(listingId, quantity) {
    const listing = listingById(listingId);
    if (!listing) {
      return { ok: false, reason: "That listing is not on the sample board.", field: "listingId" };
    }
    if (!listing.available) {
      return { ok: false, reason: `${listing.good} is on the sample board but marked unavailable.`, field: "listingId" };
    }
    const count = Number(quantity);
    if (!Number.isInteger(count) || count < 1 || count > 20) {
      return { ok: false, reason: "Choose a whole quantity from 1 to 20.", field: "quantity" };
    }
    const existing = this.shortlist.find((line) => line.listingId === listingId);
    if (existing) {
      existing.quantity += count;
      if (existing.quantity > 20) {
        existing.quantity -= count;
        return { ok: false, reason: "A shortlist line can hold at most 20.", field: "quantity" };
      }
    } else {
      const stall = stallById(listing.stallId);
      this.shortlist.push({
        listingId: listing.id,
        good: listing.good,
        unit: listing.unit,
        quantity: count,
        priceGhs: listing.priceGhs,
        price: formatCedis(listing.priceGhs),
        stallName: stall.name,
        pickupArea: stall.area,
      });
    }
    this.bump();
    this.saveShortlist();
    return { ok: true, version: this.version, shortlist: this.getState().shortlist, total: formatCedis(this.shortlistTotal()) };
  }

  /**
   * Put the compared sample basket on the shortlist, one of each listing.
   * A listing already on the shortlist stays at quantity 1.
   */
  shortlistBasket(listingIds) {
    const ids = Array.isArray(listingIds) ? listingIds : [];
    if (!ids.length) {
      return { ok: false, reason: "Compare a list before shortlisting a basket.", field: "listingIds" };
    }
    for (const listingId of ids) {
      const listing = listingById(listingId);
      if (!listing || !listing.available) {
        return { ok: false, reason: "That basket includes a listing that is not available on the sample board.", field: "listingIds" };
      }
    }
    for (const listingId of ids) {
      const existing = this.shortlist.find((line) => line.listingId === listingId);
      if (!existing) {
        const added = this.addToShortlist(listingId, 1);
        if (!added.ok) {
          return added;
        }
      }
    }
    return { ok: true, version: this.version, shortlist: this.getState().shortlist, total: formatCedis(this.shortlistTotal()) };
  }

  removeFromShortlist(listingId) {
    const before = this.shortlist.length;
    this.shortlist = this.shortlist.filter((line) => line.listingId !== listingId);
    if (this.shortlist.length === before) {
      return { ok: false, reason: "That listing is not on the shortlist.", field: "listingId" };
    }
    this.bump();
    this.saveShortlist();
    return { ok: true, version: this.version, shortlist: this.getState().shortlist };
  }

  shortlistTotal() {
    return this.shortlist.reduce((sum, line) => sum + line.priceGhs * line.quantity, 0);
  }

  /**
   * Save a phone number only after the page has recorded consent.
   * The number stays in this tab. It is not part of a partner request.
   */
  savePhone(phone, consented) {
    if (!consented) {
      this.phoneConsent = false;
      return { ok: false, reason: "The phone number was not shared. Consent was refused.", field: "consent" };
    }
    const parsed = normalizeGhanaPhone(phone);
    if (!parsed.ok) {
      return parsed;
    }
    this.holdPhone = parsed;
    this.phoneConsent = true;
    this.bump();
    return { ok: true, masked: parsed.masked };
  }

  checkHold(args) {
    if (!this.shortlist.length) {
      return { ok: false, reason: "Add at least one available listing to the shortlist before a demo hold.", field: "shortlist" };
    }
    if (Number(args.expectedVersion) !== this.version) {
      return { ok: false, reason: "The shortlist changed. Review it and try the hold again.", field: "expectedVersion" };
    }
    const name = String(args.shopperName || "").trim();
    if (name.length < 2 || name.length > 80) {
      return { ok: false, reason: "Enter the shopper name, from 2 to 80 characters.", field: "shopperName" };
    }
    if (!this.phoneConsent || !this.holdPhone) {
      return { ok: false, reason: "Enter a phone number on the page and allow sharing it for this demo hold.", field: "phone" };
    }
    return {
      ok: true,
      shopperName: name,
      phoneMasked: this.holdPhone.masked,
      lines: this.shortlist.map((line) => ({ ...line })),
      total: formatCedis(this.shortlistTotal()),
      version: this.version,
    };
  }

  requestHold(args) {
    const check = this.checkHold(args);
    if (!check.ok) {
      return check;
    }
    this.lastHold = {
      id: `MD-${String(1000 + this.version)}`,
      shopperName: check.shopperName,
      phoneMasked: check.phoneMasked,
      lines: check.lines,
      total: check.total,
      status: "demo hold recorded in this browser",
      sample: true,
    };
    this.bump();
    return { ok: true, hold: this.publicHold() };
  }

  publicHold() {
    if (!this.lastHold) {
      return null;
    }
    return {
      id: this.lastHold.id,
      shopperName: this.lastHold.shopperName,
      phoneMasked: this.lastHold.phoneMasked,
      lines: this.lastHold.lines.map((line) => ({ ...line })),
      total: this.lastHold.total,
      status: this.lastHold.status,
      sample: true,
    };
  }

  recordConsult(result) {
    this.stallConsult = result;
    this.bump();
    return result;
  }
}
