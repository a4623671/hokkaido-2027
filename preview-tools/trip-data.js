/* 預覽用假資料：不讀也不寫共用資料區。?empty=1 看空白狀態。 */
(function () {
  var empty = /[?&]empty=1/.test(location.search);
  var T = "2026-12-20T10:00:00.000Z";
  function ent(id, title, amt, payer, who, date, cat) { var p = {}; who.forEach(function (n) { p[n] = 1; }); return { id: id, ts: T, created: T, by: payer, title: title, amt: amt, cur: "JPY", date: date, payer: payer, mode: "eq", parts: p, cat: cat }; }
  var N = ["Fan", "媽媽", "爸爸", "小美", "阿傑"];
  var store = empty ? { "votes.json": {}, "images.json": {}, "shopping.json": { lists: {} } } : {
    "votes.json": { x: N },
    "images.json": { splitbill: { v: 1, members: {}, rates: { ts: "", JPY: 0, USD: 0 }, settle: { ts: "", cur: "JPY" }, entries: {
      e1: ent("e1", "二條市場海鮮丼", 18500, "Fan", N, "2027-02-13", "food"),
      e2: ent("e2", "小樽來回 JR", 7480, "爸爸", N, "2027-02-13", "move"),
      e3: ent("e3", "藻岩山纜車", 9000, "小美", N, "2027-02-13", "fun"),
      e4: ent("e4", "成吉思汗烤肉", 24200, "媽媽", N, "2027-02-12", "food") } } },
    "shopping.json": { lists: { Fan: { items: {
      a1abc: { t: "白色戀人", p: 1296, q: 3, w: "新千歲機場", b: true, ts: T, del: 0 },
      a2abc: { t: "ROYCE' 生巧克力", p: 864, q: 4, w: "新千歲機場", b: false, ts: T, del: 0 },
      a3abc: { t: "札幌經典啤酒（北海道限定）", p: 0, q: 6, w: "", b: false, ts: T, del: 0 },
      a4abc: { t: "Nikka 余市威士忌", p: 5500, q: 1, w: "狸小路", b: false, ts: T, del: 0 } } } } }
  };
  if (!empty) try { if (!localStorage.getItem("hokkaido_name_v1")) localStorage.setItem("hokkaido_name_v1", "Fan"); } catch (e) {}
  function file(u) { return new URL(u, location.href).pathname.split("/").pop(); }
  function b64e(s) { var b = new TextEncoder().encode(s), bin = ""; for (var i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]); return btoa(bin); }
  function json(o, s) { return new Response(JSON.stringify(o), { status: s || 200, headers: { "Content-Type": "application/json" } }); }
  window.TripData = {
    read: function (u) { var f = file(u); return Promise.resolve(f in store ? json({ content: b64e(JSON.stringify(store[f])), sha: "preview" }) : json({ message: "nf" }, 404)); },
    write: function (u, o) { var f = file(u), b = JSON.parse(o.body); store[f] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b.content), function (c) { return c.charCodeAt(0); }))); window.__lastWrite = { f: f, data: store[f] }; return Promise.resolve(json({ content: { sha: "preview" } })); },
    askKey: function () { return false; }, gemini: function () { return Promise.resolve(null); }, canWrite: function () { return true; }
  };
})();
