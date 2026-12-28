import assert from "node:assert/strict";
import test from "node:test";
import { describeNetwork } from "../sites/makola-desk/js/network-live.js";

test("a finished compare turn keeps the listing scout lit", () => {
  const state = describeNetwork({
    status: "Done",
    lastUser: "I need tomatoes, onions and pepper. Compare stalls near Makola.",
    lastBot: "Kojo Mensah Tomato Stall tomatoes GHS 25.00. Adwoa Grain Stall onions GHS 16.00.",
    recent: "",
    consentOpen: false,
    consentAllowed: false,
    consentDeclined: false,
  });
  assert.equal(state.agent, "listing_scout");
  assert.match(state.message, /sample prices/);
});

test("an open stall consent card lights the consent gate", () => {
  const state = describeNetwork({
    status: "Desk Host is working",
    lastUser: "Ask Ama Serwaa's stall what pepper it has today.",
    lastBot: "",
    recent: "",
    consentOpen: true,
    consentAllowed: false,
    consentDeclined: false,
  });
  assert.equal(state.agent, "consent");
});

test("a finished stall answer keeps the stall keeper lit", () => {
  const state = describeNetwork({
    status: "Done",
    lastUser: "Ask Ama Serwaa's stall what pepper it has today.",
    lastBot: "Scotch bonnet olonka 18.00. Fresh pepper olonka 12.00.",
    recent: "",
    consentOpen: false,
    consentAllowed: true,
    consentDeclined: false,
  });
  assert.equal(state.agent, "stall_keeper");
  assert.match(state.message, /stall agent answered/);
});

test("a declined stall request says nothing was sent", () => {
  const state = describeNetwork({
    status: "Done",
    lastUser: "Ask Ama Serwaa's stall what pepper it has today.",
    lastBot: "The stall was not contacted.",
    recent: "",
    consentOpen: false,
    consentAllowed: false,
    consentDeclined: true,
  });
  assert.equal(state.agent, "");
  assert.match(state.message, /declined/);
});
