import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_stall_state",
      description: "Read this stall's sample board: goods, units, cedi prices, availability, pickup note, and the sample-data notice. Call it before answering about tomatoes, garden eggs, or prices. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    });
  }
}

export const registerActions = SiteActions.registerActions;
