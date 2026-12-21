document.querySelector('#year').textContent = new Date().getFullYear();
const header = document.querySelector('.header');
const toggle = header.querySelector('.menu-toggle');
const navigation = [...header.querySelectorAll('nav a')];
const sections = navigation.map(link => document.querySelector(link.hash));

function setMenu(open) {
  header.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
toggle.addEventListener('click', () => {
  const open = !header.classList.contains('menu-open');
  setMenu(open);
  if (open) navigation[0].focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (header.classList.contains('menu-open') && !toggle.contains(event.target)) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) {
    setMenu(false);
    toggle.focus();
  }
});
window.matchMedia('(max-width: 720px)').addEventListener('change', () => setMenu(false));

// Cache section positions on layout changes. Scrolling only compares numbers.
let thresholds = [], current = 0, bottom = 0;
function indicateSection() {
  const scroll = window.scrollY;
  let index = sections.length-1;
  if (scroll < bottom) {
    while (index > 0 && scroll < thresholds[index]) index--;
  }
  if (index === current) return;
  navigation[current]?.removeAttribute('aria-current');
  navigation[index].setAttribute('aria-current', 'location');
  current = index;
}
function measureSections() {
  const line = window.innerHeight*.3;
  thresholds = sections.map(section => section.offsetTop-line);
  bottom = document.documentElement.scrollHeight-window.innerHeight-3;
  indicateSection();
}
window.addEventListener('scroll', indicateSection, { passive: true });
window.addEventListener('resize', measureSections);
const sectionObserver = new ResizeObserver(measureSections);
sections.forEach(section => sectionObserver.observe(section));
measureSections();

const gallery = document.querySelector('.gallery');
const previous = document.querySelector('.previous');
const next = document.querySelector('.next');
let stride, maxScroll;
function updateControls() {
  const left = gallery.scrollLeft;
  const first = left <= 1;
  const last = left >= maxScroll - 1;
  if (previous.disabled !== first) previous.disabled = first;
  if (next.disabled !== last) next.disabled = last;
}
function measureGallery() {
  const gap = parseFloat(getComputedStyle(gallery).columnGap);
  stride = gallery.firstElementChild.getBoundingClientRect().width + gap;
  maxScroll = gallery.scrollWidth-gallery.clientWidth;
  updateControls();
}
previous.addEventListener('click', () => gallery.scrollBy({ left: -stride }));
next.addEventListener('click', () => gallery.scrollBy({ left: stride }));
gallery.addEventListener('scroll', updateControls, { passive: true });
new ResizeObserver(measureGallery).observe(gallery);

// A stack of notes. Keep only the front link in the focus order.
const highlights = document.querySelector('.highlights');
const stories = highlights.querySelector('.stories');
const notes = [...stories.children];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 0;
let drag = null;
let suppressClick = false;

function finishTurn() {
  for (const note of notes) {
    note.getAnimations().forEach(animation => animation.cancel());
    note.classList.remove('leaving');
  }
}

function turn(step) {
  if (drag) return;
  finishTurn();
  const old = notes[selected];
  const transferFocus = document.activeElement === old;
  const start = getComputedStyle(old).transform;
  old.style.transform = '';
  selected = (selected + step + notes.length) % notes.length;
  notes.forEach((note, i) => {
    note.dataset.depth = (i - selected + notes.length) % notes.length;
    note.inert = i !== selected;
  });
  const top = notes[selected];
  if (transferFocus) top.focus({ preventScroll: true });
  if (reduced.matches) return;

  // The departing sheet tips out, slips behind the stack, then settles.
  const direction = Math.sign(step);
  const distance = Math.min(stories.clientWidth * .28, innerWidth * .115);
  const out = `translate(${-direction*distance}px,-8px) rotate(${-direction*7}deg)`;
  const end = getComputedStyle(old).transform;
  old.classList.add('leaving');
  const flip = old.animate([
    {transform: start, zIndex: 4},
    {transform: out, zIndex: 4, offset: .43},
    {transform: out, zIndex: 0, offset: .44},
    {transform: end, zIndex: 0}
  ], { duration: 460, easing: 'cubic-bezier(.35,0,.28,1)' });
  flip.onfinish = () => old.classList.remove('leaving');
  top.animate([
    { transform: `translateY(5px) rotate(${direction*2}deg)` },
    { transform: 'translateY(-3px) rotate(-1.6deg)', offset: .7 },
    { transform: 'rotate(-1deg)' }
  ], { duration: 440, easing: 'ease-out' });
}

