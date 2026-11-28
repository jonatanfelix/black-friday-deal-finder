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
    var key = deal.signal;
    var label = F.LABEL[key] || key;
    var hint = signalHint(key);
    return (
      '<article class="deal" data-signal="' + esc(key) + '" data-id="' + esc(deal.id) + '">' +
        '<div class="deal-top">' +
          '<span class="store" title="' + esc(deal.store) + '">' + esc(deal.store) + '</span>' +
          '<span class="verdict ' + esc(key) + '">' + esc(label) + '</span>' +
        '</div>' +
        '<h2 class="product"><a href="' + url + '" target="_blank" rel="noopener">' + esc(deal.product) + '</a></h2>' +
        '<div class="prices">' +
          '<span class="sale">' + F.money(deal.salePrice) + '</span>' +
          '<span class="was"><span class="was-k">list</span> <span class="was-p">' + F.money(deal.listPrice) + '</span></span>' +
          '<span class="off" title="saving off the ' + esc(F.money(deal.listPrice)) + ' list price">' + F.discount(deal.discountPct) + '</span>' +
          '<span class="save" title="absolute saving off the ' + esc(F.money(deal.listPrice)) + ' list price">' +
            F.money(Math.round(deal.listPrice - deal.salePrice)) + ' off</span>' +
        '</div>' +
        '<p class="evidence"><span class="sr">' + esc(label) + ': </span>' + esc(hint) + '</p>' +
        '<p class="note">' + esc(deal.note) + '</p>' +
        '<p class="prov">' +
          '<span class="checked">checked ' + esc(F.checked(deal.checkedAt)) + '</span>' +
          '<span class="dot" aria-hidden="true">&#183;</span>' +
          '<a class="src" href="' + sourceUrl + '" target="_blank" rel="noopener" title="Source listing">via ' + sourceName + '</a>' +
        '</p>' +
        '<div class="deal-foot">' +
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
      return '<span class="key-item">' +
        '<span class="verdict ' + s.key + '">' + s.label + '</span>' +
        '<span class="key-n">' + (shown[s.key] || 0) + '/' + (all[s.key] || 0) + '</span>' +
        '<span class="key-t">' + esc(s.hint) + '</span>' +
      '</span>';
    });
    return '<span class="key-lead">Signal key</span>' + parts.join("");
  }

  window.DEAL_RENDER = { card: card, grid: grid, legend: legend, esc: esc };
})();
