/* Markup for deal cards and the verdict key. Builds strings, sets them once. */
(function () {
  "use strict";

  var F = window.DEAL_FILTERS;

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function card(deal) {
    var url = esc(deal.url);
    var sourceUrl = esc(deal.source && deal.source.url);
    var sourceName = esc(deal.source && deal.source.name);
    var label = F.LABEL[deal.signal] || deal.signal;
    return (
      '<article class="deal" data-signal="' + esc(deal.signal) + '" data-id="' + esc(deal.id) + '">' +
        '<div class="deal-top">' +
          '<span class="store" title="' + esc(deal.store) + '">' + esc(deal.store) + '</span>' +
          '<span class="verdict ' + esc(deal.signal) + '" title="' + esc(signalHint(deal.signal)) + '">' + esc(label) + '</span>' +
        '</div>' +
        '<h2 class="product"><a href="' + url + '" target="_blank" rel="noopener">' + esc(deal.product) + '</a></h2>' +
        '<div class="prices">' +
          '<span class="sale">' + F.money(deal.salePrice) + '</span>' +
          '<span class="was">' + F.money(deal.listPrice) + '</span>' +
          '<span class="off" title="discount from the usual price">' + F.discount(deal.discountPct) + '</span>' +
        '</div>' +
        '<p class="note">' + esc(deal.note) + '</p>' +
        '<div class="deal-foot">' +
          '<span class="checked">checked ' + esc(F.checked(deal.checkedAt)) + '</span>' +
          '<a class="src" href="' + sourceUrl + '" target="_blank" rel="noopener" title="Source listing">via ' + sourceName + '</a>' +
          '<a class="go" href="' + url + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + ' <span aria-hidden="true">&#8599;</span></a>' +
        '</div>' +
      '</article>'
    );
  }

  function signalHint(key) {
    var found = F.SIGNALS.filter(function (s) { return s.key === key; })[0];
    return found ? found.hint : "";
  }

  function grid(deals) {
    return deals.map(card).join("");
  }

  function legend(allDeals, shownDeals) {
    var all = F.countBy(allDeals, "signal");
    var shown = F.countBy(shownDeals, "signal");
    var parts = F.SIGNALS.map(function (s) {
      var text = s.label + ' <span class="n">' + (shown[s.key] || 0) + '/' + (all[s.key] || 0) + '</span>';
      return '<span class="verdict ' + s.key + '">' + text + '</span>';
    });
    var hint = F.SIGNALS.map(function (s) { return s.hint; }).join(" · ");
    return parts.join("") + '<span class="hint">' + esc(hint) + '</span>';
  }

  window.DEAL_RENDER = { card: card, grid: grid, legend: legend, esc: esc };
})();
