(() => {
  const film = document.querySelector('.wash-film');
  if (!film) return;
  const button = document.querySelector('.film-control');
  const intro = film.closest('.wash-intro');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = !reduced.matches && !navigator.connection?.saveData;
  let visible = true;

  function sync() {
    const running = enabled && !film.paused;
    intro.classList.toggle('running', running);
    button.setAttribute('aria-label', running ? 'Pause background motion' : 'Play background motion');
  }

  function playback() {
    if (!enabled || !visible || document.hidden) {
      film.pause();
      sync();
      return;
    }
    if (!film.src) film.src = film.canPlayType('video/webm; codecs="vp9"')
      ? 'assets/video/wash.webm?v=1' : film.dataset.src;
    film.muted = true;
    film.play().catch(sync);
  }

  film.addEventListener('playing', () => {
    film.classList.add('ready');
    sync();
  });
  film.addEventListener('pause', sync);
  film.addEventListener('error', () => {
    film.classList.remove('ready');
    intro.classList.remove('running');
    button.hidden = true;
  });
  button.hidden = false;
  button.addEventListener('click', () => {
    enabled = film.paused;
    playback();
  });
  reduced.addEventListener('change', () => {
    enabled = !reduced.matches && !navigator.connection?.saveData;
    playback();
  });
  document.addEventListener('visibilitychange', playback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      playback();
    }).observe(intro);
  } else playback();
})();

(() => {
  const comparison = document.querySelector('.comparison');
  if (!comparison) return;
  const slider = comparison.querySelector('input');
  const picker = document.querySelector('.job-picker');
  const projects = {
    siding: ['hero-before.jpg', 'hero-after.jpg', 'siding'],
    roof: ['roof-shingle-before-after-main.jpg', 'roof-shingle-before-after-main.jpg', 'roof'],
    sidewalk: ['sidewalk-before.jpg', 'sidewalk-after.jpg', 'sidewalk'],
  };

  const update = () => {
    comparison.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% before, ' + (100 - slider.value) + '% after');
  };
  slider.addEventListener('input', update);
  update();

  picker.hidden = false;
  picker.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      const job = button.dataset.job;
      const [before, after, label] = projects[job];
      picker.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      comparison.dataset.project = job;
      for (const [stage, file] of [['before', before], ['after', after]]) {
        const photo = comparison.querySelector('.result-' + stage + ' img');
        photo.src = 'assets/images/' + file;
        photo.alt = label + ' ' + stage + ' washing';
      }
      slider.setAttribute('aria-label', 'Compare ' + label + ' before and after washing');
      slider.value = 50;
      update();
    });
  });
})();

(() => {
  const form = document.querySelector('#quote-form');
  if (!form) return;
  const service = new URLSearchParams(location.search).get('service');
  const select = form.elements.service;
  const option = [...select.options].find(item => item.dataset.service === service);
  if (option && !select.value) option.selected = true;
  // Keep one service field for both existing delivery paths.
  const group = document.createElement('fieldset');
  group.className = 'service-picker';
  group.innerHTML = '<legend>What needs cleaning? *</legend><p>Choose all that apply.</p><div></div><output aria-live="polite"></output>';
  const field = document.createElement('input');
  field.type = 'hidden';
  field.name = 'service';
  group.append(field);
  const choices = [...select.options].filter(item => item.value).map(item => {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.value = item.value;
    if (item.dataset.service) box.dataset.service = item.dataset.service;
    box.checked = item.selected;
    label.append(box, item.textContent);
    group.querySelector('div').append(label);
    return box;
  });
  function updateServices() {
    const selected = choices.filter(box => box.checked);
    field.value = selected.map(box => box.value).join(', ');
    choices[0].setCustomValidity(selected.length ? '' : 'Select at least one service or choose the advice option.');
    group.querySelector('output').textContent = selected.length
      ? selected.length + (selected.length === 1 ? ' service selected' : ' services selected') : '';
  }
  group.addEventListener('change', updateServices);
  form.addEventListener('reset', () => setTimeout(updateServices, 0));
  select.closest('label').replaceWith(group);
  updateServices();

  const photos = form.querySelector('#quote-photos');
  photos.addEventListener('change', () => {
    photos.setCustomValidity(photos.files.length > 5 ? 'Select up to five photos.' : '');
    photos.reportValidity();
  });
})();

