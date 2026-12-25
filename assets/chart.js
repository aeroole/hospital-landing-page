(function () {
  var data = [
    { m: "มกราคม", s: "ม.ค.", admit: 411, dc: 224 },
    { m: "กุมภาพันธ์", s: "ก.พ.", admit: 357, dc: 190 },
    { m: "มีนาคม", s: "มี.ค.", admit: 462, dc: 255 },
    { m: "เมษายน", s: "เม.ย.", admit: 565, dc: 262 },
    { m: "พฤษภาคม", s: "พ.ค.", admit: 552, dc: 267 },
    { m: "มิถุนายน", s: "มิ.ย.", admit: 567, dc: 269 }
  ];
  var A = "#3f51b5", B = "#e8730c";
  var W = 600, H = 300, L = 44, R = 8, T = 12, Bm = 32, MAX = 600;
  var plotW = W - L - R, plotH = H - T - Bm, group = plotW / data.length, bar = 26, gap = 2;
  var y = function (v) { return T + plotH - (v / MAX) * plotH; };
  var ns = "http://www.w3.org/2000/svg";
  var el = function (name, attrs, text) {
    var n = document.createElementNS(ns, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  };
  var barPath = function (x, v) {
    var top = y(v), base = y(0), r = 4;
    return "M" + x + " " + base + "V" + (top + r) + "Q" + x + " " + top + " " + (x + r) + " " + top +
      "H" + (x + bar - r) + "Q" + (x + bar) + " " + top + " " + (x + bar) + " " + (top + r) + "V" + base + "Z";
  };

  var chart = document.getElementById("chart"), tip = document.getElementById("tip");
  var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "กราฟแท่งจำนวนผู้ป่วยรับใหม่และจำหน่ายรายเดือน มกราคมถึงมิถุนายน" });
  [0, 200, 400, 600].forEach(function (v) {
    svg.appendChild(el("line", { class: "grid", x1: L, x2: W - R, y1: y(v), y2: y(v) }));
    svg.appendChild(el("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, v));
  });
  var rows = document.getElementById("admit-rows");
  data.forEach(function (d, i) {
    var cx = L + group * i + group / 2, x0 = cx - bar - gap / 2;
    svg.appendChild(el("path", { d: barPath(x0, d.admit), fill: A }));
    svg.appendChild(el("path", { d: barPath(x0 + bar + gap, d.dc), fill: B }));
    svg.appendChild(el("text", { x: cx, y: H - 10, "text-anchor": "middle" }, d.s));
    var hit = el("rect", { class: "hit", x: L + group * i, y: T, width: group, height: plotH, tabindex: 0,
      "aria-label": d.m + " รับใหม่ " + d.admit + " ราย จำหน่าย " + d.dc + " ราย" });
    var show = function () {
      tip.innerHTML = "<b>" + d.m + "</b><br><i style='background:" + A + "'></i>รับใหม่ " + d.admit +
        " ราย<br><i style='background:" + B + "'></i>จำหน่าย " + d.dc + " ราย";
      tip.style.left = (cx / W * 100) + "%";
      tip.style.top = (y(d.admit) / H * 100) + "%";
      tip.style.marginTop = "-8px";
      tip.classList.add("on");
      var half = tip.offsetWidth / 2;
      var center = cx / W * chart.clientWidth;
      tip.style.left = Math.max(half, Math.min(chart.clientWidth - half, center)) + "px";
    };
    var hide = function () { tip.classList.remove("on"); };
    hit.addEventListener("mouseenter", show);
    hit.addEventListener("focus", show);
    hit.addEventListener("mouseleave", hide);
    hit.addEventListener("blur", hide);
    svg.appendChild(hit);
    var tr = document.createElement("tr");
    tr.innerHTML = "<td>" + d.m + "</td><td>" + d.admit + "</td><td>" + d.dc + "</td>";
    rows.appendChild(tr);
  });
  chart.appendChild(svg);
})();
