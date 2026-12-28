# Makola Desk

Efua is shopping for Saturday in Accra. Her list is tilapia, local rice, kontomire, and tomatoes, and her budget is GHS 70. Makola Desk asks four independent stall agent sites for opening quotes. Those quotes total GHS 80, which is GHS 10 over budget. The desk then asks for counteroffers and keeps all four items for GHS 68, which is GHS 12 less than the opening total and GHS 2 under budget. An Agent inspector shows the cross-site requests, replies, and timings.

This is an entry for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/). Listings, stalls, and cedi prices are **sample data**. They are not live Makola prices.

## What is included

- The Makola Desk site, with the published agent-network files (`agent-manifest.json` and `makola_desk.network.json`) and the browser runtime under `sites/makola-desk/runtime/`.
- Independent stall sites: Efua's Fish Stall, Adwoa Grain Stall, Abena Leaf Stall, Kojo Mensah Tomato Stall, and Ama Serwaa Pepper Stall. Each stall that publishes an agent network includes its own `.network.json` and browser runtime.
- A reusable consent gate in `components/consent-gate/`.
- Tests in `tests/`.

## Run it

Node.js 22 or newer. No install step is required.

```shell
node scripts/serve.mjs
```

- Makola Desk: http://127.0.0.1:8080/
- Ama Serwaa Pepper Stall: http://localhost:8081/
- Kojo Mensah Tomato Stall: http://[::1]:8082/
- Adwoa Grain Stall: http://[::1]:8083/
- Efua's Fish Stall: http://localhost:8084/
- Abena Leaf Stall: http://[::1]:8085/

Keep those host names. On one host name, the runtime's local key cookie can reach another site.

## Try the Saturday basket

1. Open http://127.0.0.1:8080/.
2. Press **Price Efua's Saturday basket**.
3. Review the opening quotes, which total GHS 80.
4. Continue to the rebalance. The confirmed basket keeps tilapia, local rice, kontomire, and tomatoes for GHS 68.
5. Open **Agent inspector** to see the protocol trace.

The page also has a listing comparison and a labeled walkthrough that can run with no model. Press **Try the free public model** to turn the agent chat on with no account and no private key. That button uses the anonymous public endpoint at `https://flm.stonech.at/v1`. The placeholder token `flm_anonymous` is published by that service and is not a private key. A visitor can instead connect their own key in AI model settings.

## Tests

```shell
node --test "tests/*.test.mjs"
```

## Rebuild the networks

```shell
node vendor/agentify-website/scripts/build_network.mjs sites/makola-desk/makola_desk.hocon --manifest sites/makola-desk/agent-manifest.json
```

Before public hosting, replace local partner URLs such as `http://localhost:8081/ama_pepper_stall` with the stall's HTTPS address, then build again. Serve `agent-manifest.json`, the `.network.json` files, `links.json`, `agent-mcp.json`, the `.well-known` files, and `board.json` with `Access-Control-Allow-Origin: *`. Do not send `X-Frame-Options` on `bridge/`.

The official Stage 1 checker lives in the challenge repository:

```shell
node conformance/check_site.mjs http://127.0.0.1:8080/ --local-site --scripted-only
```

## Notes

- Partner URLs in this repository are local until the sites are hosted publicly.
- Draft write-ups are in `DEVPOST.md`, `HACKATHON.md`, and `NARRATION.md`. They are for review and are not a submission.
- The Cognizant challenge requires the entrant's own voice on the demo video.

## License

Project code is MIT. The copied browser runtime is Apache-2.0. See `LICENSE` and `sites/makola-desk/runtime/LICENSE.txt`.
