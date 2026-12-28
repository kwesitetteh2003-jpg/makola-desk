/**
 * Reusable consent gate for Makola Desk and other pages.
 *
 * A page asks before it contacts another site or uses a phone number.
 * The gate shows the destination, the purpose, and the exact text or value
 * that would be shared. Nothing is sent until the visitor presses Allow.
 * Decline, Escape, and a missing answer all count as refused.
 */

const STYLE_ID = "consent-gate-style";

/**
 * Ask the visitor to allow or refuse one sharing step.
 *
 * @param {object} options
 * @param {string} options.title Question shown as the dialog heading.
 * @param {string} options.destination Who would receive the data, such as a site origin.
 * @param {string} options.purpose Why the page wants to share it.
 * @param {string} [options.payload] Exact text or value that would be shared.
 * @param {string} [options.allowLabel] Label of the allow button.
 * @param {string} [options.declineLabel] Label of the decline button.
 * @param {Document} [options.document] Document to mount the dialog on.
 * @returns {Promise<"allow"|"decline">}
 */
export function askConsent(options) {
  const doc = options.document || document;
  ensureStyle(doc);
  return new Promise((resolve) => {
    const dialog = doc.createElement("dialog");
    dialog.className = "consent-gate";
    dialog.setAttribute("aria-labelledby", "consent-gate-title");

    const kicker = doc.createElement("p");
    kicker.className = "consent-gate-kicker";
    kicker.textContent = "Consent · nothing is shared yet";

    const title = doc.createElement("h2");
    title.id = "consent-gate-title";
    title.textContent = options.title;
    title.tabIndex = -1;

    const purpose = doc.createElement("p");
    purpose.textContent = options.purpose;

    const list = doc.createElement("dl");
    addDetail(doc, list, "Destination", options.destination);
    if (options.payload) {
      addDetail(doc, list, "What would be shared", options.payload);
    }

    const note = doc.createElement("p");
    note.className = "consent-gate-note";
    note.textContent = "Nothing is sent unless you allow it. You can decline and keep using the page.";

    const actions = doc.createElement("div");
    actions.className = "consent-gate-actions";

    const allow = doc.createElement("button");
    allow.type = "button";
    allow.className = "consent-gate-allow";
    allow.textContent = options.allowLabel || "Allow";

    const decline = doc.createElement("button");
    decline.type = "button";
    decline.className = "consent-gate-decline";
    decline.textContent = options.declineLabel || "Decline";

    let settled = false;
    const finish = (answer) => {
      if (settled) {
        return;
      }
      settled = true;
      if (dialog.open) {
        dialog.close();
      }
      dialog.remove();
      resolve(answer);
    };

    allow.addEventListener("click", () => finish("allow"));
    decline.addEventListener("click", () => finish("decline"));
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish("decline");
    });
    dialog.addEventListener("close", () => {
      if (!settled) {
        finish("decline");
      }
    });

    actions.append(allow, decline);
    dialog.append(kicker, title, purpose, list, note, actions);
    doc.body.append(dialog);
    dialog.showModal();
    title.focus();
  });
}

function addDetail(doc, list, label, value) {
  const term = doc.createElement("dt");
  term.textContent = label;
  const detail = doc.createElement("dd");
  detail.textContent = value;
  list.append(term, detail);
}

function ensureStyle(doc) {
  if (doc.getElementById(STYLE_ID)) {
    return;
  }
  const style = doc.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .consent-gate {
      width: min(34rem, calc(100vw - 2rem));
      border: 1px solid #e0d2b8;
      border-top: 6px solid #c4492c;
      border-radius: 22px;
      padding: 1.15rem 1.3rem 1.05rem;
      background: #fffaf2;
      color: #14211c;
      font: 16px/1.45 "Segoe UI", system-ui, sans-serif;
      box-shadow: 0 18px 40px rgba(20, 33, 28, 0.18);
    }
    .consent-gate::backdrop { background: rgba(15, 61, 50, 0.55); }
    .consent-gate-kicker {
      margin: 0 0 0.35rem;
      color: #c4492c;
      font-size: 0.74rem;
      font-weight: 750;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .consent-gate h2 { margin: 0 0 0.6rem; font-size: 1.45rem; line-height: 1.15; font-family: "Iowan Old Style", Palatino, "DejaVu Serif", serif; }
    .consent-gate p { margin: 0 0 0.75rem; }
    .consent-gate dl {
      display: grid;
      grid-template-columns: 9rem 1fr;
      gap: 0.35rem 0.75rem;
      margin: 0 0 0.75rem;
    }
    .consent-gate dt { font-weight: 650; }
    .consent-gate dd { margin: 0; overflow-wrap: anywhere; }
    .consent-gate-note { color: #5c675f; font-size: 0.92rem; }
    .consent-gate-actions { display: flex; flex-wrap: wrap; gap: 0.6rem; }
    .consent-gate button {
      border-radius: 999px;
      padding: 0.55rem 0.95rem;
      font: inherit;
      cursor: pointer;
    }
    .consent-gate-allow { background: #0f3d32; color: #fff; border: 0; }
    .consent-gate-decline { background: transparent; color: #0f3d32; border: 1px solid #0f3d32; }
    @media (max-width: 560px) {
      .consent-gate dl { grid-template-columns: 1fr; }
    }
    @media (prefers-reduced-motion: reduce) {
      .consent-gate { box-shadow: none; }
    }
  `;
  doc.head.append(style);
}
