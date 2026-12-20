// Add faint stars above the photograph. Keep the pattern still as the page scrolls.
const stars = document.querySelector('.stars');
function drawStars() {
  const width = stars.clientWidth;
  const height = stars.clientHeight;
  const scale = Math.min(window.devicePixelRatio, 2);
  stars.width = width * scale;
  stars.height = height * scale;
  const context = stars.getContext('2d');
  if (!context) return;
  context.scale(scale, scale);
  let seed = 7439;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  for (let n = 0; n < width * height / 2700; n++) {
    const x = random() * width;
    const y = random() * height;
    const dim = Math.abs(x / width - .5) < .22 ? .48 : 1;
    context.globalAlpha = dim * (.18 + random() * .62);
    context.fillStyle = '#d8eaff';
    context.beginPath();
    context.arc(x, y, .28 + random() ** 3 * .75, 0, Math.PI * 2);
    context.fill();
  }
}
new ResizeObserver(drawStars).observe(stars);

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
  if (!toggle.contains(event.target)) setMenu(false);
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

function indicateSection() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  let visible = 0;
  sections.forEach((section, i) => {
    if (atEnd || section.getBoundingClientRect().top <= window.innerHeight * .3) visible = i;
  });
  navigation.forEach((link, i) => {
    if (i === visible) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', indicateSection, { passive: true });
window.addEventListener('resize', indicateSection);
indicateSection();

const gallery = document.querySelector('.gallery');
const previous = document.querySelector('.previous');
const next = document.querySelector('.next');
function updateControls() {
  previous.disabled = gallery.scrollLeft <= 1;
  next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 1;
}
function step(direction) {
  const gap = parseFloat(getComputedStyle(gallery).columnGap);
  const stride = gallery.firstElementChild.getBoundingClientRect().width + gap;
  gallery.scrollBy({ left: direction * stride });
}
previous.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
gallery.addEventListener('scroll', updateControls, { passive: true });
new ResizeObserver(updateControls).observe(gallery);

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
  card.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    const link = dialog.querySelector('a');
    link.href = card.href;
    link.querySelector('span').textContent = link.hostname === 'github.com' ? 'View on GitHub' : 'Visit Noah Labs';
    dialog.querySelector('img').src = card.querySelector('img').src;
    dialog.querySelector('.category').textContent = card.querySelector('.category').textContent;
    dialog.querySelector('h2').textContent = card.querySelector('h3').textContent;
    dialog.querySelector('.description').replaceChildren(card.nextElementSibling.content.cloneNode(true));
    dialog.showModal();
    dialog.scrollTop = 0;
  });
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
