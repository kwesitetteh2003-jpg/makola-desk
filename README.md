# Makola Desk

**Live Demo:** https://makola-desk-pastorrufus5858-5739s-projects.vercel.app/  
**Demo Video:** _[YouTube link — to be added before Devpost submission]_  
**Hackathon:** [Cognizant Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/)

Efua is a shopper in Accra cooking for the weekend pot: tilapia, local rice, kontomire, and tomatoes on a **GHS 70** budget. Each Makola stall publishes its own independent agentic web site. Makola Desk's **Desk Host** and **Listing Scout** query those stall sites, total the opening quotes, and when the basket lands over budget, negotiate rebalanced portions across stalls so every item stays in the basket — with explicit visitor consent before calling external partner stalls or recording a demo hold.

## Live Open Agentic Web Network

- **Main Desk:** https://makola-desk-pastorrufus5858-5739s-projects.vercel.app/
- **Partner Agent Stall Sites (cross-origin `agent-manifest.json` + `.network.json`):**
  - Ama Serwaa Pepper Stall: https://ama-pepper-stall-pastorrufus5858-5739s-projects.vercel.app/
  - Kojo Mensah Tomato Stall: https://kojo-tomato-stall-pastorrufus5858-5739s-projects.vercel.app/
  - Adwoa Grain Stall: https://adwoa-grain-stall-pastorrufus5858-5739s-projects.vercel.app/
- **Public Sample Stall Boards:**
  - Efua's Fish Stall: https://efua-fish-stall-pastorrufus5858-5739s-projects.vercel.app/board.json
  - Abena Leaf Stall: https://abena-leaf-stall-pastorrufus5858-5739s-projects.vercel.app/board.json

## Quick Verification for Judges

