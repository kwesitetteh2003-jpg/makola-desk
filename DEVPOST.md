# Makola Desk

Draft Devpost write-up for review. This is not a submission. The entrant should edit it in their own words before posting.

## Project name

Makola Desk

## Short description

A browser agent desk for one Accra shopper. It compares sample Makola stall listings by good, unit, cedi price, and pickup area. Ama Serwaa Pepper Stall publishes its own agent site, and Makola Desk asks that site only after the shopper agrees. A phone number is used for a demo hold only after a separate consent step.

## The problem

Efua is cooking jollof for six. She needs tomatoes, onions, and pepper, pickup near Makola, within GHS 80. Walking stall to stall, the units do not line up: one stall prices tomatoes by the olonka, another prices onions by the kilogram. One stall usually cannot fill the list. A useful answer has to compare several stalls, keep the units attached to the prices, and stop before another stall is contacted or a phone number is shared.

This demo uses sample listings. They are not live Makola prices. No shopper interviews or market survey are claimed.

## What it does

- The desk host talks to the shopper, keeps a shortlist, and asks before a demo hold.
- The listing scout searches and compares the sample board. It cannot contact another site and it cannot see a phone number.
- The desk calculates the cheapest sample basket, the total, and the budget check. The agents repeat that calculation.
- A consent card appears before Makola Desk asks a stall's own agent site. Ama Serwaa Pepper Stall, Kojo Mensah Tomato Stall, and Adwoa Grain Stall each publish their own agent. The request names the goods. It does not include a name or a phone number.
- The stall keeper answers from that stall's own sample board.
- A labeled walkthrough can compare the same sample board with no model. It is not an AI model.
- Judges can try a free public model with no key, or connect their own key. Messages and the page data the assistant reads go to that free service.

## Why separate agents

A single chat that can search the board, call another site, and take a phone number would mix three different permissions. Makola Desk splits them:

- The listing scout only reads the sample board.
- The stall keeper only knows its own stall.
- The desk host is the only agent that talks to the shopper, and it still has to wait for consent before the other site is asked or a phone number is used.

## How it uses the open agentic web spec

Makola Desk publishes `agent-manifest.json` and a resolved `makola_desk.network.json`. The browser runtime runs that network in the page. The network calls the site's own actions for search, compare, shortlist, and demo hold. Ama Serwaa Pepper Stall publishes a second network, `ama_pepper_stall`. Makola Desk loads that network only after the visitor allows the named request. Other agent sites can call the published reads through the bridge.

## Built with

HTML, CSS, JavaScript, the challenge browser runtime, and the Neuro SAN network format. No paid service is required to open the sites.

## Try it

Local checkout:

```shell
node scripts/serve.mjs
```

- Makola Desk: http://127.0.0.1:8080/
- Ama Serwaa Pepper Stall: http://localhost:8081/

A public URL is still required before a Devpost submission. This draft does not include one.

1. Press **Try the free public model**.
2. Enter a shopping list such as `tilapia, local rice, kontomire` and a budget of 70, then **Ask the agents to compare**. The desk calculation for that sample list is GHS 65.00.
3. Ask Kojo Mensah's stall agent, decline once, then allow. Confirm that no phone number is sent.
4. Open a stall site and check that stall's own sample board.
5. Shortlist the basket, enter a name and `0244123456`, review the demo hold, decline once, then allow. The slip shows `024****456`.

## Challenges

The free public model can answer with no key. A full agent turn still takes several model calls, and the service can be unavailable. The basket total is calculated by the desk, so the comparison on the page does not depend on the model adding the prices. An in-browser model was tried and was not reliable enough for a full agent turn, so it is not offered.

## What's next

Host both sites on public HTTPS origins, replace the local partner URL, and rebuild the networks. Then the entrant can record the demo in their own voice.

## Community piece

`components/consent-gate/` is a small browser module that asks before a page shares something. It sends nothing itself. The caller decides what to do after allow or decline.
