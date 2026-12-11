(function () {
  "use strict";
  var data = window.JALUR;
  if (!data) return;

  var lines = data.lines;

  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/^stasiun\s+/, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  var stationSet = [];
  var seen = {};
  lines.forEach(function (line) {
    line.branches.forEach(function (br) {
      br.stations.forEach(function (name) {
        var key = norm(name);
        if (!seen[key]) {
          seen[key] = name;
          stationSet.push(name);
        }
      });
    });
  });
  stationSet.sort(function (a, b) { return a.localeCompare(b, "id"); });

  var ALIAS = {
    ui: "Universitas Indonesia",
    pocin: "Pondok Cina",
    unpancasila: "Universitas Pancasila",
    kalibata: "Duren Kalibata",
    priok: "Tanjung Priok",
    pse: "Pasar Senen"
  };

  function initials(name) {
    return norm(name).split(" ").map(function (w) { return w.charAt(0); }).join("");
  }

  function resolve(input) {
    var key = norm(input);
    if (!key) return null;
    if (ALIAS[key]) return ALIAS[key];
    if (seen[key]) return seen[key];

    var hit = stationSet.filter(function (name) { return norm(name).indexOf(key) !== -1; });
    if (hit.length === 1) return hit[0];

    var start = stationSet.filter(function (name) { return norm(name).indexOf(key) === 0; });
    if (start.length === 1) return start[0];

    if (key.length <= 4) {
      var byInitials = stationSet.filter(function (name) { return initials(name) === key; });
      if (byInitials.length === 1) return byInitials[0];
    }
    return null;
  }

  /* Graf: stasiun -> [{ke, lineId}] di dalam satu cabang, dua arah. */
  var graph = {};
  function link(a, b, lineId) {
    (graph[a] = graph[a] || []).push({ to: b, line: lineId });
  }
  lines.forEach(function (line) {
    line.branches.forEach(function (br) {
      for (var i = 0; i < br.stations.length - 1; i++) {
        link(br.stations[i], br.stations[i + 1], line.id);
        link(br.stations[i + 1], br.stations[i], line.id);
      }
    });
  });

  function lineById(id) {
    for (var i = 0; i < lines.length; i++) if (lines[i].id === id) return lines[i];
    return null;
  }

  /* BFS. State = stasiun + lintas aktif, supaya pindah lintas terhitung. */
  function findRoute(from, to) {
    if (from === to) return { hops: 0, path: [], transfers: [] };

    /* Dijkstra sederhana. Bobot: 1 per perhentian, 10 per ganti lintas,
       supaya rute yang pindahnya lebih sedikit dipilih walau perhentiannya
       sedikit lebih banyak. */
    var PENALTI_PINDAH = 10;
    var nodes = [{ station: from, line: null, prev: -1, cost: 0 }];
    var best = {};
    best[from + "|"] = 0;
    var seen = {};
    var guard = 0;

    while (nodes.length && guard < 20000) {
      guard++;
      var bi = -1, bc = Infinity;
      for (var i = 0; i < nodes.length; i++) {
        if (!seen[i] && nodes[i].cost < bc) { bc = nodes[i].cost; bi = i; }
      }
      if (bi === -1) break;
      seen[bi] = true;
      var node = nodes[bi];
      if (node.station === to) return unpack(nodes, bi);

      var edges = graph[node.station] || [];
      for (var e = 0; e < edges.length; e++) {
        var edge = edges[e];
        var cost = node.cost + 1 + (node.line && node.line !== edge.line ? PENALTI_PINDAH : 0);
        var key = edge.to + "|" + edge.line;
        if (best[key] !== undefined && best[key] <= cost) continue;
        best[key] = cost;
        nodes.push({ station: edge.to, line: edge.line, prev: bi, cost: cost });
      }
    }
    return null;
  }

  function unpack(nodes, at) {
    var seq = [];
    while (at >= 0) {
      seq.push(nodes[at]);
      at = nodes[at].prev;
    }
    seq.reverse();
    var path = [];
    var transfers = [];
    var current = null;
    var leg = [];
    for (var i = 1; i < seq.length; i++) {
      var step = seq[i];
      if (current !== step.line) {
        if (current) {
          path.push({ line: current, stations: leg.slice() });
          transfers.push(seq[i - 1].station);
        }
        current = step.line;
        leg = [seq[i - 1].station, step.station];
      } else {
        leg.push(step.station);
      }
    }
    if (current) path.push({ line: current, stations: leg });
    var stops = 0;
    path.forEach(function (p) { stops += p.stations.length - 1; });
    return { hops: stops, path: path, transfers: transfers };
  }

  /* Perkiraan kasar: 1 stasiun ≈ 2,5 km. Jelas diberi label perkiraan. */
  function estimateFare(hops) {
    var km = Math.max(1, Math.round(hops * 2.5));
    var rp = data.fare.baseRp;
    if (km > data.fare.baseKm) {
      rp += Math.ceil((km - data.fare.baseKm) / data.fare.stepKm) * data.fare.stepRp;
    }
    return { km: km, rp: rp };
  }

  function rp(n) {
    return "Rp" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ---------- nav ---------- */
  var menuBtn = document.querySelector(".menu");
  var menuList = document.getElementById("menu-list");
  if (menuBtn && menuList) {
    var closeMenu = function () {
      menuBtn.setAttribute("aria-expanded", "false");
      menuList.classList.remove("open");
    };
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      menuList.classList.toggle("open", !open);
    });
    menuList.addEventListener("click", function (ev) {
      if (ev.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeMenu();
    });
  }

  /* ---------- datalist ---------- */
  var list = document.getElementById("stasiun");
  if (list) {
    stationSet.forEach(function (name) {
      var o = document.createElement("option");
      o.value = name;
      list.appendChild(o);
    });
  }

  var swap = document.getElementById("swap");
  if (swap) {
    swap.addEventListener("click", function () {
      var a = document.getElementById("asal");
      var b = document.getElementById("tujuan");
      var t = a.value;
      a.value = b.value;
      b.value = t;
      a.focus();
    });
  }

  /* ---------- beranda ---------- */
  var grid = document.getElementById("line-grid");
  if (grid) {
    lines.forEach(function (line) {
      var count = {};
      line.branches.forEach(function (br) {
        br.stations.forEach(function (s) { count[s] = 1; });
      });
      var card = el("a", "line-card");
      card.href = "peta.html?lintas=" + line.id;
      card.style.setProperty("--lc", line.color);
      var head = el("div", "line-card-head");
      head.appendChild(el("span", "swatch"));
      head.appendChild(el("h3", null, line.name));
      card.appendChild(head);
      card.appendChild(el("p", null, line.blurb));
      card.appendChild(el("span", "count", Object.keys(count).length + " stasiun di peta"));
      grid.appendChild(card);
    });
  }

  var hubs = document.getElementById("hub-list");
  if (hubs) {
    data.hubs.forEach(function (h, i) {
      var li = el("li");
      li.appendChild(el("span", "idx", String(i + 1).padStart(2, "0")));
      var body = el("div");
      body.appendChild(el("h3", null, h.name));
      body.appendChild(el("p", null, h.role));
      li.appendChild(body);
      hubs.appendChild(li);
    });
  }

  /* ---------- peta ---------- */
  var switcher = document.getElementById("line-switch");
  var strip = document.getElementById("strip");
  if (switcher && strip) {
    var params = new URLSearchParams(location.search);
    var active = params.get("lintas") || lines[0].id;

    function paint(id) {
      active = id;
      var line = lineById(id);
      Array.prototype.forEach.call(switcher.children, function (btn) {
        var on = btn.dataset.id === id;
        btn.setAttribute("aria-selected", String(on));
        btn.tabIndex = on ? 0 : -1;
      });
      strip.innerHTML = "";
      strip.style.setProperty("--lc", line.color);
      var intro = el("header", "strip-intro");
      intro.appendChild(el("h2", null, "Lintas " + line.name));
      intro.appendChild(el("p", null, line.blurb + " " + line.note));
      strip.appendChild(intro);
      line.branches.forEach(function (br) {
        var block = el("section", "branch");
        block.appendChild(el("h3", null, br.name));
        var ol = el("ol", "stations");
        br.stations.forEach(function (name, i) {
          var li = el("li");
          if (i === 0 || i === br.stations.length - 1) li.className = "end";
          var dot = el("span", "dot");
          li.appendChild(dot);
          li.appendChild(el("span", "nm", name));
          ol.appendChild(li);
        });
        block.appendChild(ol);
        strip.appendChild(block);
      });
      history.replaceState(null, "", "peta.html?lintas=" + id);
    }

    lines.forEach(function (line) {
      var btn = el("button", "line-tab", line.name);
      btn.type = "button";
      btn.dataset.id = line.id;
      btn.style.setProperty("--lc", line.color);
      btn.setAttribute("role", "tab");
      btn.addEventListener("click", function () { paint(line.id); });
      switcher.appendChild(btn);
    });
    if (!lineById(active)) active = lines[0].id;
    paint(active);
  }

  /* ---------- hasil rute ---------- */
  var hasil = document.getElementById("hasil");
  var form = document.getElementById("finder");

  function showRoute(fromRaw, toRaw) {
    if (!hasil) return;
    hasil.innerHTML = "";
    var from = resolve(fromRaw);
    var to = resolve(toRaw);
    if (!from || !to) {
      hasil.appendChild(message(
        "Stasiun tidak dikenali",
        "Ketik nama yang ada di daftar, misalnya “Depok” atau “Tanah Abang”."
      ));
      return;
    }
    document.getElementById("asal").value = from;
    document.getElementById("tujuan").value = to;
    if (from === to) {
      hasil.appendChild(message("Asal dan tujuan sama", from + " adalah stasiun yang sama. Pilih tujuan lain."));
      return;
    }
    var route = findRoute(from, to);
    if (!route) {
      hasil.appendChild(message("Tidak terhubung", "Kedua stasiun ini tidak tersambung di data lintas yang tersimpan."));
      return;
    }
    var fare = estimateFare(route.hops);
    /* Estimasi waktu: 3 menit tiap pemberhentian (jeda naik-turun termasuk) plus
       3 menit tiap pindah lintas. Angka per segmen KAI tidak dipublikasikan sebagai
       data terbuka, jadi ini perkiraan, bukan jadwal. */
    var menit = route.hops * 3 + route.transfers.length * 3;
    var waktu = menit >= 60
      ? Math.floor(menit / 60) + " jam " + (menit % 60) + " mnt"
      : menit + " mnt";
    var head = el("div", "result-head");
    head.appendChild(el("p", "eyebrow", route.transfers.length ? route.transfers.length + " kali pindah" : "Langsung, tanpa pindah"));
    head.appendChild(el("h2", null, from + "  →  " + to));
    var meta = el("p", "result-meta");
    meta.textContent = route.hops + " perhentian · perkiraan " + fare.km + " km · sekitar " + waktu + " · " + rp(fare.rp);
    head.appendChild(meta);
    hasil.appendChild(head);

    route.path.forEach(function (leg, i) {
      var line = lineById(leg.line);
      var card = el("article", "leg");
      card.style.setProperty("--lc", line.color);
      var legMenit = (leg.stations.length - 1) * 3;
      var legWaktu = legMenit >= 60
        ? Math.floor(legMenit / 60) + " jam " + (legMenit % 60) + " mnt"
        : legMenit + " mnt";
      var tag = el("div", "leg-tag");
      tag.appendChild(el("span", "swatch"));
      tag.appendChild(el("strong", null, "Lintas " + line.name));
      tag.appendChild(el("span", null, leg.stations[0] + " → " + leg.stations[leg.stations.length - 1] + " · ± " + legWaktu));
      card.appendChild(tag);
      var ol = el("ol", "leg-stops");
      var stops = leg.stations;
      var collapse = stops.length > 7;
      var head = collapse ? stops.slice(0, 3) : stops;
      var tail = collapse ? stops.slice(stops.length - 2) : [];

      head.forEach(function (name, n) {
        var li = el("li", n === 0 ? "end" : "");
        li.appendChild(el("span", "dot"));
        li.appendChild(el("span", "nm", name));
        ol.appendChild(li);
      });

      if (collapse) {
        var hiddenCount = stops.length - 5;
        var more = el("li", "more");
        var toggle = el("button", "more-btn", "+ " + hiddenCount + " stasiun di antaranya");
        toggle.type = "button";
        toggle.setAttribute("aria-expanded", "false");
        toggle.addEventListener("click", function () {
          ol.innerHTML = "";
          stops.forEach(function (name, n) {
            var li = el("li", n === 0 || n === stops.length - 1 ? "end" : "");
            li.appendChild(el("span", "dot"));
            li.appendChild(el("span", "nm", name));
            ol.appendChild(li);
          });
        });
        more.appendChild(toggle);
        ol.appendChild(more);
      }

      tail.forEach(function (name, n) {
        var li = el("li", n === tail.length - 1 ? "end" : "");
        li.appendChild(el("span", "dot"));
        li.appendChild(el("span", "nm", name));
        ol.appendChild(li);
      });
      card.appendChild(ol);
      hasil.appendChild(card);
      if (i < route.transfers.length) {
        var here = route.transfers[i];
        var there = route.path[i + 1].line;
        var guide = (data.transfers[here] || {})[leg.line + ">" + there];
        var box = el("div", "transfer-box");
        box.appendChild(el("p", "transfer", "Turun dan pindah di " + here));
        var steps = el("ol", "transfer-steps");
        (guide || ["Turun di stasiun ini.", "Cari peron lintas " + lineById(there).name + ".", "Naik kereta yang tujuannya sesuai hasil di atas."])
          .forEach(function (text) { steps.appendChild(el("li", null, text)); });
        box.appendChild(steps);
        box.appendChild(el("p", "transfer-peron",
          "Nomor peron lihat di papan stasiun. Angkanya berubah saat ada pekerjaan jalur, jadi tidak ditulis di sini."));
        hasil.appendChild(box);
      }
    });

    var note = el("p", "fine");
    note.textContent = "Jarak dan tarif adalah perkiraan dari jumlah stasiun (1 stasiun ≈ 2,5 km), mengikuti rumus KM 354/2020. Bukan angka resmi.";
    hasil.appendChild(note);
  }

  function message(title, text) {
    var box = el("div", "result-empty");
    box.appendChild(el("h2", null, title));
    box.appendChild(el("p", null, text));
    return box;
  }

  var CONTOH = [
    { dari: "Depok", ke: "Tanah Abang" },
    { dari: "Bogor", ke: "Bekasi" },
    { dari: "Tangerang", ke: "Tanjung Priok" },
    { dari: "Rangkasbitung", ke: "Manggarai" }
  ];

  function showEmpty() {
    if (!hasil) return;
    hasil.innerHTML = "";
    var head = el("div", "result-head empty-head");
    head.appendChild(el("p", "eyebrow", "Belum ada rute"));
    head.appendChild(el("h2", null, "Isi dua stasiun di atas."));
    head.appendChild(el("p", "result-meta", "Hasilnya muncul di sini: urutan lintas, tempat pindah, dan perkiraan tarif."));
    hasil.appendChild(head);

    var label = el("p", "chip-label", "Atau coba contoh ini");
    hasil.appendChild(label);
    var wrap = el("div", "chips");
    CONTOH.forEach(function (c) {
      var a = el("a", "chip", c.dari + "  →  " + c.ke);
      a.href = "rute.html?dari=" + encodeURIComponent(c.dari) + "&ke=" + encodeURIComponent(c.ke);
      wrap.appendChild(a);
    });
    hasil.appendChild(wrap);

    var hint = el("p", "fine");
    hint.appendChild(document.createTextNode("Belum tahu nama stasiunnya? "));
    var link = el("a", null, "Lihat peta lintas");
    link.href = "peta.html";
    hint.appendChild(link);
    hint.appendChild(document.createTextNode(", lalu kembali ke halaman ini."));
    hasil.appendChild(hint);
  }

  if (form) {
    form.addEventListener("submit", function (ev) {
      var dari = document.getElementById("asal").value;
      var ke = document.getElementById("tujuan").value;
      if (hasil) {
        ev.preventDefault();
        showRoute(dari, ke);
        var url = "rute.html?dari=" + encodeURIComponent(dari) + "&ke=" + encodeURIComponent(ke);
        history.replaceState(null, "", url);
        hasil.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  if (hasil) {
    var q = new URLSearchParams(location.search);
    if (q.get("dari") && q.get("ke")) {
      showRoute(q.get("dari"), q.get("ke"));
    } else {
      showEmpty();
    }
  }
})();
