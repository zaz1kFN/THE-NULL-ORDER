/* THE NULL ORDER — beyond the archive. Stages live encrypted in data.js. */
(function () {
  const root = document.getElementById('root');
  if (sessionStorage.getItem('no_015_pass') !== '1') {
    root.innerHTML = '<section class="panel">SESSION NOT FOUND / PREVIOUS RECORD REQUIRED</section>';
    return;
  }
  const C = window.NOCore, D = window.NO;
  const stages = document.getElementById('stages');
  const form = document.getElementById('gate');
  const input = form.querySelector('input');
  const status = document.getElementById('status');
  const KEY = 'nullorder.beyond.v1';
  let step = 0, busy = false;
  const saved = [];

  const say = (t, bad) => { status.textContent = t; status.className = 'status' + (bad ? ' bad' : ''); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };

  async function render(payload, instant) {
    const s = document.createElement('section');
    s.className = 'panel stage';
    if (instant) s.style.animation = 'none';
    s.innerHTML = '<div class="tiny"></div><div class="rule"></div>' + payload.html;
    s.querySelector('.tiny').textContent = payload.title;
    stages.appendChild(s);
    for (const el of s.querySelectorAll('[data-asset]')) {
      try {
        const bytes = await C.openAsset(D.assets[el.dataset.asset], payload.assetKey);
        el[el.tagName === 'A' ? 'href' : 'src'] = URL.createObjectURL(new Blob([bytes], { type: el.dataset.mime }));
      } catch (e) { /* broken asset: stay silent */ }
    }
    if (!instant) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function attempt(phrase, instant) {
    if (step >= D.levels.length) return false;
    const payload = await C.tryLevel(D.levels[step], phrase);
    if (!payload) return false;
    saved.push(C.norm(phrase));
    step++;
    save();
    if (step >= D.levels.length) {
      try { sessionStorage.setItem('no_order_5', '1'); } catch (e) {}
      form.style.display = 'none'; status.textContent = '';
    }
    await render(payload, instant);
    return true;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    if (!C.ok) { say('THIS PAGE NEEDS HTTPS OR LOCALHOST', true); return; }
    const v = input.value.trim();
    if (!v) return;
    busy = true; say('VERIFYING…');
    const ok = await attempt(v, false);
    busy = false;
    if (ok) { input.value = ''; say('RECORD VERIFIED'); }
    else {
      say('NO MATCH', true);
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    }
  });

  (async function restore() {
    if (!C.ok) return;
    for (const p of load()) { if (!(await attempt(p, true))) break; }
  })();
})();
