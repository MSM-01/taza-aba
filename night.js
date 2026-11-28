/* Таза Аба · «Ночной Бишкек»: счётчик AQI + карточка «Прогноз по датчикам» (24 ч, полоса неопределённости, честная точность).
 * Ничего не выдумываем: значения берём из air.byDistrict (модель CAMS + поправка по датчикам, forecast.js); без датчиков — пометка. */
(function () {
  "use strict";
  const TX = {
    ru: { h: "Прогноз по датчикам · 24 ч", peak: "Пик смога", best: "Лучшее время", sens: "Датчиков рядом", range: "диапазон", now: "сейчас",
      acc: "Ошибка прогноза ±{e} мкг/м³ вместо ±{r} у «сырой» модели — на {p}% точнее (проверка на {d} днях, {n} замеров)",
      nosens: "Датчиков рядом нет — это оценка по модели, вечером она может занижать дым печей",
      stale: "Коэффициенты поправки не обновлялись {d} дн. — применяются последние известные, зимний дым может быть занижен",
      src: "Датчики жителей (Sensor.Community) + модель CAMS · оценка, не измерение", unit: "мкг/м³" },
    ky: { h: "Датчиктер боюнча болжол · 24 с", peak: "Түтүндүн туусу", best: "Эң жакшы убакыт", sens: "Жакын датчиктер", range: "диапазон", now: "азыр",
      acc: "Болжолдун катасы ±{e} мкг/м³ (“чийки” моделде ±{r}) — {p}% тагыраак ({d} күн, {n} өлчөө)",
      nosens: "Жакын жерде датчик жок — бул моделдик баалоо, кечинде меш түтүнүн азайтып көрсөтүшү мүмкүн",
      stale: "Оңдоо коэффициенттери {d} күн жаңыртылган жок — акыркы белгилүүлөрү колдонулууда, кышкы түтүн азыраак көрсөтүлүшү мүмкүн",
      src: "Тургундардын датчиктери (Sensor.Community) + CAMS модели · баалоо, өлчөө эмес", unit: "мкг/м³" },
    en: { h: "Sensor-based forecast · 24 h", peak: "Smog peak", best: "Best time", sens: "Sensors nearby", range: "range", now: "now",
      acc: "Forecast error ±{e} µg/m³ vs ±{r} for the raw model — {p}% more accurate (checked over {d} days, {n} samples)",
      nosens: "No sensors nearby — model estimate only; in the evening it may underestimate stove smoke",
      stale: "Correction coefficients not refreshed for {d} days — last known ones are applied; winter smoke may still be underestimated",
      src: "Residents' sensors (Sensor.Community) + CAMS model · estimate, not a measurement", unit: "µg/m³" } };
  const L = () => TX[(typeof LANG !== "undefined" && TX[LANG]) ? LANG : "ru"];
  const fill = (s, p) => Object.keys(p).reduce((a, k) => a.split("{" + k + "}").join(p[k]), s);
  const f0 = v => String(Math.round(v)), f1 = v => (Math.round(v * 10) / 10).toLocaleString("ru");
  const col = v => v < 9 ? "#3ddc84" : v < 35.5 ? "#ffd23f" : v < 55.5 ? "#ff9f43" : v < 125.5 ? "#ff5a5f" : v < 225.5 ? "#a55eea" : "#8e2b3a";

  function countUp(root) {
    const n = (root || document).querySelector(".aq-num"); if (!n || n.dataset.cu) return; const to = parseInt(n.textContent, 10); if (!to) return;
    n.dataset.cu = 1; const t0 = performance.now();
    (function f(t) { const p = Math.min(1, (t - t0) / 900); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0);
  }

  function card(el) {
    try {
      if (typeof air === "undefined" || typeof byId !== "function" || typeof state === "undefined") return;
      const d = byId(state.district), a = d && air.byDistrict && air.byDistrict[d.id], hero = el.querySelector(".hero.aq-p");
      if (!a || !hero || !Array.isArray(a.pmH) || !a.time || el.querySelector(".sf-card")) return;
      const i0 = a.time.indexOf((a.currentTime || "").slice(0, 13) + ":00"); if (i0 < 0) return;
      const idx = []; for (let i = i0; i < Math.min(a.time.length, i0 + 25); i++) if (a.pmH[i] != null) idx.push(i);
      if (idx.length < 6) return;
      const T = L(), v = idx.map(i => a.pmH[i]), lo = idx.map(i => (a.fcLo && a.fcLo[i] != null) ? a.fcLo[i] : a.pmH[i]), hi = idx.map(i => (a.fcHi && a.fcHi[i] != null) ? a.fcHi[i] : a.pmH[i]);
      const mx = Math.max(15, ...hi) * 1.08, W = 320, H = 110, X = k => k / (idx.length - 1) * W, Y = x => H - x / mx * (H - 6) - 2;
      const line = v.map((x, k) => (k ? "L" : "M") + X(k).toFixed(1) + " " + Y(x).toFixed(1)).join("");
      const band = lo.map((x, k) => (k ? "L" : "M") + X(k).toFixed(1) + " " + Y(hi[k]).toFixed(1)).join("") + hi.map((x, k) => "L" + X(hi.length - 1 - k).toFixed(1) + " " + Y(lo[hi.length - 1 - k]).toFixed(1)).join("") + "Z";
      const ip = v.indexOf(Math.max(...v)), ib = v.indexOf(Math.min(...v)), tm = k => a.time[idx[k]].slice(11, 16);
      const info = typeof tazaFcInfo === "function" ? tazaFcInfo() : null, c = info && info.C.cities && info.C.cities[typeof CITY !== "undefined" ? CITY : ""], ck = c && c.check;
      const n = a.fc && a.fc.kind === "sens" ? a.fc.n : 0;
      let note = "";
      if (ck && n) note += `<p class="sf-acc">✓ ${fill(T.acc, { e: f1(ck.maeNew), r: f1(ck.maeRaw), p: Math.round((1 - ck.maeNew / ck.maeRaw) * 100), d: ck.days, n: ck.n })}</p>`;
      if (!n) note += `<p class="sf-warn">⚠ ${T.nosens}</p>`;
      if (info && !info.fresh) note += `<p class="sf-warn">⚠ ${fill(T.stale, { d: Math.floor(info.ageH / 24) })}</p>`;
      const grad = v.map((x, k) => `<stop offset="${(k / (v.length - 1) * 100).toFixed(1)}%" stop-color="${col(x)}"/>`).join("");
      const s = document.createElement("section"); s.className = "card sf-card";
      s.innerHTML = `<h2>${T.h}</h2>
        <svg viewBox="0 0 ${W} ${H}" class="sf-svg" role="img" aria-label="${T.h}"><defs><linearGradient id="sfg" x1="0" x2="1">${grad}</linearGradient></defs>
          <path d="${band}" fill="url(#sfg)" opacity=".22"/><path d="${line}" fill="none" stroke="url(#sfg)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="sf-line"/>
          <circle cx="0" cy="${Y(v[0]).toFixed(1)}" r="4.5" fill="${col(v[0])}" class="sf-dot"/></svg>
        <div class="sf-x"><span>${T.now}</span><span>+6</span><span>+12</span><span>+18</span><span>+24</span></div>
        <div class="sf-stats">
          <div><span>${T.peak}</span><b style="color:${col(v[ip])}">${tm(ip)}</b><small>${f0(v[ip])} <em>${f0(lo[ip])}–${f0(hi[ip])}</em> ${T.unit}</small></div>
          <div><span>${T.best}</span><b style="color:${col(v[ib])}">${tm(ib)}</b><small>${f0(v[ib])} ${T.unit}</small></div>
          <div><span>${T.sens}</span><b>${n || "—"}</b><small>PM2.5</small></div></div>
        ${note}<p class="sf-src">${T.src}</p>`;
      hero.after(s);
    } catch (e) { console.warn("sensor forecast:", e.message); }
  }

  function run(el) { el = el || document.getElementById("view"); if (!el) return; countUp(el); card(el); }
  if (typeof views !== "undefined" && views.home) { const o = views.home; views.home = function (el) { const r = o.apply(this, arguments); requestAnimationFrame(() => requestAnimationFrame(() => run(el || document.getElementById("view")))); return r; }; }
})();
