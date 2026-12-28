import { App } from "./script.js";
import { bindFreeModel, freeModelSelected } from "./js/free-model.js";
import { watchNetwork } from "./js/network-live.js";

/**
 * Boots the browser runtime in the Makola Desk assistant section.
 */
export class AssistantMount {
  static GREETING = "I can compare sample stall listings by good, unit, cedi price and pickup area, keep a shortlist, and record a demo hold after you confirm. The desk calculates the basket. I ask a stall's own agent site only after you agree, and I never put a phone number in that request.";

  static DIALOGS = {
    request_demo_hold: {
      title: "Record this demo hold?",
      sentence: "The hold stays in this browser. Nothing is paid, reserved, or sent to a real stall.",
      confirm: "Record the demo hold",
      decline: "Don't record the hold",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      const needsKey = AssistantMount.needsKey(booted.engine);
      AssistantMount.paintModelState(needsKey);
      if (!needsKey) {
        document.querySelector("#assistant")?.classList.add("model-ready");
        AssistantMount.revealComposer();
        window.setTimeout(() => AssistantMount.revealComposer(), 280);
      }
      if (freeModelSelected() && !needsKey) {
        document.querySelector("#assistant")?.classList.add("free-model-ready");
        status.textContent = "Assistant is using the free public model. No private key is sent. Messages and the page data it reads go to flm.stonech.at.";
        status.hidden = true;
      } else if (needsKey) {
        status.textContent = "Assistant needs a model. Try the free public model, or add your own key in AI model settings. Until then, the walkthrough desk is not an AI model.";
        status.hidden = true;
      } else {
        status.textContent = "Assistant connected to this page.";
      }
      if (!needsKey) {
        AssistantMount.greet();
      }
      watchNetwork();
      AssistantMount.watchModelBadge();
      AssistantMount.keepComposerInView();
      AssistantMount.revealFinishedReply();
      return booted.engine;
    } catch (error) {
      status.textContent = "The assistant could not load. You can still use the page directly.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static needsKey(engine) {
    return !engine.mockLLM
      && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === "demo");
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }

  static paintModelState(needsKey) {
    const settings = document.querySelector(".ns-settings");
    if (settings && needsKey) {
      settings.open = false;
    }
    const badge = document.querySelector(".ns-llmbadge");
    if (needsKey && badge && badge.textContent !== "Model needed") {
      badge.textContent = "Model needed";
      badge.title = "Try the free public model, or add your own key in AI model settings.";
    }
    const statusText = document.querySelector("#ns-status-text");
    if (statusText && /see your answer on the left/i.test(statusText.textContent || "")) {
      statusText.textContent = "Done. The answer is in the chat.";
    }
    if (!needsKey && badge && /awaiting verification|LLM active/i.test(badge.textContent || "")) {
      const label = freeModelSelected() ? "Free model connected" : "Model connected";
      if (badge.textContent !== label) {
        badge.textContent = label;
      }
      badge.title = freeModelSelected()
        ? "Free public model. Messages and page data go to flm.stonech.at."
        : "The first reply checks that this model can answer.";
    }
    if (needsKey) {
      const first = document.querySelector("#ns-msgs .ns-msg.bot");
      const waiting = "The agent chat is ready and waiting for a model. Press Try the free public model, or add your own key in AI model settings. The walkthrough below is not an AI model.";
      if (first && first.textContent !== waiting) {
        first.textContent = waiting;
      }
    }
  }

