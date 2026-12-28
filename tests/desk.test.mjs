import assert from "node:assert/strict";
import test from "node:test";
import { compareNeed, listingById, normalizeGhanaPhone, publicListing, searchListings } from "../sites/makola-desk/js/catalog.js";
import { DeskStore } from "../sites/makola-desk/js/desk-store.js";
import { stallBoard } from "../sites/ama-pepper-stall/js/stall-data.js";

test("search refuses an empty query and finds sample tomatoes", () => {
  const empty = searchListings("  ", "");
  assert.equal(empty.ok, false);
  const found = searchListings("tomatoes", "Makola");
  assert.equal(found.ok, true);
  assert.equal(found.matches.length, 1);
  assert.equal(found.matches[0].price, "GHS 25.00");
  assert.equal(found.matches[0].unit, "olonka");
  assert.equal(found.sample, true);
});

test("missing and unavailable goods are reported without invented prices", () => {
  const missing = searchListings("dragon fruit", "");
  assert.equal(missing.ok, true);
  assert.equal(missing.matches.length, 0);
  const unavailable = searchListings("garden eggs", "");
  assert.equal(unavailable.matches.length, 0);
  assert.equal(unavailable.unavailable[0].good, "Garden eggs");
});

test("compare ranks a complete Makola basket and rejects a bad budget", () => {
  const bad = compareNeed({ items: "tomatoes", budgetGhs: "nope" });
  assert.equal(bad.ok, false);
  const result = compareNeed({ items: "tomatoes, onions, pepper", area: "Makola", budgetGhs: 80 });
  assert.equal(result.ok, true);
  assert.ok(result.missing.includes("pepper") || result.baskets.some((basket) => basket.complete || basket.missing.length));
  const pepper = compareNeed({ items: "pepper", area: "Makola" });
  assert.equal(pepper.baskets[0].stallName, "Ama Serwaa Pepper Stall");
  assert.equal(pepper.baskets[0].lines[0].priceGhs, 12);
  assert.equal(result.combined.complete, true);
  assert.equal(result.combined.totalGhs, 53);
  assert.equal(result.withinBudget, true);
  assert.equal(result.calculatedBy, "desk");
  assert.match(result.spoken, /Total GHS 53\.00/);
  assert.match(result.spoken, /Fresh pepper/);
  const custom = compareNeed({ items: "tilapia, local rice, kontomire", budgetGhs: 70 });
  assert.equal(custom.combined.complete, true);
  assert.equal(custom.combined.totalGhs, 65);
  assert.equal(custom.withinBudget, true);
  assert.match(custom.spoken, /Total GHS 65\.00/);
  const partial = result.baskets.find((basket) => basket.stallName === "Ama Serwaa Pepper Stall");
  assert.equal(partial.complete, false);
  assert.equal(partial.withinBudget, null);
  const tight = compareNeed({ items: "tomatoes, onions, pepper", area: "Makola", budgetGhs: 10 });
  assert.equal(tight.baskets.find((basket) => basket.stallName === "Ama Serwaa Pepper Stall").withinBudget, false);
});

test("phone numbers are checked and holds need consent", () => {
  assert.equal(normalizeGhanaPhone("123").ok, false);
  assert.equal(normalizeGhanaPhone("0244123456").masked, "024****456");
  assert.equal(normalizeGhanaPhone("+233244123456").phone, "0244123456");

  const desk = new DeskStore();
  const refused = desk.savePhone("0244123456", false);
  assert.equal(refused.ok, false);
  assert.equal(desk.getState().phoneSaved, false);

  desk.addToShortlist("kojo-tomato", 1);
  const blocked = desk.requestHold({ shopperName: "Ama Boateng", expectedVersion: desk.version });
  assert.equal(blocked.ok, false);

  const saved = desk.savePhone("0244123456", true);
  assert.equal(saved.ok, true);
  const hold = desk.requestHold({ shopperName: "Ama Boateng", expectedVersion: desk.version });
  assert.equal(hold.ok, true);
  assert.equal(hold.hold.phoneMasked, "024****456");
  assert.equal(JSON.stringify(desk.getState()).includes("0244123456"), false);
});

test("a compared basket can be shortlisted once", () => {
  const desk = new DeskStore();
  const compared = desk.compare({ items: "tomatoes, onions, pepper", area: "Makola", budgetGhs: 80 });
  const ids = compared.combined.lines.map((line) => line.id);
  const first = desk.shortlistBasket(ids);
  assert.equal(first.ok, true);
  assert.equal(desk.shortlist.length, 3);
  assert.equal(desk.shortlistTotal(), 53);
  const again = desk.shortlistBasket(ids);
  assert.equal(again.ok, true);
  assert.equal(desk.shortlist.length, 3);
  assert.equal(desk.shortlist.every((line) => line.quantity === 1), true);
  assert.equal(desk.shortlistBasket([]).ok, false);
});

test("bad shortlist input changes nothing", () => {
  const desk = new DeskStore();
  const before = desk.version;
  assert.equal(desk.addToShortlist("missing", 1).ok, false);
  assert.equal(desk.addToShortlist("kojo-garden", 1).ok, false);
  assert.equal(desk.addToShortlist("kojo-tomato", 0).ok, false);
  assert.equal(desk.version, before);
  assert.equal(desk.shortlist.length, 0);
});

test("stall board is labeled sample data", () => {
  const board = stallBoard();
  assert.equal(board.sample, true);
  assert.match(board.notice, /Sample/);
  assert.equal(board.listings.length, 3);
});

test("unavailable listings are published without a price", () => {
  const garden = publicListing(listingById("kojo-garden"));
  assert.equal(garden.available, false);
  assert.equal(garden.price, null);
  assert.equal(garden.priceGhs, null);
  const searched = searchListings("garden eggs", "");
  assert.equal(searched.unavailable[0].price, null);
  const dried = stallBoard().listings.find((listing) => listing.id === "ama-dried");
  assert.equal(dried.available, false);
  assert.equal(Object.hasOwn(dried, "price"), false);
  assert.equal(Object.hasOwn(dried, "priceGhs"), false);
});
