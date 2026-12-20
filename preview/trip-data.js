// 預覽用假資料（只在 preview 分支，不會上線）
(() => {
  const data = {"proposals.json": [
    {id:"pq1",ts:"2026-12-21T01:00:00Z",by:"瑜",kind:"food",place:"sapporo",title:"成吉思汗 だるま 本店",intro:"薄野老店，排隊快。",where:"薄野",reason:"",status:"confirmed"}],
    "votes.json": {"h-sapporo-3":["年","瑜"],"h-sapporo-1":["瑜"],"h-otaru-0":["年","瑜","媽"],"pq1":["瑜","年"]}};
  const enc = v => btoa(unescape(encodeURIComponent(JSON.stringify(v))));
  const name = u => new URL(u).pathname.split("/").pop();
  let n = 0;
  async function read(u) { await new Promise(r => setTimeout(r, 300)); return new Response(JSON.stringify({sha:(n++).toString(16).padStart(40,"0"),content:enc(data[name(u)])}),{status:200}); }
  async function write(u,{body}) { const b = JSON.parse(body); data[name(u)] = JSON.parse(decodeURIComponent(escape(atob(b.content)))); return new Response(JSON.stringify({content:{sha:"f".repeat(40)}}),{status:200}); }
  try {
    if (!localStorage.getItem("hokkaido_name_v1")) localStorage.setItem("hokkaido_name_v1", "帆");
    if (!localStorage.getItem("hokkaido_votes_v1")) localStorage.setItem("hokkaido_votes_v1", JSON.stringify({"h-sapporo-3":["帆"],"h-otaru-0":["帆"]}));
  } catch {}
  window.TripData = { read, write, askKey: () => false, gemini: async () => null, canWrite: () => true };
})();
