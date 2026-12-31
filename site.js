const services = [
  'Bridal Mehendi', 'Bridesmaid Mehendi', 'Engagement Mehendi',
  'Arabic Mehendi', 'Indo-Arabic Mehendi', 'Guest Mehendi',
  'Leg Mehendi', 'Baby Shower Mehendi', 'Puberty Function Mehendi'
];

const grid = document.querySelector('#service-grid');
const select = document.querySelector('#service');
services.forEach(service => {
  const card = document.createElement('a');
  card.className = 'service-card';
  card.href = '#enquiry';
  card.dataset.service = service;
  card.setAttribute('aria-label', 'Enquire about ' + service);
  const title = document.createElement('h3');
  title.textContent = service;
  card.append(title);
  grid.append(card);
});
const bookableServices = [...services, 'Saree Pleating'];
bookableServices.forEach(service => select.add(new Option(service, service)));

// Set this to a relative path, such as 'assets/artist.jpg', to show a portrait.
const artistPhoto = '';
if (artistPhoto) {
  const portrait = document.querySelector('.artist-placeholder');
  const image = document.createElement('img');
  image.src = artistPhoto;
  image.alt = 'Geethanjali, founder of Geethanjali Mehendi Art';
  portrait.replaceChildren(image);
  portrait.classList.add('has-photo');
  portrait.removeAttribute('role');
  portrait.removeAttribute('aria-label');
}

const gallery = document.querySelector('#gallery-grid');
const galleryPhotos = Array.from({length: 15}, (_, i) =>
  'assets/gallery/mehendi-' + String(i + 1).padStart(2, '0') + '.jpg'
);
const pageSize = 3;
const pageCount = Math.ceil(galleryPhotos.length / pageSize);
let galleryPage = 0;
galleryPhotos.forEach((photo, i) => {
  const figure = document.createElement('figure');
  figure.className = 'gallery-card';
  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.className = 'gallery-open';
  openButton.setAttribute('aria-label', 'Enlarge henna design ' + (i + 1));
  const art = document.createElement('span');
  art.className = 'gallery-art';
  const image = document.createElement('img');
  image.src = photo;
  image.alt = 'Mehendi design ' + (i + 1);
  image.loading = i < pageSize ? 'eager' : 'lazy';
  art.append(image);
  openButton.append(art);
  openButton.addEventListener('click', () => openGallery(i));
  figure.append(openButton);
  gallery.append(figure);
});

const galleryCards = [...gallery.querySelectorAll('.gallery-card')];
const dotContainer = document.querySelector('.page-dots');
for (let i = 0; i < pageCount; i++) {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'page-dot';
  dot.setAttribute('aria-label', 'Show gallery group ' + (i + 1));
  dot.addEventListener('click', () => navigateGallery(i));
  dotContainer.append(dot);
}
function showGalleryPage(page) {
  galleryPage = Math.max(0, Math.min(page, pageCount - 1));
  galleryCards.forEach((card, i) => { card.hidden = Math.floor(i / pageSize) !== galleryPage; });
  document.querySelector('.page-prev').hidden = galleryPage === 0;
  document.querySelector('.page-next').hidden = galleryPage === pageCount - 1;
  [...dotContainer.children].forEach((dot, i) => {
    dot.classList.toggle('selected', i === galleryPage);
    if (i === galleryPage) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
  document.querySelector('.page-status').textContent = (galleryPage + 1) + ' / ' + pageCount;
}
let galleryAnimating = false;
const reduceGalleryMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
async function navigateGallery(page) {
  if (galleryAnimating) return;
  const target = Math.max(0, Math.min(page, pageCount - 1));
  const direction = Math.sign(target - galleryPage);
  const currentStyle = getComputedStyle(gallery);
  const start = {opacity: currentStyle.opacity, transform: currentStyle.transform};
  gallery.style.removeProperty('opacity');
  gallery.style.removeProperty('transform');
  if (reduceGalleryMotion.matches || !gallery.animate) {
    showGalleryPage(target);
    return;
  }
  if (!direction) {
    gallery.animate([start, {opacity: 1, transform: 'translateX(0)'}], {duration: 220, easing: 'ease-out'});
    return;
  }
  galleryAnimating = true;
  gallery.classList.add('is-changing');
  let animation;
  try {
    animation = gallery.animate([
      start,
      {opacity: 0, transform: 'translateX(' + (-direction * 14) + 'px)'}
    ], {duration: 240, easing: 'ease-in-out', fill: 'forwards'});
    await animation.finished;
    showGalleryPage(target);
    animation.cancel();
    animation = gallery.animate([
      {opacity: 0, transform: 'translateX(' + (direction * 14) + 'px)'},
      {opacity: 1, transform: 'translateX(0)'}
    ], {duration: 360, easing: 'ease-out'});
    await animation.finished;
  } finally {
    if (animation) animation.cancel();
    gallery.classList.remove('is-changing');
    galleryAnimating = false;
  }
}
document.querySelector('.page-prev').addEventListener('click', async event => {
  const button = event.currentTarget;
  await navigateGallery(galleryPage - 1);
  if (button.hidden) document.querySelector('.page-next').focus({preventScroll: true});
});
document.querySelector('.page-next').addEventListener('click', async event => {
  const button = event.currentTarget;
  await navigateGallery(galleryPage + 1);
  if (button.hidden) document.querySelector('.page-prev').focus({preventScroll: true});
});
let touchStartX = 0;
let touchStartY = 0;
gallery.addEventListener('touchstart', event => {
  if (galleryAnimating) return;
  touchStartX = event.changedTouches[0].screenX;
  touchStartY = event.changedTouches[0].screenY;
}, {passive: true});
gallery.addEventListener('touchmove', event => {
  if (galleryAnimating || reduceGalleryMotion.matches) return;
  const dx = event.changedTouches[0].screenX - touchStartX;
  const dy = event.changedTouches[0].screenY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy) * 1.4) {
    const atEdge = (galleryPage === 0 && dx > 0) || (galleryPage === pageCount - 1 && dx < 0);
    const offset = Math.max(-32, Math.min(32, dx * (atEdge ? .06 : .18)));
    gallery.style.transform = 'translateX(' + offset + 'px)';
    gallery.style.opacity = String(1 - Math.abs(offset) / 220);
  }
}, {passive: true});
gallery.addEventListener('touchend', event => {
  if (galleryAnimating) return;
  const dx = event.changedTouches[0].screenX - touchStartX;
  const dy = event.changedTouches[0].screenY - touchStartY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    navigateGallery(galleryPage + (dx < 0 ? 1 : -1));
  } else if (gallery.style.transform) navigateGallery(galleryPage);
}, {passive: true});
gallery.addEventListener('touchcancel', () => {
  if (gallery.style.transform) navigateGallery(galleryPage);
}, {passive: true});
document.querySelector('.gallery-carousel').addEventListener('keydown', async event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    const fromCard = Boolean(event.target.closest('.gallery-open'));
    await navigateGallery(galleryPage + (event.key === 'ArrowLeft' ? -1 : 1));
    if (fromCard) galleryCards[galleryPage * pageSize].querySelector('button').focus();
  }
});
showGalleryPage(0);

