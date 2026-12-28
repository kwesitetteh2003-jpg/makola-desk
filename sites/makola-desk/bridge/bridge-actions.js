import { LISTINGS, SAMPLE_NOTICE, publicListing } from "../js/catalog.js";

/**
 * Public sample-board reads shared with other agent sites.
 * The board is the same sample data the public page shows.
 */
class BridgeActions {
  static CALLERS = ["https://ama-pepper-stall-pastorrufus5858-5739s-projects.vercel.app"];
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
  }

  static readStateAction() {
    return {
      name: "get_desk_state",
      description: "Read the public sample stall board: goods, units, cedi prices, pickup areas, and the sample-data notice. Changes nothing. Does not return a visitor's shortlist or phone number.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        sample: true,
        notice: SAMPLE_NOTICE,
        listings: LISTINGS.map(publicListing),
      }),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
