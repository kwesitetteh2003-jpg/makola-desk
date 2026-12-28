/**
 * Lights the network map from the live agent chat, so a judge can see
 * which step is running: desk host, listing scout, consent, or stall keeper.
 * A stall request lights the consent gate until the shopper answers.
 * The greeting mentions the stall, so only the latest shopper request
 * and the current status decide whether this turn is a stall turn.
 */
export function describeNetwork(state) {
  const status = state.status || "";
  const lastUser = state.lastUser || "";
  const recent = state.recent || "";
  const lastBot = state.lastBot || "";
  const consentOpen = Boolean(state.consentOpen);
  const consentAllowed = Boolean(state.consentAllowed);
  const consentDeclined = Boolean(state.consentDeclined);
  const askingStall = /ama serwaa|kojo mensah|adwoa grain|stall agent|stall site|pepper stall|tomato stall|grain stall|stall keeper/i.test(lastUser);
  const stallStatus = /contacting ama|contacting kojo|contacting adwoa|stall keeper|partner network|asking the partner|ama serwaa pepper|kojo mensah tomato|adwoa grain/i.test(status);
  const stallTurn = askingStall || stallStatus || consentOpen;
  const busy = /thinking|working|asking|reviewing|contacting|stall keeper/i.test(status);

  if (consentOpen || (stallTurn && busy && !consentAllowed && !consentDeclined)) {
    return { agent: "consent", message: "Now: the shopper decides whether that stall's own agent may be asked." };
  }
  if (consentDeclined && askingStall && !busy) {
    return { agent: "", message: "The shopper declined. Nothing was sent to the stall." };
  }
  if ((consentAllowed && stallTurn && busy) || stallStatus) {
    return { agent: "stall_keeper", message: "Now: a stall agent is answering from its own site." };
  }
  if (/listing scout|search listings|compare listings/i.test(`${status}\n${recent}`) && busy) {
    return { agent: "listing_scout", message: "Now: the listing scout is reading the sample board." };
  }
  if (busy || /desk host/i.test(status)) {
    return { agent: "desk_host", message: "Now: the desk host is handling the shopper's request." };
  }
  if (askingStall && consentAllowed && /GHS|olonka|sample|tomato|rice|onion|pepper/i.test(lastBot)) {
    return { agent: "stall_keeper", message: "A stall agent answered from its own site." };
  }
  if (!askingStall && /tomato/i.test(lastBot) && /onion/i.test(lastBot) && /GHS/i.test(lastBot)) {
    return { agent: "listing_scout", message: "The listing scout returned sample prices. Check the sample board." };
  }
  return { agent: "", message: "Waiting for a request. The desk host starts each turn." };
}

export function watchNetwork() {
  const liveNodes = [...document.querySelectorAll("#network-live, #network-live-chat")];
  const root = document.querySelector("#agent-app");
  if (!liveNodes.length || !root) {
    return;
  }

  const paint = (agent, message) => {
    const nodes = document.querySelectorAll(".network-map [data-agent], .network-strip [data-agent]");
    for (const node of nodes) {
      node.classList.toggle("is-live", node.dataset.agent === agent);
    }
    for (const live of liveNodes) {
      live.textContent = message;
    }
  };

  const read = () => {
    const status = document.querySelector("#ns-status-text")?.textContent || "";
    const lastUser = [...document.querySelectorAll("#ns-msgs .ns-msg.user")].at(-1)?.innerText || "";
    const lastBot = [...document.querySelectorAll("#ns-msgs .ns-msg.bot")].at(-1)?.innerText || "";
    const recent = [...document.querySelectorAll("#ns-msgs .ns-msg, #ns-msgs .ns-turn-status")]
      .slice(-6)
      .map((node) => node.innerText || "")
      .join("\n");
    const consentOpen = Boolean(document.querySelector("#ns-msgs .ns-consent-actions"));
    const cards = [...document.querySelectorAll("#ns-msgs .ns-consent")];
    const lastConsent = cards.at(-1)?.innerText || "";
    const consentAllowed = /✓\s*allowed|\ballowed\b/i.test(lastConsent) && !consentOpen;
    const consentDeclined = /\bdeclined\b/i.test(lastConsent) && !consentOpen;
    const next = describeNetwork({
      status,
      lastUser,
      recent,
      lastBot,
      consentOpen,
      consentAllowed,
      consentDeclined,
    });
    paint(next.agent, next.message);
  };

  new MutationObserver(read).observe(root, { subtree: true, childList: true, characterData: true });
  window.setInterval(read, 400);
  read();
}
