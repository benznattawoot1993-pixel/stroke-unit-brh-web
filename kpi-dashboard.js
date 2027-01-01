// ===== Live Google-Sheet KPI Dashboard for Stroke Unit BRH =====
(function () {
  const root = document.getElementById("suKpiDashboard");
  if (!root) return;

  const SHEET_ID = "1aN6-QvhCkGQdLMacn2TNNHTDK_rJaKkdHbHSm-L3I2U";
  const FY_TABS = [
    { sheet: "ต.ค.", label: "ต.ค.", full: "ตุลาคม", month: 10, ceYear: 2026, beYear: 2569 },
    { sheet: "พ.ย.", label: "พ.ย.", full: "พฤศจิกายน", month: 11, ceYear: 2026, beYear: 2569 },
    { sheet: "ธ.ค", label: "ธ.ค.", full: "ธันวาคม", month: 12, ceYear: 2026, beYear: 2569 },
    { sheet: "ม.ค.", label: "ม.ค.", full: "มกราคม", month: 1, ceYear: 2027, beYear: 2570 },
    { sheet: "ก.พ.", label: "ก.พ.", full: "กุมภาพันธ์", month: 2, ceYear: 2027, beYear: 2570 },
    { sheet: "มี.ค.", label: "มี.ค.", full: "มีนาคม", month: 3, ceYear: 2027, beYear: 2570 },
    { sheet: "เม.ย.", label: "เม.ย.", full: "เมษายน", month: 4, ceYear: 2027, beYear: 2570 },
    { sheet: "พ.ค.", label: "พ.ค.", full: "พฤษภาคม", month: 5, ceYear: 2027, beYear: 2570 },
    { sheet: "มิ.ย.", label: "มิ.ย.", full: "มิถุนายน", month: 6, ceYear: 2027, beYear: 2570 },
    { sheet: "ก.ค.", label: "ก.ค.", full: "กรกฎาคม", month: 7, ceYear: 2027, beYear: 2570 },
    { sheet: "ส.ค.", label: "ส.ค.", full: "สิงหาคม", month: 8, ceYear: 2027, beYear: 2570 },
    { sheet: "ก.ย.", label: "ก.ย.", full: "กันยายน", month: 9, ceYear: 2027, beYear: 2570 }
  ];

  const SHIFT_NAMES = { "ด": "เวรดึก", "ช": "เวรเช้า", "บ": "เวรบ่าย" };
  const SERIES_META = [
    { key: "adm", label: "รับใหม่", color: "#38BDF8", width: 3.1 },
    { key: "t5", label: "ประเภท 5", color: "#FB7185", width: 3.1 },
    { key: "t4", label: "ประเภท 4", color: "#FBBF24", width: 3.1 },
    { key: "t3", label: "ประเภท 3", color: "#C084FC", width: 3.1 }
  ];

  // Instant verified fallback snapshot (Dec 26, 2569) while live Google Sheet loads
  const FALLBACK_MONTHS = [
    {
      label: "ต.ค.", full: "ตุลาคม", month: 10, beYear: 2569,
      admit: 305, discharge: 274, bedDays: 1169,
      rtpa: 3, mt: 1, craniotomy: 0, craniectomy: 1, specialTest: 110, procedure: 13,
      bedsore: 0, falls: 0, inHospStroke: 1, prod: 106.57,
      latestCensus: { day: 31, shift: "บ", total: 34, t5: 9, t4: 4, t3: 21 },
      daily: [
        { label: "1/10", adm: 17, t5: 16, t4: 7, t3: 34 }, { label: "5/10", adm: 11, t5: 12, t4: 7, t3: 28 },
        { label: "10/10", adm: 9, t5: 14, t4: 6, t3: 26 }, { label: "15/10", adm: 10, t5: 13, t4: 5, t3: 24 },
        { label: "20/10", adm: 8, t5: 11, t4: 5, t3: 25 }, { label: "25/10", adm: 10, t5: 10, t4: 4, t3: 22 },
        { label: "31/10", adm: 9, t5: 9, t4: 4, t3: 21 }
      ]
    },
    {
      label: "พ.ย.", full: "พฤศจิกายน", month: 11, beYear: 2569,
      admit: 275, discharge: 244, bedDays: 1010,
      rtpa: 0, mt: 0, craniotomy: 2, craniectomy: 0, specialTest: 107, procedure: 15,
      bedsore: 1, falls: 0, inHospStroke: 1, prod: 102.69,
      latestCensus: { day: 30, shift: "บ", total: 34, t5: 11, t4: 3, t3: 19 },
      daily: [
        { label: "1/11", adm: 8, t5: 10, t4: 4, t3: 22 }, { label: "5/11", adm: 9, t5: 11, t4: 5, t3: 21 },
        { label: "10/11", adm: 10, t5: 12, t4: 4, t3: 23 }, { label: "15/11", adm: 9, t5: 11, t4: 5, t3: 20 },
        { label: "20/11", adm: 8, t5: 12, t4: 4, t3: 19 }, { label: "25/11", adm: 10, t5: 13, t4: 5, t3: 18 },
        { label: "30/11", adm: 13, t5: 13, t4: 2, t3: 25 }
      ]
    },
    {
      label: "ธ.ค.", full: "ธันวาคม", month: 12, beYear: 2569,
      admit: 273, discharge: 298, bedDays: 1046,
      rtpa: 5, mt: 1, craniotomy: 2, craniectomy: 2, specialTest: 129, procedure: 15,
      bedsore: 0, falls: 0, inHospStroke: 1, prod: 117.47,
      latestCensus: { day: 26, shift: "ช", total: 50, t5: 17, t4: 4, t3: 29 },
      daily: [
        { label: "1/12", adm: 9, t5: 13, t4: 4, t3: 26 }, { label: "2/12", adm: 14, t5: 15, t4: 1, t3: 32 },
        { label: "3/12", adm: 11, t5: 17, t4: 3, t3: 32 }, { label: "4/12", adm: 15, t5: 18, t4: 5, t3: 32 },
        { label: "5/12", adm: 11, t5: 15, t4: 7, t3: 29 }, { label: "6/12", adm: 6, t5: 15, t4: 7, t3: 26 },
        { label: "7/12", adm: 7, t5: 14, t4: 7, t3: 28 }, { label: "8/12", adm: 11, t5: 11, t4: 6, t3: 33 },
        { label: "9/12", adm: 11, t5: 10, t4: 7, t3: 34 }, { label: "10/12", adm: 9, t5: 14, t4: 8, t3: 28 },
        { label: "11/12", adm: 14, t5: 18, t4: 5, t3: 31 }, { label: "12/12", adm: 10, t5: 19, t4: 6, t3: 27 },
        { label: "13/12", adm: 9, t5: 17, t4: 5, t3: 30 }, { label: "14/12", adm: 8, t5: 15, t4: 6, t3: 27 },
        { label: "15/12", adm: 10, t5: 15, t4: 5, t3: 22 }, { label: "16/12", adm: 10, t5: 14, t4: 3, t3: 18 },
        { label: "17/12", adm: 9, t5: 11, t4: 3, t3: 26 }, { label: "18/12", adm: 9, t5: 7, t4: 7, t3: 31 },
        { label: "19/12", adm: 11, t5: 9, t4: 6, t3: 28 }, { label: "20/12", adm: 11, t5: 12, t4: 8, t3: 25 },
        { label: "21/12", adm: 14, t5: 12, t4: 7, t3: 27 }, { label: "22/12", adm: 12, t5: 16, t4: 6, t3: 13 },
        { label: "23/12", adm: 16, t5: 16, t4: 5, t3: 25 }, { label: "24/12", adm: 9, t5: 18, t4: 6, t3: 26 },
        { label: "25/12", adm: 9, t5: 18, t4: 3, t3: 25 }, { label: "26/12", adm: 8, t5: 17, t4: 4, t3: 29 }
      ]
    }
  ];


  // ===== v2 colorful preview: custom inline SVG icon set (stroke, duotone) =====
  const ICON_PATHS = {
    admit: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/>',
    discharge: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    census: '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/><circle cx="8.5" cy="11.5" r="1.6" fill="currentColor" fill-opacity=".35"/>',
    beddays: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/><path d="M12 13v3l2 1.2"/>',
    rtpa: '<path d="M12 2.8s6.2 6.6 6.2 11.1a6.2 6.2 0 0 1-12.4 0C5.8 9.4 12 2.8 12 2.8z" fill="currentColor" fill-opacity=".18"/><path d="M9.2 14.2a2.9 2.9 0 0 0 2.8 2.6"/>',
    mt: '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity=".12"/><circle cx="12" cy="12" r="4"/><path d="M12 3.5v4.5M12 16v4.5M3.5 12H8M16 12h4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    craniotomy: '<path d="M9.5 21v-2.6A6.8 6.8 0 0 1 5 12a7 7 0 0 1 14 0c0 1.9-.4 3.2.6 4.6.5.7.1 1.6-.8 1.6H17v2.8" fill="currentColor" fill-opacity=".12"/><path d="M10.5 9.5c1.2-1.4 3.4-1.4 4.6 0M12.8 8.4v5.2" stroke-dasharray="1.6 1.6"/>',
    craniectomy: '<path d="M12 3a8 8 0 0 0-8 8c0 2 .7 3.4 1.6 4.6L5 19h3v2h8v-2h2.5a1 1 0 0 0 .8-1.6A6 6 0 0 1 20 11a8 8 0 0 0-8-8z" fill="currentColor" fill-opacity=".12"/><path d="M13.5 5.2a5 5 0 0 1 4 3.6" stroke-dasharray="1.4 1.8"/><circle cx="15.6" cy="9.4" r="2.4" stroke-dasharray="1.5 1.5"/>',
    special: '<rect x="3" y="4" width="18" height="13" rx="2.2" fill="currentColor" fill-opacity=".1"/><path d="M8 21h8M12 17v4"/><path d="M6 11h2.5l1.5-3.2 2.4 6 1.6-2.8H18"/>',
    procedure: '<path d="M4 20l6.2-6.2"/><path d="M14.5 3.5l6 6-5.2 5.2-6-6z" fill="currentColor" fill-opacity=".18"/><path d="M12.4 8.6l3 3M17.6 6.4l-1.4 1.4"/>',
    bedsore: '<rect x="3.2" y="8.2" width="17.6" height="7.6" rx="3.8" transform="rotate(-45 12 12)" fill="currentColor" fill-opacity=".14"/><path d="M9.2 9.2l5.6 5.6"/><circle cx="10.4" cy="13.6" r=".7" fill="currentColor"/><circle cx="13.6" cy="10.4" r=".7" fill="currentColor"/>',
    falls: '<path d="M12 3.2l8.2 14.4a1.6 1.6 0 0 1-1.4 2.4H5.2a1.6 1.6 0 0 1-1.4-2.4z" fill="currentColor" fill-opacity=".14"/><path d="M12 9.2v4.2"/><circle cx="12" cy="16.4" r=".8" fill="currentColor"/>',
    instroke: '<path d="M3 12h3.5l2-5 3.5 10 2.5-6.5 1.5 1.5H21" /><path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5" opacity=".45"/>',
    productivity: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/><path d="M3.5 8.5l6-4.5 5 3.5 6-5" opacity=".55"/>',
    trend: '<path d="M3 17l5.5-6 4 3.5L21 6"/><path d="M15.5 6H21v5.5"/>',
    treatment: '<path d="M12 21s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.7C19.5 16.4 12 21 12 21z" fill="currentColor" fill-opacity=".14"/><path d="M7.5 12.5h2.2l1.2-2.4 1.8 4.4 1.2-2h2.6"/>',
    shield: '<path d="M12 3l7.5 3v5.4c0 4.6-3.1 8.3-7.5 9.6-4.4-1.3-7.5-5-7.5-9.6V6z" fill="currentColor" fill-opacity=".14"/><path d="M8.8 12.2l2.2 2.2 4.3-4.4"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICON_PATHS[name] || "") + "</svg>";
  }
  function badge(name, tone, size) {
    return '<span class="su-kpi-ico ' + tone + (size ? " " + size : "") + '" aria-hidden="true">' + icon(name) + "</span>";
  }
  function panelHead(name, tone, title, desc) {
    return '<div class="su-kpi-panel-head">' + badge(name, tone, "lg") + '<div class="su-kpi-panel-headtext"><h3>' + title + "</h3>" + '<p class="su-kpi-desc">' + desc + "</p></div></div>";
  }

  let activeMonths = FALLBACK_MONTHS;
  let selectedMonthIdx = activeMonths.length - 1;
  let energizedKey = null;

  const fmt = (n) => Number(n || 0).toLocaleString("th-TH");
  const num = (v) => {
    if (v === undefined || v === null) return 0;
    const n = parseFloat(String(v).replace(/,/g, "").trim());
    return Number.isFinite(n) ? n : 0;
  };

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQ) {
        if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') { inQ = false; }
        else { cur += c; }
      } else {
        if (c === '"') inQ = true;
        else if (c === ",") { row.push(cur); cur = ""; }
        else if (c === "\r") {}
        else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
        else cur += c;
      }
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  function parseMonthCsv(csvText, meta) {
    const rows = parseCsv(csvText);
    let curDay = 0;
    let admit = 0, discharge = 0, bedDays = 0;
    let rtpa = 0, mt = 0, craniotomy = 0, craniectomy = 0, specialTest = 0, procedure = 0;
    let bedsore = 0, falls = 0, inHospStroke = 0;
    let prodSum = 0, prodCount = 0;
    let latestCensus = null;
    const dailyMap = new Map();

    for (let r = 4; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.length < 18) continue;
      const rawDay = (row[0] || "").trim();
      const shift = (row[1] || "").trim();

      // Summary block starts when shift is "สรุป" or shift is "ด" with an empty day cell
      if (shift === "สรุป" || shift === "เฉลี่ย") break;
      if (shift === "ด" && !/^\d{1,2}$/.test(rawDay)) break;

      if (/^\d{1,2}$/.test(rawDay)) {
        const d = parseInt(rawDay, 10);
        if (d >= 1 && d <= 31 && (shift === "ด" || shift === "ช" || shift === "บ")) curDay = d;
      }
      if (shift !== "ด" && shift !== "ช" && shift !== "บ") continue;
      if (curDay < 1 || curDay > 31) continue;

      const adm = num(row[3]);
      const dis = num(row[14]);
      const t5 = num(row[15]);
      const t4 = num(row[16]);
      const t3 = num(row[17]);
      const tot = num(row[21]);
      const bd = num(row[27]);
      const hasShiftData = (tot > 0 || adm > 0 || dis > 0 || t5 > 0 || t4 > 0 || t3 > 0);
      if (!hasShiftData) continue;

      admit += adm;
      discharge += dis;
      if (shift === "บ") bedDays += bd;
      procedure += num(row[62]);
      specialTest += num(row[63]);
      bedsore += num(row[79]);
      craniectomy += num(row[87]);
      craniotomy += num(row[88]);
      rtpa += num(row[101]);
      mt += num(row[102]);
      inHospStroke += num(row[104]);
      falls += num(row[114]);

      const prodVal = num(row[43]);
      if (tot > 0 && prodVal > 0) {
        prodSum += prodVal;
        prodCount++;
      }

      if (tot > 0) {
        latestCensus = { day: curDay, shift, total: tot, t5, t4, t3 };
      }

      if (!dailyMap.has(curDay)) {
        dailyMap.set(curDay, { day: curDay, label: curDay + "/" + meta.month, adm: 0, t5: 0, t4: 0, t3: 0 });
      }
      const entry = dailyMap.get(curDay);
      entry.adm += adm;
      if (shift === "ช" && (t5 > 0 || t4 > 0 || t3 > 0)) {
        entry.t5 = t5; entry.t4 = t4; entry.t3 = t3;
      } else if (entry.t5 === 0 && entry.t4 === 0 && entry.t3 === 0 && (t5 > 0 || t4 > 0 || t3 > 0)) {
        entry.t5 = t5; entry.t4 = t4; entry.t3 = t3;
      }
    }

    const daily = Array.from(dailyMap.values()).sort((a, b) => a.day - b.day);
    return {
      ...meta,
      admit, discharge, bedDays,
      rtpa, mt, craniotomy, craniectomy, specialTest, procedure,
      bedsore, falls, inHospStroke,
      prod: prodCount ? +(prodSum / prodCount).toFixed(2) : 0,
      latestCensus,
      daily
    };
  }

  function splitChips(months, field) {
    return months.map((m) => `<span class="su-kpi-chip">${m.label} <b>${fmt(m[field])}</b></span>`).join("");
  }

  function renderProductivityChart(months) {
    const W = 580, H = 250;
    const pad = { l: 48, r: 22, t: 28, b: 42 };
    const plotW = W - pad.l - pad.r;
    const plotH = H - pad.t - pad.b;
    const maxY = Math.max(130, Math.ceil((Math.max(...months.map((m) => m.prod), 110) + 12) / 10) * 10);
    const yAt = (v) => pad.t + plotH * (1 - v / maxY);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="กราฟผลิตภาพการพยาบาลรายเดือน">`;
    [0, 50, 100, Math.round(maxY)].forEach((t) => {
      const y = yAt(t);
      svg += `<line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${W - pad.r}" y2="${y.toFixed(1)}" stroke="#EFE6F3" stroke-width="1"/>`;
      svg += `<text x="${pad.l - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#64748B" font-size="12">${t}%</text>`;
    });

    // 100% benchmark line
    const y100 = yAt(100);
    svg += `<line x1="${pad.l}" y1="${y100.toFixed(1)}" x2="${W - pad.r}" y2="${y100.toFixed(1)}" stroke="#C8A252" stroke-width="2" stroke-dasharray="6 4"/>`;
    svg += `<text x="${W - pad.r}" y="${(y100 - 6).toFixed(1)}" text-anchor="end" fill="#8C6A3C" font-size="12" font-weight="600">เกณฑ์มาตรฐาน 100%</text>`;

    const slot = plotW / Math.max(months.length, 1);
    const barW = Math.min(64, Math.max(24, slot * 0.44));
    months.forEach((m, i) => {
      const cx = pad.l + slot * (i + 0.5);
      const y = yAt(m.prod);
      const h = Math.max(2, yAt(0) - y);
      const grad = m.prod >= 100 ? "url(#suProdPurple)" : "url(#suProdGold)";
      svg += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="10" fill="${grad}"/>`;
      svg += `<text x="${cx.toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" fill="#2A1830" font-size="13" font-weight="700">${m.prod.toFixed(1)}%</text>`;
      svg += `<text x="${cx.toFixed(1)}" y="${H - 14}" text-anchor="middle" fill="#492B54" font-size="13" font-weight="600">${m.label}</text>`;
    });

    svg += `<defs>
      <linearGradient id="suProdPurple" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9B6BC4"/><stop offset="55%" stop-color="#6E3F86"/><stop offset="100%" stop-color="#3E2350"/></linearGradient>
      <linearGradient id="suProdGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E4C98A"/><stop offset="100%" stop-color="#C8A252"/></linearGradient>
    </defs></svg>`;
    return svg;
  }

  function makeSmoothPath(pts) {
    if (!pts.length) return "";
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function renderTrendSvg() {
    const svg = root.querySelector("#suTrendSvg");
    const wrap = root.querySelector("#suTrendSvgWrap");
    const tooltip = root.querySelector("#suTrendTooltip");
    if (!svg || !wrap || !tooltip) return;

    const m = activeMonths[selectedMonthIdx] || activeMonths[activeMonths.length - 1];
    const data = m.daily || [];
    const W = 1220, H = 370;
    const pad = { l: 52, r: 26, t: 24, b: 46 };
    const plotW = W - pad.l - pad.r;
    const plotH = H - pad.t - pad.b;

    const maxVal = Math.max(20, ...data.flatMap((d) => [d.adm, d.t5, d.t4, d.t3]));
    const yMax = Math.ceil((maxVal + 4) / 5) * 5;
    const xAt = (i) => pad.l + (data.length <= 1 ? plotW / 2 : (plotW * i) / (data.length - 1));
    const yAt = (v) => pad.t + plotH * (1 - v / yMax);

    const NS = "http://www.w3.org/2000/svg";
    const el = (tag, attrs) => {
      const node = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, String(v));
      return node;
    };
    svg.innerHTML = "";

    const step = yMax <= 25 ? 5 : 10;
    for (let v = 0; v <= yMax; v += step) {
      const y = yAt(v);
      svg.appendChild(el("line", {
        x1: pad.l, y1: y.toFixed(1), x2: W - pad.r, y2: y.toFixed(1),
        stroke: "rgba(255,255,255,0.1)", "stroke-dasharray": "4 4", "stroke-width": 1
      }));
      const t = el("text", { x: pad.l - 10, y: (y + 4).toFixed(1), "text-anchor": "end", fill: "rgba(255,255,255,0.68)", "font-size": 12.5 });
      t.textContent = v;
      svg.appendChild(t);
    }

    const labelStep = data.length > 20 ? 2 : 1;
    data.forEach((d, i) => {
      if (i % labelStep !== 0 && i !== data.length - 1) return;
      const t = el("text", { x: xAt(i).toFixed(1), y: H - 14, "text-anchor": "middle", fill: "rgba(255,255,255,0.72)", "font-size": 12 });
      t.textContent = d.label;
      svg.appendChild(t);
    });

    SERIES_META.forEach((s) => {
      const pts = data.map((d, i) => ({ x: xAt(i), y: yAt(d[s.key] || 0), val: d[s.key] || 0, label: d.label }));
      const pathD = makeSmoothPath(pts);
      const cls = "su-line-group" + (energizedKey ? (energizedKey === s.key ? " energized" : " dimmed") : "");
      const g = el("g", { class: cls, "data-key": s.key });

      g.appendChild(el("path", { d: pathD, fill: "none", stroke: "transparent", "stroke-width": 20 }));
      g.appendChild(el("path", {
        d: pathD, class: "su-line-base", stroke: s.color, "stroke-width": s.width,
        style: `filter: drop-shadow(0 0 5px ${s.color}99);`
      }));
      g.appendChild(el("path", { d: pathD, class: "su-line-pulse", "stroke-width": Math.max(2.2, s.width - 0.5) }));

      pts.forEach((p) => {
        const dot = el("circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 3.6, fill: s.color, stroke: "#1B2C40", "stroke-width": 1.3 });
        const showTip = (e) => {
          tooltip.innerHTML = `<strong>วันที่ ${p.label}</strong><br>${s.label}: <span style="color:${s.color};font-weight:700">${fmt(p.val)} ราย</span>`;
          tooltip.style.opacity = "1";
          const rect = wrap.getBoundingClientRect();
          const cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
          const cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
          tooltip.style.left = Math.min(rect.width - 140, Math.max(8, cx + 12)) + "px";
          tooltip.style.top = Math.max(6, cy - 48) + "px";
        };
        dot.addEventListener("mouseenter", showTip);
        dot.addEventListener("touchstart", showTip, { passive: true });
        dot.addEventListener("mouseleave", () => { tooltip.style.opacity = "0"; });
        g.appendChild(dot);
      });

      g.addEventListener("click", () => toggleEnergize(s.key));
      svg.appendChild(g);
    });
  }

  function toggleEnergize(key) {
    energizedKey = energizedKey === key ? null : key;
    root.querySelectorAll(".su-kpi-lbtn").forEach((b) => {
      b.classList.toggle("active", b.dataset.key === energizedKey);
    });
    renderTrendSvg();
  }

  function renderDashboard(months, syncState, syncText) {
    activeMonths = months;
    if (selectedMonthIdx >= months.length) selectedMonthIdx = months.length - 1;
    if (selectedMonthIdx < 0) selectedMonthIdx = 0;

    const sum = (f) => months.reduce((acc, m) => acc + (m[f] || 0), 0);
    const latestMonth = months[months.length - 1];
    const latest = latestMonth.latestCensus || { day: 26, shift: "ช", total: 0, t5: 0, t4: 0, t3: 0 };
    const latestLabel = `${SHIFT_NAMES[latest.shift] || ""} ${latest.day} ${latestMonth.label} ${latestMonth.beYear}`.trim();
    const monthCountLabel = `รวม ${months.length} เดือน`;

    const bedsoreTotal = sum("bedsore");
    const fallsTotal = sum("falls");
    const inHospTotal = sum("inHospStroke");
    const safeTone = (n) => (n === 0 ? "tone-emerald is-safe" : "tone-amber is-watch");

    root.innerHTML = `
      <div class="su-kpi-banner">
        <div class="su-kpi-brand">
          <img src="assets/logo_web_stroke_unit.webp" alt="โลโก้หอผู้ป่วยโรคหลอดเลือดสมอง" />
          <div>
            <span class="su-kpi-eyebrow">SMART STROKE LIVE DASHBOARD · ปีงบประมาณ 2570</span>
            <h2 class="su-kpi-title">แดชบอร์ดตัวชี้วัด <span>หอผู้ป่วยโรคหลอดเลือดสมอง</span></h2>
            <p class="su-kpi-sub">โรงพยาบาลบุรีรัมย์ · ข้อมูลตั้งแต่ 1 ตุลาคม 2569 ถึง ${latestLabel}</p>
          </div>
        </div>
        <div class="su-kpi-sync" id="suKpiSync" data-state="${syncState}" role="status" aria-live="polite">
          <span class="su-kpi-sync-dot"></span>
          <span>${syncText}</span>
        </div>
      </div>

      <div class="su-kpi-grid">
        <article class="su-kpi-card tone-violet">
          <div class="su-kpi-card-top"><div class="su-kpi-labelwrap">${badge("admit", "tone-violet")}<div class="su-kpi-label">ผู้ป่วยรับใหม่</div></div><span class="su-kpi-pill">${monthCountLabel}</span></div>
          <div class="su-kpi-num">${fmt(sum("admit"))}<small>ราย</small></div>
          <div class="su-kpi-split">${splitChips(months, "admit")}</div>
        </article>
        <article class="su-kpi-card tone-teal">
          <div class="su-kpi-card-top"><div class="su-kpi-labelwrap">${badge("discharge", "tone-teal")}<div class="su-kpi-label">ผู้ป่วยจำหน่ายรวม</div></div><span class="su-kpi-pill">${monthCountLabel}</span></div>
          <div class="su-kpi-num">${fmt(sum("discharge"))}<small>ราย</small></div>
          <div class="su-kpi-split">${splitChips(months, "discharge")}</div>
        </article>
        <article class="su-kpi-card gold tone-sapphire">
          <div class="su-kpi-card-top"><div class="su-kpi-labelwrap">${badge("census", "tone-sapphire")}<div class="su-kpi-label">ผู้ป่วยคงพยาบาลล่าสุด</div></div><span class="su-kpi-pill gold">${latestLabel}</span></div>
          <div class="su-kpi-num">${fmt(latest.total)}<small>ราย</small></div>
          <div class="su-kpi-split">
            <span class="su-kpi-chip chip-t5"><i></i>วิกฤต <b>${fmt(latest.t5)}</b></span>
            <span class="su-kpi-chip chip-t4"><i></i>หนัก <b>${fmt(latest.t4)}</b></span>
            <span class="su-kpi-chip chip-t3"><i></i>กึ่งหนัก <b>${fmt(latest.t3)}</b></span>
          </div>
        </article>
        <article class="su-kpi-card tone-amber">
          <div class="su-kpi-card-top"><div class="su-kpi-labelwrap">${badge("beddays", "tone-amber")}<div class="su-kpi-label">วันนอนผู้ป่วย</div></div><span class="su-kpi-pill">ยอดเวรบ่าย</span></div>
          <div class="su-kpi-num">${fmt(sum("bedDays"))}<small>วัน</small></div>
          <div class="su-kpi-split">${splitChips(months, "bedDays")}</div>
        </article>
        <article class="su-kpi-card tone-rose">
          <div class="su-kpi-card-top"><div class="su-kpi-labelwrap">${badge("rtpa", "tone-rose")}<div class="su-kpi-label">ได้รับยาละลายลิ่มเลือด rt-PA</div></div><span class="su-kpi-pill">${monthCountLabel}</span></div>
          <div class="su-kpi-num">${fmt(sum("rtpa"))}<small>ราย</small></div>
          <div class="su-kpi-split">${splitChips(months, "rtpa")}</div>
        </article>
        <article class="su-kpi-card gold tone-coral">
          <div class="su-kpi-card-top"><div class="su-kpi-labelwrap">${badge("mt", "tone-coral")}<div class="su-kpi-label">ลากลิ่มเลือดทางสายสวน (MT)</div></div><span class="su-kpi-pill gold">${monthCountLabel}</span></div>
          <div class="su-kpi-num">${fmt(sum("mt"))}<small>ราย</small></div>
          <div class="su-kpi-split">${splitChips(months, "mt")}</div>
        </article>
      </div>

      <div class="su-kpi-panel">
        ${panelHead("treatment", "tone-plum", "การรักษาเฉพาะทาง ผ่าตัด ตรวจพิเศษ และหัตถการ", "นับจากบันทึกรายเวรจริงในสมุดสถิติหอผู้ป่วย ตั้งแต่ 1 ตุลาคม 2569 ถึง " + latestLabel)}
        <div class="su-kpi-treat-grid">
          <div class="su-kpi-treat-item tone-rose">
            <div class="su-kpi-treat-head">${badge("rtpa", "tone-rose")}<div class="su-kpi-treat-t">ยาละลายลิ่มเลือด<span class="su-kpi-treat-en">rt-PA</span></div></div>
            <div class="su-kpi-treat-v">${fmt(sum("rtpa"))}<small>ราย</small></div>
            <div class="su-kpi-split">${splitChips(months, "rtpa")}</div>
          </div>
          <div class="su-kpi-treat-item gold tone-coral">
            <div class="su-kpi-treat-head">${badge("mt", "tone-coral")}<div class="su-kpi-treat-t">ลากลิ่มเลือดทางสายสวน<span class="su-kpi-treat-en">MT · Mechanical Thrombectomy</span></div></div>
            <div class="su-kpi-treat-v">${fmt(sum("mt"))}<small>ราย</small></div>
            <div class="su-kpi-split">${splitChips(months, "mt")}</div>
          </div>
          <div class="su-kpi-treat-item tone-indigo">
            <div class="su-kpi-treat-head">${badge("craniotomy", "tone-indigo")}<div class="su-kpi-treat-t">ผ่าตัดเปิดกะโหลก<span class="su-kpi-treat-en">Craniotomy</span></div></div>
            <div class="su-kpi-treat-v">${fmt(sum("craniotomy"))}<small>ราย</small></div>
            <div class="su-kpi-split">${splitChips(months, "craniotomy")}</div>
          </div>
          <div class="su-kpi-treat-item tone-amethyst">
            <div class="su-kpi-treat-head">${badge("craniectomy", "tone-amethyst")}<div class="su-kpi-treat-t">ผ่าตัดเปิดกะโหลกแบบไม่ปิดกลับ<span class="su-kpi-treat-en">Craniectomy</span></div></div>
            <div class="su-kpi-treat-v">${fmt(sum("craniectomy"))}<small>ราย</small></div>
            <div class="su-kpi-split">${splitChips(months, "craniectomy")}</div>
          </div>
          <div class="su-kpi-treat-item gold tone-cyan">
            <div class="su-kpi-treat-head">${badge("special", "tone-cyan")}<div class="su-kpi-treat-t">ตรวจพิเศษ<span class="su-kpi-treat-en">ยอดรวมรายเวร</span></div></div>
            <div class="su-kpi-treat-v">${fmt(sum("specialTest"))}<small>ราย</small></div>
            <div class="su-kpi-split">${splitChips(months, "specialTest")}</div>
          </div>
          <div class="su-kpi-treat-item tone-emerald">
            <div class="su-kpi-treat-head">${badge("procedure", "tone-emerald")}<div class="su-kpi-treat-t">หัตถการ<span class="su-kpi-treat-en">ยอดรวมรายเวร</span></div></div>
            <div class="su-kpi-treat-v">${fmt(sum("procedure"))}<small>ราย</small></div>
            <div class="su-kpi-split">${splitChips(months, "procedure")}</div>
          </div>
        </div>
      </div>

      <div class="su-kpi-trend">
        <div class="su-kpi-trend-head">
          <div class="su-kpi-trend-title">
            <span class="su-kpi-ico lg tone-goldglow" aria-hidden="true">${icon("trend")}</span>
            <div>
              <h3>แนวโน้มผู้ป่วยรับใหม่และประเภทผู้ป่วย</h3>
              <p class="su-kpi-desc">แตะที่เส้นกราฟหรือปุ่มชื่อเส้นเพื่อปล่อยกระแสไฟวิ่งเน้นเฉพาะเส้นนั้น</p>
            </div>
          </div>
          <div class="su-kpi-trend-controls">
            <div class="su-kpi-pillrow" id="suMonthBtns">
              ${months.map((m, i) => `<button type="button" class="su-kpi-mbtn ${i === selectedMonthIdx ? "active" : ""}" data-midx="${i}">${i === selectedMonthIdx ? icon("calendar") : ""}${m.label} ${String(m.beYear).slice(-2)}</button>`).join("")}
            </div>
            <div class="su-kpi-pillrow" id="suLegendBtns">
              ${SERIES_META.map((s) => `<button type="button" class="su-kpi-lbtn ${energizedKey === s.key ? "active" : ""}" data-key="${s.key}" style="--lc:${s.color}"><span class="dot" style="background:${s.color}"></span>${s.label}</button>`).join("")}
            </div>
          </div>
        </div>
        <div class="su-kpi-svg-wrap" id="suTrendSvgWrap">
          <svg id="suTrendSvg" viewBox="0 0 1220 370" role="img" aria-label="กราฟเส้นแนวโน้มผู้ป่วยรับใหม่และประเภทผู้ป่วย"></svg>
          <div class="su-kpi-tooltip" id="suTrendTooltip"></div>
        </div>
        <p class="su-kpi-trend-note">หมายเหตุ: เส้นรับใหม่เป็นยอดรวมทุกเวรของแต่ละวัน ส่วนประเภท 5, 4 และ 3 แสดงยอดประจำเวรเช้าจากสมุดสถิติหอผู้ป่วย</p>
      </div>

      <div class="su-kpi-bottom">
        <div class="su-kpi-panel su-kpi-prod-panel">
          ${panelHead("productivity", "tone-plumgold", "ผลิตภาพการพยาบาลรายเดือน (Staff Mix)", "ค่าเฉลี่ยเฉพาะเวรที่มีผู้ป่วยจริง เทียบเกณฑ์มาตรฐาน 100%")}
          <div style="margin-top:12px">${renderProductivityChart(months)}</div>
        </div>
        <div class="su-kpi-panel su-kpi-safety-panel">
          ${panelHead("shield", "tone-emerald", "ความปลอดภัยผู้ป่วยและเหตุการณ์สำคัญ", "ยอดสะสมตั้งแต่ 1 ตุลาคม 2569 ถึง " + latestLabel)}
          <div class="su-kpi-safe-grid">
            <div class="su-kpi-safe-item ${safeTone(bedsoreTotal)}">
              <div class="su-kpi-safe-top">${badge("bedsore", bedsoreTotal === 0 ? "tone-emerald" : "tone-amber", "sm")}<div class="t">แผลกดทับใหม่</div></div>
              <div class="v">${fmt(bedsoreTotal)}</div>
              <div class="s">ครั้ง · ${months.map((m) => m.label + " " + m.bedsore).join(" · ")}</div>
              ${bedsoreTotal === 0 ? '<span class="su-kpi-safe-flag ok">' + icon("shield") + 'ไม่พบรายใหม่ (0)</span>' : '<span class="su-kpi-safe-flag watch">เฝ้าระวัง</span>'}
            </div>
            <div class="su-kpi-safe-item ${safeTone(fallsTotal)}">
              <div class="su-kpi-safe-top">${badge("falls", fallsTotal === 0 ? "tone-emerald" : "tone-rose", "sm")}<div class="t">หกล้ม / ตกเตียง</div></div>
              <div class="v">${fmt(fallsTotal)}</div>
              <div class="s ${fallsTotal === 0 ? "su-kpi-ok" : ""}">${fallsTotal === 0 ? "ไม่พบอุบัติการณ์ (0)" : "ครั้งในรอบปีงบฯ"}</div>
            </div>
            <div class="su-kpi-safe-item ${inHospTotal === 0 ? "tone-emerald is-safe" : "tone-rose is-watch"}">
              <div class="su-kpi-safe-top">${badge("instroke", inHospTotal === 0 ? "tone-emerald" : "tone-rose", "sm")}<div class="t">สโตรกในโรงพยาบาล</div></div>
              <div class="v">${fmt(inHospTotal)}</div>
              <div class="s">ราย · ${months.map((m) => m.label + " " + m.inHospStroke).join(" · ")}</div>
              ${inHospTotal === 0 ? '<span class="su-kpi-safe-flag ok">' + icon("shield") + 'ไม่พบ (0)</span>' : '<span class="su-kpi-safe-flag watch">เฝ้าระวัง</span>'}
            </div>
          </div>
        </div>
      </div>

      <p class="su-kpi-foot">ดึงข้อมูลอัตโนมัติจากสมุดสถิติหอผู้ป่วยโรคหลอดเลือดสมอง โรงพยาบาลบุรีรัมย์ (Google Sheet) โดยคำนวณจากแถวบันทึกรายเวรจริง</p>
    `;

    root.querySelectorAll(".su-kpi-mbtn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedMonthIdx = Number(btn.dataset.midx);
        root.querySelectorAll(".su-kpi-mbtn").forEach((b) => b.classList.toggle("active", b === btn));
        renderTrendSvg();
      });
    });
    root.querySelectorAll(".su-kpi-lbtn").forEach((btn) => {
      btn.addEventListener("click", () => toggleEnergize(btn.dataset.key));
    });
    renderTrendSvg();
  }

  // Render instant fallback first
  renderDashboard(FALLBACK_MONTHS, "loading", "กำลังซิงก์ข้อมูลล่าสุดจาก Google Sheet…");

  // Fetch live Google Sheet tabs in parallel
  async function syncLiveSheet() {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1;

    // Determine eligible tabs up to current calendar month
    const eligible = FY_TABS.filter((t) => t.ceYear < curYear || (t.ceYear === curYear && t.month <= curMonth));
    const tabsToFetch = eligible.length ? eligible : FY_TABS.slice(0, 3);

    try {
      const results = await Promise.all(
        tabsToFetch.map(async (meta) => {
          const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(meta.sheet)}`;
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok) throw new Error("HTTP " + res.status);
          const csv = await res.text();
          return parseMonthCsv(csv, meta);
        })
      );

      // Keep contiguous months that have actual recorded shifts
      const valid = [];
      for (const m of results) {
        if (m.daily && m.daily.length > 0 && (m.admit > 0 || m.discharge > 0 || m.bedDays > 0)) {
          valid.push(m);
        } else if (valid.length > 0) {
          break;
        }
      }

      if (valid.length > 0) {
        selectedMonthIdx = valid.length - 1;
        const timeStr = now.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
        renderDashboard(valid, "live", `เชื่อมข้อมูลอัตโนมัติจาก Google Sheet · อัปเดต ${timeStr} น.`);
      } else {
        renderDashboard(FALLBACK_MONTHS, "fallback", "แสดงข้อมูลสำรองล่าสุด (26 ธ.ค. 2569)");
      }
    } catch (err) {
      console.warn("[SU KPI] Live Google Sheet fetch fallback:", err);
      renderDashboard(FALLBACK_MONTHS, "fallback", "แสดงข้อมูลสำรองล่าสุด (ไม่สามารถเชื่อมต่อ Google Sheet)");
    }
  }

  syncLiveSheet();
})();
