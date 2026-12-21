(()=> {
  "use strict";
  const API = "https://zhxheoayhtwckeulbqyt.supabase.co/functions/v1/check-answer";
  const KEY = "sb_publishable_Bpxcz56TtQlsWZdkcdL99w_FYwmpDg-";
  const PLAYER_KEY = "no_player_id";
  const body = document.body;
  const isFinal = body.dataset.challengeStart === "true" && sessionStorage.getItem("no_004_pass") === "1";
  let playerId = localStorage.getItem(PLAYER_KEY);
  if (!playerId || !/^[a-f0-9-]{36}$/.test(playerId)) {
    playerId = crypto.randomUUID();
    localStorage.setItem(PLAYER_KEY, playerId);
  }
  const timer = document.getElementById("timer");
  let expiresAt = null;
  let locked = false;
  let timerInterval = null;
  let checkingExpiry = false;

  function lockPage(message) {
    if (locked) return;
    locked = true;
    document.body.innerHTML = '<main style="max-width:760px;margin:10vh auto;padding:18px;font:14px/1.7 \'Lucida Console\',monospace;color:#ddd;background:#000"><div style="border:2px solid #888;padding:6px 10px;background:#111">THE NULL ORDER / ACCESS CONTROL</div><section style="border:2px solid #777;margin-top:14px;padding:24px;background:#000"><p>\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\</p><h2 style="font-size:18px;font-weight:normal">ACCESS DENIED</h2><p>24 HOUR WINDOW CLOSED</p><p>THE SESSION HAS EXPIRED.</p><p>THIS ARCHIVE IS NO LONGER AVAILABLE TO THIS SESSION.</p><p style="color:#888">ERR: NO-24H-LOCK</p><div style="border-top:1px solid #444;margin-top:22px;padding-top:16px"><button id="owner-reset" style="background:#111;color:#20ff38;border:1px solid #20ff38;padding:10px 14px;font:12px \'Lucida Console\',monospace;cursor:pointer">OWNER / RESET TEST SESSION</button><p id="reset-status" style="color:#888;font-size:11px">PRIVATE TEST ACCESS</p></div></section></main>';
    document.documentElement.style.visibility = "visible";
    document.getElementById("owner-reset").onclick = async () => {
      const token = prompt("OWNER RESET TOKEN");
      if (!token) return;
      const status = document.getElementById("reset-status");
      status.textContent = "REQUESTING NEW TEST SESSION...";
      try {
        const response = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json", "apikey": KEY },
          body: JSON.stringify({ action: "owner_reset", owner_token: token })
        });
        const data = await response.json();
        if (!response.ok || !data.ok || !data.player_id) throw new Error("RESET DENIED");
        localStorage.setItem(PLAYER_KEY, data.player_id);
        sessionStorage.clear();
        location.reload();
      } catch (_) {
        status.textContent = "RESET DENIED / INVALID TOKEN";
      }
    };
  }

  function showUnavailable() {
    if (locked) return;
    locked = true;
    document.body.innerHTML = '<main style="max-width:760px;margin:10vh auto;padding:18px;font:14px/1.7 \'Lucida Console\',monospace;color:#ddd;background:#000"><section style="border:2px solid #777;padding:24px"><h2 style="font-size:16px;font-weight:normal">SESSION CHECK FAILED</h2><p>THE ARCHIVE CANNOT VERIFY THIS SESSION.</p><p>RELOAD WHEN CONNECTION IS RESTORED.</p></section></main>';
    document.documentElement.style.visibility = "visible";
  }

  async function request(action) {
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": KEY },
      body: JSON.stringify({ action, player_id: playerId })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "session_error");
    return data;
  }

  function updateTimer() {
    if (!timer || !expiresAt || locked) return;
    const left = Math.max(0, expiresAt - Date.now());
    const total = Math.ceil(left / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    timer.textContent = [h,m,s].map(v => String(v).padStart(2,"0")).join(":");
    if (left <= 0 && !checkingExpiry) {
      checkingExpiry = true;
      if (timerInterval) clearInterval(timerInterval);
      refreshStatus();
    }
  }

  async function refreshStatus() {
    if (locked) return;
    try {
      const state = await request("status");
      if (state.expired) return lockPage();
      checkingExpiry = false;
      if (state.started && state.expires_at) {
        expiresAt = Date.parse(state.expires_at);
      }
    } catch (_) {
      showUnavailable();
    }
  }

  async function verifyLiberGate() {
    // Every page loading this guard requires a server-verified LIBER LACUNAE session.
    // Do not make this conditional on a client-editable body attribute.
    // The LIBER LACUNAE page itself does not load this script.
    // Always validate the server-issued session before rendering archive content.
    const gateUrl = "https://zhxheoayhtwckeulbqyt.supabase.co/functions/v1/liber-gate";
    const headers = { "Content-Type": "application/json", "apikey": "sb_publishable_Bpxcz56TtQlsWZdkcdL99w_FYwmpDg-" };
    try {
      let session = sessionStorage.getItem("no_liber_session");
      if (session) {
        const check = await fetch(gateUrl, { method: "POST", headers, body: JSON.stringify({ action: "check", session_token: session }) });
        if (check.ok) return true;
        sessionStorage.removeItem("no_liber_session");
        session = null;
      }
      const pass = sessionStorage.getItem("no_liber_pass");
      if (pass) {
        const response = await fetch(gateUrl, { method: "POST", headers, body: JSON.stringify({ action: "redeem", access_token: pass }) });
        const data = await response.json();
        if (response.ok && data.ok && data.session_token) {
          sessionStorage.setItem("no_liber_session", data.session_token);
          sessionStorage.removeItem("no_liber_pass");
          return true;
        }
      }
    } catch (_) {}
    document.body.innerHTML = '<main style="max-width:760px;margin:10vh auto;padding:18px;font:14px/1.7 \'Lucida Console\',monospace;color:#ddd;background:#000"><section style="border:2px solid #777;padding:24px;background:#050505"><p style="color:#20ff38">THE NULL ORDER / ACCESS CONTROL</p><h2 style="font-size:18px;font-weight:normal">NO VALID TRANSMISSION</h2><p>Основной архив не принимает прямые запросы.</p><p>Сначала восстановите сообщение в Liber Lacunae.</p><a href="/THE-NULL-ORDER/liber-lacunae/" style="color:#20ff38">RETURN TO THE FIRST RECORD</a></section></main>';
    document.documentElement.style.visibility = "visible";
    return false;
  }

  async function init() {
    if (!(await verifyLiberGate())) return;
    try {
      const state = await request(isFinal ? "start" : "status");
      if (state.expired) return lockPage();
      const input = document.getElementById("answer");
      const send = document.getElementById("send");
      if (input) input.disabled = false;
      if (send) send.disabled = false;
      if (state.started && state.expires_at) {
        expiresAt = Date.parse(state.expires_at);
        const wait = document.getElementById("wait");
        if (wait) wait.textContent = "24 HOURS FROM FIRST ENTRY / SERVER CLOCK ACTIVE";
        updateTimer();
        timerInterval = setInterval(updateTimer, 1000);
      } else {
        const wait = document.getElementById("wait");
        if (wait) wait.textContent = "CLOCK STATUS PENDING / INPUT ENABLED";
      }
      document.documentElement.style.visibility = "visible";
      setInterval(refreshStatus, 10000);
    } catch (_) {
      showUnavailable();
    }
  }
  init();
})();