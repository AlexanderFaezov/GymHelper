// ==========================================================================
// PULSEUP DEVICE ANALYTICS — активация мышц по данным sEMG
// Слушает события детектора, сохраняет сводку подхода в localStorage
// и показывает модальное окно с разбивкой по упражнениям.
// ==========================================================================

(function () {
  'use strict';

  if (typeof window === 'undefined') return;

  var STORAGE_KEY = 'GYM_DEVICE_ANALYTICS_V1';
  var MAX_SETS = 400;
  var PERIODS = ['today', 'week', 'all'];

  var sets = load();
  var period = 'week';
  var modal = null;
  var pendingExercise = null;
  var clearArmed = false;
  var clearTimer = null;

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
    } catch (err) { /* localStorage может быть переполнен или недоступен */ }
  }

  function clamp01(value) {
    var number = Number(value);
    if (!isFinite(number)) return 0;
    return Math.max(0, Math.min(1, number));
  }

  function round(value, digits) {
    var factor = Math.pow(10, digits);
    return Math.round(Number(value) * factor) / factor;
  }

  function plural(count, one, few, many) {
    var mod10 = count % 10;
    var mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function percent(value) {
    return Math.round(clamp01(value) * 100) + '%';
  }

  function seconds(value) {
    var number = Number(value) || 0;
    return number < 10 ? number.toFixed(1) : String(Math.round(number));
  }

  // ── Текущее упражнение: первая карточка с непроверенным подходом ──
  function currentExercise() {
    var list = document.getElementById('current-workout-exercises-list');
    if (!list) return null;

    var wrappers = list.querySelectorAll('.workout-exercise-card-wrapper');
    for (var i = 0; i < wrappers.length; i += 1) {
      if (!wrappers[i].querySelector('.wec-check-circle:not(.done)')) continue;
      var nameEl = wrappers[i].querySelector('.wec-name');
      if (nameEl) {
        var name = nameEl.textContent.trim();
        if (name) return name;
      }
    }
    return null;
  }

  // ── Запись подхода ──
  function record(payload, exercise) {
    var entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      at: Date.now(),
      exercise: exercise,
      reps: Math.max(0, Math.round(Number(payload.reps) || 0)),
      target: Math.max(0, Math.round(Number(payload.target) || 0)),
      peak: round(clamp01(payload.peak !== undefined ? payload.peak : payload.emg), 3),
      mean: round(clamp01(payload.mean !== undefined ? payload.mean : payload.emg), 3),
      tensionSec: round(Math.max(0, Number(payload.tensionSec) || 0), 1),
      durationSec: round(Math.max(0, Number(payload.durationSec) || 0), 1),
      avgHr: Math.max(0, Math.round(Number(payload.avgHr) || 0)),
      source: (window.PulseDevice && window.PulseDevice.getSource) ? window.PulseDevice.getSource() : 'local'
    };

    sets.push(entry);
    if (sets.length > MAX_SETS) sets = sets.slice(-MAX_SETS);
    save();
    updateMiniSummary();
    if (modal && modal.classList.contains('open')) render();
  }

  // ── Подписка на детектор ──
  function attach() {
    var device = window.PulseDevice;
    if (!device || !device.bus) return;

    device.bus.on('rep', function (payload) {
      // Запоминаем упражнение в момент первого повтора, пока авто-галочка
      // ещё не переключила карточку на следующий подход.
      if (payload.reps === 1) pendingExercise = currentExercise();
    });

    device.bus.on('set', function (payload) {
      var exercise = pendingExercise || currentExercise();
      pendingExercise = null;
      if (exercise) record(payload, exercise);
    });
  }

  // ── Агрегация ──
  function periodStart(mode) {
    if (mode === 'all') return 0;
    var now = new Date();
    if (mode === 'today') {
      return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    }
    return Date.now() - 7 * 24 * 60 * 60 * 1000;
  }

  function filteredSets() {
    var start = periodStart(period);
    return sets.filter(function (item) { return item.at >= start; });
  }

  function aggregate(list) {
    var map = {};

    list.forEach(function (item) {
      var key = item.exercise;
      if (!map[key]) {
        map[key] = {
          name: key,
          sets: 0,
          reps: 0,
          peak: 0,
          meanSum: 0,
          tensionSec: 0,
          hrSum: 0,
          hrCount: 0,
          lastAt: 0,
          peaks: []
        };
      }

      var row = map[key];
      row.sets += 1;
      row.reps += item.reps;
      row.peak = Math.max(row.peak, item.peak);
      row.meanSum += item.mean;
      row.tensionSec += item.tensionSec;
      if (item.avgHr > 0) {
        row.hrSum += item.avgHr;
        row.hrCount += 1;
      }
      row.lastAt = Math.max(row.lastAt, item.at);
      row.peaks.push(item.peak);
    });

    return Object.keys(map).map(function (key) {
      var row = map[key];
      row.mean = row.sets > 0 ? row.meanSum / row.sets : 0;
      row.avgHr = row.hrCount > 0 ? Math.round(row.hrSum / row.hrCount) : 0;
      return row;
    }).sort(function (a, b) {
      return b.sets - a.sets || b.lastAt - a.lastAt;
    });
  }

  // ── Мини-сводка в профиле ──
  function updateMiniSummary() {
    var node = document.getElementById('activation-mini-summary');
    if (!node) return;

    if (!sets.length) {
      node.textContent = 'Нет данных по sEMG';
      return;
    }

    var reps = sets.reduce(function (sum, item) { return sum + item.reps; }, 0);
    node.textContent = sets.length + ' ' + plural(sets.length, 'подход', 'подхода', 'подходов') +
      ' · ' + reps + ' ' + plural(reps, 'повтор', 'повтора', 'повторов');
  }

  // ── Модальное окно ──
  function ensureModal() {
    if (modal) return;

    var host = document.getElementById('app') || document.body;
    modal = document.createElement('div');
    modal.className = 'exercise-library-modal-overlay';
    modal.id = 'activation-analytics-modal';
    modal.innerHTML = [
      '<div class="library-modal-card act-card">',
      '  <div class="modal-drag-indicator"></div>',
      '  <div class="act-head">',
      '    <div>',
      '      <h2 class="modal-title">Активация мышц</h2>',
      '      <span class="act-sub">sEMG по подходам · данные эмулятора</span>',
      '    </div>',
      '    <button class="modal-close-btn" type="button" onclick="closeActivationAnalytics()">✕</button>',
      '  </div>',
      '  <div class="act-tabs">',
      '    <button type="button" class="act-tab" data-act-period="today" onclick="setActivationPeriod(\'today\')">Сегодня</button>',
      '    <button type="button" class="act-tab" data-act-period="week" onclick="setActivationPeriod(\'week\')">7 дней</button>',
      '    <button type="button" class="act-tab" data-act-period="all" onclick="setActivationPeriod(\'all\')">Всё время</button>',
      '  </div>',
      '  <div class="act-summary" id="act-summary"></div>',
      '  <div class="act-list-head"><span>По упражнениям</span><span>пик · % MVC</span></div>',
      '  <div class="act-list" id="act-list"></div>',
      '  <div class="act-foot">',
      '    <span>Ориентировочно · не медизделие</span>',
      '    <button type="button" class="act-clear" id="act-clear" onclick="clearActivationAnalytics()">Очистить</button>',
      '  </div>',
      '</div>'
    ].join('');

    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeActivationAnalytics();
    });

    host.appendChild(modal);
  }

  function render() {
    if (!modal) return;

    var tabs = modal.querySelectorAll('[data-act-period]');
    for (var i = 0; i < tabs.length; i += 1) {
      tabs[i].classList.toggle('active', tabs[i].getAttribute('data-act-period') === period);
    }

    var list = filteredSets();
    var summaryNode = modal.querySelector('#act-summary');
    var listNode = modal.querySelector('#act-list');
    if (!summaryNode || !listNode) return;

    var totalSets = list.length;
    var totalReps = list.reduce(function (sum, item) { return sum + item.reps; }, 0);
    var totalTension = list.reduce(function (sum, item) { return sum + item.tensionSec; }, 0);
    var peakSum = list.reduce(function (sum, item) { return sum + item.peak; }, 0);
    var hrSum = 0;
    var hrCount = 0;

    list.forEach(function (item) {
      if (item.avgHr > 0) {
        hrSum += item.avgHr;
        hrCount += 1;
      }
    });

    var avgPeak = totalSets > 0 ? peakSum / totalSets : 0;
    var avgHr = hrCount > 0 ? Math.round(hrSum / hrCount) : 0;
    var rows = aggregate(list);

    summaryNode.innerHTML = [
      '<div class="act-stat"><span>Подходы</span><b>' + totalSets + '</b></div>',
      '<div class="act-stat"><span>Повторы</span><b>' + totalReps + '</b></div>',
      '<div class="act-stat"><span>Средний пик</span><b>' + percent(avgPeak) + '</b></div>',
      '<div class="act-stat"><span>Под нагрузкой</span><b>' + seconds(totalTension) + ' с</b></div>'
    ].join('') +
      (avgHr > 0 ? '<div class="act-stat act-stat-wide"><span>Средний пульс</span><b>' + avgHr + ' уд/мин</b></div>' : '');

    if (!rows.length) {
      listNode.innerHTML = '<div class="act-empty">Пока нет данных за выбранный период.<br>' +
        'Включите <b>?device=demo</b>, выполните подход — он появится здесь.</div>';
      return;
    }

    listNode.innerHTML = rows.map(function (row) {
      var spark = row.peaks.slice(-8).map(function (peak) {
        var height = Math.max(8, Math.round(peak * 100));
        return '<i style="height:' + height + '%" title="' + percent(peak) + '"></i>';
      }).join('');

      var meta = row.sets + ' ' + plural(row.sets, 'подход', 'подхода', 'подходов') +
        ' · ' + row.reps + ' повт. · ' + seconds(row.tensionSec) + ' с под нагрузкой' +
        (row.avgHr > 0 ? ' · ср. пульс ' + row.avgHr : '');

      return [
        '<div class="act-row">',
        '  <div class="act-row-top">',
        '    <span class="act-name">' + escapeHtml(row.name) + '</span>',
        '    <span class="act-peak">' + percent(row.peak) + '</span>',
        '  </div>',
        '  <div class="act-bar"><i style="width:' + Math.round(clamp01(row.peak) * 100) + '%"></i></div>',
        '  <div class="act-meta">' + meta + '</div>',
        '  <div class="act-spark">' + spark + '</div>',
        '</div>'
      ].join('');
    }).join('');
  }

  function openActivationAnalytics() {
    ensureModal();
    updateMiniSummary();
    render();
    modal.classList.add('open');
  }

  function closeActivationAnalytics() {
    if (modal) modal.classList.remove('open');
    resetClearButton();
  }

  function setActivationPeriod(mode) {
    if (PERIODS.indexOf(mode) < 0) return;
    period = mode;
    render();
  }

  function resetClearButton() {
    clearArmed = false;
    if (clearTimer) {
      clearTimeout(clearTimer);
      clearTimer = null;
    }
    var button = modal ? modal.querySelector('#act-clear') : null;
    if (button) {
      button.textContent = 'Очистить';
      button.classList.remove('armed');
    }
  }

  function clearActivationAnalytics() {
    var button = modal ? modal.querySelector('#act-clear') : null;

    if (!clearArmed) {
      clearArmed = true;
      if (button) {
        button.textContent = 'Точно очистить?';
        button.classList.add('armed');
      }
      clearTimer = setTimeout(function () {
        clearArmed = false;
        if (button) {
          button.textContent = 'Очистить';
          button.classList.remove('armed');
        }
      }, 3000);
      return;
    }

    sets = [];
    save();
    resetClearButton();
    updateMiniSummary();
    render();
  }

  // ── Стили (только для окна аналитики) ──
  function injectStyles() {
    if (document.getElementById('act-styles')) return;

    var style = document.createElement('style');
    style.id = 'act-styles';
    style.textContent = [
      '.act-card{height:88%!important;max-height:760px!important;padding:16px!important;display:flex!important;flex-direction:column!important;box-sizing:border-box;}',
      '.act-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px;flex-shrink:0;}',
      '.act-sub{font-size:11px;color:#6B7280;}',
      '.act-tabs{display:flex;gap:6px;margin-bottom:10px;flex-shrink:0;}',
      '.act-tab{flex:1;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#9CA3AF;border-radius:10px;padding:7px 0;font-size:11px;font-weight:700;cursor:pointer;}',
      '.act-tab.active{background:rgba(184,245,38,0.15);border-color:rgba(184,245,38,0.45);color:#B8F526;}',
      '.act-summary{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;flex-shrink:0;}',
      '.act-stat{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:8px 10px;}',
      '.act-stat-wide{grid-column:1 / -1;}',
      '.act-stat span{display:block;font-size:9.5px;color:#6B7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:2px;}',
      '.act-stat b{font-size:16px;color:#fff;font-weight:800;}',
      '.act-list-head{display:flex;justify-content:space-between;font-size:9.5px;color:#6B7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;flex-shrink:0;}',
      '.act-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-right:2px;}',
      '.act-row{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:12px;padding:10px 12px;}',
      '.act-row-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px;}',
      '.act-name{font-size:12.5px;font-weight:800;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.act-peak{font-size:12px;font-weight:800;color:#B8F526;flex-shrink:0;}',
      '.act-bar{height:7px;border-radius:999px;background:#1F2937;overflow:hidden;margin:6px 0 5px;}',
      '.act-bar i{display:block;height:100%;background:linear-gradient(90deg,#00F0FF,#B8F526);}',
      '.act-meta{font-size:10px;color:#9CA3AF;line-height:1.4;}',
      '.act-spark{display:flex;align-items:flex-end;gap:3px;height:22px;margin-top:6px;}',
      '.act-spark i{flex:1;background:rgba(184,245,38,0.5);border-radius:2px 2px 0 0;min-height:2px;}',
      '.act-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#6B7280;font-size:12px;line-height:1.6;padding:24px 12px;}',
      '.act-empty b{color:#B8F526;}',
      '.act-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;flex-shrink:0;font-size:9.5px;color:#6B7280;}',
      '.act-clear{background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.25);color:#EF4444;border-radius:9px;padding:5px 10px;font-size:10px;font-weight:700;cursor:pointer;}',
      '.act-clear.armed{background:rgba(239,68,68,0.22);border-color:#EF4444;}'
    ].join('');

    document.head.appendChild(style);
  }

  // ── Публичный API ──
  window.openActivationAnalytics = openActivationAnalytics;
  window.closeActivationAnalytics = closeActivationAnalytics;
  window.setActivationPeriod = setActivationPeriod;
  window.clearActivationAnalytics = clearActivationAnalytics;
  window.ActivationAnalytics = {
    getSets: function () { return sets.slice(); },
    clear: function () { sets = []; save(); updateMiniSummary(); if (modal) render(); }
  };

  injectStyles();
  attach();
  updateMiniSummary();
})();
