/* Wires the controls to the pure filter/sort helpers and the grid renderer. */
(function () {
  "use strict";

  var DEALS = window.DEALS || [];
  var F = window.DEAL_FILTERS;
  var R = window.DEAL_RENDER;

  var $ = function (id) { return document.getElementById(id); };
  var q = $("q");
  var sort = $("sort");
  var stores = $("stores");
  var cats = $("cats");
  var discounts = $("discounts");
  var grid = $("deals");
  var count = $("count");
  var legend = $("legend");
  var empty = $("empty");
  var reset = $("reset");
  var filtersToggle = $("filters-toggle");
  var filtersN = $("filters-n");
  var filtersSection = filtersToggle.closest(".filters");

  var state = { query: "", category: "all", store: "all", minDiscount: 0, sort: "best" };
  var SORTS = ["best", "discount", "price-asc", "price-desc"];
  var THRESHOLDS = [0, 20, 40, 60];

  function byCountThenName(a, b) {
    return b[1] - a[1] || a[0].localeCompare(b[0]);
  }

  function categoryChips() {
    var total = DEALS.length;
    var counts = F.countBy(DEALS, "category");
    var names = Object.keys(counts).sort(function (a, b) { return byCountThenName([a, counts[a]], [b, counts[b]]); });
    var html = chip("cat", "all", "All", total);
    names.forEach(function (name) { html += chip("cat", name, name, counts[name]); });
    cats.innerHTML = html;
  }

  function storeChips() {
    var total = DEALS.length;
    var counts = F.countBy(DEALS, "store");
    var names = Object.keys(counts).sort(function (a, b) { return a.localeCompare(b); });
    var html = chip("store", "all", "All stores", total);
    names.forEach(function (name) { html += chip("store", name, name, counts[name]); });
    stores.innerHTML = html;
  }

  function chip(kind, value, label, n) {
    var pressed = kind === "cat" ? state.category === value : state.store === value;
    return '<button type="button" class="chip" data-' + kind + '="' + R.esc(value) + '" aria-pressed="' +
      (pressed ? "true" : "false") + '">' + R.esc(label) +
      ' <span class="n">' + n + '</span></button>';
  }

  function discountChips() {
    discounts.innerHTML = THRESHOLDS.map(function (min) {
      var label = min === 0 ? "Any" : min + "%+";
      return '<button type="button" class="chip" data-min="' + min + '" aria-pressed="' +
        (state.minDiscount === min ? "true" : "false") + '">' + label + '</button>';
    }).join("");
  }

  function setPressed() {
    Array.prototype.forEach.call(cats.querySelectorAll("[data-cat]"), function (el) {
      el.setAttribute("aria-pressed", el.getAttribute("data-cat") === state.category ? "true" : "false");
    });
    Array.prototype.forEach.call(stores.querySelectorAll("[data-store]"), function (el) {
      el.setAttribute("aria-pressed", el.getAttribute("data-store") === state.store ? "true" : "false");
    });
    Array.prototype.forEach.call(discounts.querySelectorAll("[data-min]"), function (el) {
      el.setAttribute("aria-pressed", Number(el.getAttribute("data-min")) === state.minDiscount ? "true" : "false");
    });
  }

  function setFilterCount() {
    var active = (state.category !== "all" ? 1 : 0) + (state.store !== "all" ? 1 : 0);
    filtersN.textContent = active;
    filtersToggle.setAttribute("aria-label", "Filters, " + active + " active");
  }

  function closeChipsOnPhone() {
    if (window.matchMedia("(max-width: 720px)").matches) {
      filtersToggle.setAttribute("aria-expanded", "false");
      filtersSection.classList.remove("chips-open");
    }
  }

  function render() {
    var filtered = F.filterDeals(DEALS, state);
    var sorted = F.sortDeals(filtered, state.sort);
    grid.innerHTML = R.grid(sorted);
    count.innerHTML = "<b>" + sorted.length + "</b> of " + DEALS.length + " deals";
    legend.innerHTML = R.legend(DEALS, sorted);
    empty.hidden = sorted.length !== 0;
    setPressed();
    setFilterCount();
    saveState();
  }

  function saveState() {
    var params = new URLSearchParams();
    if (state.query) params.set("q", state.query);
    if (state.category !== "all") params.set("cat", state.category);
    if (state.store !== "all") params.set("store", state.store);
    if (state.minDiscount) params.set("min", String(state.minDiscount));
    if (state.sort !== "best") params.set("sort", state.sort);
    var hash = params.toString();
    try {
      history.replaceState(null, "", hash ? "#" + hash : location.pathname + location.search);
    } catch (e) { /* file:// in some browsers blocks replaceState */ }
  }

  function readState() {
    var params;
    try { params = new URLSearchParams(location.hash.replace(/^#/, "")); } catch (e) { return; }
    if (params.get("q")) state.query = params.get("q").slice(0, 80);
    var cat = params.get("cat");
    if (cat && DEALS.some(function (d) { return d.category === cat; })) state.category = cat;
    var st = params.get("store");
    if (st && DEALS.some(function (d) { return d.store === st; })) state.store = st;
    var min = Number(params.get("min"));
    if (THRESHOLDS.indexOf(min) !== -1) state.minDiscount = min;
    var s = params.get("sort");
    if (SORTS.indexOf(s) !== -1) state.sort = s;
    q.value = state.query;
    sort.value = state.sort;
  }

  function resetAll() {
    state = { query: "", category: "all", store: "all", minDiscount: 0, sort: "best" };
    q.value = "";
    sort.value = "best";
    render();
    q.focus();
  }

  q.addEventListener("input", function () {
    state.query = q.value;
    render();
  });

  sort.addEventListener("change", function () {
    state.sort = SORTS.indexOf(sort.value) !== -1 ? sort.value : "best";
    render();
  });

  cats.addEventListener("click", function (event) {
    var button = event.target.closest("[data-cat]");
    if (!button) return;
    state.category = button.getAttribute("data-cat");
    render();
    closeChipsOnPhone();
  });

  stores.addEventListener("click", function (event) {
    var button = event.target.closest("[data-store]");
    if (!button) return;
    state.store = button.getAttribute("data-store");
    render();
    closeChipsOnPhone();
  });

  discounts.addEventListener("click", function (event) {
    var button = event.target.closest("[data-min]");
    if (!button) return;
    state.minDiscount = Number(button.getAttribute("data-min"));
    render();
  });

  filtersToggle.addEventListener("click", function () {
    var open = filtersToggle.getAttribute("aria-expanded") === "true";
    filtersToggle.setAttribute("aria-expanded", open ? "false" : "true");
    filtersSection.classList.toggle("chips-open", !open);
  });

  reset.addEventListener("click", resetAll);

  if (!DEALS.length) {
    count.textContent = "0 deals";
    empty.hidden = false;
    return;
  }

  document.getElementById("stat-deals").textContent = DEALS.length;
  document.getElementById("stat-stores").textContent = Object.keys(F.countBy(DEALS, "store")).length;
  categoryChips();
  storeChips();
  discountChips();
  readState();
  render();
})();
