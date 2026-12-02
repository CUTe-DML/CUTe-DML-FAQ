/* 中國科大 行管系 FAQ — 前端邏輯（純 JavaScript，無外部相依） */
(function () {
  "use strict";

  var D = window.FAQ_DATA;
  if (!D || !Array.isArray(D.items)) {
    var s = document.getElementById("status");
    if (s) s.textContent = "資料載入失敗：找不到 data/faq-data.js。";
    return;
  }

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var state = { q: "", cat: "all", aud: "all" };
  var catById = {};
  D.categories.forEach(function (c) { catById[c.id] = c; });
  var AUD = { s: "同學", p: "家長", b: "同學・家長" };

  /* ---------- 工具：安全的 DOM 與簡易標記 ---------- */
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function safeUrl(u) {
    return /^(https?:|mailto:|tel:)/i.test(u) ? u : "#";
  }
  function link(text, url) {
    var a = el("a", { href: safeUrl(url), text: text });
    if (/^https?:/i.test(url)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  }
  // 解析 **粗體** 與 [文字](網址)
  function inline(text) {
    var frag = document.createDocumentFragment();
    var re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
    var last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      if (m[1] !== undefined) frag.appendChild(el("strong", { text: m[1] }));
      else frag.appendChild(link(m[2], m[3]));
      last = re.lastIndex;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }
  function plain(text) {
    return String(text).replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1");
  }
  function norm(s) { return String(s).normalize("NFKC").toLowerCase(); }

  /* ---------- 建立每題的可搜尋文字 ---------- */
  function blockText(b) {
    if (typeof b === "string") return plain(b);
    if (b.ul) return b.ul.map(plain).join(" ");
    if (b.note) return plain(b.note);
    if (b.table) return b.table.head.concat([].concat.apply([], b.table.rows)).map(plain).join(" ");
    return "";
  }
  D.items.forEach(function (it) {
    it._text = it.a.map(blockText).join(" ");
    var cat = catById[it.cat] ? catById[it.cat].name : "";
    it._hay = norm([it.q, it._text, (it.tags || []).join(" "), cat].join(" "));
  });

  /* ---------- 繪製答案 ---------- */
  function renderBlock(b) {
    if (typeof b === "string") return el("p", null, [inline(b)]);
    if (b.ul) {
      var ul = el("ul");
      b.ul.forEach(function (t) { ul.appendChild(el("li", null, [inline(t)])); });
      return ul;
    }
    if (b.note) return el("div", { class: "note" }, [inline(b.note)]);
    if (b.table) {
      var table = el("table");
      var thead = el("thead"), tr = el("tr");
      b.table.head.forEach(function (h) { tr.appendChild(el("th", { scope: "col", text: h })); });
      thead.appendChild(tr); table.appendChild(thead);
      var tbody = el("tbody");
      b.table.rows.forEach(function (r) {
        var row = el("tr");
        r.forEach(function (c) { row.appendChild(el("td", null, [inline(c)])); });
        tbody.appendChild(row);
      });
      table.appendChild(tbody);
      var longest = 0;
      b.table.rows.forEach(function (r) { r.forEach(function (c) { longest = Math.max(longest, plain(c).length); }); });
      if (longest > 24) table.className = "wide"; // 內容較長的表格才需要橫向捲動
      return el("div", { class: "tablewrap", tabindex: "0", role: "region", "aria-label": "表格，可左右捲動" }, [table]);
    }
    return null;
  }

  var CARET = '<svg class="caret" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function renderItem(it) {
    var d = el("details", { class: "faq", id: "q-" + it.id });
    var sum = el("summary");
    sum.appendChild(el("span", { class: "q", text: it.q }));
    var caretHolder = document.createElement("span");
    caretHolder.innerHTML = CARET; // 靜態常數 SVG，非使用者輸入
    sum.appendChild(caretHolder.firstChild);
    var meta = el("span", { class: "meta" });
    var c = catById[it.cat];
    if (c) meta.appendChild(el("span", { class: "tag", text: c.icon + " " + c.name }));
    meta.appendChild(el("span", { class: "tag aud", text: AUD[it.aud] || AUD.b }));
    if (it.timely) meta.appendChild(el("span", { class: "tag timely", text: "⏱ 時效性・請核對最新公告" }));
    sum.appendChild(meta);
    d.appendChild(sum);

    var body = el("div", { class: "body" });
    it.a.forEach(function (b) { var n = renderBlock(b); if (n) body.appendChild(n); });

    var foot = el("div", { class: "foot-row" });
    var srcs = el("ul", { class: "src", "aria-label": "資料來源" });
    (it.src || []).forEach(function (k) {
      var s = D.sources[k];
      if (s) srcs.appendChild(el("li", null, [link("來源：" + s.t, s.u)]));
    });
    foot.appendChild(srcs);
    var btn = el("button", { type: "button", class: "copy", text: "複製此題連結" });
    btn.addEventListener("click", function () { copyLink(it.id, btn); });
    foot.appendChild(btn);
    body.appendChild(foot);
    d.appendChild(body);

    d.addEventListener("toggle", function () {
      if (d.open && history.replaceState) {
        history.replaceState(null, "", "#q-" + it.id);
      }
    });
    return d;
  }

  function copyLink(id, btn) {
    var url = location.href.split("#")[0] + "#q-" + id;
    var done = function (ok) {
      var old = btn.textContent;
      btn.textContent = ok ? "已複製 ✓" : "請手動複製網址列";
      setTimeout(function () { btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
    } else {
      var ta = el("textarea", { "aria-hidden": "true" });
      ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { /* ignore */ }
      document.body.removeChild(ta); done(ok);
    }
  }

  /* ---------- 篩選 ---------- */
  function matches(it, ignoreCat) {
    if (state.aud !== "all") {
      if (!(it.aud === "b" || it.aud === state.aud)) return false;
    }
    if (!ignoreCat && state.cat !== "all" && it.cat !== state.cat) return false;
    if (state.q) {
      var toks = norm(state.q).split(/\s+/).filter(Boolean);
      for (var i = 0; i < toks.length; i++) if (it._hay.indexOf(toks[i]) === -1) return false;
    }
    return true;
  }

  var nodes = {};
  var listEl = $("#list");
  D.items.forEach(function (it) { nodes[it.id] = renderItem(it); listEl.appendChild(nodes[it.id]); });

  /* 問題分類：下拉式選單（選項只建立一次，之後僅更新各分類的題數） */
  var catSel = $("#cat");
  var catOpts = {};
  function mkOpt(id, label) {
    var o = el("option", { value: id });
    o.textContent = label;
    catSel.appendChild(o);
    catOpts[id] = { node: o, label: label };
  }
  mkOpt("all", "全部");
  D.categories.forEach(function (c) { mkOpt(c.id, c.icon + " " + c.name); });
  catSel.addEventListener("change", function () { state.cat = catSel.value; apply(); });

  function renderCats() {
    var all = D.items.filter(function (it) { return matches(it, true); });
    Object.keys(catOpts).forEach(function (id) {
      var n = id === "all" ? all.length : all.filter(function (it) { return it.cat === id; }).length;
      catOpts[id].node.textContent = catOpts[id].label + "（" + n + "）";
    });
    catSel.value = state.cat;
  }

  function apply() {
    var shown = 0;
    D.items.forEach(function (it) {
      var ok = matches(it, false);
      nodes[it.id].hidden = !ok;
      if (ok) shown++;
    });
    renderCats();
    $("#clear").hidden = !state.q;
    $("#empty").hidden = shown !== 0;
    var parts = [];
    if (state.q) parts.push("關鍵字「" + state.q + "」");
    if (state.cat !== "all" && catById[state.cat]) parts.push(catById[state.cat].name);
    if (state.aud !== "all") parts.push(state.aud === "s" ? "同學" : "家長");
    $("#status").textContent = "共 " + shown + " 則問答" + (parts.length ? "（篩選：" + parts.join("、") + "）" : "");
  }

  /* ---------- 事件 ---------- */
  var qInput = $("#q");
  var timer;
  qInput.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { state.q = qInput.value.trim(); apply(); }, 120);
  });
  $("#clear").addEventListener("click", function () { qInput.value = ""; state.q = ""; apply(); qInput.focus(); });

  document.querySelectorAll(".seg button").forEach(function (b) {
    b.addEventListener("click", function () {
      state.aud = b.getAttribute("data-aud");
      document.querySelectorAll(".seg button").forEach(function (x) {
        var on = x === b;
        x.classList.toggle("on", on);
        x.setAttribute("aria-checked", String(on));
      });
      apply();
    });
  });

  function setAll(open) {
    D.items.forEach(function (it) { var n = nodes[it.id]; if (!n.hidden) n.open = open; });
  }
  $("#expand").addEventListener("click", function () { setAll(true); });
  $("#collapse").addEventListener("click", function () { setAll(false); });

  document.addEventListener("keydown", function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(tag)) { e.preventDefault(); qInput.focus(); }
    if (e.key === "Escape" && document.activeElement === qInput) { qInput.value = ""; state.q = ""; apply(); }
  });

  // 列印時展開全部
  var wasOpen = [];
  window.addEventListener("beforeprint", function () {
    wasOpen = D.items.filter(function (it) { return nodes[it.id].open; }).map(function (it) { return it.id; });
    D.items.forEach(function (it) { nodes[it.id].open = true; });
  });
  window.addEventListener("afterprint", function () {
    D.items.forEach(function (it) { nodes[it.id].open = wasOpen.indexOf(it.id) !== -1; });
  });

  /* ---------- 靜態區塊（標題、連結、聯絡） ---------- */
  var M = D.meta || {};
  if (M.title) document.title = M.title;
  if (M.school) $("#school").textContent = M.school;
  if (M.heading) $("#heading").textContent = M.heading;
  if (M.sub) $("#sub").textContent = M.sub;
  if (M.updated) { $("#updated").textContent = M.updated; $("#updated").setAttribute("datetime", M.updated); }
  $("#notice").textContent = M.notice || "";
  $("#notice").hidden = !M.notice;
  $("#footer").textContent = M.footer || "";

  var linksUl = $("#links");
  (D.links || []).forEach(function (l) { linksUl.appendChild(el("li", null, [link(l.t, l.u)])); });

  function contactCard(c) {
    var card = el("div", { class: "card" }, [el("h3", { text: c.name })]);
    c.lines.forEach(function (t) { card.appendChild(el("p", { text: t })); });
    if (c.links && c.links.length) {
      var lk = el("div", { class: "lk" });
      c.links.forEach(function (l) { lk.appendChild(link(l.t, l.u)); });
      card.appendChild(lk);
    }
    return card;
  }
  var cHost = $("#contacts");
  (D.contacts || []).forEach(function (c) { cHost.appendChild(contactCard(c)); });
  var eHost = $("#empty-contacts");
  if (D.contacts && D.contacts[0]) {
    D.contacts[0].lines.forEach(function (t) { eHost.appendChild(el("p", { text: t })); });
  }

  /* ---------- SEO：FAQPage 結構化資料 ---------- */
  try {
    var ld = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": D.items.map(function (it) {
        return { "@type": "Question", "name": it.q, "acceptedAnswer": { "@type": "Answer", "text": it._text } };
      })
    };
    var sc = document.createElement("script");
    sc.type = "application/ld+json";
    sc.textContent = JSON.stringify(ld);
    document.head.appendChild(sc);
  } catch (e) { /* 結構化資料失敗不影響使用 */ }

  /* ---------- 初始化與分享連結 ---------- */
  apply();
  function openFromHash() {
    var h = decodeURIComponent(location.hash || "");
    if (h.indexOf("#q-") !== 0) return;
    var n = document.getElementById(h.slice(1));
    if (n && n.tagName === "DETAILS") {
      if (n.hidden) { state.q = ""; state.cat = "all"; qInput.value = ""; apply(); }
      n.open = true;
      setTimeout(function () { n.scrollIntoView({ block: "start" }); }, 30);
    }
  }
  openFromHash();
  window.addEventListener("hashchange", openFromHash);
})();
