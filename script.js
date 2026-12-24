'use strict';

const header = document.querySelector('.header');
const toggle = document.querySelector('.toggle');
const navigation = document.querySelector('#navigation');
const links = [...navigation.querySelectorAll('a')];

function setMenu(expanded) {
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('open', expanded);
}
toggle.addEventListener('click', () => {
  const open = !navigation.classList.contains('open');
  setMenu(open);
  if (open) links[0].focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
window.matchMedia('(min-width: 881px)').addEventListener('change', () => setMenu(false));

// Highlight the section at the top of the viewport, including a short final section.
const destinations = links.map(link => document.querySelector(link.hash));
let current = 0;
function highlight() {
  const atEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 3;
  let index = 0;
  const line = Math.max(header.offsetHeight + 24, window.innerHeight * .32);
  destinations.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= line) index = i;
  });
  if (atEnd) index = links.length - 1;
  if (index === current) return;
  links[current]?.removeAttribute('aria-current');
  links[index].setAttribute('aria-current', 'location');
  current = index;
}
let pending = false;
function onScroll() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { highlight(); pending = false; });
}
window.addEventListener('scroll', onScroll, {passive: true});
window.addEventListener('resize', onScroll);
window.addEventListener('pageshow', highlight);
document.querySelectorAll('details').forEach(item => item.addEventListener('toggle', onScroll));
highlight();

// Keep native focus restoration and Escape handling for both levels of the viewer.
const study = document.querySelector('#hivconnect');
const gallery = document.querySelector('#gallery');
const enlarged = document.querySelector('#enlarged');
const caption = document.querySelector('#gallery-caption');
if (typeof study.showModal === 'function') {
  const openStudy = () => {
    study.showModal();
    study.scrollTop = 0;
  };
  document.querySelectorAll('a[href="#hivconnect"]').forEach(trigger => {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      event.preventDefault();
      openStudy();
    });
  });
  if (location.hash === '#hivconnect') openStudy();
  document.querySelectorAll('.zoom').forEach(trigger => {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      event.preventDefault();
      const image = trigger.querySelector('img');
      enlarged.src = image.src;
      enlarged.alt = image.alt;
      caption.textContent = trigger.parentElement.querySelector('figcaption').textContent;
      gallery.showModal();
    });
  });
  [study, gallery].forEach(dialog => {
    dialog.querySelectorAll('[data-dismiss]').forEach(button => {
      button.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const {left, right, top, bottom} = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
        dialog.close();
      }
    });
  });
  gallery.addEventListener('close', () => {
    enlarged.removeAttribute('src');
    enlarged.alt = '';
  });
} else {
  study.setAttribute('open', '');
  study.classList.add('inline-study');
}

const copy = document.querySelector('#copy');
const statusText = document.querySelector('#copy-status');
const email = document.querySelector('#email');
let copyTimeout;
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(copyTimeout);
    const useIcon = copy.querySelector('use');
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      statusText.textContent = 'Email copied';
      useIcon.setAttribute('href', '#i-check');
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(email);
      statusText.textContent = 'Email selected for copying';
    }
    copyTimeout = setTimeout(() => {
      statusText.textContent = '';
      useIcon.setAttribute('href', '#i-copy');
    }, 2600);
  });
}
