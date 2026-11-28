/* Filtering, sorting and formatting for the deal grid. No DOM, no network. */
(function () {
  "use strict";

  var SIGNALS = [
    { key: "new-low", label: "New low", rank: 0, hint: "at or below the reported low" },
    { key: "strong", label: "Strong", rank: 1, hint: "deep cut against the store's own list price" },
    { key: "routine", label: "Routine", rank: 2, hint: "ordinary sale cut" },
    { key: "inflated", label: "Inflated", rank: 3, hint: "reference price looks soft" }
  ];

  var RANK = {};
  var LABEL = {};
  SIGNALS.forEach(function (s) {
    RANK[s.key] = s.rank;
    LABEL[s.key] = s.label;
  });

  var MONEY = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function money(value) {
    return "$" + MONEY.format(Number(value));
  }

  function discount(value) {
    return "-" + Math.round(Number(value)) + "%";
  }

  function checked(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "check time unknown";
    var hh = String(d.getUTCHours()).padStart(2, "0");
    var mm = String(d.getUTCMinutes()).padStart(2, "0");
    return d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] + " · " + hh + ":" + mm + " UTC";
  }

  function matches(deal, state) {
    if (state.category !== "all" && deal.category !== state.category) return false;
    if (state.store !== "all" && deal.store !== state.store) return false;
    if (Number(deal.discountPct) < state.minDiscount) return false;
    var q = state.query.trim().toLowerCase();
    if (!q) return true;
    var haystack = [deal.product, deal.store, deal.category, deal.signal, deal.note].join(" ").toLowerCase();
    return q.split(/\s+/).every(function (word) {
      return haystack.indexOf(word) !== -1;
    });
  }

  function filterDeals(deals, state) {
    return deals.filter(function (deal) { return matches(deal, state); });
  }

  function sortDeals(deals, mode) {
    var copy = deals.slice();
    copy.sort(function (a, b) {
      if (mode === "price-asc") return a.salePrice - b.salePrice || b.discountPct - a.discountPct;
      if (mode === "price-desc") return b.salePrice - a.salePrice || b.discountPct - a.discountPct;
      if (mode === "discount") return b.discountPct - a.discountPct || a.salePrice - b.salePrice;
      return (RANK[a.signal] - RANK[b.signal]) || (b.discountPct - a.discountPct) || (a.salePrice - b.salePrice);
    });
    return copy;
  }

  function countBy(deals, key) {
    var out = {};
    deals.forEach(function (deal) {
      out[deal[key]] = (out[deal[key]] || 0) + 1;
    });
    return out;
  }

  window.DEAL_FILTERS = {
    SIGNALS: SIGNALS,
    RANK: RANK,
    LABEL: LABEL,
    money: money,
    discount: discount,
    checked: checked,
    filterDeals: filterDeals,
    sortDeals: sortDeals,
    countBy: countBy
  };
})();