1. Open the [live demo](https://makola-desk-pastorrufus5858-5739s-projects.vercel.app/) and click **Price Efua's Saturday basket** to watch the four stall quotes arrive, detect the over-budget total, and rebalance under GHS 70.
2. Click **Agent inspector** in the top bar to inspect the live trace and published agent network.
3. For live LLM chat, click **AI model settings → Connect with OpenRouter** (BYOK — no API keys are embedded in the public static bundle).
4. Run the local test suite and network validator:

```bash
node --test tests/*.test.mjs
node vendor/agentify-website/scripts/build_network.mjs --check sites/makola-desk/makola_desk.hocon --manifest sites/makola-desk/agent-manifest.json
```

## What is real, and what is sample

- Listings, stalls, and cedi prices are **sample data**. The page says so. They are not live Makola prices.
- The agent chat is the main way to use the published network.
- **Bring Your Own Key (OpenRouter):** Click **AI model settings → Connect with OpenRouter** to run live LLM chat in the browser. No API keys are embedded in published files.
- A visitor can instead connect their own key in AI model settings. The default hosted option there is OpenRouter with `google/gemma-4-31b-it:free`.
- The walkthrough desk (search, compare, shortlist, consent, demo hold) runs in the browser with no model. That walkthrough is **not** an AI model.
- Without a model, the chat says it needs one. It does not pretend to be a model.

## Free ways to try the agents

These options were checked for a judge who has no key:

- Chrome's built-in model did not become available in the browser used for this build.
- WebGPU did not answer in that browser, so an in-browser GPU model was not offered.
- An in-browser Qwen3.5 0.8B model loaded with no provider key, and a short probe made one tool call. A real Makola Desk agent turn did not finish within the runtime's 90-second limit. That path is not offered.
- Pollinations Classic made one tool call with no key. Its free text limit is one request about every 45 seconds, and a prompt limit of about 16,000 characters. A Makola Desk turn needs several model calls, so that path is not offered.
- The free public model at flm.stonech.at answered with no account. A short tool call returned in about 1 to 3 seconds. A full desk turn is slower because the desk host, the listing scout, and a stall agent each call the model. In this build, a live compare of tilapia, local rice, and kontomire finished in about 17 seconds. The desk calculation was GHS 65.00, and the chat repeated that total. A Kojo stall question showed the consent card. Decline sent nothing. Allow returned tomatoes at GHS 25.00 per olonka. The same free model is offered on the stall sites.

The public anonymous token used by that button is `flm_anonymous`. It is the placeholder published by that service, not a private key. After a try, delete the saved setup and close the tab.

## Run it

Node.js 22 or newer.

```shell
node scripts/serve.mjs
```

- Makola Desk: http://127.0.0.1:8080/
- Ama Serwaa Pepper Stall: http://localhost:8081/
- Kojo Mensah Tomato Stall: http://[::1]:8082/
- Adwoa Grain Stall: http://[::1]:8083/

Use those two host names. On one host name, the runtime's local key cookie can reach the other site.

A draft Devpost write-up is in `DEVPOST.md`. It is for review. It is not a submission. `NARRATION.md` is the earlier spoken script. The entrant still narrates the final video.

The page opens on Efua's request and the agent network. Press **Try the free public model**, type a shopping list and budget, then **Ask the agents to compare**. The desk calculates the basket. The agents repeat that calculation. The Saturday basket walkthrough below can be used with no model:

1. Compare `tomatoes, onions, pepper` with pickup area Makola. The sample basket is GHS 53.00, with GHS 27.00 left of the sample budget.
2. Press **Shortlist this basket**.
3. Search `dragon fruit` to see a missing listing.
4. Search `garden eggs` to see an unavailable listing.
5. Ask the stall site, then decline once and allow once.
6. Open Ama Serwaa Pepper Stall and come back. The shortlist stays in this tab. The phone number is not saved by that visit.
7. Enter a name and `0244123456`, and review the demo hold. A bad number is refused before any consent card. Decline the phone consent once, then allow it. The slip shows `024****456`.

## Rebuild the networks

```shell
node vendor/agentify-website/scripts/build_network.mjs sites/makola-desk/makola_desk.hocon --manifest sites/makola-desk/agent-manifest.json
node vendor/agentify-website/scripts/build_network.mjs sites/ama-pepper-stall/ama_pepper_stall.hocon --manifest sites/ama-pepper-stall/agent-manifest.json
```

Before public hosting, replace the local partner URL `http://localhost:8081/ama_pepper_stall` and the origin `http://localhost:8081` with the stall's https address, then build again. Serve `agent-manifest.json`, the `.network.json` files, `links.json`, `agent-mcp.json`, the `.well-known` files, and `board.json` with `Access-Control-Allow-Origin: *`. Do not send `X-Frame-Options` on `bridge/`.

## Tests

```shell
node --test "tests/*.test.mjs"
node vendor/agentify-website/scripts/build_network.mjs sites/makola-desk/makola_desk.hocon --manifest sites/makola-desk/agent-manifest.json --check
node vendor/agentify-website/scripts/check_partner.mjs http://localhost:8081/ama_pepper_stall --origin http://127.0.0.1:8080
```

The official Stage 1 checker lives in the challenge repository:

```shell
node conformance/check_site.mjs http://127.0.0.1:8080/ --local-site --scripted-only
```

## Networks

Makola Desk network `makola_desk`:

- `desk_host` talks to the shopper, keeps the shortlist, records a demo hold after confirmation, and may call `listing_scout` or the stall network. It cannot invent a price, and it cannot send a phone number to the stall.
- `listing_scout` searches and compares the sample board. It cannot contact another site, and it cannot see a phone number.

Stall network `ama_pepper_stall`:

- `stall_keeper` answers from that stall's sample board.

## Consent component

`components/consent-gate/` is a small reusable module. Makola Desk uses it before a phone number is attached to a demo hold, and before the walkthrough reads the stall's published board. The agent chat uses the runtime consent card before it loads the stall network.

## Limits

- Partner URLs in this checkout are local. They must be replaced before a public submission.
- The site is not hosted yet, so there is no public URL for a Devpost form.
- The free public model is a third-party service. It can be slow, rate-limited, or unavailable. A visitor's own key is the other way to run the chat.
- An unavailable sample listing is shown without a price.
- Demo holds stay in the browser. Nothing is paid or reserved at a real stall.

## Created by

**Rufus Worlanyo** — web developer and IT student at Ghana Communication Technology University (GCTU) in Accra, Ghana, and founder of [Trade Jotter](https://tradejotter.app), a trading journal for MetaTrader 5. Rufus designed and built Makola Desk as a solo entrant, focusing on practical tools for real people in Ghana and beyond.

## License

Project code is MIT. The copied browser runtime is Apache-2.0. See `LICENSE` and `sites/makola-desk/runtime/LICENSE.txt`.
