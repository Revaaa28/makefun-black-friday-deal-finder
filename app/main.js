// The Drop List — routing and wiring.
//
//   #/                       the board (search, filters, sort, grid)
//   #/?q=..&cat=..&...       the board with a ready-made view
//   #/deal/<id>              one deal, large, with its comparison table
//
// Filter changes update the hash query, so every view of the board has a
// link of its own; rendering runs again on hashchange. window.__shotReady
// is false while a page renders and true once it is on screen.

import { deals } from "./deals.js";
import { applyFilters, stateFromQuery, queryFromState } from "./filters.js";
import { board, gridHtml, detail, missing } from "./render.js";

const app = document.getElementById("app");

function parseHash() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const qIndex = raw.indexOf("?");
  const path = qIndex === -1 ? raw : raw.slice(0, qIndex);
  const query = qIndex === -1 ? "" : raw.slice(qIndex + 1);
  return { path, query };
}

function render() {
  window.__shotReady = false;
  const { path, query } = parseHash();
  const dealMatch = path.match(/^\/deal\/([^/]+)$/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = found ? `${found.title} | The Drop List` : "Not on the board | The Drop List";
    app.innerHTML = found ? detail(deals, found) : missing();
  } else {
    const state = stateFromQuery(query);
    document.title = "The Drop List — every price checked, every deal rated";
    app.innerHTML = board(deals, state, applyFilters(deals, state));
    wireBoard(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Push a new board state into the hash; the hashchange handler re-renders.
function go(state) {
  const next = `#/${queryFromState(state)}`;
  if (location.hash === next) render();
  else location.hash = next;
}

function wireBoard(state) {
  const search = app.querySelector("#f-q");
  const store = app.querySelector("#f-store");
  const min = app.querySelector("#f-min");
  const sort = app.querySelector("#f-sort");
  const grid = app.querySelector("#grid");
  const line = app.querySelector("#result-line");

  // Typing searches in place (no hash churn); the state is written to the
  // hash when the field loses focus or Enter is pressed.
  search.addEventListener("input", () => {
    const next = { ...state, q: search.value };
    const shown = applyFilters(deals, next);
    grid.innerHTML = gridHtml(deals, shown);
    line.textContent = `${shown.length} of ${deals.length} deals shown`;
  });
  search.addEventListener("change", () => go({ ...state, q: search.value }));
  store.addEventListener("change", () => go({ ...state, store: store.value }));
  min.addEventListener("change", () => go({ ...state, minOff: Number(min.value) }));
  sort.addEventListener("change", () => go({ ...state, sort: sort.value }));
  app.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => go({ ...state, cat: chip.dataset.cat }));
  });
}

window.addEventListener("hashchange", render);
render();
