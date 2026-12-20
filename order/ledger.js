/* THE NULL ORDER — the ledger. One of a hundred opens. */
(function () {
  const C = window.NOCore, L = window.LEDGER;
  const grid = document.getElementById('grid');
  const echo = document.getElementById('echo');
  const bar = document.getElementById('bar');
  const fin = document.getElementById('final');
  if (!grid) return;
  const LIES = [
    'Этот лжёт вежливо.', 'Камень. Просто камень.', 'Он молчит очень громко.',
    'Неверно — и гордится этим.', 'Море не согласно.', 'Правдивая фраза о ложной вещи.',
    'Почти. В этом вся жестокость.', 'Солнце отвернулось.', 'Его вырезали, чтобы обмануть тебя.',
    'Пусто. Как и всё остальное.', 'Близко. И от этого больнее.', 'Пустота.'
  ];
  let n = 0, busy = false;
  grid.addEventListener('click', async e => {
    const t = e.target.closest('.tab');
    if (!t || busy || t.classList.contains('dead')) return;
    if (!C.ok) { echo.textContent = 'THIS PAGE NEEDS HTTPS OR LOCALHOST'; return; }
    busy = true; echo.textContent = 'VERIFYING…';
    const payload = await C.tryLevel(L.final, t.dataset.n);
    if (payload) {
      fin.querySelector('.in').innerHTML = payload.html;
      fin.classList.add('on');
      busy = false; return;
    }
    t.classList.add('dead');
    echo.textContent = LIES[n++ % LIES.length];
    grid.classList.add('cool');
    bar.style.transition = 'none'; bar.style.width = '100%';
    void bar.offsetWidth; bar.style.transition = 'width 2.2s linear'; bar.style.width = '0';
    setTimeout(() => { grid.classList.remove('cool'); busy = false; }, 2200);
  });
})();