(() => {
  const toggle = document.querySelector('#nav-toggle');
  const nav = document.querySelector('#main-nav');
  const header = document.querySelector('#site-header');

  const closeNav = () => {
    if (!toggle || !nav) return;
    nav.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    document.body.classList.remove('nav-open');
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      toggle.classList.toggle('active', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      document.body.classList.toggle('nav-open', open);
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', closeNav);
    const closeOutside = (event) => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeNav();
    };
    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        closeNav();
        toggle.focus();
      }
    });
  }

  const updateHeader = () => {
    header?.classList.toggle('scrolled', window.scrollY > 20);
    document.body.classList.toggle('show-actions', window.scrollY > 410);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
})();

(() => {
  const buttons = [...document.querySelectorAll('[data-gallery-filter]')];
  const grid = document.querySelector('#gallery-grid');
  if (!buttons.length || !grid) return;

  const figures = [...grid.querySelectorAll('.gallery-item')];

  const applyFilter = (category) => {
    buttons.forEach((button) => {
      const active = button.dataset.galleryFilter === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    figures.forEach((figure) => {
      const match = category === 'all' || figure.dataset.galleryCategory === category;
      figure.hidden = !match;
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.galleryFilter || 'all'));
  });
})();

(() => {
  const lightbox = document.querySelector('#lightbox');
  const grid = document.querySelector('#gallery-grid');
  if (!lightbox || !grid) return;

  const allFigures = [...grid.querySelectorAll('.gallery-item')];
  const image = lightbox.querySelector('#lightbox-img');
  const caption = lightbox.querySelector('#lightbox-caption');
  const closeButton = lightbox.querySelector('#lightbox-close');
  const previousButton = lightbox.querySelector('#lightbox-prev');
  const nextButton = lightbox.querySelector('#lightbox-next');
  if (!image || !caption || !closeButton || !previousButton || !nextButton) return;

  let currentFigure = null;
  let returnFocus = null;

  const visibleFigures = () => allFigures.filter((figure) => !figure.hidden);

  const showFigure = (figure) => {
    if (!figure) return;
    currentFigure = figure;
    const source = figure.querySelector('img');
    image.src = source?.src || '';
    image.alt = source?.alt || '';
    caption.textContent = figure.querySelector('figcaption')?.textContent.trim() || '';
  };

  const move = (direction) => {
    const figures = visibleFigures();
    if (!figures.length) return;
    const currentIndex = Math.max(0, figures.indexOf(currentFigure));
    const nextIndex = (currentIndex + direction + figures.length) % figures.length;
    showFigure(figures[nextIndex]);
  };

  const open = (figure) => {
    returnFocus = document.activeElement;
    showFigure(figure);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    closeButton.focus();
  };

  const close = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    returnFocus?.focus();
  };

  allFigures.forEach((figure) => {
    figure.addEventListener('click', () => open(figure));
    figure.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open(figure);
      }
    });
  });

  closeButton.addEventListener('click', close);
  previousButton.addEventListener('click', () => move(-1));
  nextButton.addEventListener('click', () => move(1));
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) close();
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('open')) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'Tab') {
      const controls = [closeButton, previousButton, nextButton];
      const current = controls.indexOf(document.activeElement);
      if (event.shiftKey && current <= 0) {
        event.preventDefault();
        controls.at(-1).focus();
      }
      if (!event.shiftKey && current === controls.length - 1) {
        event.preventDefault();
        controls[0].focus();
      }
    }
  });
})();

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

(() => {
  const mediaCards = [...document.querySelectorAll('.video-media')];
  if (!mediaCards.length) return;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  mediaCards.forEach((card) => {
    const video = card.querySelector('video');
    const toggle = card.querySelector('.video-toggle');
    if (!video || !toggle) return;

    const syncToggle = () => {
      const paused = video.paused;
      toggle.textContent = paused ? 'Play' : 'Pause';
      toggle.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} ${video.getAttribute('aria-label') || 'service video'}`);
    };

    if (reducedMotion) {
      video.removeAttribute('autoplay');
      video.pause();
    }

    toggle.addEventListener('click', () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
      syncToggle();
    });

    video.addEventListener('play', syncToggle);
    video.addEventListener('pause', syncToggle);
    syncToggle();
  });
})();
