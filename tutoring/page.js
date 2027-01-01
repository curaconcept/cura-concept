{
  const $ = (id) => document.getElementById(id);
  const all = (q) => [...document.querySelectorAll(q)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm) root.classList.add('anim');

  // Opening picture: the tablet slides over the notes and always shows the spot it lies on
  const art = $('art'), tab = $('tab'), rest = 386;
  let at = rest, from = 0, start = 0;
  const put = (v) => { at = Math.max(60, Math.min(1000, v)); art.style.setProperty('--tx', at); art.style.setProperty('--mm', at > 366 ? 'transparent' : '#64748b'); };
  const glide = (a, b, ms) => {
    const t0 = performance.now(), me = ++from;
    const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 4; if (me !== from) return; put(a + (b - a) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if (!calm) { put(1000); glide(1000, rest, 1900); }
  tab.addEventListener('pointerdown', (e) => { from++; tab.setPointerCapture(e.pointerId); start = e.clientX - at * unit(); });
  tab.addEventListener('pointermove', (e) => { if (tab.hasPointerCapture(e.pointerId)) put((e.clientX - start) / unit()); });
  const unit = () => art.offsetWidth / 1400;

  addEventListener('scroll', () => $('bar').classList.toggle('up', scrollY > 6), { passive: true });

  // How it works: on a computer the picture stays put while the steps scroll by
  const wide = matchMedia('(min-width:960px) and (min-height:600px)');
  const scenes = all('.scene'), steps = all('.walk>ol>li'), stage = $('stage');
  let now = 0, near = false;
  const show = (n) => {
    now = n;
    steps.forEach((s, i) => s.classList.toggle('now', i === n));
    if (wide.matches) scenes.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('play', i === n && near); });
  };
  const size = () => {
    const w = (wide.matches ? stage : steps[0].querySelector('.scene') || stage).clientWidth;
    const k = wide.matches ? Math.min((innerHeight - 64) / 760, w / 840, 1.28) : innerWidth > 640 ? Math.min(1, w / 840) : Math.min(1.15, w / 390);
    root.style.setProperty('--k', k.toFixed(3));
  };
  const lay = () => {
    root.classList.toggle('pin', wide.matches);
    scenes.forEach((s, i) => { s.classList.remove('on', 'play'); (wide.matches ? stage : steps[i]).append(s); });
    size(); show(now);
  };
  const middle = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) show(steps.indexOf(e.target)); }), { rootMargin: '-50% 0px -50% 0px' });
  steps.forEach((s) => middle.observe(s));
  // a picture starts to move once it reaches the middle of the screen
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.target === stage) { near = near || e.isIntersecting; if (near) show(now); }
    else if (e.isIntersecting && !wide.matches) e.target.classList.add('play');
  }), { rootMargin: '0px 0px -40% 0px' });
  [stage, ...scenes].forEach((s) => seen.observe(s));
  wide.addEventListener('change', lay); addEventListener('resize', size); lay();

  // Results: the picture scrolls through the page while you point at it
  for (const win of all('.win')) {
    const img = win.firstElementChild, a = win.parentElement;
    const run = (on) => { const way = img.offsetHeight - win.offsetHeight; img.style.transition = on ? `transform ${Math.min(14, way / 190)}s linear` : ''; img.style.transform = on ? `translateY(${-way}px)` : ''; };
    if (calm) continue;
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') run(true); });
    a.addEventListener('pointerleave', () => run(false));
  }

  // Practice: the three questions Sam missed. A missed one goes to the back of the line and returns.
  const questions = [
    { from: 'Quiz 2 #3', ask: 'How many moles are in 22.0 g of CO₂ (44.01 g/mol)?', choices: ['2.00 mol', '0.500 mol', '968 mol'], right: 1, slip: { 0: 'You wrote 2.00 mol on Quiz 2. You flipped it.', 2: 'Divide here, don’t multiply.' }, why: 'Grams ÷ molar mass: 22.0 ÷ 44.01 = 0.500 mol.' },
    { from: 'Quiz 2 #2', ask: 'A balloon holds 4.00 L at 20 °C. What is its volume at 40 °C and the same pressure?', choices: ['8.00 L', '4.27 L', '3.74 L'], right: 1, slip: { 0: 'You wrote 8.00 L on Quiz 2 by doubling °C.', 2: 'The gas got warmer, so it takes up more room.' }, why: 'Go to kelvins first: 293 K and 313 K. Then 4.00 × 313 ÷ 293 = 4.27 L.' },
    { from: 'Quiz 2 #5', ask: 'A gas in a rigid tank is at 2.00 atm and 300 K. What is its pressure at 450 K?', choices: ['1.33 atm', '3.00 atm', '4.50 atm'], right: 1, slip: { 0: 'You wrote 1.33 atm on Quiz 2. Hotter gas pushes harder.', 2: 'Close. 450 ÷ 300 is 1.5, not 2.25.' }, why: '2.00 atm × 450 ÷ 300 = 3.00 atm.' },
  ];
  let line = [0, 1, 2];
  const choices = $('choices'), why = $('why'), next = $('next');
  const ask = () => {
    const q = questions[line[0]];
    $('from').textContent = q.from; $('ask').textContent = q.ask; $('left').textContent = `${line.length} to go`;
    why.textContent = 'Pick an answer.'; next.disabled = true;
    choices.replaceChildren(...q.choices.map((text, i) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = text; b.addEventListener('click', () => check(i)); li.append(b); return li;
    }));
  };
  const check = (i) => {
    const n = line.shift(), q = questions[n], ok = i === q.right;
    if (!ok) line.push(n);
    [...choices.querySelectorAll('button')].forEach((b, k) => { b.disabled = true; if (k === q.right) b.className = 'yes'; else if (k === i) b.className = 'no'; });
    const b = document.createElement('b');
    b.className = ok ? 'good' : 'bad'; b.textContent = ok ? 'Correct!' : q.slip[i];
    why.replaceChildren(b, q.why, ok ? '' : ' This one will come back.');
    $('left').textContent = line.length ? `${line.length} to go` : 'All done';
    next.textContent = line.length ? 'Next question' : 'Start again'; next.disabled = false; next.focus({ preventScroll: true });
  };
  next.addEventListener('click', () => { if (!line.length) line = [0, 1, 2]; ask(); choices.querySelector('button').focus({ preventScroll: true }); });
  ask();

  $('copy').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText($('address').textContent); e.target.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren($('address')); }
  });
}
