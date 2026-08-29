// ==========================================================================
// PULSEUP FITNESS — IN-APP MOBILE DIAGNOSTIC TESTER & ACTION TRACKER
// Real-time FPS, Screen/Click logger, Eruda DevTools & 1-Tap Log Exporter
// ==========================================================================

(function () {
  'use strict';

  // ── 1. State & Storage ──
  const logs = [];
  const maxLogs = 250;
  let fps = 60;
  let minFps = 60;
  let maxFps = 60;
  let fpsSum = 0;
  let fpsFrameCount = 0;
  let dropCount = 0;
  let lastFrameTime = performance.now();
  let activeScreen = 'screen-home';
  let isErudaLoaded = false;

  // Format timestamp: HH:MM:SS
  function getTimestamp() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  // Core logger function
  function addLog(type, text, details = '') {
    const entry = {
      time: getTimestamp(),
      type: type, // INIT, SCREEN, CLICK, MODAL, SEARCH, PERF, FPS_DROP, ERROR
      text: text,
      details: details,
      fps: fps,
      screen: activeScreen
    };

    logs.push(entry);
    if (logs.length > maxLogs) {
      logs.shift();
    }

    // Also output to console for Eruda
    console.log(`[PULSEUP ${type}] ${text} ${details ? '(' + details + ')' : ''}`);
  }

  // Exposed global log hook
  window.pulseupLog = addLog;

  let longTaskCount = 0;

  // ── PerformanceObserver for Long Tasks (> 50ms) ──
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            longTaskCount++;
            const durationMs = Math.round(entry.duration);
            addLog('LONG_TASK', `⏱️ Долгая операция: ${durationMs}ms на главном потоке`, `Экран: ${activeScreen}`);
          }
        }
      });
      observer.observe({ entryTypes: ['longtask'] });
    } catch (e) {}
  }

  // ── Comprehensive Diagnostic Performance Observer ──
  function measurePerf(actionName, fn) {
    const t0 = performance.now();
    const fpsBefore = fps;
    const initialLongTasks = longTaskCount;

    let result;
    if (typeof fn === 'function') {
      result = fn();
    }
    const t1 = performance.now();
    const jsDuration = Math.round(t1 - t0);

    requestAnimationFrame(() => {
      const t2 = performance.now();
      const layoutDuration = Math.round(t2 - t1);
      const fpsMid = fps;
      const longTasksDelta = longTaskCount - initialLongTasks;
      const domCount = document.querySelectorAll('*').length;
      const imgCount = document.images.length;

      requestAnimationFrame(() => {
        const fpsAfter = fps;
        const perfLog = `[PERF]\n${actionName}:\nJS       ${jsDuration} ms\nLayout    ${layoutDuration} ms\nLongTask  ${longTasksDelta}\nImages    ${imgCount}\nDOM      ${domCount}\n\nFPS:\n${fpsBefore} → ${fpsMid} → ${fpsAfter}`;
        addLog('PERF', perfLog);
      });
    });

    return result;
  }
  window.pulseupMeasurePerf = measurePerf;

  let lastFpsDropLogTime = 0;

  // ── 2. Real-Time FPS Counter ──
  function calcFPS(now) {
    const delta = now - lastFrameTime;
    lastFrameTime = now;

    // Ignore frames after tab inactivity / window blur (delta > 150ms)
    // Clamp delta >= 6.5ms (max 144 FPS) to prevent micro-RAF timing jitter / noise (>200 FPS bursts)
    if (delta > 6.5 && delta < 150) {
      const currentFps = Math.min(144, Math.round(1000 / delta));
      // Dynamic FPS reading (supports 60Hz, 90Hz, 120Hz, 144Hz displays)
      fps = Math.max(1, currentFps);

      if (fps < minFps) minFps = fps;
      if (fps > maxFps) maxFps = fps;

      fpsSum += fps;
      fpsFrameCount++;

      // Detect significant real frame drop (throttle logs to once per 1.2s to prevent idle screen spam)
      if (fps < 42) {
        dropCount++;
        if (fps < 30 && (now - lastFpsDropLogTime > 1200)) {
          lastFpsDropLogTime = now;
          addLog('FPS_DROP', `⚠️ Просадка FPS до ${fps}`, `Экран: ${activeScreen}`);
        }
      }
    }

    updateHudDisplay();
    requestAnimationFrame(calcFPS);
  }
  requestAnimationFrame(calcFPS);

  // Reset frame timer on tab focus / visibility change to prevent false FPS drops
  document.addEventListener('visibilitychange', () => {
    lastFrameTime = performance.now();
  });

  // ── 3. Action & Click Tracker ──
  function describeElement(rawEl) {
    if (!rawEl) return 'Неизвестный элемент';

    // Climb up if clicked on empty div/span to find interactive or meaningful parent
    let el = rawEl;
    if (el.tagName === 'DIV' || el.tagName === 'SPAN' || el.tagName === 'SVG' || el.tagName === 'PATH') {
      const interactiveParent = el.closest('button, a, [onclick], .nav-tab-btn, .wec-check-circle, .wec-drag-icon, .giant-neon-action-btn, .btn-finish-workout-hold, .clickable-month-title, .header-profile-btn, .calc-breakdown-card, .feature-training-card, .history-card, .workout-exercise-card, .library-exercise-item');
      if (interactiveParent) el = interactiveParent;
    }

    // Ignore status bar simulated elements
    if (el.closest('.phone-status-bar, .dynamic-island-notch')) {
      return 'Статус-бар телефона (время / аккумуляторы)';
    }

    // Check for explicit title or text
    let text = (el.innerText || el.title || el.getAttribute('aria-label') || el.placeholder || '').trim().split('\n')[0];
    let cleanedText = text ? text.substring(0, 30) : '';

    // Check for card name context
    const card = el.closest('.workout-exercise-card, .library-exercise-item, .history-card, .preset-card-draggable');
    let cardContext = '';
    if (card) {
      const cardTitle = card.querySelector('.wec-title, .lib-item-name, .history-date-chip')?.innerText.trim() || '';
      if (cardTitle) cardContext = ` в "${cardTitle.substring(0, 25)}"`;
    }

    // Identify element type
    if (el.closest('.wec-check-circle')) return `Чекбокс выполнения сета${cardContext}`;
    if (el.closest('.nav-tab-btn')) {
      const tabName = el.closest('.nav-tab-btn').getAttribute('data-tab') || 'вкладка';
      return `Вкладка навигации "${tabName}"`;
    }
    if (el.closest('.giant-neon-action-btn')) return 'Центральная неоновая кнопка (+)';
    if (el.closest('.btn-finish-workout-hold')) return 'Кнопка зажатия "Завершить тренировку"';
    if (el.closest('.wec-drag-icon')) return `Иконка перетаскивания карточки${cardContext}`;
    if (el.closest('.wec-remove-row-btn')) return `Кнопка удаления подхода${cardContext}`;
    if (el.closest('.btn-profile-reset')) return `Кнопка сброса профиля "${cleanedText}"`;
    if (el.closest('.header-profile-btn')) return 'Кнопка профиля атлета';

    if (el.tagName === 'BUTTON') return `Кнопка "${cleanedText || 'без названия'}"${cardContext}`;
    if (el.tagName === 'INPUT') return `Поле ввода [${el.name || el.className || 'input'}]${cardContext}`;
    if (el.tagName === 'A') return `Ссылка "${cleanedText}"`;

    if (!cleanedText && el.parentElement) {
      const parentText = (el.parentElement.innerText || '').trim().split('\n')[0];
      if (parentText) cleanedText = parentText.substring(0, 30);
    }

    const className = el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '';
    return `${el.tagName.toLowerCase()}${className} "${cleanedText || 'контейнер'}"${cardContext}`;
  }

  document.addEventListener('click', (e) => {
    // Ignore clicks inside our own diagnostic HUD
    if (e.target && e.target.closest('#pulseup-dev-hud, .eruda-container')) return;

    const targetDesc = describeElement(e.target);
    addLog('CLICK', `👆 Клик: ${targetDesc}`, `FPS: ${fps}`);
  }, { capture: true, passive: true });

  // ── 4. Screen & Modal Hooks ──
  const origSwitchScreen = window.switchScreen;
  window.switchScreen = function (screenId) {
    activeScreen = screenId;
    addLog('SCREEN', `📱 Переход на экран: ${screenId}`);
    if (typeof origSwitchScreen === 'function') {
      return origSwitchScreen.apply(this, arguments);
    }
  };

  // Monitor MutationObserver for Modals (with deduplication)
  const modalLastStateMap = new Map();
  const modalObserver = new MutationObserver((mutations) => {
    mutations.forEach((m) => {
      if (m.type === 'attributes' && m.attributeName === 'class') {
        const el = m.target;
        if (el.classList.contains('exercise-library-modal-overlay') || el.classList.contains('exercise-detail-modal-overlay') || el.classList.contains('full-month-calendar-modal-overlay') || el.classList.contains('history-modal-overlay') || el.classList.contains('presets-modal-overlay')) {
          const isOpen = el.classList.contains('open');
          const modalId = el.id || el.className.split(' ')[0] || 'modal';
          if (modalLastStateMap.get(modalId) !== isOpen) {
            modalLastStateMap.set(modalId, isOpen);
            addLog('MODAL', isOpen ? `🪟 Открыто окно: ${modalId}` : `🔒 Закрыто окно: ${modalId}`);
          }
        }
      }
    });
  });

  // ── 5. Diagnostic HUD & Floating Widget UI ──
  let hudEl = null;

  function createHudWidget() {
    if (document.getElementById('pulseup-dev-hud')) return;

    hudEl = document.createElement('div');
    hudEl.id = 'pulseup-dev-hud';
    hudEl.style.cssText = `
      position: absolute;
      bottom: 80px;
      right: 12px;
      z-index: 999999;
      background: rgba(15, 23, 42, 0.94);
      border: 1px solid rgba(184, 245, 38, 0.5);
      border-radius: 16px;
      padding: 6px 10px;
      display: flex;
      align-items: center;
      gap: 8px;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.85);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 11px;
      font-weight: 700;
      color: #FFFFFF;
      user-select: none;
      touch-action: none;
      cursor: move;
    `;

    hudEl.innerHTML = `
      <div id="hud-fps-badge" style="display: flex; align-items: center; gap: 4px; color: #B8F526; cursor: move;">
        <span style="width: 6px; height: 6px; border-radius: 50%; background: #B8F526; display: inline-block;"></span>
        <span id="hud-fps-text">60 FPS</span>
      </div>
      <span style="color: rgba(255,255,255,0.2);">|</span>
      <span id="hud-screen-text" style="color: #94A3B8; max-width: 70px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">home</span>
      <button id="hud-btn-copy-log" style="background: rgba(184, 245, 38, 0.18); border: 1px solid rgba(184, 245, 38, 0.5); border-radius: 8px; color: #B8F526; font-size: 10px; font-weight: 800; padding: 4px 7px; cursor: pointer;">📋 Лог</button>
      <button id="hud-btn-devtools" style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 8px; color: #FFF; font-size: 10px; font-weight: 800; padding: 4px 7px; cursor: pointer;">🛠️ Dev</button>
    `;

    const appContainer = document.getElementById('app') || document.body;
    appContainer.appendChild(hudEl);

    // Make HUD widget draggable
    makeHudDraggable(hudEl);

    // Event Listeners for HUD buttons
    document.getElementById('hud-btn-copy-log').addEventListener('click', (e) => {
      e.stopPropagation();
      exportAndCopyLog();
    });
    document.getElementById('hud-btn-devtools').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleErudaDevTools();
    });

    // Observe overlays
    document.querySelectorAll('.exercise-library-modal-overlay, .exercise-detail-modal-overlay').forEach(el => {
      modalObserver.observe(el, { attributes: true });
    });
  }

  function makeHudDraggable(el) {
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    function onStart(e) {
      if (e.target.tagName === 'BUTTON') return;
      isDragging = true;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const rect = el.getBoundingClientRect();
      const parentRect = (el.offsetParent || document.body).getBoundingClientRect();

      startX = clientX;
      startY = clientY;
      initialLeft = rect.left - parentRect.left;
      initialTop = rect.top - parentRect.top;

      el.style.bottom = 'auto';
      el.style.right = 'auto';
      el.style.left = `${initialLeft}px`;
      el.style.top = `${initialTop}px`;
    }

    function onMove(e) {
      if (!isDragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const dx = clientX - startX;
      const dy = clientY - startY;

      el.style.left = `${initialLeft + dx}px`;
      el.style.top = `${initialTop + dy}px`;
    }

    function onEnd() {
      isDragging = false;
    }

    el.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);

    el.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onEnd);
  }

  function updateHudDisplay() {
    const fpsText = document.getElementById('hud-fps-text');
    const fpsBadge = document.getElementById('hud-fps-badge');
    const screenText = document.getElementById('hud-screen-text');

    if (fpsText) {
      fpsText.textContent = `${fps} FPS`;
    }
    if (fpsBadge) {
      if (fps >= 50) {
        fpsBadge.style.color = '#B8F526';
      } else if (fps >= 35) {
        fpsBadge.style.color = '#FACC15';
      } else {
        fpsBadge.style.color = '#F87171';
      }
    }
    if (screenText) {
      screenText.textContent = activeScreen.replace('screen-', '');
    }
  }

  // ── 6. Log Formatter & Exporter ──
  function exportAndCopyLog() {
    const avgFps = fpsFrameCount > 0 ? Math.round(fpsSum / fpsFrameCount) : 60;
    const domNodes = document.querySelectorAll('*').length;
    const imgNodes = document.images.length;

    let report = `=== PULSEUP MOBILE DIAGNOSTIC REPORT ===\n`;
    report += `Дата: ${new Date().toLocaleString('ru')}\n`;
    report += `Экран: ${window.innerWidth}x${window.innerHeight} (${window.devicePixelRatio || 1}x DPR)\n`;
    report += `UserAgent: ${navigator.userAgent}\n`;
    report += `Метрики: Средний FPS: ${avgFps} | Мин FPS: ${minFps} | Макс FPS: ${maxFps} | Просадок <30 FPS: ${dropCount} | LongTasks (>50ms): ${longTaskCount} | DOM узлов: ${domNodes} | Изображений: ${imgNodes}\n`;
    report += `========================================\n\n`;
    report += `--- ХРОНОЛОГИЯ СОБЫТИЙ (${logs.length} зап.) ---\n`;

    logs.forEach(l => {
      report += `[${l.time}] [${l.type}] ${l.text} ${l.details ? '(' + l.details + ')' : ''}\n`;
    });

    report += `\n========================================\n`;

    // Copy to clipboard
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(report).then(() => {
        showToast('📋 Диагностический лог скопирован!');
      }).catch(() => {
        fallbackCopyText(report);
      });
    } else {
      fallbackCopyText(report);
    }
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('📋 Лог скопирован!');
    } catch (err) {
      alert('Скопируйте лог вручную:\n\n' + text.substring(0, 500) + '...');
    }
    document.body.removeChild(ta);
  }

  function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'global-toast-notification show';
    toast.textContent = msg;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #1E222A;
      border: 1.5px solid #B8F526;
      color: #FFFFFF;
      padding: 10px 18px;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 700;
      box-shadow: 0 10px 30px rgba(0,0,0,0.8), 0 0 18px rgba(184,245,38,0.3);
      z-index: 999999;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  // ── 7. Eruda Mobile DevTools Loader ──
  function toggleErudaDevTools() {
    if (isErudaLoaded && window.eruda) {
      if (window.eruda._isInit) {
        window.eruda.destroy();
        window.eruda._isInit = false;
        showToast('🛠️ DevTools скрыты');
      } else {
        window.eruda.init();
        window.eruda._isInit = true;
        window.eruda.show();
      }
      return;
    }

    showToast('⏳ Загрузка Eruda DevTools...');
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/eruda';
    script.onload = () => {
      if (window.eruda) {
        window.eruda.init({
          defaults: {
            displaySize: 50,
            transparency: 0.9,
            theme: 'Dark'
          }
        });
        window.eruda._isInit = true;
        window.eruda.show();
        isErudaLoaded = true;
        showToast('✅ DevTools готовы!');
      }
    };
    script.onerror = () => {
      alert('Не удалось загрузить Eruda (офлайн режим). Отчёт скопирован кнопкой [📋 Лог].');
    };
    document.head.appendChild(script);
  }

  // ── 8. Init ──
  document.addEventListener('DOMContentLoaded', () => {
    createHudWidget();
    addLog('INIT', '🚀 Приложение запущено. Мобильный диагност активен.');
  });

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    createHudWidget();
    addLog('INIT', '🚀 Мобильный диагност подключен.');
  }

})();
