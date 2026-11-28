/* Переключатель визуальных стилей: Исходный / A «Тянь-Шань» / B «Ночной Бишкек» / C «Кыргызстан». Выбор запоминается. Счётчик AQI. */
(function () {
  var V = { o: null, a: ["a-tianshan.css", "light"], b: ["b-night.css", "dark"], c: ["c-kyrgyz.css", "light"] }, K = "tazaAba.style";
  var base = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, "")) || "style-variants/";
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} }
  function link(id, href) { var l = document.getElementById(id); if (!l) { l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; document.head.appendChild(l); } l.href = href; }
  function apply(k, setTheme) {
    var el = document.getElementById("stVar"); if (el) el.remove();
    if (V[k]) { link("stWow", base + "wow.css"); link("stVar", base + V[k][0]); if (setTheme) { ls("tazaAba.theme", V[k][1]); document.documentElement.dataset.theme = V[k][1]; } }
    else { var w = document.getElementById("stWow"); if (w) w.remove(); }
    document.querySelectorAll("#stSw button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === k); });
    ls(K, k);
  }
  function countUp() {
    var n = document.querySelector(".aq-num"); if (!n || n.dataset.cu) return; var to = parseInt(n.textContent, 10); if (!to) return;
    n.dataset.cu = 1; var t0 = performance.now();
    (function f(t) { var p = Math.min(1, (t - t0) / 900); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0);
  }
  function init() {
    var s = document.createElement("div"); s.id = "stSw"; s.setAttribute("role", "group"); s.setAttribute("aria-label", "Стиль");
    [["o", "◐"], ["a", "A"], ["b", "B"], ["c", "C"]].forEach(function (x) { var b = document.createElement("button"); b.dataset.k = x[0]; b.textContent = x[1]; b.title = x[0] === "o" ? "Исходный" : "Стиль " + x[1]; b.onclick = function () { apply(x[0], true); }; s.appendChild(b); });
    document.body.appendChild(s);
    var q = (location.search.match(/[?&]style=([abco])/) || [])[1];
    apply(q || ls(K) || "c", !!q || !ls(K));
    new MutationObserver(countUp).observe(document.getElementById("view") || document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
