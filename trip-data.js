(() => {
  // Set to the HTTPS origin of the deployed travel-data Worker.
  const service = "https://travel-data.coolfan.workers.dev";
  const keyName = "okinawa_sync_key_v1";
  const routes = new Map([
    ["/repos/a4623671/cruise-votes/contents/trips/sapporo-2027/plan.json", "trip/sapporo-2027/plan"],
    ["/repos/a4623671/cruise-votes/contents/trips/sapporo-2027/history/plan-latest.json", "trip/sapporo-2027/plan-snapshot"],
    ["/repos/a4623671/cruise-votes/contents/trips/sapporo-2027/geo.json", "trip/sapporo-2027/geo"],
    ["/repos/a4623671/cruise-votes/contents/trips/sapporo-2027/votes.json", "trip/sapporo-2027/votes"],
    ["/repos/a4623671/cruise-votes/contents/trips/sapporo-2027/comments.json", "trip/sapporo-2027/comments"],
    ["/repos/a4623671/cruise-votes/contents/trips/sapporo-2027/images.json", "trip/sapporo-2027/images"],
    ["/repos/a4623671/cruise-votes/contents/trips/sapporo-2027/proposals.json", "trip/sapporo-2027/proposals"],
    ["/repos/a4623671/cruise-votes/contents/trips/sapporo-2027/shopping.json", "trip/sapporo-2027/shopping"],
    ["/repos/a4623671/cruise-votes/contents/trips/sapporo-2027/admin-cfg.json", "trip/sapporo-2027/admin-config"],
  ]);

  function key() {
    try { return localStorage.getItem(keyName) || sessionStorage.getItem(keyName) || ""; } catch { return ""; }
  }

  function setKey(value) {
    try {
      if (value) localStorage.setItem(keyName, value); else localStorage.removeItem(keyName);
      sessionStorage.removeItem(keyName);
      window.dispatchEvent(new Event("trip-sync-settings-changed"));
      return true;
    } catch { return false; }
  }

  // 分享連結可帶 #sync=通行碼，打開一次就記在這支手機
  try {
    const m = location.hash.match(/[#&]sync=([^&]{32,128})/);
    if (m) {
      setKey(decodeURIComponent(m[1]));
      history.replaceState(null, "", location.pathname + location.search);
    }
  } catch {}

  function existing0() { return document.querySelector("[data-trip-sync]"); }

  function askKey() {
    const value = prompt("輸入同步通行碼（只需輸入一次，會記在這支手機）。");
    if (!value || !value.trim()) return false;
    return setKey(value.trim());
  }

  function response(status, message) {
    return new Response(JSON.stringify({ message }), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }

  function routeOf(githubUrl) {
    const url = new URL(githubUrl);
    return url.origin === "https://api.github.com" && routes.get(url.pathname);
  }

  async function read(githubUrl, options) {
    const route = routeOf(githubUrl);
    if (service && route) {
      try {
        const data = await fetch(new URL("/read/" + route, service), { ...options, cache: "no-store" });
        if (data.ok || data.status === 404) return data;
      } catch {
        // The published GitHub API still serves as a read-only fallback.
      }
    }
    return fetch(githubUrl, options);
  }

  async function write(githubUrl, { body, signal }) {
    const route = routeOf(githubUrl);
    if (!route) return response(400, "不支援的寫入項目");
    if (!service) return response(503, "尚未設定共用寫入服務");
    const credential = key();
    return fetch(new URL("/write/" + route, service), {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...(credential ? { Authorization: "Bearer " + credential } : {}) },
      body,
      signal,
    });
  }

  // 拍收據辨識：金鑰放在 Worker 的 secret，不需要通行碼（有的話照樣帶上，Worker 不看）。
  // 回傳 null 表示代理還沒上線（或連不上），呼叫端改用手機自己的金鑰。
  async function gemini(body) {
    if (!service) return null;
    const credential = key();
    try {
      const r = await fetch(new URL("/gemini", service), {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(credential ? { Authorization: "Bearer " + credential } : {}) },
        body,
      });
      let j = null;
      try { j = await r.json(); } catch {}
      return j && j.proxy === true ? j : null;
    } catch { return null; }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!service || !existing0()) return; // 開放編輯：只在有管理標記的頁面顯示設定按鈕
    const existing = document.querySelector("[data-trip-sync]");
    const settings = existing || document.createElement("button");
    settings.type = "button";
    settings.hidden = false;
    if (!existing) {
      settings.textContent = "同步設定";
      settings.style.cssText = "display:block;margin:1rem auto;padding:.45rem .8rem;font:inherit;cursor:pointer";
      document.body.append(settings);
    }
    settings.addEventListener("click", () => {
      if (!service) {
        alert("共用寫入服務尚未啟用。仍可瀏覽資料。");
        return;
      }
      const value = prompt("輸入同步通行碼（會記在這支手機）。留空可清除。");
      if (value === null) return;
      if (!setKey(value.trim())) alert("瀏覽器無法儲存通行碼。");
    });
  });

  window.TripData = { read, write, askKey, gemini, canWrite: () => Boolean(service) };
})();
