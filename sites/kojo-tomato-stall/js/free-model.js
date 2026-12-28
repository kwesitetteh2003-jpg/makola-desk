/**
 * Optional free public model for judges who have no provider key.
 * flm.stonech.at publishes an anonymous OpenAI-compatible endpoint.
 * The token below is the service's public anonymous placeholder, not a private key.
 */
export const FREE_MODEL = {
  name: "Free public model",
  router: "https://flm.stonech.at/v1",
  model: "auto",
  key: "flm_anonymous",
};

export function freeModelSelected() {
  try {
    const router = sessionStorage.getItem("nsweb-byok-router") || "";
    return router.replace(/\/$/, "") === FREE_MODEL.router;
  } catch {
    return false;
  }
}

export function bindFreeModel(button) {
  if (!button) {
    return;
  }
  if (freeModelSelected()) {
    button.textContent = "Free public model is on";
    button.disabled = true;
    return;
  }
  button.addEventListener("click", () => {
    const settings = document.querySelector(".ns-settings");
    const advanced = document.querySelector(".ns-settings-advanced");
    const key = document.querySelector("#ns-key");
    const model = document.querySelector("#ns-model");
    const router = document.querySelector("#ns-router");
    const name = document.querySelector("#ns-profile-name");
    const apply = document.querySelector("#ns-apply");
    if (!key || !model || !router || !apply) {
      return;
    }
    if (settings) {
      settings.open = true;
    }
    if (advanced) {
      advanced.open = true;
    }
    key.value = FREE_MODEL.key;
    model.value = FREE_MODEL.model;
    router.value = FREE_MODEL.router;
    if (name) {
      name.value = FREE_MODEL.name;
    }
    apply.click();
  });
}
