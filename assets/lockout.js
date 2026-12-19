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
    document.body.innerHTML = '<main style="max-width:760px;margin:10vh auto;padding:18px;font:14px/1.7 \'Lucida Console\',monospace;color:#ddd;background:#000"><div style="border:2px solid #888;padding:6px 10px;background:#111">THE NULL ORDER / ACCESS CONTROL</div><section style="border:2px solid #777;margin-top:14px;padding:24px;background:#000"><p>\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\</p><h2 style="font-size:18px;font-weight:normal">ACCESS DENIED</h2><p>24 HOUR WINDOW CLOSED</p><p>THE SESSION HAS EXPIRED.</p><p>THIS ARCHIVE IS NO LONGER AVAILABLE TO THIS SESSION.</p><p style="color:#888">ERR: NO-24H-LOCK</p></section></main>';
    document.documentElement.style.visibility = "visible";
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

  async function init() {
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