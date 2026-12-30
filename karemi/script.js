const $ = s => document.querySelector(s);
const nav = $('nav'), burger = $('#burger');

function toggle(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.textContent = open ? 'Close' : 'Menu';
}
burger.onclick = () => toggle(!nav.classList.contains('open'));

const titles = {
  home: 'Karemi Coffee House | Bungalow Café in Navrangpura, Ahmedabad',
  menu: 'Menu | Karemi Coffee House',
  space: 'Our space | Karemi Coffee House',
  visit: 'Visit and directions | Karemi Coffee House'
};
const spots = {};
let current, clicked = false;
history.scrollRestoration = 'manual';

function route() {
  const hash = location.hash.slice(1);
  const id = titles[hash] ? hash : 'home';
  if (current) spots[current] = scrollY;
  document.querySelectorAll('[data-page]').forEach(p => p.hidden = p.dataset.page !== id);
  nav.querySelectorAll('a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  document.title = titles[id];
  toggle(false);
  // links start at the top; back and forward return to where you were
  scrollTo(0, clicked ? 0 : spots[id] || 0);
  current = id;
  clicked = false;
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.hash === location.hash) { toggle(false); scrollTo({top: 0, behavior: 'smooth'}); }
  else clicked = true;
});
addEventListener('hashchange', route);
route();

// preloader: tap to skip
const pre = $('#pre');
let entered = false;
let seen = false;
try {
  seen = sessionStorage.getItem('karemiSeen') === '1';
  sessionStorage.setItem('karemiSeen', '1');
} catch (e) {}
function enter() {
  if (entered) return;
  entered = true;
  pre.classList.add('gone');
  setTimeout(() => $('.win').classList.add('open-win'), 600);
  setTimeout(() => pre.remove(), 1000);
}
pre.onclick = enter;
if (seen) { entered = true; pre.remove(); $('.win').classList.add('open-win'); }
else setTimeout(enter, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2400);

$('#top').onclick = e => { e.preventDefault(); e.stopPropagation(); scrollTo({top: 0, behavior: 'smooth'}); };

