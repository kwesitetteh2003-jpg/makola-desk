import { stallBoard } from "./js/stall-data.js";

export class App {
  static page = {
    getState() {
      return stallBoard();
    },
  };

  static start() {
    const board = document.querySelector("#board");
    if (!board) {
      return;
    }
    for (const listing of stallBoard().listings) {
      const card = document.createElement("article");
      card.className = "card";
      const title = document.createElement("h3");
      title.textContent = listing.good;
      const meta = document.createElement("p");
      meta.textContent = `${listing.unit} · ${listing.available ? "On the sample board" : "Unavailable on this sample board"}`;
      const price = document.createElement("p");
      price.className = "price";
      price.textContent = listing.available && listing.price ? listing.price : "No sample price offered";
      const unit = document.createElement("span");
      unit.className = "unit";
      unit.textContent = listing.unit;
      if (!listing.available) {
        card.classList.add("unavailable");
      }
      card.append(title, meta, price, unit);
      board.append(card);
    }
  }
}

if (typeof document !== "undefined") {
  App.start();
}
