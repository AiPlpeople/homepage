/* 우리 조합 찾기: 조합 이름, 이사장 성함, 번호로 찾습니다. 목록은 카드뉴스 사이트에서 그때그때 읽습니다. */
(() => {
  const BASE = 'https://aiplpeople.github.io/cardnews/', app = document.getElementById('app'), seen = new WeakSet();
  const n0 = (s) => s.replace(/\s/g, '').toUpperCase(), bare = (s) => n0(s).replace(/님$/, '').replace(/(이사장|협회장|회장)$/, '');
  let list = null, wait = null, dead = false;
  const load = () => wait ||= fetch(BASE + 'index.html').then((r) => { if (!r.ok) throw 0; return r.text(); }).then((t) => {
    const tx = (a, c) => { const e = a.querySelector(c); return e ? e.textContent.trim() : ''; };
    const L = [...new DOMParser().parseFromString(t, 'text/html').querySelectorAll('a.tile')].map((a) => ({ no: ((a.getAttribute('href') || '').match(/(\d{3})\.html/) || [])[1], name: tx(a, '.t-u'), region: a.dataset.r || '', kind: a.dataset.k || '', chair: a.dataset.c || '', head: tx(a, '.t-h') })).filter((c) => c.no && c.name);
    if (L.length < 500) throw 0;
    L.forEach((c) => { c.n = n0(c.name); c.p = n0(c.chair.split(' ')[0]); }); list = L;
  }).catch(() => { dead = true; });
  const find = (v) => {
    const s = n0(v), p = bare(v), tk = v.trim().split(/\s+/).map(bare).filter(Boolean); if (!s) return [];
    if (/^\d{1,3}$/.test(s)) { const no = s.padStart(3, '0'), a = list.filter((c) => c.no === no || c.n.includes(s)); if (a.length) return a; }
    const who = (c, t) => t.length > 1 && c.p.includes(t), a = list.filter((c) => c.n.includes(s)), b = list.filter((c) => !a.includes(c) && (who(c, p) || (tk.length > 1 && tk.every((t) => c.n.includes(t) || who(c, t)))));
    return a.concat(b);
  };
  const url = (c) => BASE + 'c/' + c.no + '.html', el = (t, x) => { const e = document.createElement(t); if (x !== undefined) e.textContent = x; return e; };
  const on = (box, target, types, fn) => types.forEach((t) => box.addEventListener(t, (e) => { if (dead || !(typeof target === 'function' ? target(e) : e.target === target)) return; e.stopImmediatePropagation(); fn(e); }, true));
  const again = (inp) => { if (inp.isConnected && inp.value) inp.dispatchEvent(new Event('input', { bubbles: true })); };

  const door = (dm) => {
    const f = dm.querySelector('.dm-f'), inp = f && f.querySelector('input'), res = dm.querySelector('.dm-res'); if (!inp || !res) return;
    inp.placeholder = '조합 이름이나 이사장 성함'; inp.setAttribute('aria-label', '조합 이름이나 이사장 성함');
    const hit = () => { const r = find(inp.value), s = n0(inp.value); return r.length || !s ? r : list.filter((c) => n0(c.head).includes(s)); };
    const draw = () => {
      res.textContent = ''; res.hidden = !inp.value.trim(); if (res.hidden) return;
      if (!list) { res.append(el('p', '찾는 중입니다.')); return; }
      const r = hit();
      r.slice(0, 4).forEach((c) => { const a = el('a'); a.href = url(c); a.append(el('strong', c.name), el('small', [c.chair, c.head].filter(Boolean).join(' · '))); res.append(a); });
      if (!r.length) res.append(el('p', '찾는 곳이 없습니다. 조합 이름이나 이사장 성함을 짧게 넣어 보세요.'));
      if (r.length > 4) res.append(el('p', '외 ' + (r.length - 4) + '곳이 더 있습니다. 이름을 더 넣어 보세요.'));
    };
    const ready = () => load().then(() => { if (dead) again(inp); else if (inp.value) draw(); });
    on(dm, inp, ['focus'], ready); on(dm, inp, ['input'], () => { draw(); if (!list) ready(); });
    on(dm, inp, ['keydown'], (e) => { if (e.key === 'Escape') { inp.value = ''; draw(); } });
    on(dm, f, ['submit'], (e) => { e.preventDefault(); if (!inp.value.trim()) { inp.focus(); return; } if (!list) { draw(); ready(); return; } const r = hit(); if (r.length === 1) location.href = url(r[0]); else { draw(); const a = res.querySelector('a'); if (a) a.focus(); } });
    f.addEventListener('pointerdown', load, { once: true });
  };

  const page = (q) => {
    const root = app.firstElementChild, r = root.querySelector('#r'), cnt = root.querySelector('#coop-count'), none = root.querySelector('#coop-none'), more = root.querySelector('#coop-more'), first = root.querySelector('a[href*="/cardnews/c/"]'), bs = [...root.querySelectorAll('button[aria-pressed]')];
    if (!r || !cnt || !none || !more || !first || first.querySelectorAll('span').length < 2 || bs.length < 2) return;
    const grid = first.parentElement, tpl = first.cloneNode(true), css = (v) => bs.find((b) => (b.getAttribute('aria-pressed') === 'true') === v).style.cssText, ON = css(true), OFF = css(false), lb = root.querySelector('label[for="q"]');
    let n = 24, kind = '전체';
    if (lb) lb.textContent = '조합 이름이나 이사장 성함'; q.placeholder = '예: 레미콘, 금형, 홍길동';
    const draw = () => {
      if (!list) return; const L = (q.value.trim() ? find(q.value) : list).filter((c) => (kind === '전체' || c.kind === kind) && (r.value === '전체' || c.region === r.value));
      grid.replaceChildren(...L.slice(0, n).map((c) => { const a = tpl.cloneNode(true), s = a.querySelectorAll('span'); a.href = url(c); s[0].textContent = c.name; s[1].textContent = [c.kind, c.region, c.chair].filter(Boolean).join(' · '); return a; }));
      cnt.textContent = L.length + '곳'; none.textContent = '찾는 곳이 없습니다. 이름을 짧게 넣거나 지역을 ‘전체’로 바꿔 보세요.'; none.hidden = L.length > 0; more.hidden = L.length <= n;
    };
    on(root, q, ['input'], () => { n = 24; draw(); }); on(root, r, ['input', 'change'], () => { n = 24; draw(); });
    on(root, (e) => more.contains(e.target), ['click'], () => { n += 24; draw(); });
    on(root, (e) => bs.some((b) => b.contains(e.target)), ['click'], (e) => { const b = bs.find((x) => x.contains(e.target)); kind = b.textContent.trim().replace(/ \d+$/, ''); bs.forEach((x) => { x.style.cssText = x === b ? ON : OFF; x.setAttribute('aria-pressed', x === b); }); n = 24; draw(); });
    load().then(() => { if (dead) again(q); else draw(); });
  };

  const look = () => { const d = app.querySelector('.dm'), q = app.querySelector('#coop-count') && app.querySelector('#q'); [[d, door], [q, page]].forEach(([e, fn]) => { if (e && !seen.has(e)) { seen.add(e); fn(e); } }); };
  new MutationObserver(look).observe(app, { childList: true }); look();
})();
