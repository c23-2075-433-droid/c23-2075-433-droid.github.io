/* Interactive portfolio demonstrations.
   Frontend only, fictional data (data/demo-data.js), state kept in memory.
   Each demo is mounted on an element with data-demo="<name>". */
(function () {
  "use strict";
  var DATA = window.DEMO_DATA;
  if (!DATA) return;

  /* Helpers ---------------------------------------------------------------- */
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function parseISO(s) { var p = s.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function fmtDate(s, withDay) {
    if (!s) return "—";
    var d = typeof s === "string" ? parseISO(s) : s;
    return (withDay ? DAYS[d.getUTCDay()] + ", " : "") + MONTHS[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear();
  }
  function addDays(s, n) { var d = parseISO(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function pct(n) { return (Math.round(n * 10) / 10).toFixed(1) + "%"; }
  function opts(list, current) {
    return list.map(function (o) {
      var v = typeof o === "string" ? o : o.value, l = typeof o === "string" ? o : o.label;
      return '<option value="' + esc(v) + '"' + (v === current ? " selected" : "") + ">" + esc(l) + "</option>";
    }).join("");
  }
  function chips(name, list, current, label) {
    return '<div class="chips" role="group" aria-label="' + esc(label) + '">' + list.map(function (v) {
      return '<button type="button" class="chip" data-action="set" data-field="' + name + '" data-value="' + esc(v) +
        '" data-key="' + name + "-" + esc(v) + '" aria-pressed="' + (v === current) + '">' + esc(v) + "</button>";
    }).join("") + "</div>";
  }
  function uniq(list) { return list.filter(function (v, i) { return list.indexOf(v) === i; }); }
  var todayISO = (function () { var d = new Date(); return iso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))); })();

  /* Generic mount: shell, event delegation, focus-preserving re-render ----- */
  function mount(root, demo) {
    var state = demo.init();
    root.classList.add("demo--ready");
    var body = root.querySelector("[data-demo-body]");
    var live = root.querySelector("[data-demo-live]");

    function render(message) {
      var active = document.activeElement;
      var key = active && root.contains(active) ? active.getAttribute("data-key") : null;
      var caret = key && active.selectionStart != null ? [active.selectionStart, active.selectionEnd] : null;
      body.innerHTML = demo.render(state);
      if (key) {
        var next = body.querySelector('[data-key="' + key + '"]');
        if (next) {
          next.focus({ preventScroll: true });
          if (caret && next.setSelectionRange) { try { next.setSelectionRange(caret[0], caret[1]); } catch (e) { /* not a text field */ } }
        }
      }
      if (message && live) { live.textContent = ""; setTimeout(function () { live.textContent = message; }, 30); }
    }

    function handle(e, type) {
      var el = e.target.closest(type === "click" ? "[data-action]" : "[data-input]");
      if (!el || !root.contains(el)) return;
      var msg = type === "click"
        ? demo.action(state, el.getAttribute("data-action"), el)
        : demo.input(state, el.getAttribute("data-input"), el.value, el);
      render(msg);
    }

    root.addEventListener("click", function (e) {
      if (e.target.closest("[data-demo-reset]")) {
        state = demo.init();
        render("Demo reset to its starting data.");
        var b = root.querySelector("[data-demo-reset]"); if (b) b.focus();
        return;
      }
      handle(e, "click");
    });
    root.addEventListener("input", function (e) { if (e.target.matches("input[type=search], input[type=text]")) handle(e, "input"); });
    root.addEventListener("change", function (e) { if (e.target.matches("select, input[type=date]")) handle(e, "change"); });
    render();
  }

  /* 1. DMS library --------------------------------------------------------- */
  var dms = {
    init: function () { return { docs: clone(DATA.dms.documents), q: "", cls: "All", status: "All", sel: "d3" }; },
    visible: function (s) {
      var q = s.q.trim().toLowerCase();
      return s.docs.filter(function (d) {
        return (s.cls === "All" || d.cls === s.cls) &&
          (s.status === "All" ? d.status !== "Archived" : d.status === s.status) &&
          (!q || (d.title + " " + d.code + " " + d.dept).toLowerCase().indexOf(q) > -1);
      });
    },
    render: function (s) {
      var list = dms.visible(s), L = DATA.dms.levels;
      var sel = s.docs.filter(function (d) { return d.id === s.sel; })[0];
      var rows = list.length ? list.map(function (d) {
        return '<li><button type="button" class="demo-row" data-action="select" data-id="' + d.id + '" data-key="row-' + d.id + '" aria-current="' + (d.id === s.sel) + '">' +
          '<span class="demo-row__title">' + esc(d.title) + "</span>" +
          '<span class="demo-row__meta">' + esc(d.code) + " · Rev." + String(d.rev).padStart(2, "0") + " · " + esc(d.cls) + "</span>" +
          '<span class="badge" data-tone="' + esc(d.status) + '">' + esc(d.status) + "</span></button></li>";
      }).join("") : '<li class="demo-empty">No documents match these filters.</li>';

      var detail = '<p class="demo-empty">Select a document to see its details.</p>';
      if (sel) {
        var steps = L.map(function (name, i) {
          var st = i < sel.approved ? "Approved" : (i === sel.approved && sel.status === "Pending" ? "Waiting for approval" : "Not started");
          return '<li class="step" data-state="' + (i < sel.approved ? "done" : i === sel.approved && sel.status === "Pending" ? "current" : "todo") + '"><span class="step__mark" aria-hidden="true"></span><span>' + esc(name) + '</span><span class="step__state">' + st + "</span></li>";
        }).join("");
        var act = "";
        if (sel.status === "Pending") act = '<button type="button" class="btn btn--primary btn--small" data-action="approve" data-key="act">Approve ' + esc(L[sel.approved].split(" ·")[0]) + "</button>";
        else if (sel.status === "Published") act = '<button type="button" class="btn btn--secondary btn--small" data-action="archive" data-key="act">Archive document</button>';
        else if (sel.status === "Archived") act = '<button type="button" class="btn btn--secondary btn--small" data-action="restore" data-key="act">Restore to library</button>';
        detail = '<h3 class="demo-detail__title">' + esc(sel.title) + "</h3>" +
          '<dl class="demo-dl"><dt>Code</dt><dd class="mono">' + esc(sel.code) + " Rev." + String(sel.rev).padStart(2, "0") + "</dd>" +
          "<dt>Department</dt><dd>" + esc(sel.dept) + "</dd><dt>Type</dt><dd>" + esc(sel.type) + "</dd>" +
          "<dt>Classification</dt><dd>" + esc(sel.cls) + "</dd><dt>Status</dt><dd>" + esc(sel.status) + "</dd>" +
          "<dt>Published</dt><dd>" + fmtDate(sel.published) + "</dd></dl>" +
          '<p class="demo-label">Approval levels</p><ol class="steps-mini">' + steps + "</ol>" +
          '<div class="demo-actions">' + act + "</div>";
      }

      return '<div class="demo-controls">' +
          '<div class="field field--grow"><label for="dms-q">Search</label><input id="dms-q" type="search" placeholder="Title, code or department" value="' + esc(s.q) + '" data-input="q" data-key="q" autocomplete="off"></div>' +
          '<div class="field"><label for="dms-status">Status</label><select id="dms-status" data-input="status" data-key="status">' +
            opts([{ value: "All", label: "In library (all)" }, "Published", "Pending", "Archived"], s.status) + "</select></div>" +
        "</div>" +
        chips("cls", ["All", "Public", "Internal", "Restricted", "Confidential"], s.cls, "Filter by classification") +
        '<p class="demo-count">' + list.length + " of " + s.docs.length + " documents</p>" +
        '<div class="demo-split"><ul class="demo-list" role="list" aria-label="Documents">' + rows + "</ul>" +
        '<section class="demo-detail" aria-label="Document details">' + detail + "</section></div>";
    },
    action: function (s, a, el) {
      var d = s.docs.filter(function (x) { return x.id === s.sel; })[0];
      if (a === "set") { s[el.getAttribute("data-field")] = el.getAttribute("data-value"); return dms.visible(s).length + " documents shown."; }
      if (a === "select") { s.sel = el.getAttribute("data-id"); return null; }
      if (!d) return null;
      if (a === "approve") {
        var lvl = DATA.dms.levels[d.approved].split(" ·")[0];
        d.approved += 1;
        if (d.approved >= DATA.dms.levels.length) { d.status = "Published"; d.published = todayISO; return lvl + " approved. " + d.title + " is now published."; }
        return lvl + " approved. Waiting for " + DATA.dms.levels[d.approved].split(" ·")[0] + ".";
      }
      if (a === "archive") { d.status = "Archived"; if (s.status !== "Archived") s.status = "Archived"; return d.title + " moved to the archive."; }
      if (a === "restore") { d.status = "Published"; s.status = "All"; return d.title + " restored to the library."; }
      return null;
    },
    input: function (s, f, v) { s[f] = v; return f === "q" ? null : dms.visible(s).length + " documents shown."; }
  };

  /* 2. AuditFlow CAR registry --------------------------------------------- */
  var audit = {
    init: function () { return { cars: clone(DATA.audit.cars), dept: "All", status: "All", rating: "All", sel: "CAR-01" }; },
    visible: function (s) {
      return s.cars.filter(function (c) {
        return (s.dept === "All" || c.dept === s.dept) && (s.status === "All" || c.status === s.status) && (s.rating === "All" || c.rating === s.rating);
      });
    },
    render: function (s) {
      var cars = s.cars, total = cars.length;
      function count(f) { return cars.filter(f).length; }
      var open = count(function (c) { return c.status === "Open"; });
      var resp = count(function (c) { return c.status === "Responded"; });
      var closed = count(function (c) { return c.status === "Closed"; });
      var depts = uniq(cars.map(function (c) { return c.dept; })).sort();
      var deptBars = depts.map(function (d) {
        var t = count(function (c) { return c.dept === d; }), cl = count(function (c) { return c.dept === d && c.status === "Closed"; });
        return '<li class="bar"><span class="bar__label">' + esc(d) + '</span><span class="bar__track" aria-hidden="true"><span class="bar__fill" style="width:' + (cl / t * 100) + '%"></span><span class="bar__rest" style="width:' + ((t - cl) / t * 100) + '%"></span></span><span class="bar__value">' + cl + " of " + t + " closed</span></li>";
      }).join("");
      var list = audit.visible(s);
      var rows = list.length ? list.map(function (c) {
        return '<li><button type="button" class="demo-row" data-action="select" data-id="' + c.id + '" data-key="row-' + c.id + '" aria-current="' + (c.id === s.sel) + '">' +
          '<span class="demo-row__title">' + esc(c.id) + " · " + esc(c.dept) + "</span>" +
          '<span class="demo-row__meta">' + esc(c.clause) + " · " + esc(c.rating) + "</span>" +
          '<span class="badge" data-tone="' + esc(c.status) + '">' + esc(c.status) + "</span></button></li>";
      }).join("") : '<li class="demo-empty">No CARs match these filters.</li>';

      var c = cars.filter(function (x) { return x.id === s.sel; })[0], detail = '<p class="demo-empty">Select a CAR to see its details.</p>';
      if (c) {
        var r = DATA.audit.sampleResponse;
        var response = c.status === "Open" ? '<p class="demo-muted">Waiting for the auditee\'s response.</p>' :
          '<dl class="demo-dl"><dt>Root cause</dt><dd>' + esc(r.rootCause) + "</dd><dt>Correction</dt><dd>" + esc(r.correction) + "</dd><dt>Corrective action</dt><dd>" + esc(r.action) + "</dd></dl>";
        var act = c.status === "Open" ? '<button type="button" class="btn btn--primary btn--small" data-action="respond" data-key="act">Record auditee response</button>' :
          c.status === "Responded" ? '<button type="button" class="btn btn--primary btn--small" data-action="close" data-key="act">Verify and close CAR</button>' :
          '<button type="button" class="btn btn--secondary btn--small" data-action="reopen" data-key="act">Reopen CAR</button>';
        detail = '<h3 class="demo-detail__title">' + esc(c.id) + "</h3>" +
          '<dl class="demo-dl"><dt>Department</dt><dd>' + esc(c.dept) + "</dd><dt>Clause</dt><dd>" + esc(c.clause) + "</dd><dt>Rating</dt><dd>" + esc(c.rating) + " non-conformity</dd><dt>Status</dt><dd>" + esc(c.status) + "</dd></dl>" +
          '<p class="demo-label">Finding</p><p>' + esc(c.finding) + "</p>" +
          '<p class="demo-label">Auditee response</p>' + response +
          '<div class="demo-actions">' + act + "</div>";
      }

      return '<p class="demo-label">' + esc(DATA.audit.cycle) + "</p>" +
        '<dl class="kpis">' +
          '<div><dt>Total CARs</dt><dd>' + total + "</dd></div>" +
          "<div><dt>Open</dt><dd>" + open + "</dd></div>" +
          "<div><dt>Responded</dt><dd>" + resp + "</dd></div>" +
          "<div><dt>Closed</dt><dd>" + closed + "</dd></div>" +
          "<div><dt>Completion rate</dt><dd>" + Math.round(closed / total * 100) + "%</dd></div>" +
        "</dl>" +
        '<p class="demo-label">Closed CARs by department</p><ul class="bars" role="list">' + deptBars + "</ul>" +
        '<div class="demo-controls">' +
          '<div class="field"><label for="af-dept">Department</label><select id="af-dept" data-input="dept" data-key="dept">' + opts(["All"].concat(depts), s.dept) + "</select></div>" +
          '<div class="field"><label for="af-status">Status</label><select id="af-status" data-input="status" data-key="status">' + opts(["All", "Open", "Responded", "Closed"], s.status) + "</select></div>" +
          '<div class="field"><label for="af-rating">Rating</label><select id="af-rating" data-input="rating" data-key="rating">' + opts(["All", "Major", "Minor"], s.rating) + "</select></div>" +
        "</div>" +
        '<p class="demo-count">' + list.length + " of " + total + " CARs</p>" +
        '<div class="demo-split"><ul class="demo-list" role="list" aria-label="Corrective action requests">' + rows + "</ul>" +
        '<section class="demo-detail" aria-label="CAR details">' + detail + "</section></div>";
    },
    action: function (s, a, el) {
      if (a === "select") { s.sel = el.getAttribute("data-id"); return null; }
      var c = s.cars.filter(function (x) { return x.id === s.sel; })[0];
      if (!c) return null;
      if (a === "respond") { c.status = "Responded"; return c.id + ": auditee response recorded."; }
      if (a === "close") { c.status = "Closed"; return c.id + " closed. Dashboard updated."; }
      if (a === "reopen") { c.status = "Open"; return c.id + " reopened. Dashboard updated."; }
      return null;
    },
    input: function (s, f, v) { s[f] = v; return audit.visible(s).length + " CARs shown."; }
  };

  /* 3. ABRA risk scoring --------------------------------------------------- */
  function level(score) { return score >= 20 ? "Critical" : score >= 10 ? "High" : score >= 5 ? "Medium" : "Low"; }
  var risk = {
    init: function () { return { assets: clone(DATA.risk.assets), lvl: "All", sel: "A-05" }; },
    render: function (s) {
      var A = s.assets;
      A.forEach(function (a) { a.score = a.likelihood * a.impact; a.level = level(a.score); });
      var levels = ["Low", "Medium", "High", "Critical"];
      var tiles = levels.map(function (l) {
        return '<div data-level="' + l + '"><dt>' + l + "</dt><dd>" + A.filter(function (a) { return a.level === l; }).length + "</dd></div>";
      }).join("");
      var matrix = "";
      for (var li = 5; li >= 1; li--) {
        matrix += "<tr><th scope=\"row\">" + li + "</th>";
        for (var im = 1; im <= 5; im++) {
          var n = A.filter(function (a) { return a.likelihood === li && a.impact === im; }).length;
          matrix += '<td data-level="' + level(li * im) + '"' + (n ? ' class="has"' : "") + ">" + (n ? n : '<span class="visually-hidden">0</span>') + "</td>";
        }
        matrix += "</tr>";
      }
      var list = A.filter(function (a) { return s.lvl === "All" || a.level === s.lvl; });
      var rows = list.length ? list.map(function (a) {
        return '<li><button type="button" class="demo-row" data-action="select" data-id="' + a.id + '" data-key="row-' + a.id + '" aria-current="' + (a.id === s.sel) + '">' +
          '<span class="demo-row__title">' + esc(a.name) + "</span>" +
          '<span class="demo-row__meta">' + esc(a.type) + " · " + esc(a.dept) + "</span>" +
          '<span class="badge" data-tone="' + a.level + '">' + a.score + " · " + a.level + "</span></button></li>";
      }).join("") : '<li class="demo-empty">No assets at this risk level.</li>';

      var a = A.filter(function (x) { return x.id === s.sel; })[0], detail = '<p class="demo-empty">Select an asset to assess it.</p>';
      if (a) {
        var scale = function (field, label) {
          var b = "";
          for (var i = 1; i <= 5; i++) b += '<button type="button" class="seg__btn" data-action="score" data-field="' + field + '" data-value="' + i + '" data-key="' + field + i + '" aria-pressed="' + (a[field] === i) + '">' + i + "</button>";
          return '<div class="seg-field"><p class="demo-label" id="lbl-' + field + '">' + label + '</p><div class="seg" role="group" aria-labelledby="lbl-' + field + '">' + b + "</div></div>";
        };
        detail = '<h3 class="demo-detail__title">' + esc(a.name) + "</h3>" +
          '<dl class="demo-dl"><dt>Asset</dt><dd>' + esc(a.id) + " · " + esc(a.type) + "</dd><dt>Department</dt><dd>" + esc(a.dept) + "</dd>" +
          "<dt>Vulnerability</dt><dd>" + esc(a.vuln) + "</dd><dt>Existing control</dt><dd>" + esc(a.control) + "</dd></dl>" +
          scale("likelihood", "Likelihood (1 = rare, 5 = almost certain)") + scale("impact", "Impact (1 = minimal, 5 = severe)") +
          '<p class="risk-result" data-level="' + a.level + '"><span class="demo-label">Risk rating</span><strong>' + a.likelihood + " × " + a.impact + " = " + a.score + "</strong><span>" + a.level + "</span></p>" +
          '<div class="field"><label for="abra-treat">Treatment</label><select id="abra-treat" data-input="treatment" data-key="treatment">' + opts(["Mitigate", "Accept", "Transfer", "Avoid"], a.treatment) + "</select></div>";
      }
      return '<div class="demo-split demo-split--top"><dl class="kpis kpis--4">' + tiles + "</dl>" +
        '<figure class="matrix"><table><caption>Assets by likelihood (rows) and impact (columns)</caption><thead><tr><th scope="col"><span class="visually-hidden">Likelihood</span></th><th scope="col">1</th><th scope="col">2</th><th scope="col">3</th><th scope="col">4</th><th scope="col">5</th></tr></thead><tbody>' + matrix + "</tbody></table>" +
        '<figcaption class="demo-muted">Higher ratings are shaded more strongly. Rating = likelihood × impact: 1–4 Low, 5–9 Medium, 10–19 High, 20–25 Critical.</figcaption></figure></div>' +
        chips("lvl", ["All"].concat(levels), s.lvl, "Filter by risk level") +
        '<p class="demo-count">' + list.length + " of " + A.length + " assets</p>" +
        '<div class="demo-split"><ul class="demo-list" role="list" aria-label="Assets">' + rows + "</ul>" +
        '<section class="demo-detail" aria-label="Risk assessment">' + detail + "</section></div>";
    },
    action: function (s, act, el) {
      if (act === "set") { s.lvl = el.getAttribute("data-value"); return null; }
      if (act === "select") { s.sel = el.getAttribute("data-id"); return null; }
      if (act === "score") {
        var a = s.assets.filter(function (x) { return x.id === s.sel; })[0];
        a[el.getAttribute("data-field")] = Number(el.getAttribute("data-value"));
        var sc = a.likelihood * a.impact;
        return "Risk rating " + sc + ", " + level(sc) + ".";
      }
      return null;
    },
    input: function (s, f, v) {
      var a = s.assets.filter(function (x) { return x.id === s.sel; })[0];
      if (a && f === "treatment") { a.treatment = v; return "Treatment set to " + v + "."; }
      return null;
    }
  };

  /* 4. Attendance KPI ------------------------------------------------------- */
  function rng(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  function workingDays(key) {
    var p = key.split("-"), y = +p[0], m = +p[1] - 1, out = [];
    for (var d = new Date(Date.UTC(y, m, 1)); d.getUTCMonth() === m; d.setUTCDate(d.getUTCDate() + 1)) {
      var w = d.getUTCDay(); if (w > 0 && w < 6) out.push(iso(d));
    }
    return out;
  }
  function records(key, mi, member) {
    var r = rng(key.replace("-", "") * 1 + mi * 7919);
    return workingDays(key).map(function (day) {
      var absent = r() < 0.06 + mi * 0.008;
      var tin = 465 + Math.floor(r() * 35), tout = 1020 + Math.floor(r() * 45);
      function hm(t) { return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); }
      return { day: day, present: !absent, tin: absent ? "" : hm(tin), tout: absent ? "" : hm(tout) };
    });
  }
  var attendance = {
    init: function () { return { month: DATA.attendance.months[2].key, member: null, report: false }; },
    stats: function (s) {
      return DATA.attendance.members.map(function (m, i) {
        var rec = records(s.month, i, m), p = rec.filter(function (x) { return x.present; }).length;
        return { name: m, present: p, days: rec.length, rate: p / rec.length * 100, rec: rec };
      });
    },
    render: function (s) {
      var st = attendance.stats(s), label = DATA.attendance.months.filter(function (m) { return m.key === s.month; })[0].label;
      var rows = st.map(function (m) {
        return "<tr><th scope=\"row\"><button type=\"button\" class=\"link-btn\" data-action=\"member\" data-name=\"" + esc(m.name) + "\" data-key=\"m-" + esc(m.name) + "\" aria-pressed=\"" + (s.member === m.name) + "\">" + esc(m.name) + "</button></th>" +
          "<td>" + m.present + "</td><td>" + m.days + "</td><td><span class=\"pct\"><span class=\"pct__bar\" aria-hidden=\"true\"><span style=\"width:" + m.rate + "%\"></span></span>" + pct(m.rate) + "</span></td></tr>";
      }).join("");
      var report = "";
      if (s.report) {
        var avg = st.reduce(function (a, m) { return a + m.rate; }, 0) / st.length;
        var sorted = st.slice().sort(function (a, b) { return b.rate - a.rate; });
        var t = DATA.attendance.exampleTarget, met = st.filter(function (m) { return m.rate >= t; }).length;
        report = '<section class="kpi-report" aria-label="KPI summary">' +
          '<p class="demo-label">Attendance KPI · ' + esc(label) + "</p>" +
          '<dl class="kpis"><div><dt>Team average</dt><dd>' + pct(avg) + "</dd></div>" +
          "<div><dt>Highest</dt><dd>" + pct(sorted[0].rate) + '<small>' + esc(sorted[0].name) + "</small></dd></div>" +
          "<div><dt>Lowest</dt><dd>" + pct(sorted[sorted.length - 1].rate) + '<small>' + esc(sorted[sorted.length - 1].name) + "</small></dd></div>" +
          "<div><dt>At or above " + t + "%</dt><dd>" + met + " of " + st.length + "</dd></div></dl>" +
          '<p class="demo-muted">The ' + t + "% target is an example for this demo. Attendance % = days present ÷ working days (Monday to Friday).</p></section>";
      }
      var log = "";
      if (s.member) {
        var m = st.filter(function (x) { return x.name === s.member; })[0];
        log = '<section class="demo-detail" aria-label="Daily records for ' + esc(m.name) + '"><h3 class="demo-detail__title">' + esc(m.name) + " · " + esc(label) + "</h3>" +
          '<div class="table-box"><table class="demo-table"><thead><tr><th scope="col">Date</th><th scope="col">Time in</th><th scope="col">Time out</th></tr></thead><tbody>' +
          m.rec.map(function (r) { return "<tr><td>" + fmtDate(r.day, true) + "</td>" + (r.present ? "<td>" + r.tin + "</td><td>" + r.tout + "</td>" : '<td colspan="2">Absent</td>') + "</tr>"; }).join("") +
          "</tbody></table></div></section>";
      }
      return '<div class="demo-controls"><div class="field"><label for="att-month">Month</label><select id="att-month" data-input="month" data-key="month">' +
          opts(DATA.attendance.months.map(function (m) { return { value: m.key, label: m.label }; }), s.month) + "</select></div>" +
          '<button type="button" class="btn btn--primary btn--small" data-action="report" data-key="report">Generate KPI report</button></div>' +
        '<div class="table-box"><table class="demo-table"><caption class="visually-hidden">Attendance for ' + esc(label) + '</caption><thead><tr><th scope="col">Member</th><th scope="col">Present</th><th scope="col">Working days</th><th scope="col">Attendance</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
        '<p class="demo-muted">Select a name to see daily time in and time out.</p>' + report + log;
    },
    action: function (s, a, el) {
      if (a === "report") { s.report = true; return "KPI report generated."; }
      if (a === "member") { var n = el.getAttribute("data-name"); s.member = s.member === n ? null : n; return s.member ? "Showing daily records for " + n + "." : null; }
      return null;
    },
    input: function (s, f, v) { s.month = v; s.report = false; return "Showing " + DATA.attendance.months.filter(function (m) { return m.key === v; })[0].label + "."; }
  };

  /* 5. Follow-up timing ---------------------------------------------------- */
  var followup = {
    init: function () { return { crit: "Medium", due: "2026-12-01" }; },
    render: function (s) {
      var t = DATA.followup.timing[s.crit];
      var steps = [["1st follow-up", t.first], ["2nd follow-up", t.second], ["Escalation", t.escalate]];
      var valid = /^\d{4}-\d{2}-\d{2}$/.test(s.due);
      var out = valid ? '<ol class="timeline-mini"><li><span class="demo-label">Due date</span><strong>' + fmtDate(s.due, true) + "</strong></li>" +
        steps.map(function (x) { return '<li><span class="demo-label">' + x[0] + " · +" + x[1] + " day" + (x[1] > 1 ? "s" : "") + "</span><strong>" + fmtDate(addDays(s.due, x[1]), true) + "</strong></li>"; }).join("") + "</ol>"
        : '<p class="demo-empty">Enter a due date to see the schedule.</p>';
      return chips("crit", ["Low", "Medium", "High", "Critical"], s.crit, "Criticality") +
        '<div class="demo-controls"><div class="field"><label for="fu-due">Due date</label><input id="fu-due" type="date" value="' + esc(s.due) + '" data-input="due" data-key="due"></div></div>' +
        out + '<p class="demo-muted">Uses the default timings from the system\'s settings (calendar days after the due date).</p>';
    },
    action: function (s, a, el) { if (a === "set") { s.crit = el.getAttribute("data-value"); var t = DATA.followup.timing[s.crit]; return s.crit + ": follow-ups after " + t.first + " and " + t.second + " days, escalation after " + t.escalate + "."; } return null; },
    input: function (s, f, v) { s.due = v; return v ? "Schedule updated." : null; }
  };

  /* 6. Portal access ------------------------------------------------------- */
  var portal = {
    init: function () { return { users: clone(DATA.portal.users), sel: "u1" }; },
    render: function (s) {
      var u = s.users.filter(function (x) { return x.id === s.sel; })[0], sys = DATA.portal.systems;
      var userBtns = s.users.map(function (x) {
        return '<button type="button" class="chip" data-action="user" data-id="' + x.id + '" data-key="u-' + x.id + '" aria-pressed="' + (x.id === s.sel) + '">' + esc(x.name) + "</button>";
      }).join("");
      var rows = sys.map(function (n) {
        return '<div class="field field--row"><label for="acc-' + n + '">' + n + '</label><select id="acc-' + n + '" data-input="' + n + '" data-key="acc-' + n + '">' + opts(Object.keys(DATA.portal.roles), u.access[n]) + "</select><span class=\"demo-muted\">" + esc(DATA.portal.roles[u.access[n]]) + "</span></div>";
      }).join("");
      var tabs = sys.filter(function (n) { return u.access[n] !== "No access"; });
      var bar = tabs.length ? tabs.map(function (n, i) { return '<span class="fake-tab' + (i === 0 ? " is-on" : "") + '">' + n + (u.access[n] === "Admin" ? " · Admin" : "") + "</span>"; }).join("") : '<span class="demo-muted">No systems available to this user.</span>';
      return '<div class="chips" role="group" aria-label="Choose a user">' + userBtns + "</div>" +
        '<p class="demo-muted">' + esc(u.name) + " · " + esc(u.dept) + "</p>" +
        '<div class="access-grid">' + rows + "</div>" +
        '<p class="demo-label">What this user sees after signing in</p>' +
        '<div class="fake-bar" aria-live="off"><span class="fake-brand">Portal</span>' + bar + "</div>";
    },
    action: function (s, a, el) { if (a === "user") { s.sel = el.getAttribute("data-id"); return null; } return null; },
    input: function (s, f, v) {
      var u = s.users.filter(function (x) { return x.id === s.sel; })[0];
      u.access[f] = v;
      var n = DATA.portal.systems.filter(function (x) { return u.access[x] !== "No access"; }).length;
      return f + " set to " + v + ". " + n + " system" + (n === 1 ? "" : "s") + " visible.";
    }
  };

  var DEMOS = { dms: dms, audit: audit, risk: risk, attendance: attendance, followup: followup, portal: portal };
  document.querySelectorAll("[data-demo]").forEach(function (root) {
    var d = DEMOS[root.getAttribute("data-demo")];
    if (d) mount(root, d);
  });
})();
