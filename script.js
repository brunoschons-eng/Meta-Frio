(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  // Anos de atuação (calculado desde 2013) e ano do rodapé
  const hoje = new Date();
  const anos = hoje.getFullYear() - 2013 - (hoje < new Date(hoje.getFullYear(), 3, 22) ? 1 : 0);
  $('#anos').textContent = anos;
  $('#ano').textContent = hoje.getFullYear();

  // Cabeçalho muda ao rolar
  const header = $('.header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 40);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // Menu no celular
  const burger = $('.burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', false);
  }));

  // Cards: a luz de cor segue o mouse
  $$('.card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', e.clientX - r.left + 'px');
      card.style.setProperty('--y', e.clientY - r.top + 'px');
    });
  });

  // Botões "magnéticos": puxam levemente em direção ao mouse
  if (fine && !reduce) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('pointerleave', () => (el.style.transform = ''));
    });
  }

  // Hero: duas luzes (azul = frio, verde = sol) e partículas de gelo
  const hero = $('.hero'), cv = $('#frost'), ctx = cv.getContext('2d');
  let W, H, dots = [];
  const mouse = { x: -999, y: -999 };
  const blue = { x: 0, y: 0 }, green = { x: 0, y: 0 }, target = { x: 0, y: 0 };

  function resize() {
    W = cv.width = hero.clientWidth;
    H = cv.height = hero.clientHeight;
    const n = Math.min(70, Math.round(W / 22));
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 2.2 + .6, vx: (Math.random() - .5) * .25, vy: Math.random() * .35 + .08
    }));
    target.x = blue.x = W * .3; target.y = blue.y = H * .4;
    green.x = W * .7; green.y = H * .6;
  }
  resize();
  addEventListener('resize', resize);

  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mouse.x = target.x = e.clientX - r.left;
    mouse.y = target.y = e.clientY - r.top;
  });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });

  function frame() {
    blue.x += (target.x - blue.x) * .14; blue.y += (target.y - blue.y) * .14;
    green.x += (target.x - green.x) * .045; green.y += (target.y - green.y) * .045;
    hero.style.setProperty('--bx', blue.x + 'px'); hero.style.setProperty('--by', blue.y + 'px');
    hero.style.setProperty('--gx', green.x + 'px'); hero.style.setProperty('--gy', green.y + 'px');

    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy);
      if (dist < 130) { d.x += (dx / dist) * (130 - dist) * .06; d.y += (dy / dist) * (130 - dist) * .06; }
      d.x += d.vx; d.y += d.vy;
      if (d.y > H + 5) { d.y = -5; d.x = Math.random() * W; }
      if (d.x < -5) d.x = W + 5; if (d.x > W + 5) d.x = -5;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, 6.283);
      ctx.fillStyle = `rgba(255,255,255,${.25 + d.r * .13})`;
      ctx.fill();
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  frame();

  // Formulário -> abre o WhatsApp com a mensagem pronta
  const form = $('#form'), err = $('#err');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const nome = (f.get('nome') || '').trim(), tel = (f.get('tel') || '').trim();
    if (!nome || !tel) { err.hidden = false; return; }
    err.hidden = true;
    const msg = (f.get('msg') || '').trim();
    const txt = `Olá! Meu nome é ${nome}.\nServiço: ${f.get('servico')}\nCidade: ${f.get('cidade')}\nTelefone: ${tel}` + (msg ? `\nMensagem: ${msg}` : '');
    window.open('https://wa.me/5545998245579?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  });
})();