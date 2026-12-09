import { equationHTML } from './formulas.mjs';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function button(label, action, className = 'secondary') {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.className = className;
  control.addEventListener('click', action);
  return control;
}

function mountFigure(host) {
  const steps = JSON.parse(host.querySelector('[data-figure-config]').textContent);
  const plots = [...host.querySelectorAll('.plot-surface')];
  const zoom = host.querySelector('.diagram-zoom');
  const choices = host.querySelector('.figure-choices');
  const readout = host.querySelector('.figure-readout');
  const heading = readout.querySelector('.step-counter');
  const data = readout.querySelector('.figure-data');
  const formula = readout.querySelector('.step-equation');
  const reason = readout.querySelector('.step-caption');
  const walk = host.hasAttribute('data-walkthrough');
  let current = 0;
  let timer = null;

  function showCalculation(entry, label) {
    heading.textContent = label;
    data.lastChild.textContent = ' ' + entry.data;
    formula.innerHTML = equationHTML(entry.latex);
    formula.scrollLeft = 0;
    reason.textContent = entry.why;
    readout.hidden = false;
  }

  function showMarks(step) {
    const selectors = [];
    const select = (index, mode = 'nearest') => {
      stop();
      const mark = step.marks[index];
      selectors.forEach(control => {
        control.setAttribute('aria-pressed', String(Number(control.dataset.figureMark) === index));
      });
      showCalculation(mark, (index + 1) + ' · ' + mark.title);
      if (mode === 'focus') focusCalculation();
      if (mode === 'nearest') readout.scrollIntoView({ block: 'nearest' });
    };
    choices.replaceChildren();
    for (const plot of plots) {
      const svg = plot.querySelector('svg');
      const [left, top, width, height] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
      step.marks.forEach((mark, index) => {
        const inZoom = plot.closest('.zoom-scene') !== null;
        const pin = button(String(index + 1), () => select(index, inZoom ? 'focus' : 'nearest'), 'figure-pin');
        pin.dataset.figureMark = index;
        pin.setAttribute('aria-label', (index + 1) + ' · ' + mark.title);
        pin.setAttribute('aria-pressed', 'false');
        pin.style.left = (100 * (mark.at[0] - left) / width) + '%';
        pin.style.top = (100 * (mark.at[1] - top) / height) + '%';
        plot.append(pin);
        selectors.push(pin);
      });
    }
    step.marks.forEach((mark, index) => {
      const choice = button((index + 1) + ' · ' + mark.title, () => select(index, 'focus'));
      choice.dataset.figureMark = index;
      choice.setAttribute('aria-pressed', 'false');
      choices.append(choice);
      selectors.push(choice);
    });
    if (walk) {
      choices.append(button('本步总览', () => {
        stop();
        selectors.forEach(control => control.setAttribute('aria-pressed', 'false'));
        showOverview(step);
        focusCalculation();
      }));
    }
    return select;
  }

  const stages = host.querySelector('.walk-stages');
  const jumps = walk ? steps.map((step, index) => {
    const jump = button((index + 1) + '. ' + step.title, () => advance(index));
    stages.append(jump);
    return jump;
  }) : [];
  const controls = host.querySelector('.walk-controls');
  const previous = walk ? button('上一步', () => advance(current - 1, true)) : null;
  const next = walk ? button('下一步', () => advance(current + 1, true), '') : null;
  const play = walk ? button('自动演示', togglePlay) : null;

  function stop() {
    if (timer === null) return;
    clearInterval(timer);
    timer = null;
    play.textContent = '自动演示';
    play.setAttribute('aria-pressed', 'false');
  }

  function show(index) {
    current = Math.max(0, Math.min(steps.length - 1, index));
    const step = steps[current];
    for (const plot of plots) plot.innerHTML = step.svg;
    const select = showMarks(step);
    showOverview(step);
    jumps.forEach((jump, n) => jump.setAttribute('aria-current', n === current ? 'step' : 'false'));
    previous.disabled = current === 0;
    next.disabled = current === steps.length - 1;
    host.dataset.step = current + 1;
    return select;
  }

  function showOverview(step) {
    showCalculation(step, '第 ' + (current + 1) + ' / ' + steps.length + ' 步 · ' + step.title);
  }

  function focusCalculation() {
    heading.focus({ preventScroll: true });
    readout.scrollIntoView({ block: 'nearest' });
  }

  function advance(index, focus = false) {
    stop();
    show(index);
    if (focus) focusCalculation();
  }

  function togglePlay() {
    if (timer !== null) {
      stop();
      return;
    }
    if (reduced.matches) return;
    if (current === steps.length - 1) show(0);
    play.textContent = '暂停演示';
    play.setAttribute('aria-pressed', 'true');
    timer = setInterval(() => {
      show(current + 1);
      if (current === steps.length - 1) stop();
    }, 4200);
  }

  heading.tabIndex = -1;
  const params = new URLSearchParams(location.search);
  const reviewing = location.hash === '#' + host.id && params.has('retry');
  const requestedStep = reviewing ? Number(params.get('step')) - 1 : 0;
  const start = Number.isInteger(requestedStep) && steps[requestedStep] ? requestedStep : 0;
  let select;
  if (walk) {
    const paging = document.createElement('div');
    paging.className = 'walk-paging';
    paging.append(previous, next);
    const options = document.createElement('div');
    options.className = 'walk-options';
    options.append(play, button('回到第一步', () => advance(0, true)));
    controls.append(paging, options);
    const motion = () => {
      if (reduced.matches) stop();
      play.disabled = reduced.matches;
    };
    play.setAttribute('aria-pressed', 'false');
    play.title = '每步约 4 秒，可随时暂停。';
    reduced.addEventListener('change', motion);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    window.addEventListener('pagehide', stop);
    controls.addEventListener('focusin', event => { if (event.target !== play) stop(); });
    stages.addEventListener('focusin', stop);
    choices.addEventListener('focusin', stop);
    for (const plot of plots) plot.addEventListener('focusin', stop);
    zoom.addEventListener('toggle', () => { if (zoom.open) stop(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }).observe(host);
    }
    motion();
    select = show(start);
  } else {
    select = showMarks(steps[0]);
  }
  const point = Number(params.get('point')) - 1;
  if (reviewing && Number.isInteger(point) && steps[start].marks[point]) select(point, 'initial');
  choices.hidden = false;
  host.querySelector('.figure-tap-hint').hidden = false;
}

for (const figure of document.querySelectorAll('[data-figure]')) mountFigure(figure);

function showRetryLink() {
  const question = new URLSearchParams(location.search).get('retry');
  for (const nav of document.querySelectorAll('.retry-route')) {
    const destination = nav.parentElement.id;
    let visible = false;
    for (const link of nav.querySelectorAll('[data-retry-question]')) {
      link.hidden = location.hash !== '#' + destination || link.dataset.retryQuestion !== question;
      if (!link.hidden) visible = true;
    }
    nav.hidden = !visible;
  }
}
showRetryLink();
window.addEventListener('hashchange', showRetryLink);
