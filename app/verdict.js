// The "is it really a deal?" signal. Computed only from the deal's own
// verified numbers — sale price against usual price — never asserted by hand.
// A big cut off a real list price is a real deal; a small cut is a routine
// sale wearing a Black Friday badge. The verdict is honest about that.

export function discountPct(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function savings(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function verdict(deal) {
  const pct = discountPct(deal);
  const save = savings(deal);
  if (pct >= 50) {
    return {
      level: "real",
      label: "REAL DEAL",
      why:
        pct +
        "% off list price — a cut this deep is a genuine Black Friday price, " +
        "not a routine markdown. You save $" +
        save.toFixed(2).replace(/\.00$/, "") +
        ".",
    };
  }
  if (pct >= 35) {
    return {
      level: "strong",
      label: "STRONG DEAL",
      why:
        pct +
        "% off list price, saving $" +
        save.toFixed(2).replace(/\.00$/, "") +
        ". A solid Black Friday cut on a name-brand item.",
    };
  }
  if (pct >= 25) {
    return {
      level: "solid",
      label: "SOLID DEAL",
      why:
        pct +
        "% off list price, saving $" +
        save.toFixed(2).replace(/\.00$/, "") +
        ". Worth it if you already wanted this item.",
    };
  }
  if (pct >= 15) {
    return {
      level: "modest",
      label: "MODEST DEAL",
      why:
        "Only " +
        pct +
        "% off list price. A real saving, but the same item has sold " +
        "near this price before — check the store page before you buy.",
    };
  }
  return {
    level: "weak",
    label: "WEAK DEAL",
    why:
      "Only " +
      pct +
      "% off list price. This is a routine sale with a Black Friday " +
      "badge — do not rush for it.",
  };
}

export function formatMoney(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function formatChecked(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
    ", " +
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) +
    " UTC"
  );
}
