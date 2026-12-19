(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const words = JSON.parse($('#words').textContent);
  const key = 'mellowfin.webdemo.1';
  const duration = 25 * 60 * 1000;
  const el = Object.fromEntries(['action','secondary','phase','title','clock','description','notice','app','qr','tap','still','restart','toggle','sound','soundNotice','progress','share','link'].map(id => [id, $('#' + id)]));
  const video = $('video');
  const audioClass = window.AudioContext || window.webkitAudioContext;
  const titleHTML = el.title.innerHTML;
  const prefs = window.matchMedia('(prefers-reduced-motion: reduce)');
  let state = 'idle', left = duration, deadline = 0, previous = -1;
  let resetConfirm = 0, resetTimer = null, watchTimer = null;
  let context = null, sound = false, completed = false;
  let generation = 0;
  let timerLoop = null;

  // Only the timer state lives in this tab. The demo has no user account or server.
  function store() {
    try {
      if (['running','paused','ready'].includes(state)) {
        sessionStorage.setItem(key, JSON.stringify({ state, left, deadline }));
      } else if (state !== 'hatching') {
        sessionStorage.removeItem(key);
      }
    } catch (_) {}
  }
  function tick() {
    if (state !== 'running' && state !== 'paused') return;
    if (state === 'running') left = Math.min(duration, Math.max(0, deadline - Date.now()));
    if (!left) {
      completed = true;
      draw('ready');
      chime();
      return;
    }
    const rounded = Math.ceil(left / 1000);
    if (previous === rounded) return;
    previous = rounded;
    const format = value => String(value).padStart(2, '0');
    el.clock.textContent = format(Math.floor(rounded / 60)) + ':' + format(rounded % 60);
    el.progress.setAttribute('stroke-dashoffset', String(left * 100 / duration));
    document.title = el.clock.textContent + ' · ' + el.phase.textContent + ' · ' + words.name;
  }
  function clearConfirm() {
    resetConfirm = 0;
    window.clearTimeout(resetTimer);
    if (state === 'running' || state === 'paused') el.secondary.textContent = words.reset;
  }
  function draw(phase) {
    const active = document.activeElement;
    const hadFocus = active && (active === el.tap || active.closest('.actions'));
    clearConfirm();
    if (timerLoop !== null) {
      window.clearInterval(timerLoop);
      timerLoop = null;
    }
    state = phase;
    document.body.dataset.phase = phase;
    const waiting = phase === 'idle';
    const running = phase === 'running';
    const timing = running || phase === 'paused';
    const ready = phase === 'ready';
    const hatching = phase === 'hatching';
    const result = phase === 'result';
    el.tap.hidden = !(ready || waiting);
    el.tap.setAttribute('aria-label', ready ? words.hatch : words.try);
    el.title.hidden = timing;
    el.clock.hidden = !timing;
    if (ready) el.clock.textContent = '00:00';
    el.action.hidden = hatching || result;
    el.app.hidden = !result;
    el.qr.hidden = !result;
    el.restart.hidden = !result;
    el.secondary.hidden = ready || hatching;
    el.notice.hidden = timing || ready;
    el.sound.hidden = !timing || !audioClass;
    el.share.hidden = timing || hatching;
    el.link.hidden = true;
    $('.controls').hidden = hatching;
    if (!hatching && !result) {
      video.hidden = true;
      video.pause();
      el.still.src = 'ready.jpg';
      el.still.alt = words.eggDesc;
      el.still.hidden = false;
    }
    el.progress.setAttribute('stroke-dashoffset', completed ? '0' : '100');
    el.phase.textContent = waiting ? words.intro : timing ? (running ? words.working : words.paused) : ready ? words.finish : completed ? words.done : words.preview;
    if (waiting) el.title.innerHTML = titleHTML;
    else el.title.textContent = ready ? words.ready : hatching ? words.watch : result ? words.reveal : '';
    el.description.textContent = waiting ? words.invite : timing ? words.instructions : ready ? words.open : result ? words.detail : '';
    el.action.textContent = waiting ? words.go : ready ? words.hatch : running ? words.pause : words.resume;
    el.secondary.textContent = waiting ? words.try : timing ? words.reset : words.again;
    el.restart.textContent = completed ? words.startAgain : words.go;
    document.title = ready ? words.after + ' · ' + words.name : words.originalTitle;
    previous = -1;
    store();
    if (timing) {
      tick();
      if (state === 'running') timerLoop = window.setInterval(tick, 375);
    }
    if (hadFocus && !hatching && (active.hidden || active === el.tap || active === el.restart || active.closest('[hidden]'))) {
      (result ? el.app : el.action).focus({ preventScroll: true });
    }
  }
  function start() {
    if (state !== 'paused') {
      left = duration;
      completed = false;
    }
    deadline = Date.now() + left;
    draw('running');
  }
  function clear() {
    generation++;
    left = duration;
    deadline = 0;
    completed = false;
    draw('idle');
  }
  function reset() {
    if (resetConfirm > Date.now()) return clear();
    resetConfirm = Date.now() + 3800;
    el.secondary.textContent = words.sure;
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(clearConfirm, 3800);
  }
  function hatch() {
    if (!['idle','ready','result'].includes(state)) return;
    const thisPlay = ++generation;
    const hadKeyboardFocus = [el.action,el.secondary,el.tap].includes(document.activeElement);
    window.clearTimeout(watchTimer);
    draw('hatching');
    const valid = () => generation === thisPlay && state === 'hatching';
    const end = () => {
      if (!valid()) return;
      window.clearTimeout(watchTimer);
      video.pause();
      video.hidden = true;
      el.still.src = 'result.jpg';
      el.still.alt = words.fishDesc;
      el.still.hidden = false;
      draw('result');
      if (hadKeyboardFocus) el.app.focus({ preventScroll: true });
    };
    if (prefs.matches) return end();
    video.hidden = false;
    video.onplaying = () => {
      if (!valid()) return;
      video.hidden = false;
      el.still.hidden = true;
    };
    video.onended = end;
    video.onerror = end;
    watchTimer = window.setTimeout(end, 10500);
    try {
      video.muted = true;
      video.currentTime = 0;
      const play = video.play();
      if (play) play.catch(end);
    } catch (_) { end(); }
  }
  function chime() {
    if (!sound || !context || context.state !== 'running') return;
    [523.25, 659.25, 783.99].forEach((freq,i) => {
      const t = context.currentTime + i * .123;
      const oscillator = context.createOscillator(), gain = context.createGain();
      oscillator.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001,t);
      gain.gain.exponentialRampToValueAtTime(.075,t+.024);
      gain.gain.exponentialRampToValueAtTime(0.0001,t+1.45);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(t);
      oscillator.stop(t+1.48);
    });
  }
  el.toggle.addEventListener('click',async () => {
    if (sound) {
      sound = false;
      el.soundNotice.textContent = '';
    } else {
      try {
        if (!context) context = new audioClass();
        await context.resume();
        sound = context.state === 'running';
        el.soundNotice.textContent = sound ? words.soundHelp : words.noSound;
      } catch (_) { el.soundNotice.textContent = words.noSound; }
    }
    el.toggle.setAttribute('aria-pressed', String(sound));
    $('#toggle span').textContent = sound ? words.on : words.off;
  });
  el.action.addEventListener('click',() => {
    if (state === 'idle' || state === 'paused') start();
    else if (state === 'running') {
      tick();
      if (state === 'running') draw('paused');
    } else if (state === 'ready') hatch();
  });
  el.tap.addEventListener('click',hatch);
  el.restart.addEventListener('click',start);
  el.secondary.addEventListener('click',() => {
    if (state === 'running' || state === 'paused') {
      tick();
      if (state === 'running' || state === 'paused') reset();
    }
    else hatch();
  });
  el.share.addEventListener('click', async () => {
    const link = $('link[rel="canonical"]').href;
    try {
      await navigator.clipboard.writeText(link);
      $('#share span').textContent = words.copied;
      window.setTimeout(() => { $('#share span').textContent = words.share; }, 2100);
    } catch (_) {
      el.link.hidden = false;
      el.link.select();
    }
  });
  const details = $('details');
  document.addEventListener('click',e => { if (!details.contains(e.target)) details.open=false; });
  document.addEventListener('keydown',e => { if (e.key === 'Escape' && details.open) { details.open=false; $('summary').focus(); } });
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(key)); } catch (_) {}
  const canRestore = saved && ['running','paused','ready'].includes(saved.state)
    && Number.isFinite(saved.deadline) && Number.isFinite(saved.left)
    && saved.left >= 0 && saved.left <= duration && saved.deadline <= Date.now() + duration + 1000;
  if (canRestore) {
    deadline = saved.deadline;
    left = saved.left;
    completed = saved.state === 'ready';
    draw(saved.state);
  } else clear();
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pageshow',tick);
})();
