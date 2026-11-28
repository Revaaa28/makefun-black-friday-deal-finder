// Rendering: turns deals and board state into HTML strings.
//
// Every value that comes from the data is escaped before it lands in the
// page. The builders are pure — main.js owns the DOM and the events.

import { CHECKED_LABEL } from "./deals.js";
import { verdictLabel, verdictBlurb, percentOff, dollarsSaved, totalSaved } from "./verdicts.js";
import { SORTS, MIN_OFF_OPTIONS, categoriesOf, storesOf, siblingsOf, groupOf, groupsOf, topDrops } from "./filters.js";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const usd = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

const checkedStamp = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  }) + " ET";

// The deal's own check moment, spelled out in full for the detail page —
// each deal keeps the time of the sweep that read its price.
const checkedFull = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  }) + " ET";

function pill(deal) {
  return `<span class="pill pill-${esc(deal.verdict)}">${esc(verdictLabel(deal.verdict))}</span>`;
}

function compareLine(allDeals, deal) {
  const sibs = siblingsOf(allDeals, deal);
  if (!sibs.length) return "";
  const parts = sibs.map((s) => `${esc(s.store)} ${usd(s.price)}`).join(" · ");
  const cheapest = groupOf(allDeals, deal)[0];
  const note = cheapest.id === deal.id ? " — cheapest here" : ` — cheapest: ${esc(cheapest.store)}`;
  return `<p class="also">Also at ${parts}${note}</p>`;
}

export function card(allDeals, deal) {
  return `<article class="card">
  <div class="card-top">
    <span class="store">${esc(deal.store)}</span>
    <span class="off-badge">−${percentOff(deal)}%</span>
  </div>
  <h3 class="card-title"><a href="#/deal/${encodeURIComponent(deal.id)}">${esc(deal.title)}</a></h3>
  <p class="price-row"><span class="price">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s></p>
  <p class="save-line">You save ${usd(dollarsSaved(deal))}</p>
  <p class="verdict-row">${pill(deal)}</p>
  <p class="evidence">${esc(deal.evidence)}</p>
  ${deal.terms ? `<p class="terms">Good to know: ${esc(deal.terms)}</p>` : ""}
  ${compareLine(allDeals, deal)}
  <p class="checked">Checked ${esc(checkedStamp(deal.checked))} · via ${esc(deal.source)}</p>
  <p class="card-actions">
    <a class="btn-store" href="${esc(deal.url)}" rel="noopener">See it at ${esc(deal.store)}</a>
    <a class="btn-detail" href="#/deal/${encodeURIComponent(deal.id)}">Why this rating</a>
  </p>
</article>`;
}

function topStrip(allDeals) {
  const tops = topDrops(allDeals, 3);
  const items = tops
    .map(
      (d, i) => `<a class="top-item" href="#/deal/${encodeURIComponent(d.id)}">
    <span class="top-rank">#${i + 1}</span>
    <span class="top-body"><span class="top-title">${esc(d.title)}</span>
    <span class="top-meta">${esc(d.store)} · <b>${usd(d.price)}</b> <s>${usd(d.was)}</s> · −${percentOff(d)}%</span></span>
    ${pill(d)}
  </a>`,
    )
    .join("");
  return `<section class="top-drops"><h2>Top drops</h2><div class="top-list">${items}</div></section>`;
}

// The same product at several stores, one compact row per product: where
// it is sold, and where it is cheapest. Driven entirely by the group data.
function compareStrip(allDeals) {
  const groups = groupsOf(allDeals);
  if (!groups.length) return "";
  const rows = groups
    .map((g) => {
      const cheapest = g.deals[0];
      return `<a class="cmp-row" href="#/deal/${encodeURIComponent(cheapest.id)}">
    <span class="cmp-title">${esc(cheapest.title)}</span>
    <span class="cmp-stores">${g.deals.length} stores</span>
    <span class="cmp-best">cheapest: ${esc(cheapest.store)} <b>${usd(cheapest.price)}</b></span>
  </a>`;
    })
    .join("");
  return `<section class="compared"><h2>Compared across stores</h2><div class="cmp-list">${rows}</div></section>`;
}

