/* =====================================================================
   Boulevard Fashion Dog: interações
   ---------------------------------------------------------------------
   CONFIGURAÇÃO: mudou o WhatsApp? Troque aqui (com 55 + DDD) e também no
   index.html, onde o número aparece nos links e nos textos.
   ===================================================================== */
'use strict';

const CONFIG = {
  whatsappNumber: '5516999918934',
};

/* ---------------------------------------------------------------- helpers */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const scrollBehavior = () => (reducedMotion.matches ? 'auto' : 'smooth');

function safe(name, fn) {
  try { fn(); } catch (err) { console.error(`[${name}]`, err); }
}

const waLink = (text = '') => `https://wa.me/${CONFIG.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

/* ---------------------------------------------------------------- header & navigation */
function initHeader() {
  const header = $('#siteHeader');
  const nav = $('#nav');
  const btn = $('#menuBtn');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setOpen = (open, { returnFocus = false } = {}) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) nav.querySelector('a')?.focus({ preventScroll: true });
    else if (returnFocus) btn.focus();
  };
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) setOpen(false, { returnFocus: true });
  });
  window.matchMedia('(min-width: 1101px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });

  // Highlight the section currently on screen
  if (!('IntersectionObserver' in window)) return;
  const links = new Map($$('.nav > a[href^="#"]').map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.removeAttribute('aria-current'));
      links.get(en.target.id)?.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => io.observe(s));
}

/* Pets que espiam por cima da borda quando a seção aparece */
function initPeek() {
  const els = $$('[data-peek]');
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.4 });
  els.forEach((el) => io.observe(el));
}

/* O "a partir de" dos cartões vem da tabela de preços: basta alterar a tabela */
function initPrices() {
  $$('[data-from]').forEach((el) => {
    const cell = $(`[data-price="${el.dataset.from}"] :is(td, strong)`);
    if (!cell) return;
    el.textContent = `a partir de ${cell.textContent.trim()}`;
    el.hidden = false;
  });
}

function initWaFloat() {
  const btn = $('.wa-float');
  if (!('IntersectionObserver' in window)) return;
  // No celular o botão sai da frente no topo (cobriria "Ver preços") e no formulário (cobriria os campos)
  const busy = new Set();
  const watch = (el, threshold) => new IntersectionObserver(([en]) => {
    busy[en.isIntersecting ? 'add' : 'delete'](el);
    btn.classList.toggle('is-away', busy.size > 0);
  }, { threshold }).observe(el);
  watch($('.hero'), 0.15);
  watch($('#agendar'), 0.05);
}

/* ---------------------------------------------------------------- WhatsApp: mensagem pronta em cada botão */
function initWhatsApp() {
  $$('a[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa); });
}

/* ---------------------------------------------------------------- janela de detalhes do serviço */
function initServices() {
  const dlg = $('#serviceDialog');
  let current = null;
  $('#servicos').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-service]');
    if (!btn) return;
    const card = btn.closest('.service');
    current = card;
    $('#dlgIcon').setAttribute('href', $('.svc-icon use', card).getAttribute('href'));
    $('#dlgTitle').textContent = $('h3', card).textContent;
    $('#dlgTagline').textContent = $('.tagline', card).textContent;
    const body = $('#dlgBody');
    body.replaceChildren(...[...$('.svc-more', card).children].map((n) => n.cloneNode(true)));
    dlg.showModal();
    body.scrollTop = 0;
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  $('#dlgBook').addEventListener('click', () => {
    dlg.close();
    $('#fService').value = current.dataset.service;
    const pet = $(`input[name="pet"][value="${current.dataset.pet || 'Cachorro'}"]`);
    pet.checked = true;
    pet.dispatchEvent(new Event('change', { bubbles: true }));
    $('#agendar').scrollIntoView({ behavior: scrollBehavior() });
  });
}

/* ---------------------------------------------------------------- gallery + lightbox */
function initGallery() {
  const grid = $('#galleryGrid');
  const links = $$('a[data-gallery]', grid);
  const lb = $('#lightbox');
  const img = $('#lbImg');
  let idx = 0;

  const show = (i) => {
    idx = (i + links.length) % links.length;
    const a = links[idx];
    const thumb = $('img', a);
    img.src = a.href;
    img.alt = thumb.alt;
    $('#lbCaption').textContent = thumb.alt;
    $('#lbCount').textContent = `${idx + 1} / ${links.length}`;
    [idx + 1, idx - 1].forEach((j) => { const n = links[(j + links.length) % links.length]; new Image().src = n.href; });
  };
  grid.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-gallery]');
    if (!a) return;
    e.preventDefault();
    show(links.indexOf(a));
    lb.showModal();
  });
  $('#lbPrev').addEventListener('click', () => show(idx - 1));
  $('#lbNext').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  lb.addEventListener('close', () => links[idx]?.focus({ preventScroll: true }));
  // Swipe
  let x0 = null;
  lb.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  lb.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });
}

/* ---------------------------------------------------------------- lazy Google Maps */
function initMaps() {
  const maps = $$('.map[data-map-src]');
  const load = (m) => {
    if (m.dataset.loaded) return;
    m.dataset.loaded = '1';
    const f = document.createElement('iframe');
    f.src = m.dataset.mapSrc;
    f.title = m.dataset.mapTitle;
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    m.append(f);
  };
  if (!('IntersectionObserver' in window)) { maps.forEach(load); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { load(en.target); io.unobserve(en.target); } });
  }, { rootMargin: '400px 0px' });
  maps.forEach((m) => io.observe(m));
}

/* ---------------------------------------------------------------- validação do formulário */
function setFieldError(input, msg) {
  const err = document.getElementById(`${input.id}-err`);
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (err) {
    err.textContent = msg;
    if (msg) input.setAttribute('aria-describedby', err.id); else input.removeAttribute('aria-describedby');
  }
  return !msg;
}

function liveValidate(fields) {
  Object.keys(fields).forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener('blur', () => { if (el.value) setFieldError(el, fields[id](el.value)); });
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') setFieldError(el, fields[id](el.value)); });
  });
}

function validateAll(fields) {
  let firstBad = null;
  Object.entries(fields).forEach(([id, fn]) => {
    const el = document.getElementById(id);
    if (!setFieldError(el, fn(el.value)) && !firstBad) firstBad = el;
  });
  return firstBad;
}

/* ---------------------------------------------------------------- agendamento: monta a mensagem e abre o WhatsApp */
const localISO = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function checkDate(v) {
  if (!v) return '';
  if (v < localISO(new Date())) return 'Escolha uma data a partir de hoje.';
  return new Date(`${v}T12:00:00`).getDay() === 0 ? 'Fechamos aos domingos. Escolha outro dia.' : '';
}

function initBooking() {
  const form = $('#bookForm');
  const status = $('#bookStatus');
  const date = $('#fDate');
  const time = $('#fTime');
  date.min = localISO(new Date());

  const isSaturday = () => Boolean(date.value) && new Date(`${date.value}T12:00:00`).getDay() === 6;
  const fields = {
    fName: (v) => (v.trim().length >= 2 ? '' : 'Informe o seu nome.'),
    fPet: (v) => (v.trim().length >= 2 ? '' : 'Informe o nome e a raça do pet.'),
    fDate: checkDate,
    fTime: (v) => (v === 'Tarde' && isSaturday() ? 'Aos sábados atendemos até as 13h.' : ''),
  };
  liveValidate(fields);
  date.addEventListener('change', () => { setFieldError(date, fields.fDate(date.value)); setFieldError(time, fields.fTime(time.value)); });

  // Porte só faz sentido para cachorros, e a foto acompanha o pet escolhido
  const syncPet = () => {
    const pet = $('input[name="pet"]:checked', form).value;
    $('#sizeField').hidden = pet === 'Gato';
    $('#bookerPets').dataset.show = pet;
  };
  form.addEventListener('change', (e) => { if (e.target.name === 'pet') syncPet(); });
  window.addEventListener('pageshow', syncPet); // ao voltar do WhatsApp, o navegador pode restaurar a escolha

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const firstBad = validateAll(fields);
    if (firstBad) {
      status.className = 'form-status full err';
      status.textContent = 'Confira os campos destacados.';
      firstBad.focus();
      return;
    }
    const d = Object.fromEntries(new FormData(form));
    const day = d.date && new Date(`${d.date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' });
    const link = waLink([
      'Olá! Gostaria de agendar um horário.',
      '',
      `*Nome:* ${d.name.trim()}`,
      `*Pet:* ${d.petName.trim()} (${d.pet.toLowerCase()})`,
      d.pet === 'Cachorro' && `*Porte:* ${d.size}`,
      `*Serviço:* ${d.service}`,
      `*Dia:* ${day || 'a combinar'}`,
      `*Período:* ${d.time}`,
      d.notes.trim() && `*Observações:* ${d.notes.trim()}`,
    ].filter((l, i) => l || i === 1).join('\n'));

    window.open(link, '_blank', 'noopener');
    status.className = 'form-status full info';
    status.innerHTML = 'Falta só enviar a mensagem no WhatsApp. Não abriu? <a target="_blank" rel="noopener noreferrer"><svg class="wa-ic" aria-hidden="true"><use href="#i-whatsapp"/></svg>Toque aqui</a>.';
    $('a', status).href = link;
  });
}

/* ---------------------------------------------------------------- início */
document.addEventListener('DOMContentLoaded', () => {
  safe('year', () => { $('#year').textContent = new Date().getFullYear(); });
  safe('header', initHeader);
  safe('peek', initPeek);
  safe('prices', initPrices);
  safe('waFloat', initWaFloat);
  safe('whatsapp', initWhatsApp);
  safe('services', initServices);
  safe('gallery', initGallery);
  safe('maps', initMaps);
  safe('booking', initBooking);
});
