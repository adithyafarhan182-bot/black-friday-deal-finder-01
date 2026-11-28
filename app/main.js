// Bootstraps the finder: hash routing between the deal list and a single
// deal page, plus the list's live filter state. Everything is local — the
// deals live in deals.js, nothing is fetched from the network.

import { renderList, renderDetail } from "./views.js";

const root = document.getElementById("app");

const state = { q: "", category: "All", store: "All", minPct: 0, sort: "pct" };

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    renderDetail(root, m[1]);
    window.scrollTo(0, 0);
    return;
  }
  renderList(root, state);
  wireControls();
}

function wireControls() {
  const q = document.getElementById("q");
  const store = document.getElementById("store");
  const minPct = document.getElementById("minPct");
  const sort = document.getElementById("sort");
  if (!q) return;
  q.addEventListener("input", () => {
    state.q = q.value;
    renderList(root, state);
    wireControls();
    const again = document.getElementById("q");
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  store.addEventListener("change", () => {
    state.store = store.value;
    renderList(root, state);
    wireControls();
  });
  minPct.addEventListener("change", () => {
    state.minPct = Number(minPct.value);
    renderList(root, state);
    wireControls();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    renderList(root, state);
    wireControls();
  });
  root.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.cat;
      renderList(root, state);
      wireControls();
    });
  });
}

window.addEventListener("hashchange", route);
route();
