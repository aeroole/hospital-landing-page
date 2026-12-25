(function () {
  const data = [
    { m: "มกราคม", s: "ม.ค.", admit: 411, dc: 224 },
    { m: "กุมภาพันธ์", s: "ก.พ.", admit: 357, dc: 190 },
    { m: "มีนาคม", s: "มี.ค.", admit: 462, dc: 255 },
    { m: "เมษายน", s: "เม.ย.", admit: 565, dc: 262 },
    { m: "พฤษภาคม", s: "พ.ค.", admit: 552, dc: 267 },
    { m: "มิถุนายน", s: "มิ.ย.", admit: 567, dc: 269 }
  ];
  const chart = document.getElementById("chart");
  const tip = document.getElementById("tip");
  const rows = document.getElementById("admit-rows");

  function svgNode(name, attributes, label) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (label != null) node.textContent = label;
    return node;
  }

  const svg = svgNode("svg", { role: "group", "aria-label": "ผู้ป่วยรับใหม่และจำหน่าย เดือนมกราคมถึงมิถุนายน" });
  chart.append(svg);
  const levels = [0, 200, 400, 600].map(value => {
    const line = svgNode("line", { class: "grid" });
    const label = svgNode("text", { "text-anchor": "end" }, value);
    svg.append(line, label);
    return { value, line, label };
  });
  let activeHit;
  function hide() {
    activeHit = null;
    tip.classList.remove("on");
  }
  const columns = data.map(month => {
    const tr = rows.insertRow();
    for (const value of [month.m, month.admit, month.dc]) tr.insertCell().textContent = value;

    const admit = svgNode("path", { fill: "var(--series-a)" });
    const dc = svgNode("path", { fill: "var(--series-b)" });
    const label = svgNode("text", { "text-anchor": "middle" }, month.s);
    const hit = svgNode("rect", {
      class: "hit", tabindex: 0, role: "img",
      "aria-label": month.m + " รับใหม่ " + month.admit + " ราย จำหน่าย " + month.dc + " ราย"
    });
    svg.append(admit, dc, label, hit);
    function show() {
      activeHit = hit;
      tip.innerHTML = "<b>" + month.m + "</b><br><i style='background:var(--series-a)'></i>รับใหม่ " +
        month.admit + " ราย<br><i style='background:var(--series-b)'></i>จำหน่าย " + month.dc + " ราย";
      const half = tip.offsetWidth / 2;
      const center = hit.x.baseVal.value + hit.width.baseVal.value / 2;
      tip.style.left = Math.max(half, Math.min(chart.clientWidth - half, center)) + "px";
      tip.style.top = (admit.getBBox().y - 8) + "px";
      tip.classList.add("on");
    }
    hit.addEventListener("mouseenter", show);
    hit.addEventListener("focus", show);
    hit.addEventListener("click", show);
    // A touch can emit a synthetic mouseleave after focus and click.
    hit.addEventListener("mouseleave", () => {
      if (activeHit === hit && document.activeElement !== hit) hide();
    });
    hit.addEventListener("blur", () => {
      if (activeHit === hit) hide();
    });
    hit.addEventListener("keydown", event => {
      if (event.key === "Escape") hide();
    });
    return { month, admit, dc, label, hit, show };
  });

  // Lay out in CSS pixels so Thai labels stay legible on phones.
  function layout() {
    const width = chart.clientWidth;
    if (!width) return;
    const height = Math.round(Math.min(365, Math.max(235, width * 0.55)));
    const staggerLabels = width < 290;
    const base = height - (staggerLabels ? 58 : 38);
    const left = 40, right = width - 3;
    const column = (right - left) / columns.length;
    const bar = Math.min(30, column * 0.33);
    const y = value => base - (base - 18) * value / 600;
    const barPath = (x, value) => {
      const top = y(value);
      return `M${x} ${base} V${top + 3} q0 -3 3 -3 h${bar - 6} q3 0 3 3 V${base} Z`;
    };
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    for (const { line, label, value } of levels) {
      line.setAttribute("x1", left);
      line.setAttribute("x2", right);
      line.setAttribute("y1", y(value));
      line.setAttribute("y2", y(value));
      label.setAttribute("x", left - 7);
      label.setAttribute("y", y(value) + 5);
    }
    hide();
    columns.forEach(({ month, admit, dc, label, hit, show }, i) => {
      const x = left + column * i;
      const center = x + column / 2;
      admit.setAttribute("d", barPath(center - bar - 1.5, month.admit));
      dc.setAttribute("d", barPath(center + 1.5, month.dc));
      label.setAttribute("x", center);
      label.setAttribute("y", base + 26 + (staggerLabels && i % 2 ? 20 : 0));
      hit.setAttribute("x", x);
      hit.setAttribute("width", column);
      hit.setAttribute("height", height);
      if (document.activeElement === hit) show();
    });
  }
  layout();
  new ResizeObserver(layout).observe(chart);
})();
