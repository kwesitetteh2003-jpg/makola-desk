# Consent gate

A small browser module that asks before a page shares something.

```js
import { askConsent } from "./consent-gate.js";

const answer = await askConsent({
  title: "Share this phone number?",
  destination: "Ama Serwaa Pepper Stall, for this demo hold only",
  purpose: "The stall would see the number on the hold slip in this browser.",
  payload: "0244123456",
  allowLabel: "Share the number",
  declineLabel: "Keep the number private",
});
```

`askConsent` resolves to `"allow"` or `"decline"`. Escape, the dialog close event, and the decline button all refuse. The module sends nothing itself. The caller decides what to do after the answer.

Makola Desk uses it before a phone number is attached to a demo hold, and before the walkthrough reads Ama Serwaa's published stall board. The agent chat uses the runtime's own consent card before it contacts that stall's agent network.
