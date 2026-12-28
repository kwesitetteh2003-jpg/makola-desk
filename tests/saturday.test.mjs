import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { basketVerdict, readSaturdayOffer } from "../sites/makola-desk/js/saturday-basket.js";

async function board(site) {
  return JSON.parse(await readFile(new URL(`../sites/${site}/board.json`, import.meta.url), "utf8"));
}

test("Saturday opening quotes from four stall boards land over GHS 70", async () => {
  const sites = ["efua-fish-stall", "adwoa-grain-stall", "abena-leaf-stall", "kojo-tomato-stall"];
  const opening = [];
  for (const site of sites) {
    const offer = readSaturdayOffer(await board(site), "opening");
    assert.equal(offer.ok, true, site);
    opening.push(offer);
  }
  assert.deepEqual(opening.map((offer) => offer.good), ["Tilapia", "Local rice", "Kontomire", "Tomatoes"]);
  const verdict = basketVerdict(opening);
  assert.equal(verdict.total, 80);
  assert.equal(verdict.over, true);
});

test("Saturday rebalance keeps all four items and lands under GHS 70", async () => {
  const sites = ["efua-fish-stall", "adwoa-grain-stall", "abena-leaf-stall", "kojo-tomato-stall"];
  const finalLines = [];
  for (const site of sites) {
    const offer = readSaturdayOffer(await board(site), "rebalance");
    assert.equal(offer.ok, true, site);
    finalLines.push(offer);
  }
  assert.equal(finalLines.length, 4);
  const verdict = basketVerdict(finalLines);
  assert.equal(verdict.total, 68);
  assert.equal(verdict.under, true);
  assert.equal(finalLines.find((line) => line.good === "Tomatoes").vendor, "Kojo Mensah Tomato Stall");
  assert.equal(finalLines.find((line) => line.good === "Tilapia").vendor, "Makola cold-store counter");
});