  static async review(items) {
    let confirmed = false;
    const pageOrigin = new URL(document.URL).origin;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(`Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation, so ask the assistant to do that on its own.`);
        }
      }
    }
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) {
        throw new Error(content.refusal);
      }
      confirmed = await new Promise(AssistantMount.openDialog.bind(null, content));
    } else {
      confirmed = await AssistantMount.defaultReview(items);
    }
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  static async consent(info) {
    const answer = AssistantMount.defaultConsent(info);
    AssistantMount.focusConsentCard();
    const decision = await answer;
    AssistantMount.keepFocusInChat();
    return decision;
  }

  static focusConsentCard() {
    const cards = document.querySelectorAll("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card ? card.querySelector(".ns-consent-title") : null;
    if (!title) {
      return;
    }
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent);
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) {
      return;
    }
    title.tabIndex = -1;
    title.focus();
    card.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  static dialogContent(item) {
    let details = {};
    try {
      details = AssistantMount.reviewDetails(item.action, item.arguments) || {};
    } catch (error) {
      console.error("Could not add details to the confirmation dialog", error);
    }
    return {
      ...AssistantMount.DIALOGS[item.action],
      details: details,
      refusal: details.refusal,
      exact: `${item.action} on ${item.origin} (${item.effect})\n${JSON.stringify(item.arguments, null, 2)}`,
    };
  }

  static reviewDetails(action, args) {
    if (action === "request_demo_hold") {
      const check = App.page.checkHold(args);
      if (!check.ok) {
        return { refusal: check.reason };
      }
      return {
        Name: check.shopperName,
        Phone: check.phoneMasked,
        Shortlist: check.lines.map((line) => `${line.quantity} × ${line.good}`).join(", "),
        Total: check.total,
      };
    }
    return {};
  }

  static openDialog(content, resolve) {
    const dialog = document.createElement("dialog");
    dialog.className = "assistant-review";
    dialog.setAttribute("aria-labelledby", "assistant-review-title");
    const heading = document.createElement("h2");
    heading.id = "assistant-review-title";
    heading.textContent = content.title;
    heading.tabIndex = -1;
    heading.autofocus = true;
    const sentence = document.createElement("p");
    sentence.textContent = content.sentence;
    dialog.append(heading, sentence);
    const exact = document.createElement("details");
    const exactLabel = document.createElement("summary");
    exactLabel.textContent = "Technical details";
    const exactText = document.createElement("pre");
    exactText.textContent = content.exact;
    exact.append(exactLabel, exactText);
    const entries = Object.entries(content.details);
    if (entries.length) {
      const list = document.createElement("dl");
      for (const [label, value] of entries) {
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = String(value);
        list.append(term, description);
      }
      dialog.append(list);
    } else {
      exact.open = true;
    }
    const confirmButton = document.createElement("button");
    confirmButton.textContent = content.confirm;
    confirmButton.addEventListener("click", dialog.close.bind(dialog, "confirm"));
    const declineButton = document.createElement("button");
    declineButton.className = "assistant-decline";
    declineButton.textContent = content.decline;
    declineButton.addEventListener("click", dialog.close.bind(dialog, "decline"));
    dialog.addEventListener("close", AssistantMount.finishDialog.bind(null, dialog, resolve));
    dialog.append(exact, confirmButton, declineButton);
    document.body.append(dialog);
    dialog.showModal();
  }

  static finishDialog(dialog, resolve) {
    dialog.remove();
    resolve(dialog.returnValue === "confirm");
  }

  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector("#ns-input")?.focus();
    }
  }

  static watchModelBadge() {
    const relabel = () => AssistantMount.paintModelState(AssistantMount.needsKey(AssistantMount.engine || {}));
    const root = document.querySelector("#agent-app");
    if (root) {
      new MutationObserver(relabel).observe(root, { subtree: true, childList: true, characterData: true });
    }
    relabel();
  }

  static revealFinishedReply() {
    const root = document.querySelector("#agent-app");
    if (!root) {
      return;
    }
    let lastDone = "";
    const reveal = () => {
      const status = document.querySelector("#ns-status-text")?.textContent || "";
      const msgs = document.querySelector("#ns-msgs");
      if (!msgs || document.querySelector("#ns-msgs .ns-consent-actions")) {
        return;
      }
      if (!/Done/i.test(status)) {
        lastDone = "";
        return;
      }
      const bots = msgs.querySelectorAll(".ns-msg.bot");
      const last = bots[bots.length - 1];
      if (!last) {
        return;
      }
      const table = last.querySelector("table");
      const target = table || last;
      const stamp = `${bots.length}:${table ? "table" : "reply"}:${(last.textContent || "").slice(0, 80)}`;
      const pane = msgs.getBoundingClientRect();
      const box = target.getBoundingClientRect();
      const framed = box.top >= pane.top - 2 && box.top <= pane.top + 28;
      if (stamp === lastDone && framed) {
        return;
      }
      lastDone = stamp;
      const top = Math.max(0, msgs.scrollTop + (box.top - pane.top) - 10);
      msgs.scrollTo({ top, behavior: "smooth" });
    };
    new MutationObserver(() => {
      window.setTimeout(reveal, 80);
      window.setTimeout(reveal, 420);
      window.setTimeout(reveal, 900);
    }).observe(root, { subtree: true, childList: true, characterData: true });
  }

  static revealComposer() {
    const send = document.querySelector("#ns-send");
    if (!send) {
      return;
    }
    const bottom = send.getBoundingClientRect().bottom;
    if (bottom > window.innerHeight - 12) {
      window.scrollBy({ top: bottom - window.innerHeight + 16, behavior: "smooth" });
    }
  }

  static keepComposerInView() {
    for (const link of document.querySelectorAll('a[href="#assistant"]')) {
      link.addEventListener("click", () => {
        window.setTimeout(() => AssistantMount.revealComposer(), 280);
      });
    }
    window.addEventListener("hashchange", () => {
      if (location.hash === "#assistant") {
        window.setTimeout(() => AssistantMount.revealComposer(), 280);
      }
    });
  }
}

AssistantMount.bindPrompts = function bindPrompts() {
  for (const button of document.querySelectorAll("[data-prompt]")) {
    button.addEventListener("click", () => {
      const input = document.querySelector("#ns-input");
      if (!input) {
        return;
      }
      input.value = button.dataset.prompt;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
      input.setSelectionRange(0, 0);
      input.scrollLeft = 0;
    });
  }
};

if (typeof window !== "undefined") {
  await AssistantMount.start();
  AssistantMount.bindPrompts();
  bindFreeModel(document.querySelector("#try-free-model"));
}
