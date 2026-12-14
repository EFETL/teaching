/* 列印設定（2026-12-11 使用者：網頁上所有可以列印的功能都要有 A4／B4／A3、單欄／雙欄）。
 * 任何按鈕呼叫 window.print()（或頁面裡隱藏 iframe 的 print()）時，先跳出一個小視窗選「紙張、欄數、方向」，按「列印」才真的印。
 * 選擇記在 localStorage bw_po，下次預設帶上次的。已經自己選過的流程（老師頁「列印考卷」、段考考卷 ?print=1）設 window.__bwPOSkip 直接印。
 * B4 用台灣常用的 257×364mm（瀏覽器的「B4」是 ISO 250×353）。Ctrl+P 不經過這裡（瀏覽器自己的列印視窗也能選紙張）。 */
(function () {
  if (window.__bwPO) return; window.__bwPO = 1;
  var KEY = "bw_po", opt = { size: "A4", cols: "1", orient: "portrait" };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || "null"); if (sv) for (var k in opt) if (sv[k]) opt[k] = String(sv[k]); } catch (e) {}
  var SZ = { A4: [210, 297], B4: [257, 364], A3: [297, 420] };
  /* 排列方式用圖示卡（2026-12-14 使用者：文字敘述老師要自己想畫面，改成像匯出考卷那樣的小圖）：直式／橫式 × 單欄／雙欄 */
  var LAY = [["portrait", "1", "直式單欄"], ["portrait", "2", "直式雙欄"], ["landscape", "1", "橫式單欄"], ["landscape", "2", "橫式雙欄"]];
  function laySvg(o, c) {
    var L = o === "landscape", W = L ? 56 : 38, H = L ? 38 : 56, x0 = (64 - W) / 2, y0 = (64 - H) / 2, pd = 4, n = +c, g = 4, cw = (W - 2 * pd - (n - 1) * g) / n;
    var s = '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect x="' + x0 + '" y="' + y0 + '" width="' + W + '" height="' + H + '" rx="2" fill="#fff" stroke="currentColor" stroke-width="2"/>';
    for (var i = 0; i < n; i++) {
      var cx = x0 + pd + i * (cw + g), ty = y0 + pd;
      s += '<text x="' + cx + '" y="' + (ty + 8.5) + '" font-size="10" font-weight="800" font-family="Arial,sans-serif" fill="currentColor">A</text>';
      s += '<path d="M' + (cx + 8) + " " + (ty + 3) + "H" + (cx + cw) + "M" + (cx + 8) + " " + (ty + 6.5) + "H" + (cx + cw);
      for (var y = ty + 12.5; y <= y0 + H - pd; y += 4) s += "M" + cx + " " + y + "H" + (cx + cw);
      s += '" stroke="currentColor" stroke-width="1.5"/>';
    }
    return s + "</svg>";
  }
  function pageSize() { var s = SZ[opt.size] || SZ.A4, l = opt.orient === "landscape"; return (l ? s[1] : s[0]) + "mm " + (l ? s[0] : s[1]) + "mm"; }
  /* 雙欄要套在「內容」那一層：已知的列印區塊優先，找不到就用 main／.wrap／body */
  var SHEETS = ["#bwPV .bd", "#bwQP", "#bwWP", "#bwPrint", "#printArea", "#ak-box", "#paper"];   // 網站自己組的列印卷（段考卷、寫作、單字、英檢／學測卷）
  var TGT = SHEETS.concat(["main", ".wrap", ".container", "article", "body"]);
  function cssFor(doc) {
    var t = "body";
    for (var i = 0; i < TGT.length; i++) { var el = doc.querySelector(TGT[i]); if (el && !(TGT[i] === "#ak-box" && !el.offsetParent)) { t = TGT[i]; break; } }   // 答案總表只有打開時才算
    return "@media print{@page{size:" + pageSize() + "}" +
      (opt.cols !== "2" && SHEETS.indexOf(t) >= 0 ? t + "{column-count:1!important}" : "") +
      (opt.cols === "2" ? t + "{column-count:2!important;column-gap:9mm!important;column-rule:1px solid #ccc}" +
        t + ">*,.q,.question,.qa,.item,li,table,figure,img,.card,.qbox{break-inside:avoid;page-break-inside:avoid}" : "") + "}";
  }
  function apply(doc) {
    var st = doc.getElementById("bw-po-css"); if (!st) { st = doc.createElement("style"); st.id = "bw-po-css"; }
    st.textContent = cssFor(doc); (doc.head || doc.documentElement).appendChild(st);   // 放在最後，蓋過頁面原本的 @page
  }
  var CSS = "#bw-po{position:fixed;inset:0;z-index:2147483600;background:rgba(10,25,45,.45);display:flex;align-items:center;justify-content:center;font:16px/1.4 -apple-system,'Noto Sans TC','PingFang TC',sans-serif}" +
    "#bw-po .bx{background:#fff;color:#123a68;border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.35);padding:20px 22px;width:min(560px,94vw);max-height:94vh;overflow:auto}" +
    "#bw-po .ly{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:520px){#bw-po .ly{grid-template-columns:repeat(2,minmax(0,1fr))}}" +
    "#bw-po .ly button{border:2px solid #cfd9e4;background:#fff;color:#8796a8;border-radius:14px;padding:8px 4px 10px;font:700 15px/1.2 inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px}" +
    "#bw-po .ly button svg{width:64px;height:64px}#bw-po .ly button.on{border-color:#2f7fe0;background:#e8f2ff;color:#164b8f;box-shadow:0 0 0 2px #2f7fe0 inset}" +
    "#bw-po h3{margin:0 0 12px;font-size:20px}#bw-po .rw{margin:10px 0}#bw-po .lb{font-weight:700;font-size:14px;color:#5b6b7f;margin-bottom:6px}" +
    "#bw-po .gp{display:flex;gap:8px;flex-wrap:wrap}#bw-po .gp button{flex:1;min-width:70px;border:2px solid #cfd9e4;background:#fff;color:#123a68;border-radius:12px;padding:10px 6px;font:700 16px/1 inherit;cursor:pointer}" +
    "#bw-po .gp button.on{border-color:#2f7fe0;background:#e8f2ff;color:#164b8f}#bw-po .nt{font-size:13px;color:#8a5a00;min-height:18px;margin-top:4px}" +
    "#bw-po .ac{display:flex;gap:10px;margin-top:16px}#bw-po .ac button{flex:1;border:0;border-radius:12px;padding:12px;font:800 17px/1 inherit;cursor:pointer}" +
    "#bw-po .go{background:linear-gradient(120deg,#2f7fe0,#4cc3ff);color:#fff}#bw-po .no{background:#eef1f6;color:#2f3b4d}@media print{#bw-po{display:none!important}}";
  function ask(done) {
    if (document.getElementById("bw-po")) return;
    if (!document.getElementById("bw-po-ui")) { var s = document.createElement("style"); s.id = "bw-po-ui"; s.textContent = CSS; document.head.appendChild(s); }
    var G = [["size", "紙張大小", [["A4", "A4"], ["B4", "B4"], ["A3", "A3"]]]];
    var w = document.createElement("div"); w.id = "bw-po"; w.setAttribute("role", "dialog"); w.setAttribute("aria-label", "列印設定");
    w.innerHTML = '<div class="bx"><h3>🖨️ 列印設定</h3>' + G.map(function (g) {
      return '<div class="rw"><div class="lb">' + g[1] + '</div><div class="gp" data-g="' + g[0] + '">' + g[2].map(function (v) { return '<button type="button" data-v="' + v[0] + '">' + v[1] + "</button>"; }).join("") + "</div></div>";
    }).join("") + '<div class="rw"><div class="lb">排列方式</div><div class="ly">' + LAY.map(function (l) { return '<button type="button" data-o="' + l[0] + '" data-c="' + l[1] + '" aria-label="' + l[2] + '">' + laySvg(l[0], l[1]) + "<span>" + l[2] + "</span></button>"; }).join("") + '</div></div><div class="nt"></div><div class="ac"><button type="button" class="no">取消</button><button type="button" class="go">列印</button></div></div>';
    function paint() {
      [].forEach.call(w.querySelectorAll(".gp"), function (g) { [].forEach.call(g.children, function (b) { b.classList.toggle("on", opt[g.dataset.g] === b.dataset.v); }); });
      [].forEach.call(w.querySelectorAll(".ly button"), function (b) { b.classList.toggle("on", opt.orient === b.dataset.o && opt.cols === b.dataset.c); });
      w.querySelector(".nt").textContent = opt.size !== "A4" ? "B4、A3 要印表機有這種紙；列印視窗裡的紙張也選一樣的。" : "";
    }
    w.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) { if (e.target === w) close(); return; }
      var g = b.parentNode.dataset && b.parentNode.dataset.g;
      if (g) { opt[g] = b.dataset.v; paint(); return; }
      if (b.dataset.o) { opt.orient = b.dataset.o; opt.cols = b.dataset.c; paint(); return; }
      if (b.classList.contains("no")) return close();
      if (b.classList.contains("go")) { try { localStorage.setItem(KEY, JSON.stringify(opt)); } catch (e2) {} close(); setTimeout(done, 60); }
    });
    function close() { w.remove(); }
    document.body.appendChild(w); paint();
  }
  function wrap(win, realPrint) {
    return function () {
      if (window.__bwPOSkip) { window.__bwPOSkip = 0; return realPrint.call(win); }
      ask(function () { apply(win.document); realPrint.call(win); });
    };
  }
  var real = window.print;
  window.print = wrap(window, real);
  window.BWPrintOpts = { get: function () { return { size: opt.size, cols: opt.cols, orient: opt.orient, page: pageSize() }; }, apply: apply, ask: ask, laySvg: laySvg, LAY: LAY };
  /* 頁面用隱藏 iframe 印（國小段考學生卷、數學卷…）：iframe 的 print 也先問 */
  function hook(f) { try { var cw = f.contentWindow; if (!cw || cw.__bwPOh || cw.location.origin !== location.origin) return; cw.__bwPOh = 1; cw.print = wrap(cw, cw.print); } catch (e) {} }
  function scan() { [].forEach.call(document.querySelectorAll("iframe"), function (f) { hook(f); if (!f.__bwPOl) { f.__bwPOl = 1; f.addEventListener("load", function () { hook(f); }); } }); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true }); scan();
})();
