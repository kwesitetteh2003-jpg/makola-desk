import { stallBoard } from "../js/stall-data.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "get_stall_state",
      description: "Read this stall's public sample board: goods, units, cedi prices, availability and the sample-data notice. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => stallBoard(),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