function controls(allDeals, state, shownCount) {
  const cats = ["All", ...categoriesOf(allDeals)];
  const chips = cats
    .map(
      (c) =>
        `<button type="button" class="chip${c === state.cat ? " chip-on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`,
    )
    .join("");
  const stores = ["All", ...storesOf(allDeals)]
    .map((s) => `<option value="${esc(s)}"${s === state.store ? " selected" : ""}>${esc(s)}</option>`)
    .join("");
  const mins = MIN_OFF_OPTIONS.map(
    (n) =>
      `<option value="${n}"${n === state.minOff ? " selected" : ""}>${n === 0 ? "Any discount" : `${n}% off or more`}</option>`,
  ).join("");
  const sorts = Object.entries(SORTS)
    .map(([key, label]) => `<option value="${key}"${key === state.sort ? " selected" : ""}>${esc(label)}</option>`)
    .join("");
  return `<section class="controls">
  <div class="search-row">
    <label class="search-label">Search <input id="f-q" type="search" placeholder="Try &quot;airpods&quot; or &quot;OLED&quot;" value="${esc(state.q)}"></label>
    <label>Store <select id="f-store">${stores}</select></label>
    <label>Discount <select id="f-min">${mins}</select></label>
    <label>Sort <select id="f-sort">${sorts}</select></label>
  </div>
  <div class="chips" role="group" aria-label="Categories">${chips}</div>
  <p class="result-line" id="result-line">${shownCount} of ${allDeals.length} deals shown</p>
</section>`;
}

export function board(allDeals, state, shown) {
  const grid = shown.length
    ? shown.map((d) => card(allDeals, d)).join("")
    : `<p class="empty">No deal matches that search. Loosen a filter — the board holds ${allDeals.length} checked deals.</p>`;
  return `<div class="board-head">
  <p class="stamp">Prices checked ${esc(CHECKED_LABEL)} · ${allDeals.length} deals · ${storesOf(allDeals).length} stores · ${usd(totalSaved(allDeals))} verified savings</p>
</div>
${topStrip(allDeals)}
${compareStrip(allDeals)}
${controls(allDeals, state, shown.length)}
<main class="grid" id="grid">${grid}</main>`;
}

export function gridHtml(allDeals, shown) {
  return shown.length
    ? shown.map((d) => card(allDeals, d)).join("")
    : `<p class="empty">No deal matches that search. Loosen a filter — the board holds ${allDeals.length} checked deals.</p>`;
}

export function detail(allDeals, deal) {
  const group = groupOf(allDeals, deal);
  let compare = "";
  if (group.length > 1) {
    const rows = group
      .map((d) => {
        const tag = d.id === deal.id ? ' class="this-row"' : "";
        const mark = d === group[0] ? ' <span class="cheapest">cheapest</span>' : "";
        return `<tr${tag}><td>${esc(d.store)}${mark}</td><td>${usd(d.price)}</td><td><s>${usd(d.was)}</s></td><td>−${percentOff(d)}%</td><td class="save-cell">${usd(dollarsSaved(d))}</td><td><a href="${esc(d.url)}" rel="noopener">See it at ${esc(d.store)}</a></td></tr>`;
      })
      .join("");
    compare = `<h2>Same product, other stores</h2>
<table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th>You save</th><th></th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="detail-store">${esc(deal.store)} · ${esc(deal.category)}</p>
  <h1>${esc(deal.title)}</h1>
  <p class="price-row big"><span class="price">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="off-badge">−${percentOff(deal)}%</span></p>
  <p class="verdict-row">${pill(deal)}</p>
  <p class="verdict-blurb">${esc(verdictBlurb(deal.verdict))}</p>
  <p class="evidence big-evidence">${esc(deal.evidence)}</p>
  <div class="receipt" role="table" aria-label="Price receipt">
    <p class="receipt-head">The Drop List · price receipt</p>
    <div class="receipt-row" role="row"><span>Usual price</span><span class="receipt-num">${usd(deal.was)}</span></div>
    <div class="receipt-row" role="row"><span>Sale price</span><span class="receipt-num">${usd(deal.price)}</span></div>
    <div class="receipt-row receipt-total" role="row"><span>You save</span><span class="receipt-num">${usd(dollarsSaved(deal))} (−${percentOff(deal)}%)</span></div>
    <div class="receipt-row" role="row"><span>Price read in</span><span>${esc(deal.source)}, Black Friday roundup</span></div>
    <div class="receipt-row" role="row"><span>Checked</span><span>${esc(checkedFull(deal.checked))}</span></div>
    ${deal.terms ? `<div class="receipt-row" role="row"><span>Good to know</span><span>${esc(deal.terms)}</span></div>` : ""}
    <p class="receipt-foot">Checked by hand · the store's page has the last word</p>
  </div>
  <p><a class="btn-store big-btn" href="${esc(deal.url)}" rel="noopener">See it at ${esc(deal.store)}</a></p>
  ${compare}
</article>`;
}

export function missing() {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail"><h1>That deal is not on the board</h1>
<p>It may have sold out or the link is mistyped. <a href="#/">See all the checked deals</a>.</p></article>`;
}