const galleryDialog = document.querySelector('.gallery-dialog');
let galleryIndex = 0;
function showGalleryItem(index) {
  const cards = [...gallery.querySelectorAll('.gallery-card')];
  galleryIndex = (index + cards.length) % cards.length;
  const card = cards[galleryIndex];
  const art = card.querySelector('.gallery-art');
  const copy = art.cloneNode(true);
  copy.querySelector('img').loading = 'eager';
  const appearance = getComputedStyle(art);
  copy.style.background = appearance.backgroundColor;
  copy.style.color = appearance.color;
  document.querySelector('.dialog-art').replaceChildren(copy);
  document.querySelector('#gallery-dialog-title').textContent = 'Henna design ' + (galleryIndex + 1);
  showGalleryPage(Math.floor(galleryIndex / pageSize));
  document.querySelector('.gallery-count').textContent = (galleryIndex + 1) + ' / ' + cards.length;
}
function openGallery(index) {
  showGalleryItem(index);
  galleryDialog.showModal();
  document.body.classList.add('dialog-open');
}
document.querySelector('.dialog-close').addEventListener('click', () => galleryDialog.close());
document.querySelector('.gallery-prev').addEventListener('click', () => showGalleryItem(galleryIndex - 1));
document.querySelector('.gallery-next').addEventListener('click', () => showGalleryItem(galleryIndex + 1));
galleryDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showGalleryItem(galleryIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
galleryDialog.addEventListener('click', event => {
  if (event.target !== galleryDialog) return;
  const bounds = galleryDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) galleryDialog.close();
});
galleryDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  galleryCards[galleryIndex].querySelector('button').focus();
});

const heroArt = document.querySelector('.hero-art');
if (window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  heroArt.addEventListener('pointermove', event => {
    const bounds = heroArt.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    heroArt.style.setProperty('--tilt-x', (-y * 5).toFixed(2) + 'deg');
    heroArt.style.setProperty('--tilt-y', (x * 5).toFixed(2) + 'deg');
  });
  heroArt.addEventListener('pointerleave', () => {
    heroArt.style.removeProperty('--tilt-x');
    heroArt.style.removeProperty('--tilt-y');
  });
}

document.querySelectorAll('[data-service]').forEach(link => {
  link.addEventListener('click', () => { select.value = link.dataset.service; });
});

document.querySelector('#enquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const name = String(data.get('name')).trim();
  if (!name) {
    document.querySelector('#customer-name').focus();
    return;
  }
  const lines = [
    'Hello Geethanjali Mehendi Art!',
    'My name is ' + name + '.',
    'I would like to enquire about ' + data.get('service') + '.'
  ];
  if (data.get('date')) lines.push('Event date: ' + data.get('date'));
  if (String(data.get('message')).trim()) lines.push('Details: ' + String(data.get('message')).trim());
  const url = 'https://wa.me/918807940818?text=' + encodeURIComponent(lines.join('\n'));
  window.open(url, '_blank', 'noopener,noreferrer');
  const hint = document.querySelector('#form-hint');
  hint.textContent = 'WhatsApp should open with your enquiry. ';
  const fallback = document.createElement('a');
  fallback.href = url;
  fallback.target = '_blank';
  fallback.rel = 'noopener noreferrer';
  fallback.textContent = 'Open WhatsApp again';
  fallback.style.textDecoration = 'underline';
  hint.append(fallback);
});

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open navigation');
  nav.classList.remove('open');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
});
nav.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
});

const links = [...document.querySelectorAll('.nav-link')];
const sections = links.map(link => document.querySelector(link.getAttribute('href')));
function updateNavigation() {
  const marker = window.scrollY + Math.min(window.innerHeight * .35, 260);
  let current = 0;
  sections.forEach((section, index) => {
    if (section.offsetTop <= marker) current = index;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) current = sections.length - 1;
  links.forEach((link, index) => {
    link.classList.toggle('active', index === current);
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
let scheduled = false;
window.addEventListener('scroll', () => {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(() => { updateNavigation(); scheduled = false; });
  }
}, {passive: true});
window.addEventListener('resize', updateNavigation);
updateNavigation();

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: .08});
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  document.documentElement.classList.add('motion-ready');
}

