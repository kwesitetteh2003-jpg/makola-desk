import { bindFreeModel, freeModelSelected } from "./js/free-model.js";

export class AssistantMount {
  static GREETING = "I can tell you which tomatoes and garden eggs are on this stall's sample board, the unit, and the sample price in Ghana cedis.";

  static DIALOGS = {};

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
      const needsKey = !booted.engine.mockLLM
        && !booted.engine.publisherFundedLLM
        && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      const settings = document.querySelector(".ns-settings");
      if (settings && needsKey) {
        settings.open = false;
      }
      const badge = document.querySelector(".ns-llmbadge");
      if (needsKey && badge && badge.textContent !== "Model needed") {
        badge.textContent = "Model needed";
        badge.title = "Try the free public model, or add your own key in AI model settings.";
      }
      if (!needsKey && badge && /awaiting verification|LLM active/i.test(badge.textContent || "")) {
        const label = freeModelSelected() ? "Free model connected" : "Model connected";
        if (badge.textContent !== label) {
          badge.textContent = label;
        }
        badge.title = freeModelSelected()
          ? "Free public model. Messages and this sample board go to flm.stonech.at."
          : "The first reply checks that this model can answer.";
      }
      if (!needsKey) {
        document.querySelector("#assistant")?.classList.add("model-ready");
      }
      if (freeModelSelected() && !needsKey) {
        document.querySelector("#assistant")?.classList.add("free-model-ready");
        status.textContent = "Assistant is using the free public model. No private key is sent. Messages and this sample board go to flm.stonech.at.";
      } else {
        status.textContent = needsKey
          ? "Assistant needs a model. Try the free public model, or add your own key in AI model settings. Until then, the board above is the walkthrough, not an AI model."
          : "Assistant connected to this page.";
      }
      const first = document.querySelector("#ns-msgs .ns-msg.bot");
      if (first) {
        const next = needsKey
          ? "The stall agent is ready and waiting for a model. Press Try the free public model, or add your own key in AI model settings. The board above is not an AI model."
          : AssistantMount.GREETING;
        if (first.textContent !== next) {
          first.textContent = next;
        }
      }
      AssistantMount.watchModelBadge(needsKey);
      return booted.engine;
    } catch (error) {
      status.textContent = "The assistant could not load. You can still use the page directly.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static watchModelBadge(needsKey) {
    const relabel = () => {
      const badge = document.querySelector(".ns-llmbadge");
      if (!badge || needsKey) {
        return;
      }
      if (/error|fail|unavailable|needed/i.test(badge.textContent || "")) {
        return;
      }
      if (/awaiting verification|LLM active/i.test(badge.textContent || "")) {
        const label = freeModelSelected() ? "Free model connected" : "Model connected";
        if (badge.textContent !== label) {
          badge.textContent = label;
        }
      }
    };
    const root = document.querySelector("#agent-app");
    if (root) {
      new MutationObserver(relabel).observe(root, { subtree: true, childList: true, characterData: true });
    }
    relabel();
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
  bindFreeModel(document.querySelector("#try-free-model"));
}
