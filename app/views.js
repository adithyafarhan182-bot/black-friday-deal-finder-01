// Renders the deal list and the single-deal page. The list reads the
// filters from its own controls (search text, category, store, minimum
// discount, sort order) and re-renders in place — no page reload, no fetch.

import { deals } from "./deals.js";
import { discountPct, savings, verdict, formatMoney, formatChecked } from "./verdict.js";

export const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
export const STORES = [...new Set(deals.map((d) => d.store))].sort();

export function stats() {
  const pcts = deals.map(discountPct);
  const avg = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
  const totalSave = deals.reduce((a, d) => a + savings(d), 0);
  const real = deals.filter((d) => discountPct(d) >= 50).length;
  return { count: deals.length, avg, totalSave, real, stores: STORES.length };
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function card(d) {
  const pct = discountPct(d);
  const v = verdict(d);
  return (
    '<article class="card" data-id="' +
    d.id +
    '">' +
    '<div class="card-top"><span class="tag">' +
    esc(d.category) +
    "</span>" +
    '<span class="store">' +
    esc(d.store) +
    "</span></div>" +
    '<h3 class="card-title"><a href="#/deal/' +
    d.id +
    '">' +
    esc(d.title) +
    "</a></h3>" +
    '<div class="prices"><span class="sale">' +
    formatMoney(d.price) +
    '</span><span class="was">' +
    formatMoney(d.was) +
    '</span><span class="pct">-' +
    pct +
    "%</span></div>" +
    '<p class="save">Save ' +
    formatMoney(savings(d)) +
    "</p>" +
    '<p class="verdict verdict-' +
    v.level +
    '">' +
    v.label +
    "</p>" +
    (d.note ? '<p class="note">' + esc(d.note) + "</p>" : "") +
    '<p class="checked">Checked ' +
    formatChecked(d.checked) +
    "</p>" +
    '<a class="cta" href="' +
    esc(d.url) +
    '" target="_blank" rel="noopener">View at ' +
    esc(d.store) +
    " &nearr;</a>" +
    "</article>"
  );
}

export function filterDeals(q, category, store, minPct, sort) {
  let list = deals.slice();
  if (q) {
    const needle = q.toLowerCase();
    list = list.filter(
      (d) =>
        d.title.toLowerCase().includes(needle) ||
        d.store.toLowerCase().includes(needle) ||
        d.category.toLowerCase().includes(needle),
    );
  }
  if (category && category !== "All") list = list.filter((d) => d.category === category);
  if (store && store !== "All") list = list.filter((d) => d.store === store);
  if (minPct > 0) list = list.filter((d) => discountPct(d) >= minPct);
  if (sort === "pct") list.sort((a, b) => discountPct(b) - discountPct(a));
  else if (sort === "save") list.sort((a, b) => savings(b) - savings(a));
  else if (sort === "low") list.sort((a, b) => a.price - b.price);
  else if (sort === "high") list.sort((a, b) => b.price - a.price);
  return list;
}

export function renderList(root, state) {
  const s = stats();
  const list = filterDeals(state.q, state.category, state.store, state.minPct, state.sort);
  const chips = CATEGORIES.map(
    (c) =>
      '<button class="chip' +
      (state.category === c ? " active" : "") +
      '" data-cat="' +
      esc(c) +
      '">' +
      esc(c) +
      "</button>",
  ).join("");
  const storeOpts = ["All", ...STORES]
    .map(
      (st) =>
        '<option value="' +
        esc(st) +
        '"' +
        (state.store === st ? " selected" : "") +
        ">" +
        esc(st) +
        "</option>",
    )
    .join("");
  root.innerHTML =
    '<section class="hero">' +
    "<h1>Black Friday deals, <span>checked today.</span></h1>" +
    "<p>" +
    s.count +
    " real deals from " +
    s.stores +
    " stores. Every price was read live on 28 Nov 2026 — sale price, usual price and check time on each card. The verdict badge is computed from the numbers, not claimed.</p>" +
    '<div class="stat-strip">' +
    '<div class="stat"><b>' +
    s.count +
    '</b><span>deals checked</span></div>' +
    '<div class="stat"><b>' +
    s.avg +
    '%</b><span>average discount</span></div>' +
    '<div class="stat"><b>' +
    formatMoney(s.totalSave) +
    '</b><span>total savings</span></div>' +
    '<div class="stat"><b>' +
    s.real +
    '</b><span>50%+ real deals</span></div>' +
    "</div>" +
    "</section>" +
    '<section class="controls" aria-label="Search and filter deals">' +
    '<input id="q" type="search" placeholder="Search deals, brands, stores…" value="' +
    esc(state.q) +
    '" aria-label="Search deals">' +
    '<select id="store" aria-label="Filter by store">' +
    storeOpts +
    "</select>" +
    '<select id="minPct" aria-label="Minimum discount">' +
    [0, 25, 40, 50]
      .map(
        (p) =>
          '<option value="' +
          p +
          '"' +
          (state.minPct === p ? " selected" : "") +
          ">" +
          (p === 0 ? "Any discount" : p + "% off or more") +
          "</option>",
      )
      .join("") +
    "</select>" +
    '<select id="sort" aria-label="Sort deals">' +
    [
      ["pct", "Biggest discount first"],
      ["save", "Biggest saving first"],
      ["low", "Lowest price first"],
      ["high", "Highest price first"],
    ]
      .map(
        ([v, label]) =>
          '<option value="' +
          v +
          '"' +
          (state.sort === v ? " selected" : "") +
          ">" +
          label +
          "</option>",
      )
      .join("") +
    "</select>" +
    "</section>" +
    '<div class="chips"><button class="chip' +
    (state.category === "All" ? " active" : "") +
    '" data-cat="All">All categories</button>' +
    chips +
    "</div>" +
    '<p class="result-count">' +
    list.length +
    " of " +
    s.count +
    " deals shown</p>" +
    (list.length
      ? '<div class="grid">' + list.map(card).join("") + "</div>"
      : '<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>');
}

export function renderDetail(root, id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    root.innerHTML =
      '<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a>.</p>';
    return;
  }
  const pct = discountPct(d);
  const v = verdict(d);
  const siblings = deals
    .filter((x) => x.category === d.category && x.id !== d.id)
    .slice(0, 3);
  root.innerHTML =
    '<p class="crumb"><a href="#/">&larr; All deals</a> &middot; ' +
    esc(d.category) +
    "</p>" +
    '<article class="detail">' +
    '<div class="detail-head"><span class="tag">' +
    esc(d.category) +
    "</span><span class=\"store\">" +
    esc(d.store) +
    "</span></div>" +
    "<h1>" +
    esc(d.title) +
    "</h1>" +
    '<div class="detail-prices"><span class="sale big">' +
    formatMoney(d.price) +
    '</span><span class="was big">' +
    formatMoney(d.was) +
    '</span><span class="pct big">-' +
    pct +
    "%</span></div>" +
    '<p class="save big">You save ' +
    formatMoney(savings(d)) +
    " (" +
    pct +
    "% off the usual price of " +
    formatMoney(d.was) +
    ").</p>" +
    '<p class="verdict verdict-' +
    v.level +
    ' big">' +
    v.label +
    "</p>" +
    '<div class="why"><h2>Why this verdict?</h2><p>' +
    v.why +
    " The usual price is the store's list price, and both prices were read on " +
    formatChecked(d.checked) +
    ". Prices can change or sell out during Black Friday weekend, so confirm the price on the store page before buying.</p></div>" +
    (d.note ? '<p class="note big">' + esc(d.note) + "</p>" : "") +
    '<dl class="facts">' +
    "<dt>Store</dt><dd>" +
    esc(d.store) +
    "</dd>" +
    "<dt>Sale price</dt><dd>" +
    formatMoney(d.price) +
    "</dd>" +
    "<dt>Usual price</dt><dd>" +
    formatMoney(d.was) +
    "</dd>" +
    "<dt>Discount</dt><dd>" +
    pct +
    "%</dd>" +
    "<dt>Price checked</dt><dd>" +
    formatChecked(d.checked) +
    "</dd>" +
    "<dt>Price source</dt><dd>" +
    esc(d.source) +
    "</dd>" +
    "</dl>" +
    '<a class="cta big" href="' +
    esc(d.url) +
    '" target="_blank" rel="noopener">View at ' +
    esc(d.store) +
    " &nearr;</a>" +
    "</article>" +
    (siblings.length
      ? '<section class="related"><h2>More ' +
        esc(d.category) +
        ' deals</h2><div class="grid">' +
        siblings.map(card).join("") +
        "</div></section>"
      : "");
}
