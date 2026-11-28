// Verdicts: what each rating means, and the score that ranks the board.
//
// Every deal carries one verdict, assigned when its price was checked:
//
//   new-low   the lowest price tracked for the product — buy it now
//   strong    a genuinely deep cut well under the usual price
//   routine   a fair price the store runs often — no rush, no rip-off
//   inflated  the "was" price is padded, so the percent off lies
//
// The score blends the verdict with the size of the cut so "Top rated"
// sorting puts real bargains first and anchor-price games last. It is a
// pure function of the deal, so the order is the same on every load.

export const VERDICTS = {
  "new-low": {
    label: "NEW LOW",
    blurb: "The lowest price tracked for this product. If you want it, this is the moment.",
  },
  strong: {
    label: "STRONG",
    blurb: "A genuinely deep cut, well under what this product usually sells for.",
  },
  routine: {
    label: "ROUTINE",
    blurb: "A fair price, but one this store runs often. No need to rush.",
  },
  inflated: {
    label: "INFLATED",
    blurb: "The comparison price is padded, so the headline percent off overstates the saving.",
  },
};

const VERDICT_WEIGHT = { "new-low": 400, strong: 300, routine: 150, inflated: 0 };

export function verdictLabel(key) {
  return VERDICTS[key] ? VERDICTS[key].label : String(key).toUpperCase();
}

export function verdictBlurb(key) {
  return VERDICTS[key] ? VERDICTS[key].blurb : "";
}

export function percentOff(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function dollarsSaved(deal) {
  return Math.max(0, deal.was - deal.price);
}

// The board's total verified savings: every deal's usual price minus its
// sale price, summed and rounded to the cent. Computed from the data, so
// the masthead figure can never drift from the deals on the board.
export function totalSaved(allDeals) {
  return Math.round(allDeals.reduce((sum, d) => sum + dollarsSaved(d), 0) * 100) / 100;
}

// Higher is better. The verdict dominates; percent off and dollars saved
// break the order inside a verdict tier, with diminishing weight so a huge
// ticket price cannot bury a better-rated deal.
export function dealScore(deal) {
  const base = VERDICT_WEIGHT[deal.verdict] ?? 0;
  return base + percentOff(deal) + Math.min(60, Math.round(Math.sqrt(dollarsSaved(deal)) * 2));
}
