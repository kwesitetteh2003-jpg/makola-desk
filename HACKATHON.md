# Hackathon checklist

Challenge: [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/)
Rules: [official rules](https://cognizant-agenticweb.devpost.com/rules)
Spec: [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web)
Deadline: 11 January 2027, 16:00 UTC.

This file records what the project has done. It is not a submission.

## Stage 1: conforming open agentic website

| Requirement | Status |
| --- | --- |
| Working site built with standard web technologies | Done locally |
| Publicly accessible conforming `.json` agent network | Built locally. Not hosted publicly yet |
| Browser runtime that runs the network | Done. Copied from the challenge skill |
| Interface for users or agents | Done. Agent chat is the main desk, with a labeled walkthrough |
| Optional LLM and key settings | Done. Free public model, or bring your own key |
| Network can interact with the website | Done. Site actions for search, compare, shortlist, and demo hold |
| Network can call another agentic website after consent | Done locally against Ama Serwaa Pepper Stall |
| Other agent sites can call this network | Bridge and public reads are in place locally |
| Two-agent network | Done on Makola Desk: `desk_host` and `listing_scout` |

## Submission materials

| Requirement | Status |
| --- | --- |
| Public site URL | Remaining. Host both sites on HTTPS, replace local partner URLs, and rebuild |
| Text description of features | Drafted in `README.md`. The entrant should edit it in their own words before submitting |
| Demo video under 2 minutes, project running in a browser | Local silent recordings prepared: `makola_desk_live_motion_demo_captioned.mp4` and `makola_desk_live_motion_demo_clean.mp4`, each 75 seconds. Not uploaded |
| Entrant explains the project, not AI narration | Remaining. Use `NARRATION.md` and record your own voice |
| Video public on YouTube | Remaining. Do not upload until the entrant chooses to |
| One or more screenshots | Local screenshots prepared |
| Register on Devpost | Not done, and not done by this build |
| Submit before the deadline | Not done |

## Product requirements from the brief

| Item | Status |
| --- | --- |
| Shopper describes a need | Done. The page opens on Efua's jollof list |
| Compare stall listings: goods, units, cedis, pickup areas | Done, with sample data labeled |
| Separate stall agent site, consulted only after consent | Done |
| Consent before sharing a phone number | Done |
| Reusable consent component | Done in `components/consent-gate/` |
| Missing listings, refused consent, bad input | Done |
| Mobile and desktop layout | Done |
| Real AI integration, fallback labeled | Done. Judges can try the free public model with no key. The walkthrough is labeled as not an AI model |
| Open-source license | Done. MIT, with the runtime's Apache-2.0 notice |
| Private repository | The Origin draft repository is private |

## Free model check

| Option | Result |
| --- | --- |
| Chrome built-in model | Did not become available in the browser used here |
| WebGPU | Did not answer in that browser |
| In-browser Qwen3.5 0.8B | The model loaded with no provider key. A short probe made one tool call. A real Makola Desk agent turn did not finish within the runtime's 90-second limit, so this path is not offered |
| Pollinations Classic | One tool call worked with no key. The free limit of about one request every 45 seconds does not fit a multi-call agent turn, so this path is not offered |
| flm.stonech.at free public model | Tested with no account. A compare turn returned sample prices in about 23 seconds. A missing good was reported as missing. A stall question showed consent, and after Allow the stall agent returned the sample pepper board. Offered on both sites, with the data sharing labeled |
| OpenRouter free model | Still available if the visitor connects their own key |

## Local checks already run

- `node --test "tests/*.test.mjs"`: 14 passed.
- Browser walkthrough: sample labels, combined basket, missing and unavailable listings, bad input, stall consent decline and allow, phone consent decline and allow, masked hold receipt, mobile layout, and the stall page.
- Official Stage 1 checker: `node conformance/check_site.mjs http://127.0.0.1:8080/ --local-site --scripted-only` passed on the local sites.

## Still needed from the entrant

1. Host the two sites on public HTTPS origins and update the partner URL.
2. Run the official checker on the public URL.
3. Record the demo in your own voice, under two minutes, and upload it to YouTube only if you decide to submit.
4. Register and submit on Devpost yourself, before 11 January 2027.
5. Keep the sites available through judging if you submit.
