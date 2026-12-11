(() => {
  const panels = [...document.querySelectorAll('.panel')];
  const scenes = [...document.querySelectorAll('.scene')];
  const cue = document.getElementById('scrollCue');
  const menu = document.getElementById('menu');
  const menuBtn = document.getElementById('menuBtn');
  const menuClose = document.getElementById('menuClose');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menu ---------- */
  const openMenu = (open) => {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('is-locked', open);
    if (open) menuClose.focus({ preventScroll: true });
  };

  menuBtn.addEventListener('click', () => openMenu(true));
  menuClose.addEventListener('click', () => openMenu(false));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => openMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) openMenu(false);
  });

  /* ---------- Chapitre actif + scène ---------- */
  let activeScene = 0;
  let ticking = false;

  const setScene = (i) => {
    if (i === activeScene) return;
    activeScene = i;
    scenes.forEach((s, n) => s.classList.toggle('is-active', n === i));
    scenes[0].parentElement.classList.toggle('has-copy', i > 0);
    scenes[0].parentElement.classList.toggle('is-hero', i === 0);
  };

  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    let current = null;

    panels.forEach((panel) => {
      const r = panel.getBoundingClientRect();
      const inView = r.top < vh * 0.72 && r.bottom > vh * 0.34;
      panel.classList.toggle('is-in', inView);
      if (inView) current = panel;
      else if (r.bottom <= vh * 0.34 && r.bottom > -vh * 0.5) current = panel;
    });

    // Le chapitre au centre de l'écran commande l'image
    let best = panels[0];
    let bestDist = Infinity;
    panels.forEach((panel) => {
      const r = panel.getBoundingClientRect();
      const d = Math.abs((r.top + r.bottom) / 2 - vh / 2);
      if (d < bestDist) { bestDist = d; best = panel; }
    });

    setScene(Number(best.dataset.scene) || 0);

    // Léger parallaxe sur l'image active
    if (!reduced) {
      const r = best.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      const img = scenes[activeScene].querySelector('img');
      if (img) {
        img.style.transform = `translate3d(0, ${(-2 + p * 4).toFixed(2)}%, 0) scale(${(1.02 + p * 0.05).toFixed(3)})`;
      }
    }

    if (cue) cue.classList.toggle('is-hidden', window.scrollY > 40);
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  /* ---------- Formulaire : envoi vers WhatsApp ---------- */
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  const WHATSAPP = '237640592830';

  if (form && note) {
    const fields = {
      name: document.getElementById('cf-name'),
      phone: document.getElementById('cf-phone'),
      product: document.getElementById('cf-product'),
      message: document.getElementById('cf-message'),
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = fields.name.value.trim();
      const phone = fields.phone.value.trim();
      const message = fields.message.value.trim();

      if (!name || !phone || !message) {
        note.textContent = 'Renseignez votre nom, votre téléphone et votre message.';
        note.classList.add('is-error');
        (!name ? fields.name : !phone ? fields.phone : fields.message).focus();
        return;
      }

      const text = `Bonjour DCosmetics, je suis ${name} (${phone}). Produit : ${fields.product.value}. ${message}`;
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      note.classList.remove('is-error');
      note.textContent = 'WhatsApp s’ouvre avec votre message. Il ne reste qu’à l’envoyer.';
      form.reset();
    });

    form.addEventListener('input', () => {
      if (note.classList.contains('is-error')) {
        note.textContent = '';
        note.classList.remove('is-error');
      }
    });
  }
})();
