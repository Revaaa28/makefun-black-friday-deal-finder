// Filtering and sorting: pure functions over the deal list.
//
// The board's state is a plain object — { q, cat, store, minOff, sort } —
// parsed from the hash query (so a link can carry a ready-made view) and
// updated by the controls. Nothing here touches the DOM.

import { dealScore, percentOff, dollarsSaved } from "./verdicts.js";

export const SORTS = {
  rated: "Top rated",
  percent: "Biggest % off",
  saved: "Biggest $ saved",
  price: "Lowest price",
};

export const MIN_OFF_OPTIONS = [0, 30, 50, 60];

export function defaultState() {
  return { q: "", cat: "All", store: "All", minOff: 0, sort: "rated" };
}

// Read state from a hash query string such as "?q=airpods&cat=Audio".
export function stateFromQuery(search) {
  const state = defaultState();
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  if (params.has("q")) state.q = params.get("q");
  if (params.has("cat")) state.cat = params.get("cat");
  if (params.has("store")) state.store = params.get("store");
  if (params.has("min")) {
    const n = Number(params.get("min"));
    if (MIN_OFF_OPTIONS.includes(n)) state.minOff = n;
  }
  if (params.has("sort") && SORTS[params.get("sort")]) state.sort = params.get("sort");
  return state;
}

export function queryFromState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat !== "All") params.set("cat", state.cat);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minOff) params.set("min", String(state.minOff));
  if (state.sort !== "rated") params.set("sort", state.sort);
  const s = params.toString();
  return s ? `?${s}` : "";
}

function matchesQuery(deal, q) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const haystack = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
  return needle.split(/\s+/).every((word) => haystack.includes(word));
}

export function applyFilters(allDeals, state) {
  const shown = allDeals.filter(
    (d) =>
      matchesQuery(d, state.q) &&
      (state.cat === "All" || d.category === state.cat) &&
      (state.store === "All" || d.store === state.store) &&
      percentOff(d) >= state.minOff,
  );
  return sortDeals(shown, state.sort);
}

export function sortDeals(list, sort) {
  const copy = [...list];
  switch (sort) {
    case "percent":
      copy.sort((a, b) => percentOff(b) - percentOff(a) || a.price - b.price);
      break;
    case "saved":
      copy.sort((a, b) => dollarsSaved(b) - dollarsSaved(a) || a.price - b.price);
      break;
    case "price":
      copy.sort((a, b) => a.price - b.price);
      break;
    default:
      copy.sort((a, b) => dealScore(b) - dealScore(a) || percentOff(b) - percentOff(a) || a.price - b.price);
  }
  return copy;
}

export function categoriesOf(allDeals) {
  return [...new Set(allDeals.map((d) => d.category))].sort();
}

export function storesOf(allDeals) {
  return [...new Set(allDeals.map((d) => d.store))].sort();
}

// Every other listing of the same product (same group key), cheapest first.
export function siblingsOf(allDeals, deal) {
  if (!deal.group) return [];
  return allDeals.filter((d) => d.group === deal.group && d.id !== deal.id).sort((a, b) => a.price - b.price);
}

export function groupOf(allDeals, deal) {
  if (!deal.group) return [deal];
  return allDeals.filter((d) => d.group === deal.group).sort((a, b) => a.price - b.price);
}

// Every product sold at more than one store, as { key, deals } with the
// deals cheapest first — the raw material for the comparisons strip.
// Bigger groups come first, then the deeper saving.
export function groupsOf(allDeals) {
  const byKey = new Map();
  for (const d of allDeals) {
    if (!d.group) continue;
    if (!byKey.has(d.group)) byKey.set(d.group, []);
    byKey.get(d.group).push(d);
  }
  return [...byKey.entries()]
    .filter(([, members]) => members.length > 1)
    .map(([key, members]) => ({
      key,
      deals: [...members].sort((a, b) => a.price - b.price),
    }))
    .sort(
      (a, b) =>
        b.deals.length - a.deals.length ||
        dollarsSaved(b.deals[0]) - dollarsSaved(a.deals[0]) ||
        a.deals[0].title.localeCompare(b.deals[0].title),
    );
}

// The three highest-scored deals for the Top drops strip.
export function topDrops(allDeals, n = 3) {
  return sortDeals(allDeals, "rated").slice(0, n);
}
