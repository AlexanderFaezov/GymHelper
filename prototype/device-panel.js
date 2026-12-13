// ==========================================================================
// PULSEUP DEVICE PANEL — отладочная панель эмулятора sEMG / пульса
// Включается только явно: ?device=demo или GYM_DEVICE_DEMO=1 в localStorage.
// В обычном режиме не создаёт DOM и не запускает таймеры.
// ==========================================================================

(function () {
  'use strict';

  if (typeof window === 'undefined') return;

  var params = new URLSearchParams(window.location.search);
  var mode = params.get('device');
  if (!mode) {
    try {
      if (window.localStorage.getItem('GYM_DEVICE_DEMO') === '1') mode = 'demo';
    } catch (err) { /* localStorage может быть недоступен */ }
  }
  if (!mode || mode === '0' || mode === 'off' || mode === 'false') return;

  var pd = window.PulseDevice;
  if (!pd) {
    console.warn('[PulseDevice] device-core.js не загружен');
    return;
  }

  var SCENARIOS = [
    { id: 'cycle', label: 'Цикл: покой → подход' },
    { id: 'set', label: 'Подход (постоянно)' },
    { id: 'fatigue', label: 'Утомление' },
    { id: 'bad', label: 'Плохой контакт' },
    { id: 'rest', label: 'Покой' },
    { id: 'hr-high', label: 'Высокий пульс' }
  ];

  var AUTO_KEY = 'GYM_DEVICE_AUTO';
  var autoApply = false;
  try { autoApply = window.localStorage.getItem(AUTO_KEY) === '1'; } catch (err) { autoApply = false; }
  pd.setAutoApply(autoApply);

  // ── Стили ──
  var style = document.createElement('style');
  style.textContent = [
    '.pdev{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px));z-index:99997;width:252px;',
    'background:rgba(15,17,21,0.94);border:1px solid rgba(184,245,38,0.55);border-radius:14px;',
    'box-shadow:0 12px 34px rgba(0,0,0,0.65),0 0 18px rgba(184,245,38,0.14);',
    'color:#E5E7EB;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;',
    'font-size:11px;backdrop-filter:blur(10px);transition:border-color 0.2s ease,box-shadow 0.2s ease;}',
    '.pdev.pdev-warn{border-color:#EF4444;box-shadow:0 0 22px rgba(239,68,68,0.45);}',
    '.pdev.pdev-collapsed{width:auto;}',
    '.pdev-head{display:flex;align-items:center;gap:8px;padding:9px 12px;cursor:default;}',
    '.pdev-title{font-weight:800;letter-spacing:0.08em;color:#B8F526;font-size:10px;}',
    '.pdev-link{font-size:9px;color:#6B7280;letter-spacing:0.04em;}',
    '.pdev-link.ok{color:#B8F526;}',
    '.pdev-link.bad{color:#EF4444;}',
    '.pdev-link.warn{color:#F97316;}',
    '.pdev-dot{width:7px;height:7px;border-radius:50%;background:#B8F526;box-shadow:0 0 8px #B8F526;}',
    '.pdev-dot.off{background:#6B7280;box-shadow:none;}',
    '.pdev-spacer{flex:1;}',
    '.pdev-head button{background:transparent;border:0;color:#9CA3AF;font-size:14px;cursor:pointer;padding:0 2px;line-height:1;}',
    '.pdev-body{padding:0 12px 12px;display:flex;flex-direction:column;gap:8px;}',
    '.pdev-collapsed .pdev-body{display:none;}',
    '.pdev-row{display:flex;align-items:center;gap:8px;}',
    '.pdev-label{width:52px;color:#9CA3AF;flex:0 0 auto;}',
    '.pdev-val{font-variant-numeric:tabular-nums;font-weight:700;min-width:34px;text-align:right;}',
    '.pdev-unit{color:#6B7280;font-size:10px;}',
    '.pdev-bar{flex:1;height:8px;border-radius:999px;background:#1F2937;overflow:hidden;border:1px solid #374151;}',
    '.pdev-bar i{display:block;height:100%;width:0%;background:linear-gradient(90deg,#00F0FF,#B8F526);transition:width 0.08s linear;}',
    '.pdev-bar.over i{background:linear-gradient(90deg,#F97316,#EF4444);}',
    '.pdev select{width:100%;background:#111827;color:#E5E7EB;border:1px solid #374151;border-radius:8px;padding:5px 6px;font-size:11px;outline:none;}',
    '.pdev select:disabled{opacity:0.45;}',
    '.pdev-srcrow{display:flex;align-items:center;gap:8px;}',
    '.pdev-srcrow select{flex:1;width:auto;}',
    '.pdev-check{display:flex;align-items:center;gap:7px;color:#D1D5DB;cursor:pointer;user-select:none;}',
    '.pdev-check input{accent-color:#B8F526;width:13px;height:13px;margin:0;}',
    '.pdev-actions{display:flex;gap:7px;}',
    '.pdev-actions button{flex:1;background:#1F2937;color:#E5E7EB;border:1px solid #374151;border-radius:8px;padding:6px;font-size:10px;font-weight:700;cursor:pointer;}',
    '.pdev-actions button:active{transform:scale(0.98);}',
    '.pdev-actions button.primary{border-color:#B8F526;color:#B8F526;}',
    '.pdev-note{color:#6B7280;font-size:9.5px;line-height:1.35;}',
    '.pdev-flash{animation:pdevFlash 0.35s ease;}',
    '@keyframes pdevFlash{0%{color:#B8F526;text-shadow:0 0 8px #B8F526;}100%{color:#E5E7EB;text-shadow:none;}}',
    '.pdev-set{color:#B8F526;font-weight:800;}'
  ].join('');
  document.head.appendChild(style);

  // ── Разметка ──
  var panel = document.createElement('div');
  panel.className = 'pdev';
  panel.innerHTML = [
    '<div class="pdev-head">',
    '  <span class="pdev-dot" data-el="dot"></span>',
    '  <span class="pdev-title">DEVICE · DEMO</span>',
    '  <span class="pdev-link" data-el="link">local</span>',
    '  <span class="pdev-spacer"></span>',
    '  <button type="button" data-act="collapse" title="Свернуть">–</button>',
    '</div>',
    '<div class="pdev-body">',
    '  <div class="pdev-row">',
    '    <span class="pdev-label">EMG</span>',
    '    <div class="pdev-bar" data-el="bar"><i data-el="barFill"></i></div>',
    '    <span class="pdev-val" data-el="emg">0.04</span>',
    '  </div>',
    '  <div class="pdev-row">',
    '    <span class="pdev-label">Пульс</span>',
    '    <span class="pdev-val" data-el="hr">68</span>',
    '    <span class="pdev-unit">уд/мин · q <b data-el="q">0.95</b></span>',
    '  </div>',
    '  <div class="pdev-row">',
    '    <span class="pdev-label">Повторы</span>',
    '    <span class="pdev-val" data-el="reps">0 / 10</span>',
    '    <span class="pdev-unit" data-el="phase">rest</span>',
    '  </div>',
    '  <div class="pdev-srcrow">',
    '    <span class="pdev-unit">Источник</span>',
    '    <select data-el="source" title="Откуда брать кадры">',
    '      <option value="local">Локальный</option>',
    '      <option value="remote">Bridge (WS)</option>',
    '    </select>',
    '  </div>',
    '  <select data-el="scenario" title="Сценарий эмулятора">',
    SCENARIOS.map(function (s) {
      return '<option value="' + s.id + '">' + s.label + '</option>';
    }).join(''),
    '  </select>',
    '  <label class="pdev-check"><input type="checkbox" data-el="auto"> Авто: галочка + отдых</label>',
    '  <div class="pdev-actions">',
    '    <button type="button" class="primary" data-act="toggle">Пауза</button>',
    '    <button type="button" data-act="reset">Сброс</button>',
    '  </div>',
    '  <div class="pdev-note">Порог 30% MVC · гистерезис 15% · окно 200 мс. Автодействия работают только на экране тренировки.</div>',
    '</div>'
  ].join('');
  document.body.appendChild(panel);

  var el = {};
  panel.querySelectorAll('[data-el]').forEach(function (node) {
    el[node.getAttribute('data-el')] = node;
  });

  var lastPaint = 0;
  var warnTimer = null;

  function updateSourceUi() {
    var mode = pd.getSource();
    var link = pd.getLink();

    if (el.source) el.source.value = mode;
    if (el.scenario) el.scenario.disabled = mode === 'remote';

    if (!el.link) return;
    if (mode === 'local') {
      el.link.textContent = 'local';
      el.link.className = 'pdev-link';
    } else if (link === 'online') {
      el.link.textContent = 'bridge ✓';
      el.link.className = 'pdev-link ok';
    } else if (link === 'connecting') {
      el.link.textContent = 'bridge…';
      el.link.className = 'pdev-link';
    } else if (link === 'stale') {
      el.link.textContent = 'bridge …';
      el.link.className = 'pdev-link warn';
    } else {
      el.link.textContent = 'bridge ✕';
      el.link.className = 'pdev-link bad';
    }
  }

  function setValue(node, text) {
    if (node && node.textContent !== String(text)) node.textContent = String(text);
  }

  function paintState(state) {
    var t = Date.now();
    if (t - lastPaint < 90) return;
    lastPaint = t;

    setValue(el.emg, Number(state.emg).toFixed(2));
    setValue(el.hr, Math.round(state.hr));
    setValue(el.q, Number(state.q).toFixed(2));
    setValue(el.reps, state.reps + ' / ' + state.target);
    var remote = pd.getSource() === 'remote';
    var phase = remote ? 'bridge' : (pd.emulator.phase === 'set' ? 'подход' : 'покой');
    setValue(el.phase, phase);

    var percent = Math.max(0, Math.min(100, state.smooth * 100));
    if (el.barFill) el.barFill.style.width = percent.toFixed(0) + '%';
    if (el.bar) el.bar.classList.toggle('over', state.smooth >= 0.6);
  }

  function flashReps() {
    if (!el.reps) return;
    el.reps.classList.remove('pdev-flash');
    void el.reps.offsetWidth;
    el.reps.classList.add('pdev-flash');
  }

  function showHrWarning(hr) {
    panel.classList.add('pdev-warn');
    setValue(el.hr, hr);
    if (warnTimer) clearTimeout(warnTimer);
    warnTimer = setTimeout(function () {
      panel.classList.remove('pdev-warn');
    }, 3500);
  }

  // ── Автодействия: отметить подход и запустить отдых ──
  function applyAutoSet() {
    if (!pd.isAutoApply()) return;

    var screen = document.getElementById('screen-workout');
    if (!screen || !screen.classList.contains('active')) return;

    var list = document.getElementById('current-workout-exercises-list');
    if (!list) return;

    var btn = list.querySelector('.wec-check-circle:not(.done)');
    if (!btn) return;

    if (typeof window.toggleSetDone === 'function') {
      window.toggleSetDone(btn);
    }

    if (typeof window.startMascotRestTimer === 'function') {
      window.startMascotRestTimer(pd.detector.options.restSec || 90);
    }
  }

  // ── События ──
  pd.bus.on('state', paintState);
  pd.bus.on('rep', function () { flashReps(); });
  pd.bus.on('set', function (payload) {
    setValue(el.reps, '✓ ' + payload.reps + ' / ' + payload.target);
    el.reps.classList.add('pdev-set');
    setTimeout(function () {
      el.reps.classList.remove('pdev-set');
      setValue(el.reps, '0 / ' + payload.target);
    }, 1600);
    applyAutoSet();
  });
  pd.bus.on('hr-warning', function (payload) { showHrWarning(payload.hr); });

  // ── Управление ──
  el.scenario.addEventListener('change', function () {
    pd.setScenario(el.scenario.value);
    setValue(el.reps, '0 / ' + pd.detector.options.targetReps);
  });

  el.source.addEventListener('change', function () {
    pd.setSource(el.source.value);
    try {
      window.localStorage.setItem('GYM_DEVICE_SOURCE', el.source.value);
    } catch (err) { /* ignore */ }
    updateSourceUi();
  });

  el.auto.addEventListener('change', function () {
    pd.setAutoApply(el.auto.checked);
    try {
      window.localStorage.setItem(AUTO_KEY, el.auto.checked ? '1' : '0');
    } catch (err) { /* ignore */ }
  });
  el.auto.checked = pd.isAutoApply();

  panel.addEventListener('click', function (event) {
    var action = event.target.getAttribute('data-act');
    if (!action) return;

    if (action === 'collapse') {
      panel.classList.toggle('pdev-collapsed');
      event.target.textContent = panel.classList.contains('pdev-collapsed') ? '+' : '–';
      return;
    }

    if (action === 'toggle') {
      var state = pd.getState();
      if (state.running) {
        pd.stop();
      } else {
        pd.start();
      }
      return;
    }

    if (action === 'reset') {
      pd.detector.reset();
      setValue(el.reps, '0 / ' + pd.detector.options.targetReps);
    }
  });

  // ── Старт ──
  var initialSource = params.get('source') === 'bridge' ? 'remote' : 'local';
  if (initialSource === 'local') {
    try {
      if (window.localStorage.getItem('GYM_DEVICE_SOURCE') === 'remote') initialSource = 'remote';
    } catch (err) { /* ignore */ }
  }

  if (initialSource === 'remote') {
    pd.setSource('remote');
  } else {
    pd.start('cycle');
  }

  updateSourceUi();
  pd.bus.on('source', updateSourceUi);
  setValue(el.reps, '0 / ' + pd.detector.options.targetReps);

  // Синхронизация кнопки «Пауза/Продолжить» раз в секунду
  setInterval(function () {
    var toggleBtn = panel.querySelector('[data-act="toggle"]');
    var running = pd.getState().running;
    if (toggleBtn) toggleBtn.textContent = running ? 'Пауза' : 'Продолжить';
    if (el.dot) el.dot.classList.toggle('off', !running);
  }, 1000);
})();
