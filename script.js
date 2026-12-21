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

// The tabs and the artwork are independent. The underline follows the selected label.
const topics = document.querySelector('.topics');
const tabs = [...topics.querySelectorAll('[role="tab"]')];
const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
const stories = document.querySelector('.stories');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 0;

function alignUnderline() {
  const tab = tabs[selected];
  topics.style.setProperty('--offset', tab.offsetLeft+'px');
  topics.style.setProperty('--length', tab.offsetWidth);
}
const labels = new ResizeObserver(alignUnderline);
labels.observe(topics);
tabs.forEach(tab => labels.observe(tab));

function selectTab(index) {
  if (selected === index) return;
  const previousPanel = panels[selected];
  const moveFocus = previousPanel.contains(document.activeElement);
  previousPanel.getAnimations().forEach(animation => animation.cancel());
  previousPanel.inert = true;
  tabs[selected].tabIndex = -1;
  tabs[selected].setAttribute('aria-selected', 'false');
  selected = index;
  tabs[index].tabIndex = 0;
  tabs[index].setAttribute('aria-selected', 'true');
  panels[index].inert = false;
  if (moveFocus) tabs[index].focus({ preventScroll: true });
  topics.classList.add('ready');
  alignUnderline();
  if (!reduced.matches) {
    panels[index].animate([{ opacity: .7 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(index));
});
topics.addEventListener('keydown', event => {
  let index;
  switch (event.key) {
    case 'ArrowRight': index = (selected+1) % tabs.length; break;
    case 'ArrowLeft': index = (selected+tabs.length-1) % tabs.length; break;
    case 'Home': index = 0; break;
    case 'End': index = tabs.length-1; break;
    default: return;
  }
  event.preventDefault();
  selectTab(index);
  tabs[index].focus({ preventScroll: true });
});

// Horizontal swipes change stories. Vertical pans and pinch zoom stay native.
let swipe;
stories.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' || !event.isPrimary) return;
  swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
stories.addEventListener('pointercancel', () => { swipe = null; });
stories.addEventListener('pointerup', event => {
  if (event.pointerId !== swipe?.id) return;
  const dx = event.clientX-swipe.x;
  const dy = event.clientY-swipe.y;
  swipe = null;
  if (Math.abs(dx) < Math.max(32, Math.abs(dy)*1.5)) return;
  selectTab((selected + (dx < 0 ? 1 : -1) + tabs.length) % tabs.length);
});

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
