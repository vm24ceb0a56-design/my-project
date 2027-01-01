(() => {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const led = (root, state) => { $('.led', root).className = `led ${state}`; };
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // Seven-segment display: one bit per segment, a..g.
  const SEGMENTS = ['M3 0h10l-2 3H5z', 'M16 2v11l-3-2V5z', 'M16 15v11l-3-3v-6z', 'M3 28h10l-2-3H5z', 'M0 15v11l3-3v-6z', 'M0 2v11l3-2V5z', 'M3 12.5h10l1.5 1.5-1.5 1.5H3L1.5 14z'];
  const DIGITS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  function showSegments(el, text) {
    if (el.dataset.text === text) return;
    el.dataset.text = text;
    let x = 0;
    const parts = [...text].map(ch => {
      const at = x;
      if (ch === ':') { x += 9; return `<circle class="on" cx="${at + 2}" cy="9" r="2"/><circle class="on" cx="${at + 2}" cy="19" r="2"/>`; }
      x += 21;
      const lit = DIGITS[ch] || '';
      return `<g transform="translate(${at})">${SEGMENTS.map((d, i) => `<path d="${d}" class="${lit.includes('abcdefg'[i]) ? 'on' : ''}"/>`).join('')}</g>`;
    });
    el.innerHTML = `<svg viewBox="0 0 ${x} 28" role="img" aria-label="${text.trim()}">${parts.join('')}</svg>`;
  }

  function mute() {
    const root = $('#mute'), key = $('button', root), read = $('.read', root), bars = $('.bars', root);
    const BAR_COUNT = 20;
    bars.innerHTML = '<i></i>'.repeat(BAR_COUNT);
    let stream = null, context = null;
    const set = (muted, text) => { key.setAttribute('aria-pressed', muted); read.textContent = text; led(root, muted ? 'hot' : 'on'); };
    const stop = text => {
      stream?.getTracks().forEach(t => t.stop());
      context?.close();
      stream = context = null;
      $$('i', bars).forEach(b => { b.style.transform = ''; });
      set(true, text);
    };
    const draw = analyser => {
      const data = new Uint8Array(analyser.frequencyBinCount);
      const frame = () => {
        if (!stream) return;
        analyser.getByteFrequencyData(data);
        $$('i', bars).forEach((b, i) => { b.style.transform = `scaleY(${Math.max(0.06, data[i + 1] / 255)})`; });
        requestAnimationFrame(frame);
      };
      frame();
    };
    key.addEventListener('click', async () => {
      if (stream) return stop('Muted');
      key.disabled = true;
      read.textContent = 'Asking for mic';
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 64;
        context.createMediaStreamSource(stream).connect(analyser);
        set(false, 'Mic live');
        draw(analyser);
      } catch {
        stop('Allow mic to unmute');
      } finally {
        key.disabled = false;
      }
    });
    led(root, 'hot');
  }

  function timer() {
    const root = $('#timer'), dial = $('.dial', root), start = $('[data-act=start]', root), status = $('.sr', root);
    const MAX = 60, SWEEP = 135, DEFAULT_MINUTES = 15;
    $('.ticks', root).innerHTML = Array.from({ length: MAX + 1 }, (_, i) =>
      `<path d="M0-${i % 5 ? 44 : 42}V-48" transform="rotate(${i / MAX * SWEEP * 2 - SWEEP})"/>`).join('');
    const ticks = $$('.ticks path', root);
    let left = DEFAULT_MINUTES * 60, endsAt = 0, interval = 0;
    const render = () => {
      const minutes = left / 60;
      $('.pointer', root).style.transform = `rotate(${minutes / MAX * SWEEP * 2 - SWEEP}deg)`;
      ticks.forEach((t, i) => t.classList.toggle('on', i <= minutes));
      showSegments($('.seg', root), mmss(left));
      dial.setAttribute('aria-valuenow', Math.ceil(minutes));
      dial.setAttribute('aria-valuetext', `${Math.ceil(minutes)} minutes`);
      start.textContent = interval ? 'Pause' : 'Start';
      start.disabled = !interval && left === 0;
      led(root, interval ? 'on' : left ? '' : 'hot');
    };
    const halt = () => { clearInterval(interval); interval = 0; };
    const set = minutes => { halt(); left = clamp(Math.round(minutes), 0, MAX) * 60; status.textContent = ''; render(); };
    const tick = () => {
      left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      if (!left) { halt(); status.textContent = 'Time is up'; }
      render();
    };
    start.addEventListener('click', () => {
      if (interval) halt();
      else { endsAt = Date.now() + left * 1000; interval = setInterval(tick, 200); }
      render();
    });
    $('[data-act=reset]', root).addEventListener('click', () => set(DEFAULT_MINUTES));
    const turn = e => {
      const box = dial.getBoundingClientRect();
      const angle = Math.atan2(e.clientX - box.x - box.width / 2, box.y + box.height / 2 - e.clientY) * 180 / Math.PI;
      const next = (clamp(angle, -SWEEP, SWEEP) + SWEEP) / (SWEEP * 2) * MAX;
      // Ignore jumps across the gap at the bottom of the dial.
      if (e.type === 'pointermove' && Math.abs(next - left / 60) > MAX / 2) return;
      set(next);
    };
    dial.addEventListener('pointerdown', e => { dial.setPointerCapture(e.pointerId); turn(e); });
    dial.addEventListener('pointermove', e => { if (dial.hasPointerCapture(e.pointerId)) turn(e); });
    dial.addEventListener('keydown', e => {
      const now = Math.ceil(left / 60);
      const next = { ArrowUp: now + 1, ArrowRight: now + 1, ArrowDown: now - 1, ArrowLeft: now - 1, PageUp: now + 5, PageDown: now - 5, Home: 0, End: MAX }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      set(next);
    });
    render();
  }

  function like() {
    const root = $('#like'), key = $('button', root), drums = $('.drums', root), BASE = 128;
    drums.innerHTML = `<div class="drum"><div>${Array.from({ length: 10 }, (_, d) => `<span>${d}</span>`).join('')}</div></div>`.repeat(4);
    const render = liked => {
      const text = String(BASE + liked).padStart(4, '0');
      key.setAttribute('aria-pressed', liked);
      $$('.drum > div', drums).forEach((strip, i) => { strip.style.transform = `translateY(${text[i] * -10}%)`; });
      $('.sr', root).textContent = `${BASE + liked} likes`;
    };
    key.addEventListener('click', () => render(key.getAttribute('aria-pressed') !== 'true'));
    render(false);
  }

  function theme() {
    const root = $('#theme'), inputs = $$('input', root), system = matchMedia('(prefers-color-scheme: dark)');
    // Storage can be blocked (private mode, file://); the switch still works without it.
    const load = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
    const save = mode => { try { localStorage.setItem('theme', mode); } catch { /* not remembered */ } };
    const apply = () => {
      const index = inputs.findIndex(i => i.checked), mode = inputs[index].value;
      $('.slide', root).style.setProperty('--pos', index);
      document.documentElement.dataset.theme = mode === 'auto' ? (system.matches ? 'dark' : 'light') : mode;
      return mode;
    };
    (inputs.find(i => i.value === load()) || inputs[1]).checked = true;
    inputs.forEach(i => i.addEventListener('change', () => save(apply())));
    system.addEventListener('change', apply);
    apply();
  }

  function charge() {
    const root = $('#charge'), key = $('button', root), meter = $('.cells', root);
    const CELLS = 10, STEP_MS = 120, LOW = 20;
    meter.innerHTML = '<i></i>'.repeat(CELLS);
    let level = 18, interval = 0;
    const render = () => {
      $$('i', meter).forEach((c, i) => { c.className = i < Math.ceil(level / CELLS) ? (level <= LOW ? 'low' : 'on') : ''; });
      meter.setAttribute('aria-valuenow', level);
      showSegments($('.seg', root), String(level).padStart(3, ' '));
      led(root, level === 100 ? 'on' : interval ? 'hot' : '');
    };
    key.addEventListener('click', () => {
      const plugged = key.getAttribute('aria-pressed') !== 'true';
      key.setAttribute('aria-pressed', plugged);
      clearInterval(interval);
      interval = setInterval(() => {
        level = clamp(level + (plugged ? 1 : -1), 5, 100);
        if (level === 100 || level === 5) { clearInterval(interval); interval = 0; }
        render();
      }, plugged ? STEP_MS : STEP_MS * 8);
    });
    render();
  }

  function pin() {
    const root = $('#pin'), read = $('.read', root), dots = $('.dots', root), pad = $('.pad', root);
    const DEMO_PIN = '1234', KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫'];
    pad.innerHTML = KEYS.map(k => `<button class="key" type="button" data-key="${k}"${k === '⌫' ? ' aria-label="Delete last digit"' : ''}>${k}</button>`).join('');
    let code = '';
    const render = (text, state) => {
      read.textContent = text;
      dots.classList.toggle('ok', state === 'on');
      $$('i', dots).forEach((d, i) => d.classList.toggle('on', i < code.length));
      led(root, state);
    };
    const press = k => {
      code = k === '⌫' ? code.slice(0, -1) : code + k;
      if (code.length < DEMO_PIN.length) return render(code ? `${code.length} of 4` : 'Enter PIN', 'hot');
      const ok = code === DEMO_PIN;
      if (!ok) code = '';
      render(ok ? 'Unlocked' : 'Wrong PIN, retry', ok ? 'on' : 'hot');
      code = '';
    };
    pad.addEventListener('click', e => { const k = e.target.closest('button')?.dataset.key; if (k) press(k); });
    root.addEventListener('keydown', e => {
      const k = e.key === 'Backspace' ? '⌫' : e.key;
      const button = $$('button', pad).find(b => b.dataset.key === k);
      if (!button || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      button.classList.add('down');
      setTimeout(() => button.classList.remove('down'), 100);
      press(k);
    });
    render('Enter PIN', 'hot');
  }

  // A 24-second plucked arpeggio as a mono 16-bit WAV, so the player needs no audio file.
  function makeTune() {
    const RATE = 22050, NOTE = 0.25, SECONDS = 24;
    const chords = [[220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [130.8, 196, 261.6, 329.6], [196, 246.9, 293.7, 392]];
    const samples = RATE * SECONDS, view = new DataView(new ArrayBuffer(44 + samples * 2));
    const ascii = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    ascii(0, 'RIFF'); view.setUint32(4, 36 + samples * 2, true); ascii(8, 'WAVEfmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    ascii(36, 'data'); view.setUint32(40, samples * 2, true);
    for (let i = 0; i < samples; i++) {
      const t = i / RATE, n = Math.floor(t / NOTE), age = t - n * NOTE;
      const f = chords[Math.floor(n / 8) % 4][[0, 1, 2, 3, 2, 1, 2, 1][n % 8]];
      const wave = Math.sin(2 * Math.PI * f * age) + 0.3 * Math.sin(4 * Math.PI * f * age);
      view.setInt16(44 + i * 2, wave * Math.exp(-age * 9) * Math.min(1, age * 200) * 9000, true);
    }
    return new Blob([view.buffer], { type: 'audio/wav' });
  }

  function tape() {
    const root = $('#tape'), play = $('[data-act=play]', root), audio = new Audio(), SKIP = 5;
    const ICONS = { play: 'M7 5l12 7-12 7z', pause: 'M6 5h4v14H6zM14 5h4v14h-4z' };
    $$('.reel', root).forEach(r => { r.innerHTML = '<circle r="15"/><g><path d="M0-5V-10M4.3 2.5l4.4 2.5M-4.3 2.5l-4.4 2.5"/></g>'; });
    const hubs = $$('.reel g', root);
    const load = () => { if (!audio.src) audio.src = URL.createObjectURL(makeTune()); };
    const render = () => {
      showSegments($('.seg', root), mmss(audio.currentTime));
      if (!reduced.matches) hubs.forEach(h => h.setAttribute('transform', `rotate(${audio.currentTime * 140 % 360})`));
    };
    const spin = () => { render(); if (!audio.paused) requestAnimationFrame(spin); };
    const sync = () => {
      play.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause');
      $('path', play).setAttribute('d', audio.paused ? ICONS.play : ICONS.pause);
      play.classList.toggle('down', !audio.paused);
      spin();
    };
    const skip = by => { load(); audio.currentTime = clamp(audio.currentTime + by, 0, audio.duration || 0); };
    play.addEventListener('click', () => {
      load();
      if (!audio.paused) return audio.pause();
      audio.play().catch(err => { if (err.name !== 'AbortError') play.setAttribute('aria-label', 'Play (audio is blocked)'); });
    });
    $('[data-act=back]', root).addEventListener('click', () => skip(-SKIP));
    $('[data-act=fwd]', root).addEventListener('click', () => skip(SKIP));
    ['play', 'pause', 'ended'].forEach(type => audio.addEventListener(type, sync));
    audio.addEventListener('seeked', render);
    render();
  }

  function bell() {
    const root = $('#bell'), key = $('[data-act=clear]', root), icon = $('svg', key), list = $('ul', root);
    const SAMPLES = ['Design review at 4 pm', 'Mira liked your shot', 'Build passed, v2.4'], VISIBLE = 3;
    let items = SAMPLES, rung = 0;
    const render = () => {
      const n = items.length;
      $('.badge', root).textContent = n || '';
      $('.read', root).textContent = n ? `${n} new` : 'All caught up';
      key.setAttribute('aria-label', n ? `Mark ${n} notifications read` : 'No new notifications');
      list.replaceChildren(...items.slice(0, VISIBLE).map(text => Object.assign(document.createElement('li'), { textContent: text })));
      led(root, n ? 'hot' : 'on');
    };
    const swing = () => { icon.classList.remove('swing'); void icon.getBoundingClientRect(); icon.classList.add('swing'); };
    key.addEventListener('click', () => { items = []; swing(); render(); });
    $('[data-act=add]', root).addEventListener('click', () => { items = [SAMPLES[rung++ % SAMPLES.length], ...items]; swing(); render(); });
    render();
  }

  // Swap `deliver` for a real request; reject to show the retry state.
  const deliver = () => new Promise(resolve => setTimeout(resolve, 600));
  function send() {
    const root = $('#send'), form = $('form', root), input = $('input', root), key = $('button', root), read = $('.read', root);
    const show = (text, state) => { read.textContent = text; led(root, state); };
    input.addEventListener('input', () => show('Draft', 'hot'));
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const text = input.value.trim();
      if (key.classList.contains('down')) return;
      if (!text) { show('Type a message first', 'hot'); return input.focus(); }
      key.classList.add('down');
      show('Sending', 'hot');
      try {
        await deliver(text);
        if (input.value.trim() === text) input.value = '';
        show('Delivered', 'on');
      } catch {
        show('Not sent. Press Send to retry', 'hot');
      } finally {
        key.classList.remove('down');
      }
    });
    led(root, 'hot');
  }

  [mute, timer, like, theme, charge, pin, tape, bell, send].forEach(setUp => setUp());
})();
