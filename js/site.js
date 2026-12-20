// Öffnungszeiten (0 = Sonntag). Einzige Quelle für alle Anzeigen.
const HOURS = {0:null,1:[9,18],2:[9,18],3:[9,18],4:[9,18],5:[9,18],6:[9,14]};
const DAYS = ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const pad = n => String(n).padStart(2,'0');

function openState(now = new Date()){
  const h = HOURS[now.getDay()];
  const t = now.getHours() + now.getMinutes()/60;
  if (h && t >= h[0] && t < h[1]) {
    return {open:true, short:'Jetzt geöffnet', long:`Heute geöffnet <em>bis ${pad(h[1])}:00 Uhr</em>`};
  }
  for (let i = 0; i < 8; i++) {
    const d = new Date(now); d.setDate(now.getDate() + i);
    const hh = HOURS[d.getDay()];
    if (!hh || (i === 0 && t >= hh[0])) continue;
    const when = i === 0 ? 'heute' : i === 1 ? 'morgen' : DAYS[d.getDay()];
    return {open:false, short:'Geschlossen', long:`Wir öffnen ${when} <em>um ${pad(hh[0])}:00 Uhr</em>`};
  }
}

function renderStatus(){
  const s = openState();
  document.querySelectorAll('[data-status]').forEach(el => {
    el.classList.toggle('is-open', s.open);
    el.classList.toggle('is-closed', !s.open);
    const txt = el.querySelector('[data-status-text]');
    if (txt) txt.innerHTML = el.dataset.status === 'long' ? s.long : s.short;
  });
  document.querySelectorAll('[data-day]').forEach(el => {
    el.classList.toggle('today', el.dataset.day.split(',').map(Number).includes(new Date().getDay()));
  });
}
renderStatus();
setInterval(renderStatus, 60_000);

// Header beim Scrollen
const header = document.querySelector('.site-header');
const onScroll = () => header && header.classList.toggle('scrolled', scrollY > 20);
addEventListener('scroll', onScroll, {passive:true}); onScroll();

// Mobile-Menü
const burger = document.querySelector('.burger');
const mnav = document.querySelector('.mobile-nav');
if (burger && mnav) {
  burger.addEventListener('click', () => {
    const open = mnav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  mnav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mnav.classList.remove('open'); burger.setAttribute('aria-expanded', false);
  }));
}

// Aktive Sektion im Menü markieren
const navLinks = [...document.querySelectorAll('.nav a, .mobile-nav a')];
const spyIds = [...new Set(navLinks.map(a => a.getAttribute('href')).filter(h => h && h.startsWith('#')))];
const spySecs = spyIds.map(id => document.querySelector(id)).filter(Boolean);
const spy = () => {
  const y = scrollY + innerHeight * .35;
  let cur = null;
  spySecs.forEach(sec => { if (sec.offsetTop <= y) cur = '#' + sec.id; });
  navLinks.forEach(a => {
    const on = a.getAttribute('href') === cur;
    a.classList.toggle('active', on);
    on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  });
};
addEventListener('scroll', spy, {passive:true}); addEventListener('resize', spy); spy();

// Mobile-Menü mit Escape schließen
addEventListener('keydown', e => {
  if (e.key === 'Escape' && mnav && mnav.classList.contains('open')) {
    mnav.classList.remove('open'); burger.setAttribute('aria-expanded', false); burger.focus();
  }
});

// Einblenden beim Scrollen
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold:.12, rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