highlights.querySelector('.back').addEventListener('click', () => turn(-1));
highlights.querySelector('.forward').addEventListener('click', () => turn(1));
highlights.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'Home' && selected) turn(-selected);
  if (event.key === 'End' && selected !== notes.length-1) turn(notes.length-1-selected);
  if (event.key.startsWith('Arrow')) turn(event.key === 'ArrowLeft' ? -1 : 1);
});

// Tap opens a link. A horizontal drag turns the page and leaves vertical scrolling native.
stories.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  finishTurn();
  suppressClick = false;
  notes[selected].setPointerCapture(event.pointerId);
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, width: stories.clientWidth };
});
stories.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX-drag.x;
  if (!drag.active) {
    if (Math.abs(dx) < Math.max(6, Math.abs(event.clientY-drag.y)*1.25)) return;
    stories.classList.add('dragging');
    drag.active = true;
    suppressClick = true;
  }
  if (reduced.matches) return;
  const fraction = Math.tanh(dx / drag.width * 2);
  notes[selected].style.transform = `translateX(${fraction*24}%) rotate(${fraction*7-1}deg)`;
});

function release(event) {
  if (drag?.id !== event.pointerId) return;
  const { x, active, width } = drag;
  drag = null;
  stories.classList.remove('dragging');
  if (!active) return;
  const dx = event.clientX-x;
  if (event.type === 'pointerup' && Math.abs(dx) >= Math.min(56, width*.12)) {
    turn(dx < 0 ? 1 : -1);
  } else {
    const note = notes[selected];
    const transform = note.style.transform;
    note.style.transform = '';
    if (!reduced.matches) note.animate([{transform}, {transform:'rotate(-1deg)'}], {duration:230,easing:'ease-out'});
  }
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) {
  stories.addEventListener(type, release);
}
stories.addEventListener('click', event => {
  if (suppressClick && event.detail) {
    event.preventDefault();
    event.stopPropagation();
  }
}, true);

// Each card is a link to the original project even without JavaScript.
const dialog = document.querySelector('#project');
const cards = [...gallery.querySelectorAll('.card')];
cards.forEach((card, index) => {
  card.setAttribute('aria-haspopup', 'dialog');
  // Browsers can leave a partly visible card clipped when it receives focus.
  card.addEventListener('focus', () => {
    const bounds = gallery.getBoundingClientRect();
    const item = card.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(gallery).paddingLeft);
    if (item.left < bounds.left + inset - 1 || item.right > bounds.right - inset + 1) {
      gallery.scrollBy({ left: item.left - bounds.left - inset });
    }
  });
  function openProject(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    const link = dialog.querySelector('a');
    link.href = card.href;
    link.querySelector('span').textContent = link.hostname === 'github.com' ? 'View on GitHub' : 'Visit Noah Labs';
    const artwork = card.querySelector('.sculpture');
    const preview = dialog.querySelector('.detail-image');
    const size = artwork.width;
    preview.width = preview.height = size;
    preview.dataset.art = card.dataset.art;
    const poster = card.querySelector('.poster');
    const ctx = preview.getContext('2d');
    const offset = size/2 - artwork.height*.583;
    function snapshot() {
      if (preview.dataset.art !== card.dataset.art) return;
      if (poster.naturalWidth) ctx.drawImage(poster, 0, offset, size, artwork.height);
      ctx.drawImage(artwork, 0, offset);
    }
    if (!poster.complete) poster.addEventListener('load', snapshot, {once: true});
    snapshot();
    dialog.querySelector('.category').textContent = card.querySelector('.category').textContent;
    dialog.querySelector('h2').textContent = card.querySelector('h3').textContent;
    dialog.querySelector('.description').replaceChildren(card.nextElementSibling.content.cloneNode(true));
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  card.addEventListener('click', openProject);
  const highlight = stories.querySelector(`[data-project="${card.dataset.art}"]`);
  if (highlight) {
    highlight.setAttribute('aria-haspopup', 'dialog');
    highlight.addEventListener('click', openProject);
  }
  card.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const target = cards[index + (event.key === 'ArrowRight' ? 1 : -1)];
    if (target) target.focus();
  });
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const sfTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit'
});
function updateTime() {
  document.querySelector('.local-time').textContent = sfTime.format(new Date());
}
updateTime();
setTimeout(() => {
  updateTime();
  setInterval(updateTime, 60000);
}, 60000 - Date.now() % 60000);
