const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const slides = $$('.slide'), links = $$('#menu a'), menu = $('#menu'), burger = $('#burger');
document.documentElement.classList.add('js');

// Entrance animation
const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
}), { threshold: 0.08 });
$$('.reveal').forEach(el => observer.observe(el));

// Progress bar, active menu, back-to-top button
const current = () => slides.reduce((n, s, i) => s.getBoundingClientRect().top <= innerHeight * 0.35 ? i : n, 0);
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (max ? scrollY / max * 100 : 0) + '%';
  const id = '#' + slides[current()].id;
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
  $('#top').classList.toggle('show', scrollY > 500);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();
$('#top').onclick = () => scrollTo({ top: 0 });

// Mobile menu
function toggleMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.onclick = () => toggleMenu(!menu.classList.contains('open'));
links.forEach(a => a.addEventListener('click', () => toggleMenu(false)));

// Facility tabs
const tabs = $$('[role=tab]');
tabs.forEach(tab => tab.onclick = () => tabs.forEach(t => {
  t.setAttribute('aria-selected', t === tab);
  document.getElementById(t.getAttribute('aria-controls')).hidden = t !== tab;
}));

// Photo viewer
const box = $('#box');
$$('.zoom img').forEach(img => {
  img.tabIndex = 0;
  img.onclick = () => {
    box.querySelector('img').src = img.src;
    box.querySelector('img').alt = box.querySelector('p').textContent = img.alt;
    box.showModal();
  };
  img.onkeydown = e => { if (e.key === 'Enter') img.click(); };
});
box.querySelector('button').onclick = () => box.close();

// Presentation mode
const presenting = () => document.body.classList.contains('presenting');
function setPresentation(on) {
  const slide = slides[current()];
  document.body.classList.toggle('presenting', on);
  if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  if (!on && document.fullscreenElement) document.exitFullscreen();
  setTimeout(() => slide.scrollIntoView(), 300);
}
// Tall slides are scrolled through before moving to the next one
function move(dir) {
  const i = current(), r = slides[i].getBoundingClientRect();
  if (dir > 0 && r.bottom > innerHeight + 10) scrollBy({ top: Math.min(innerHeight * 0.8, r.bottom - innerHeight) });
  else if (dir < 0 && r.top < -10) scrollBy({ top: -Math.min(innerHeight * 0.8, -r.top) });
  else slides[Math.max(0, Math.min(slides.length - 1, i + dir))].scrollIntoView();
}
$('#present').onclick = e => { e.currentTarget.blur(); setPresentation(true); };
$('#exit').onclick = () => setPresentation(false);
$('#next').onclick = () => move(1);
$('#prev').onclick = () => move(-1);
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && presenting()) setPresentation(false);
});
addEventListener('keydown', e => {
  if (!presenting() || box.open) return;
  if (e.key === 'Escape') setPresentation(false);
  if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); move(1); }
  if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); move(-1); }
});
