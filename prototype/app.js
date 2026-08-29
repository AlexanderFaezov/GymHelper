// ==========================================================================
// PULSEUP FITNESS — COMPLETE APP CONTROLLER & ADMIN DATABASE MANAGEMENT
// ==========================================================================

let selectedDay = new Date().getDate();
let workoutTimer = null;
let workoutSeconds = 0;

function formatTimerTime(totalSec) {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = num => String(num).padStart(2, '0');
  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

function startWorkoutTimer() {
  if (workoutTimer) return;
  workoutTimer = setInterval(() => {
    workoutSeconds++;
    const timeDisplay = document.getElementById('live-session-time');
    if (timeDisplay) {
      timeDisplay.textContent = formatTimerTime(workoutSeconds);
    }
    const currentActiveScreen = document.querySelector('.screen.active');
    const screenId = currentActiveScreen ? currentActiveScreen.id : '';
    if (screenId && screenId !== 'screen-workout') {
      updateFloatingWorkoutBar(screenId);
    }
  }, 1000);
}

function stopWorkoutTimer() {
  if (workoutTimer) {
    clearInterval(workoutTimer);
    workoutTimer = null;
  }
}

function resetWorkoutTimer() {
  stopWorkoutTimer();
  workoutSeconds = 0;
  const timeDisplay = document.getElementById('live-session-time');
  if (timeDisplay) {
    timeDisplay.textContent = '00:00';
  }
}

let currentCategoryFilter = 'all';
let currentAdminCategoryFilter = 'all';
let currentSelectedExerciseForDetail = null;

// Weekly Overview Persistence & Tracking
let weeklyStats = {
  workouts: 4,
  totalMinutes: 225, // 3h 45m
  totalVolumeKg: 24850
};

function loadWeeklyStats() {
  try {
    const saved = localStorage.getItem('GYM_WEEKLY_STATS');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.workouts === 'number') {
        weeklyStats = parsed;
      }
    }
  } catch (e) { }
  renderWeeklyOverviewStats();
}

function saveWeeklyStats() {
  try {
    localStorage.setItem('GYM_WEEKLY_STATS', JSON.stringify(weeklyStats));
  } catch (e) { }
  renderWeeklyOverviewStats();
}

function renderWeeklyOverviewStats() {
  const workoutsEl = document.getElementById('home-weekly-workouts');
  const timeEl = document.getElementById('home-weekly-time');
  const volumeEl = document.getElementById('home-weekly-volume');
  const calsEl = document.getElementById('home-weekly-cals');

  if (workoutsEl) workoutsEl.textContent = weeklyStats.workouts;

  if (timeEl) {
    const hours = Math.floor(weeklyStats.totalMinutes / 60);
    const mins = weeklyStats.totalMinutes % 60;
    if (hours > 0) {
      timeEl.textContent = `${hours}ч ${mins}м`;
    } else {
      timeEl.textContent = `${mins}м`;
    }
  }

  if (volumeEl) {
    volumeEl.innerHTML = formatWorkoutVolume(weeklyStats.totalVolumeKg);
  }

  if (calsEl) {
    const estimatedWeeklyCals = weeklyStats.cals || 2450;
    calsEl.innerHTML = formatWorkoutCalories(estimatedWeeklyCals);
  }
}

// ── TOAST NOTIFICATION POPUP ──
function showToastNotification(message) {
  let toast = document.getElementById('global-toast-notification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast-notification';
    toast.className = 'global-toast-notification';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

// ── DATA RESET HANDLERS (PROFILE SCREEN) ──

// Option 1: Complete Full Reset (Zero Out Everything including Planned Workouts)
function resetAllDataFull() {
  if (!confirm('Вы уверены, что хотите полностью сбросить все данные? Вся статистика тоннажа, запланированные тренировки и история будут сброшены.')) {
    return;
  }

  // 1. Reset Weekly Stats to 0
  weeklyStats = {
    workouts: 0,
    totalMinutes: 0,
    totalVolumeKg: 0
  };
  saveWeeklyStats();

  // 2. Clear Planned Workouts Store & Calendar Events
  workoutDaysStore = {};
  if (typeof daysData !== 'undefined' && Array.isArray(daysData)) {
    daysData.forEach(d => { d.hasEvent = false; });
  }

  // 3. Clear LocalStorage
  try {
    localStorage.removeItem('GYM_WEEKLY_STATS');
    localStorage.removeItem('CUSTOM_GYM_EXERCISES');
    localStorage.removeItem('GYM_WORKOUT_STATE');
    localStorage.removeItem('GYM_WORKOUT_DAYS_STORE');
  } catch (e) { }

  // 4. Clear active workout card list
  const workoutList = document.getElementById('current-workout-exercises-list');
  if (workoutList) {
    workoutList.innerHTML = '';
  }
  if (typeof renderEmptyStateIfNoExercises === 'function') {
    renderEmptyStateIfNoExercises();
  }

  // 5. Re-render UI & Calendar
  if (typeof renderCalendarDays === 'function') {
    renderCalendarDays();
  }
  renderWeeklyOverviewStats();

  showToastNotification('🧹 Все данные и запланированные тренировки успешно очищены!');
}

// Option 2: Reset to Clean Demo / Test Data & Default Schedule
function resetDataWithDemoData() {
  if (!confirm('Восстановить демонстрационные данные тоннажа (4 тренировки, 24 850 кг) и сбросить расписание к стандарту?')) {
    return;
  }

  // 1. Reset Weekly Stats to Demo Data
  weeklyStats = {
    workouts: 4,
    totalMinutes: 225,
    totalVolumeKg: 24850
  };
  saveWeeklyStats();

  // 2. Reset Calendar Days to Default Demo Schedule
  workoutDaysStore = {};
  if (typeof daysData !== 'undefined' && Array.isArray(daysData)) {
    const demoEventDays = [17, 18, 20, 23, 25, 27];
    daysData.forEach(d => {
      d.hasEvent = demoEventDays.includes(d.day);
    });
  }

  // 3. Clear stored custom workout overrides
  try {
    localStorage.removeItem('GYM_WORKOUT_DAYS_STORE');
  } catch (e) { }

  // 4. Re-render UI & Calendar
  if (typeof renderCalendarDays === 'function') {
    renderCalendarDays();
  }
  if (typeof loadDayWorkoutState === 'function' && typeof selectedDay !== 'undefined') {
    loadDayWorkoutState(selectedDay);
  }
  renderWeeklyOverviewStats();

  showToastNotification('⚡ Запланированные тренировки и статистика сброшены к демо!');
}

// Initialize custom stored exercises from LocalStorage
function initDatabase() {
  try {
    const customData = localStorage.getItem('CUSTOM_GYM_EXERCISES');
    if (customData) {
      const parsed = JSON.parse(customData);
      if (Array.isArray(parsed) && window.ALL_EXERCISES) {
        // Prepend custom created exercises
        window.ALL_EXERCISES = [...parsed, ...window.ALL_EXERCISES];
      }
    }
  } catch (e) {
    console.error('Failed to load custom exercises:', e);
  }
  loadWeeklyStats();
}

function saveCustomExerciseToLocalStorage(newEx) {
  try {
    let customList = [];
    const existing = localStorage.getItem('CUSTOM_GYM_EXERCISES');
    if (existing) {
      customList = JSON.parse(existing);
    }
    customList.unshift(newEx);
    localStorage.setItem('CUSTOM_GYM_EXERCISES', JSON.stringify(customList));
  } catch (e) {
    console.error('Failed to save exercise to local storage:', e);
  }
}

function isWorkoutActive() {
  const list = document.getElementById('current-workout-exercises-list');
  const count = list ? list.querySelectorAll('.workout-exercise-card').length : 0;
  return count > 0 || workoutSeconds > 0;
}

function updateFloatingWorkoutBar(currentScreenId) {
  const bar = document.getElementById('active-workout-mini-bar');
  if (!bar) return;

  if (currentScreenId === 'screen-workout') {
    bar.classList.remove('visible');
    return;
  }

  if (isWorkoutActive()) {
    bar.classList.add('visible');
    const m = String(Math.floor(workoutSeconds / 60)).padStart(2, '0');
    const s = String(workoutSeconds % 60).padStart(2, '0');
    const timerEl = document.getElementById('mini-bar-timer');
    const subEl = document.getElementById('mini-bar-sub');
    if (timerEl) timerEl.textContent = `${m}:${s}`;

    const list = document.getElementById('current-workout-exercises-list');
    const exCount = list ? list.querySelectorAll('.workout-exercise-card').length : 0;
    const rows = document.querySelectorAll('.wec-set-row').length;
    if (subEl) {
      if (exCount > 0) {
        subEl.textContent = `${exCount} упр. • ${rows} подходов`;
      } else {
        subEl.textContent = 'Сессия запущена • Нажмите для возврата';
      }
    }
  } else {
    bar.classList.remove('visible');
  }
}

function switchScreen(screenId) {
  // Close any open top-level modal overlays when switching main tab screens
  document.querySelectorAll('.exercise-library-modal-overlay.open').forEach(modal => {
    modal.classList.remove('open');
  });

  // 1. Instant 60fps UI screen activation
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });

  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');

    // 🔄 Always reset scroll position to top when switching to a screen
    target.scrollTop = 0;
    target.querySelectorAll('.scroll-body').forEach(sb => {
      sb.scrollTop = 0;
    });
  }
  window.scrollTo(0, 0);

  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    if (btn.getAttribute('data-tab') === screenId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  if (typeof updateFloatingWorkoutBar === 'function') updateFloatingWorkoutBar(screenId);
  if (typeof updateMascotIconForScreen === 'function') updateMascotIconForScreen(screenId);

  // 2. Async deferred data rendering so screen transition starts instantly without jank
  requestAnimationFrame(() => {
    const fixedBar = document.getElementById('workout-fixed-bottom-bar');
    if (screenId === 'screen-workout') {
      if (typeof activateSilenceGracePeriod === 'function') activateSilenceGracePeriod();
      if (typeof renderCalendarDays === 'function') renderCalendarDays();
      if (typeof centerTodayCalendar === 'function') centerTodayCalendar(false);
      if (typeof renderEmptyStateIfNoExercises === 'function') renderEmptyStateIfNoExercises();
    } else {
      if (fixedBar) fixedBar.style.display = 'none';
      if (screenId === 'screen-admin') {
        if (typeof renderAdminExercisesList === 'function') renderAdminExercisesList();
      } else if (screenId === 'screen-profile') {
        if (typeof updateAdminSummaryStats === 'function') updateAdminSummaryStats();
      }
    }
  });
}



let mascotWorkoutMorphTimer = null;

function setMascotActiveIcon(targetIconId) {
  document.querySelectorAll('.mascot-icon').forEach(icon => icon.classList.remove('active'));
  const targetIcon = document.getElementById(targetIconId);
  if (targetIcon) {
    targetIcon.classList.add('active');
  }
}

function updateMascotIconForScreen(screenId) {
  if (mascotWorkoutMorphTimer) {
    clearTimeout(mascotWorkoutMorphTimer);
    mascotWorkoutMorphTimer = null;
  }

  if (isMascotTimerRunning) {
    return;
  }

  if (screenId === 'screen-workout') {
    setMascotActiveIcon('mascot-icon-home');
  } else if (screenId === 'screen-nutrition') {
    setMascotActiveIcon('mascot-icon-nutrition');
  } else if (screenId === 'screen-profile') {
    setMascotActiveIcon('mascot-icon-profile');
  } else {
    setMascotActiveIcon('mascot-icon-home');
  }
}

let lastTimerCancelTimestamp = 0;
let lastTimerStartTimestamp = 0;

function onGiantNeonActionClick() {
  // 1. If timer was just started less than 450ms ago by release gesture, ignore this click!
  if (Date.now() - lastTimerStartTimestamp < 450) {
    return;
  }

  // 2. If timer was just cancelled less than 450ms ago, ignore this click!
  if (Date.now() - lastTimerCancelTimestamp < 450) {
    return;
  }

  const currentActive = document.querySelector('.screen.active');
  const currentScreenId = currentActive ? currentActive.id : 'screen-home';

  // 3. If NOT on workout screen -> transition to workout screen FIRST! (Timer keeps running)
  if (currentScreenId !== 'screen-workout') {
    if (isMascotTimerRunning) {
      switchScreen('screen-workout');
      return;
    }

    const btn = document.querySelector('.giant-neon-action-btn');
    const app = document.getElementById('app');
    const workoutScreen = document.getElementById('screen-workout');
    if (!btn || !app || !workoutScreen) {
      switchScreen('screen-workout');
      return;
    }

    // Measure initial starting position from bottom dock button
    const appRect = app.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const startLeft = btnRect.left - appRect.left;
    const startTop = btnRect.top - appRect.top;

    // Pre-activate workout screen cleanly
    switchScreen('screen-workout');

    // Measure target coordinates of the "+" icon box inside "Добавить упражнение"
    const targetBox = document.querySelector('.btn-add-exercise-main .add-btn-icon-box');
    let destLeft = startLeft;
    let destTop = 265;
    let destWidth = 28;
    let destHeight = 28;

    if (targetBox) {
      const tRect = targetBox.getBoundingClientRect();
      destLeft = tRect.left - appRect.left;
      destTop = tRect.top - appRect.top;
      destWidth = tRect.width || 28;
      destHeight = tRect.height || 28;

      targetBox.style.opacity = '0';
      targetBox.style.transform = 'scale(0.4)';
      targetBox.style.transition = 'none';
    }

    // Create GPU Hardware-Accelerated Hero Flying Clone
    const hero = document.createElement('div');
    hero.className = 'flying-neon-hero-plus';
    hero.innerHTML = `
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#0E1107" stroke-width="3.2" stroke-linecap="round">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    `;

    hero.style.left = `${startLeft}px`;
    hero.style.top = `${startTop}px`;
    hero.style.width = `${btnRect.width}px`;
    hero.style.height = `${btnRect.height}px`;
    hero.style.borderRadius = '9999px';
    hero.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
    hero.style.willChange = 'transform, left, top, width, height, opacity';

    app.appendChild(hero);

    // Softly hide bottom dock button
    btn.style.opacity = '0';
    btn.style.transform = 'scale(0.7)';
    btn.style.transition = 'opacity 0.2s ease, transform 0.2s ease';

    // Launch trajectory directly into target box
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        hero.style.transition = 'left 0.38s cubic-bezier(0.05, 0.9, 0.1, 1), top 0.38s cubic-bezier(0.05, 0.9, 0.1, 1), width 0.38s cubic-bezier(0.05, 0.9, 0.1, 1), height 0.38s cubic-bezier(0.05, 0.9, 0.1, 1), transform 0.38s cubic-bezier(0.05, 0.9, 0.1, 1), border-radius 0.38s cubic-bezier(0.05, 0.9, 0.1, 1)';
        hero.style.left = `${destLeft}px`;
        hero.style.top = `${destTop}px`;
        hero.style.width = `${destWidth}px`;
        hero.style.height = `${destHeight}px`;
        hero.style.borderRadius = '10px';
        hero.style.transform = 'translate3d(0, 0, 0) rotate(360deg)';

        const heroSvg = hero.querySelector('svg');
        if (heroSvg) {
          heroSvg.style.transition = 'all 0.38s cubic-bezier(0.05, 0.9, 0.1, 1)';
          heroSvg.setAttribute('width', '16');
          heroSvg.setAttribute('height', '16');
        }
      });

      setTimeout(() => {
        if (targetBox) {
          targetBox.style.transition = 'opacity 0.18s ease, transform 0.18s cubic-bezier(0.05, 0.9, 0.1, 1)';
          targetBox.style.opacity = '1';
          targetBox.style.transform = 'scale(1)';
        }

        const targetBtn = document.querySelector('.btn-add-exercise-main');
        if (targetBtn) {
          targetBtn.classList.add('hero-impact-shake');
          setTimeout(() => targetBtn.classList.remove('hero-impact-shake'), 320);
        }

        if (targetBox) {
          triggerNeonSplash(targetBox);
        }

        hero.style.opacity = '0';

        setTimeout(() => {
          hero.remove();
        }, 150);

        setTimeout(() => {
          btn.style.opacity = '';
          btn.style.transform = '';
          btn.style.transition = '';
        }, 180);
      }, 360);
    });
    return;
  }

  // 4. If ON workout screen:
  if (isMascotTimerRunning) {
    // First click on workout screen stops running timer
    lastTimerCancelTimestamp = Date.now();
    stopMascotRestTimer();
    return;
  } else {
    // Next click on workout screen opens exercise library modal
    openExerciseLibraryModal();
    return;
  }
}

function triggerNeonSplash(targetEl) {
  if (!targetEl) return;
  const rect = targetEl.getBoundingClientRect();
  const app = document.getElementById('app');
  if (!app) return;
  const appRect = app.getBoundingClientRect();
  const centerX = rect.left - appRect.left + rect.width / 2;
  const centerY = rect.top - appRect.top + rect.height / 2;

  const heroSparkCount = _isTouchDevice ? 4 : 8;
  for (let i = 0; i < heroSparkCount; i++) {
    const spark = document.createElement('div');
    spark.className = 'hero-neon-splash-spark';
    const angle = (i * (360 / heroSparkCount)) * (Math.PI / 180);
    const dist = 18 + Math.random() * 12;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;

    spark.style.left = `${centerX}px`;
    spark.style.top = `${centerY}px`;
    spark.style.setProperty('--tx', `${tx}px`);
    spark.style.setProperty('--ty', `${ty}px`);

    app.appendChild(spark);
    setTimeout(() => spark.remove(), _isTouchDevice ? 350 : 450);
  }
}

function openTodayLiveWorkout() {
  saveCurrentDayWorkoutState(selectedDay);
  minOffset = -30;
  maxOffset = 30;
  generateDaysData();
  selectedOffset = 0;
  selectedDay = TODAY_DAY;

  if (typeof activateSilenceGracePeriod === 'function') activateSilenceGracePeriod();
  switchScreen('screen-workout');
  renderCalendarDays(true);
  loadDayWorkoutState(TODAY_DAY, 0);
}

// ── Universal Unit Formatters ──
function formatWorkoutTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) {
    return `${h}ч ${String(m).padStart(2, '0')}м`;
  } else {
    const mStr = String(m).padStart(2, '0');
    const sStr = String(s).padStart(2, '0');
    return `${mStr}:${sStr}`;
  }
}

function formatWorkoutVolume(volumeKg) {
  if (volumeKg >= 1000) {
    const tons = (volumeKg / 1000).toFixed(1).replace('.0', '');
    return `${tons} <span class="metric-unit">т</span>`;
  } else {
    return `${Math.round(volumeKg).toLocaleString('ru-RU')} <span class="metric-unit">кг</span>`;
  }
}

function formatWorkoutCalories(calories) {
  return `${Math.round(calories).toLocaleString('ru-RU')} <span class="metric-unit">ккал</span>`;
}

function startWorkoutTimer() {
  if (workoutTimer) return;
  const timeDisplay = document.getElementById('live-session-time');
  const miniTimer = document.getElementById('mini-bar-timer');

  workoutTimer = setInterval(() => {
    workoutSeconds++;
    const formattedTime = formatWorkoutTime(workoutSeconds);
    if (timeDisplay) timeDisplay.textContent = formattedTime;
    if (miniTimer) miniTimer.textContent = formattedTime;

    if (workoutSeconds % 3 === 0) {
      recalculateWorkoutStats();
    }
  }, 1000);
}

// ── Horizontal Calendar Strip Logic (Dynamic Real-Time) ──
const _dayNamesRu = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const _now = new Date();
const TODAY_DAY = _now.getDate();

let minOffset = -30;
let maxOffset = 30;
const daysData = [];

function generateDaysData() {
  daysData.length = 0;
  for (let offset = minOffset; offset <= maxOffset; offset++) {
    const d = new Date(_now);
    d.setDate(_now.getDate() + offset);
    daysData.push({
      day: d.getDate(),
      name: _dayNamesRu[d.getDay()],
      offset: offset,
      month: d.getMonth(),
      year: d.getFullYear(),
      hasEvent: false
    });
  }
}
generateDaysData();

let selectedOffset = 0;
selectedDay = TODAY_DAY;

let workoutDaysStore = {};
function loadSavedWorkoutDaysStore() {
  try {
    const raw = localStorage.getItem('GYM_WORKOUT_DAYS_STORE');
    if (raw) {
      workoutDaysStore = JSON.parse(raw) || {};
    }
  } catch (e) {
    workoutDaysStore = {};
  }
}
loadSavedWorkoutDaysStore();

function hasWorkoutOnDate(year, month, day) {
  const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  // 1. Active or planned workout in store
  const hasStore = (workoutDaysStore[dateKey] && workoutDaysStore[dateKey].length > 0) ||
    (year === _now.getFullYear() && month === _now.getMonth() && workoutDaysStore[day] && workoutDaysStore[day].length > 0);
  if (hasStore) return true;

  // 2. Completed workout in history
  if (typeof getWorkoutHistory === 'function') {
    const history = getWorkoutHistory();
    if (history && history.length > 0) {
      return history.some(item => {
        let d = null;
        if (item.timestamp) {
          d = new Date(item.timestamp);
        } else if (item.date) {
          d = parseRuDateString(item.date, item.timestamp);
        }
        if (!d || isNaN(d.getTime())) return false;
        return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
      });
    }
  }
  return false;
}


// ── CARDIO / RUNNING LOGIC HELPERS ──
function checkIfCardioExercise(name, foundEx = null) {
  if (foundEx) {
    if (foundEx.exerciseType === 'CARDIO') return true;
    if (foundEx.primary && (foundEx.primary.includes('cardio') || foundEx.primary.includes('full-body'))) {
      if (/бег|дорожк|спринт|вело|греб|эллип|скакалка|кардио|кросс/i.test(name)) return true;
    }
  }
  const n = (name || '').toLowerCase();
  return /бег|спринт|гребн|эллип|вело|скакалка|дорожк|кардио|кросс|тредмил|ходьба|интервал/i.test(n);
}

function parsePaceToDecimal(paceStr) {
  if (!paceStr) return 0;
  const str = String(paceStr).trim().replace(',', '.');
  if (str.includes(':')) {
    const parts = str.split(':');
    const m = parseFloat(parts[0]) || 0;
    const s = parseFloat(parts[1]) || 0;
    return m + (s / 60);
  }
  return parseFloat(str) || 0;
}

function formatDecimalPace(paceDecimal) {
  if (!paceDecimal || paceDecimal <= 0 || !isFinite(paceDecimal)) return '';
  let pMins = Math.floor(paceDecimal);
  let pSecs = Math.round((paceDecimal - pMins) * 60);
  if (pSecs >= 60) {
    pMins += 1;
    pSecs = 0;
  }
  return `${pMins}:${String(pSecs).padStart(2, '0')}`;
}

function calculatePaceText(distVal, minsVal) {
  const dist = parseFloat(distVal) || 0;
  const mins = parseFloat(minsVal) || 0;

  if (dist <= 0 || mins <= 0) return '—';

  const paceDecimal = mins / dist; // minutes per km
  return formatDecimalPace(paceDecimal);
}

function onCardioInputChange(inputEl, changedField) {
  const row = inputEl.closest('.wec-set-row');
  if (!row) return;

  const distEl = row.querySelector('.wec-input.distance');
  const minsEl = row.querySelector('.wec-input.minutes');
  const paceEl = row.querySelector('.wec-input.pace');

  let dist = parseFloat(distEl?.value) || 0;
  let mins = parseFloat(minsEl?.value) || 0;
  let paceDecimal = parsePaceToDecimal(paceEl?.value);

  if (changedField === 'dist') {
    if (paceDecimal > 0) {
      mins = dist * paceDecimal;
      if (minsEl) minsEl.value = Math.round(mins * 10) / 10;
    } else if (mins > 0 && dist > 0) {
      paceDecimal = mins / dist;
      if (paceEl) paceEl.value = formatDecimalPace(paceDecimal);
    }
  } else if (changedField === 'mins') {
    if (dist > 0) {
      paceDecimal = mins / dist;
      if (paceEl) paceEl.value = formatDecimalPace(paceDecimal);
    } else if (paceDecimal > 0 && mins > 0) {
      dist = mins / paceDecimal;
      if (distEl) distEl.value = Math.round(dist * 10) / 10;
    }
  } else if (changedField === 'pace') {
    if (dist > 0 && paceDecimal > 0) {
      mins = dist * paceDecimal;
      if (minsEl) minsEl.value = Math.round(mins * 10) / 10;
    } else if (mins > 0 && paceDecimal > 0) {
      dist = mins / paceDecimal;
      if (distEl) distEl.value = Math.round(dist * 10) / 10;
    }
  }
}

function getISOKeyForOffset(offset) {
  const d = new Date(_now);
  d.setDate(_now.getDate() + (typeof offset === 'number' ? offset : selectedOffset));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function saveCurrentDayWorkoutState(day, offset = selectedOffset) {
  const list = document.getElementById('current-workout-exercises-list');
  if (!list) return;

  const cards = list.querySelectorAll('.workout-exercise-card');
  const exercises = [];

  cards.forEach(card => {
    const name = card.querySelector('.wec-name')?.textContent || '';
    const meta = card.querySelector('.muscle-highlight')?.textContent || '';
    const sets = [];
    card.querySelectorAll('.wec-set-row').forEach(row => {
      const isCardioRow = row.classList.contains('cardio-row');
      const isDone = row.querySelector('.wec-check-circle')?.classList.contains('done') || false;

      if (isCardioRow) {
        const distance = row.querySelector('.wec-input.distance')?.value || '3.0';
        const minutes = row.querySelector('.wec-input.minutes')?.value || '15';
        const pace = row.querySelector('.wec-input.pace')?.value || '5:00';
        sets.push({ isCardio: true, distance, minutes, pace, isDone });
      } else {
        const weight = row.querySelector('.wec-input.weight')?.value || '60';
        const reps = row.querySelector('.wec-input.reps')?.value || '10';
        sets.push({ weight, reps, isDone });
      }
    });
    exercises.push({ name, meta, sets });
  });

  const dateKey = getISOKeyForOffset(offset);
  workoutDaysStore[dateKey] = exercises;
  if (typeof day === 'number') {
    workoutDaysStore[day] = exercises;
  }

  const dayObj = daysData.find(d => d.offset === offset);
  if (dayObj) {
    dayObj.hasEvent = exercises.length > 0;
  }

  try {
    localStorage.setItem('GYM_WORKOUT_DAYS_STORE', JSON.stringify(workoutDaysStore));
  } catch (e) { }
}

let saveWorkoutDebounceTimer = null;
function debouncedSaveCurrentDayWorkoutState(day, offset = selectedOffset) {
  if (saveWorkoutDebounceTimer) clearTimeout(saveWorkoutDebounceTimer);
  saveWorkoutDebounceTimer = setTimeout(() => {
    saveCurrentDayWorkoutState(day, offset);
  }, 250);
}

function loadDayWorkoutState(day, offset = selectedOffset) {
  const list = document.getElementById('current-workout-exercises-list');
  if (!list) return;
  list.innerHTML = '';

  const dateKey = getISOKeyForOffset(offset);
  const exercises = workoutDaysStore[dateKey] || [];
  if (exercises.length === 0) {
    renderEmptyStateIfNoExercises();
  } else {
    exercises.forEach(ex => {
      renderExerciseCardToDOM(ex.name, ex.meta, ex.sets);
    });
    if (typeof attachWorkoutDragAndDropListeners === 'function') {
      attachWorkoutDragAndDropListeners();
    }
  }

  recalculateWorkoutStats();
  updateWorkoutModeForDay(day, offset);
}

function updateWorkoutModeForDay(day, offset) {
  if (window.isHoldCompleted) return;
  if (typeof offset !== 'number') {
    offset = selectedOffset;
  }
  const isPast = (offset < 0);
  const isFuture = (offset > 0);
  const isToday = (offset === 0);

  const timeDisplay = document.getElementById('live-session-time');
  const bottomBar = document.getElementById('workout-fixed-bottom-bar');
  const holdBtn = document.getElementById('btn-hold-to-finish');
  const label = document.getElementById('hold-btn-label');
  const innerText = document.getElementById('hold-fill-inner-text');
  const list = document.getElementById('current-workout-exercises-list');
  const exCount = list ? list.querySelectorAll('.workout-exercise-card').length : 0;

  const dateKey = getISOKeyForOffset(offset);
  const isPlanned = workoutDaysStore[dateKey] !== undefined && workoutDaysStore[dateKey] !== null;

  if (isPast) {
    // Past day: stop live timer, display "Запись"
    if (workoutTimer) {
      clearInterval(workoutTimer);
      workoutTimer = null;
    }
    if (timeDisplay) timeDisplay.textContent = 'Запись';

    if (bottomBar) bottomBar.style.display = 'flex';
    if (holdBtn) {
      holdBtn.classList.add('today-finish-mode', 'past-mode');
      holdBtn.classList.remove('plan-mode', 'plan-saved');
      holdBtn.style.display = 'flex';
    }
    const pastText = 'Записать в историю';
    if (label) label.textContent = pastText;
    if (innerText) innerText.textContent = pastText;
  } else if (isFuture) {
    // Future day: stop live timer, display "План"
    if (workoutTimer) {
      clearInterval(workoutTimer);
      workoutTimer = null;
    }
    if (timeDisplay) timeDisplay.textContent = 'План';

    const planText = isPlanned ? 'Обновить план тренировки' : 'Запланировать тренировку';

    if (bottomBar) bottomBar.style.display = 'flex';
    if (holdBtn) {
      holdBtn.classList.add('plan-mode');
      holdBtn.classList.remove('today-finish-mode');
      if (isPlanned) holdBtn.classList.add('plan-saved');
      else holdBtn.classList.remove('plan-saved', 'past-mode');
      holdBtn.style.display = 'flex';
    }
    if (label) label.textContent = planText;
    if (innerText) innerText.textContent = planText;
  } else {
    // Today: active live timer ONLY when there is at least 1 exercise added!
    if (exCount > 0) {
      if (!workoutTimer) {
        startWorkoutTimer();
      }
    } else {
      resetWorkoutTimer();
    }
    if (bottomBar) bottomBar.style.display = 'flex';
    if (holdBtn) {
      holdBtn.classList.add('today-finish-mode');
      holdBtn.classList.remove('plan-mode', 'plan-saved', 'past-mode');
      holdBtn.style.display = 'flex';
    }
    const finishText = 'Закончить тренировку';
    if (label) label.textContent = finishText;
    if (innerText) innerText.textContent = finishText;
  }
  updateActiveExerciseFocus();
}

function renderCalendarDays(autoCenter = false) {
  const container = document.getElementById('calendar-days-strip');
  if (!container) return;

  const monthDisplay = document.getElementById('calendar-month-display');
  if (monthDisplay) {
    const _monthsRu = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    monthDisplay.innerHTML = `
      ${_monthsRu[_now.getMonth()]} ${_now.getFullYear()}
      <svg class="month-chevron-icon" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    `;
  }

  const isInitialRender = (container.children.length === 0);
  const savedScrollLeft = container.scrollLeft;

  container.innerHTML = '';

  daysData.forEach(item => {
    const isPast = (item.offset < 0);
    const isToday = (item.offset === 0);
    const isFuture = (item.offset > 0);
    const isSelected = (item.offset === selectedOffset);

    const showDot = item.hasEvent || hasWorkoutOnDate(item.year, item.month, item.day);

    const el = document.createElement('div');
    el.className = `cal-day-item ${isSelected ? 'active' : ''} ${isToday ? 'is-today' : ''} ${isPast ? 'is-past' : ''} ${isFuture ? 'is-future' : ''}`;
    el.dataset.month = item.month;
    el.dataset.year = item.year;
    el.dataset.offset = item.offset;
    el.onclick = () => selectCalendarDay(item);

    el.innerHTML = `
      <span class="cal-day-name">${item.name}</span>
      <div class="cal-day-number-circle">
        ${item.day}
        ${showDot ? '<div class="cal-dot"></div>' : ''}
      </div>
    `;
    container.appendChild(el);
  });

  initCalendarDragScroll();
  initCalendarInfiniteScroll();

  if (isInitialRender || autoCenter) {
    centerTodayCalendar();
  } else if (savedScrollLeft) {
    container.scrollLeft = savedScrollLeft;
    updateVisibleMonthTitle();
  }
}

let isCalendarCentered = false;

function initCalendarInfiniteScroll() {
  const container = document.getElementById('calendar-days-strip');
  if (!container || container.dataset.infiniteScrollInit) return;
  container.dataset.infiniteScrollInit = 'true';

  let isExpanding = false;
  container.addEventListener('scroll', () => {
    updateVisibleMonthTitle();
    if (!isCalendarCentered || isExpanding) return;

    if (container.scrollLeft < 60) {
      isExpanding = true;
      const oldScrollWidth = container.scrollWidth;
      const oldScrollLeft = container.scrollLeft;

      minOffset -= 15;
      generateDaysData();
      renderCalendarDays(false);

      const newScrollWidth = container.scrollWidth;
      container.scrollLeft = oldScrollLeft + (newScrollWidth - oldScrollWidth);
      setTimeout(() => { isExpanding = false; }, 100);
    } else if (container.scrollWidth - container.scrollLeft - container.clientWidth < 60) {
      isExpanding = true;
      const oldScrollLeft = container.scrollLeft;

      maxOffset += 15;
      generateDaysData();
      renderCalendarDays(false);

      container.scrollLeft = oldScrollLeft;
      setTimeout(() => { isExpanding = false; }, 100);
    }
  });
}

function updateVisibleMonthTitle() {
  const container = document.getElementById('calendar-days-strip');
  const monthDisplay = document.getElementById('calendar-month-display');
  if (!container || !monthDisplay) return;

  const containerRect = container.getBoundingClientRect();
  const containerCenter = containerRect.left + containerRect.width / 2;
  const items = container.querySelectorAll('.cal-day-item');
  let closestItem = null;
  let minDistance = Infinity;

  items.forEach(el => {
    const rect = el.getBoundingClientRect();
    const itemCenter = rect.left + rect.width / 2;
    const distance = Math.abs(itemCenter - containerCenter);
    if (distance < minDistance) {
      minDistance = distance;
      closestItem = el;
    }
  });

  if (closestItem && closestItem.dataset.month !== undefined) {
    const m = parseInt(closestItem.dataset.month, 10);
    const y = parseInt(closestItem.dataset.year, 10);
    const _monthsRu = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    monthDisplay.innerHTML = `
      ${_monthsRu[m]} ${y}
      <svg class="month-chevron-icon" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    `;
  }
}

// ── Full Month Calendar Modal Logic ──
let fullCalCurrentDate = new Date();
let isNavigatingMonth = false;

function openFullMonthCalendarModal() {
  const activeDate = new Date(_now);
  if (typeof selectedOffset === 'number') {
    activeDate.setDate(_now.getDate() + selectedOffset);
  }
  fullCalCurrentDate = new Date(activeDate.getFullYear(), activeDate.getMonth(), 1);
  renderFullMonthGrid();
  const modal = document.getElementById('full-month-calendar-modal');
  if (modal) modal.classList.add('open');
}

function closeFullMonthCalendarModal() {
  const modal = document.getElementById('full-month-calendar-modal');
  if (modal) modal.classList.remove('open');
}

function buildMonthGridDOM(gridEl, dateObj) {
  gridEl.innerHTML = '';
  const year = dateObj.getFullYear();
  const month = dateObj.getMonth();

  const firstDayObj = new Date(year, month, 1);
  let startDayOfWeek = firstDayObj.getDay() - 1;
  if (startDayOfWeek < 0) startDayOfWeek = 6;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // 1. Trailing days
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const prevDayNum = daysInPrevMonth - i;
    const cell = document.createElement('div');
    cell.className = 'full-cal-day-cell other-month';
    cell.textContent = prevDayNum;
    gridEl.appendChild(cell);
  }

  // 2. Current month days
  const todayDateObj = new Date(_now.getFullYear(), _now.getMonth(), _now.getDate());
  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const targetDate = new Date(year, month, dayNum);
    const diffTime = targetDate.getTime() - todayDateObj.getTime();
    const offset = Math.round(diffTime / (1000 * 3600 * 24));

    const isToday = (offset === 0);
    const isSelected = (offset === selectedOffset);

    const hasWorkout = hasWorkoutOnDate(year, month, dayNum);

    const cell = document.createElement('div');
    cell.className = `full-cal-day-cell ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`;
    cell.innerHTML = `
      <span>${dayNum}</span>
      ${hasWorkout ? '<div class="full-cal-day-dot"></div>' : ''}
    `;

    cell.onclick = () => selectDayFromFullMonthModal(targetDate, dayNum, offset);
    gridEl.appendChild(cell);
  }

  // 3. Next month leading days (always 42 cells total)
  const totalRendered = startDayOfWeek + daysInMonth;
  const remainingCells = 42 - totalRendered;
  for (let i = 1; i <= remainingCells; i++) {
    const cell = document.createElement('div');
    cell.className = 'full-cal-day-cell other-month';
    cell.textContent = i;
    gridEl.appendChild(cell);
  }
}

function renderFullMonthGrid() {
  const track = document.getElementById('full-cal-slides-track');
  const title = document.getElementById('full-cal-month-title');
  if (!track || !title) return;

  const _monthsRu = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  title.textContent = `${_monthsRu[fullCalCurrentDate.getMonth()]} ${fullCalCurrentDate.getFullYear()}`;

  track.innerHTML = '';
  track.style.transition = 'none';
  track.style.transform = 'translateX(-33.33333%)';

  // 1. Previous Month Grid
  const prevDate = new Date(fullCalCurrentDate.getFullYear(), fullCalCurrentDate.getMonth() - 1, 1);
  const prevGrid = document.createElement('div');
  prevGrid.className = 'full-cal-days-grid';
  buildMonthGridDOM(prevGrid, prevDate);
  track.appendChild(prevGrid);

  // 2. Current Month Grid
  const currGrid = document.createElement('div');
  currGrid.className = 'full-cal-days-grid';
  currGrid.id = 'full-cal-days-grid-current';
  buildMonthGridDOM(currGrid, fullCalCurrentDate);
  track.appendChild(currGrid);

  // 3. Next Month Grid
  const nextDate = new Date(fullCalCurrentDate.getFullYear(), fullCalCurrentDate.getMonth() + 1, 1);
  const nextGrid = document.createElement('div');
  nextGrid.className = 'full-cal-days-grid';
  buildMonthGridDOM(nextGrid, nextDate);
  track.appendChild(nextGrid);

  initFullCalGestureSwipe();
}

function navigateFullMonthModal(direction) {
  if (isNavigatingMonth) return;
  isNavigatingMonth = true;

  const track = document.getElementById('full-cal-slides-track');
  if (!track) {
    fullCalCurrentDate.setMonth(fullCalCurrentDate.getMonth() + direction);
    renderFullMonthGrid();
    isNavigatingMonth = false;
    return;
  }

  const targetPercentage = direction > 0 ? -66.66666 : 0;
  track.style.transition = 'transform 0.32s cubic-bezier(0.2, 1, 0.35, 1)';
  track.style.transform = `translateX(${targetPercentage}%)`;

  setTimeout(() => {
    fullCalCurrentDate.setMonth(fullCalCurrentDate.getMonth() + direction);
    renderFullMonthGrid();
    isNavigatingMonth = false;
  }, 320);
}

function initFullCalGestureSwipe() {
  const viewport = document.getElementById('full-cal-carousel-viewport');
  const track = document.getElementById('full-cal-slides-track');
  if (!viewport || !track) return;

  if (viewport.dataset.swipeInit === 'true') return;
  viewport.dataset.swipeInit = 'true';

  let startX = 0;
  let startY = 0;
  let currentDx = 0;
  let startTime = 0;
  let isDragging = false;
  let isHorizontal = null;

  function onTouchStart(e) {
    if (isNavigatingMonth) return;
    const pointer = e.touches ? e.touches[0] : e;
    startX = pointer.clientX;
    startY = pointer.clientY;
    startTime = performance.now();
    currentDx = 0;
    isDragging = true;
    isHorizontal = null;
    track.style.transition = 'none';
  }

  function updateMonthTitleForDragOffset(dx, viewportWidth) {
    const title = document.getElementById('full-cal-month-title');
    if (!title) return;

    const _monthsRu = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    let previewDate = new Date(fullCalCurrentDate);

    if (dx < -(viewportWidth * 0.45)) {
      previewDate.setMonth(previewDate.getMonth() + 1);
    } else if (dx > (viewportWidth * 0.45)) {
      previewDate.setMonth(previewDate.getMonth() - 1);
    }

    const expectedText = `${_monthsRu[previewDate.getMonth()]} ${previewDate.getFullYear()}`;
    if (title.textContent !== expectedText) {
      title.textContent = expectedText;
    }
  }

  function onTouchMove(e) {
    if (!isDragging || isNavigatingMonth) return;
    const pointer = e.touches ? e.touches[0] : e;
    const dx = pointer.clientX - startX;
    const dy = pointer.clientY - startY;

    if (isHorizontal === null) {
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        isHorizontal = Math.abs(dx) > Math.abs(dy);
      }
    }

    if (!isHorizontal) return;

    if (e.cancelable && e.touches) e.preventDefault();

    const viewportWidth = viewport.offsetWidth || 340;

    // Clamp drag to maximum 1 month width (-viewportWidth to +viewportWidth) to prevent empty space
    let clampedDx = dx;
    if (clampedDx < -viewportWidth) {
      clampedDx = -viewportWidth + (clampedDx + viewportWidth) * 0.15;
    } else if (clampedDx > viewportWidth) {
      clampedDx = viewportWidth + (clampedDx - viewportWidth) * 0.15;
    }

    currentDx = clampedDx;
    // 1-to-1 continuous liquid drag relative to center (-33.33333%)
    const offsetPercentage = (clampedDx / viewportWidth) * 33.33333;
    const newPercentage = -33.33333 + offsetPercentage;
    track.style.transform = `translateX(${newPercentage}%)`;

    // Dynamic real-time month & year title update based on drag position
    updateMonthTitleForDragOffset(clampedDx, viewportWidth);
  }

  function onTouchEnd(e) {
    if (!isDragging) return;
    isDragging = false;
    if (isNavigatingMonth) return;

    const viewportWidth = viewport.offsetWidth || 340;
    const elapsed = performance.now() - startTime;
    const velocity = Math.abs(currentDx) / Math.max(1, elapsed); // px/ms

    // Swipe threshold: 22% of viewport width or fast flick (> 0.3 px/ms)
    if (currentDx < -(viewportWidth * 0.22) || (currentDx < -30 && velocity > 0.3)) {
      navigateFullMonthModal(1);
    } else if (currentDx > (viewportWidth * 0.22) || (currentDx > 30 && velocity > 0.3)) {
      navigateFullMonthModal(-1);
    } else {
      // Spring back to centered position smoothly
      track.style.transition = 'transform 0.28s cubic-bezier(0.2, 1, 0.35, 1)';
      track.style.transform = 'translateX(-33.33333%)';

      // Reset month title back to current month
      const title = document.getElementById('full-cal-month-title');
      if (title) {
        const _monthsRu = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
        title.textContent = `${_monthsRu[fullCalCurrentDate.getMonth()]} ${fullCalCurrentDate.getFullYear()}`;
      }
    }
  }

  viewport.addEventListener('touchstart', onTouchStart, { passive: true });
  viewport.addEventListener('touchmove', onTouchMove, { passive: false });
  viewport.addEventListener('touchend', onTouchEnd, { passive: true });
  viewport.addEventListener('touchcancel', onTouchEnd, { passive: true });

  // Mouse Drag Events
  let isMouseDown = false;
  viewport.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    isMouseDown = true;
    onTouchStart(e);
  });
  window.addEventListener('mousemove', (e) => {
    if (!isMouseDown) return;
    onTouchMove(e);
  });
  window.addEventListener('mouseup', (e) => {
    if (!isMouseDown) return;
    isMouseDown = false;
    onTouchEnd(e);
  });

  // Mouse Wheel / Trackpad Horizontal Gesture
  let wheelTimeout = null;
  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (wheelTimeout || isNavigatingMonth) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) > 15) {
      if (delta > 0) {
        navigateFullMonthModal(1);
      } else {
        navigateFullMonthModal(-1);
      }
      wheelTimeout = setTimeout(() => { wheelTimeout = null; }, 340);
    }
  }, { passive: false });
}

function selectDayFromFullMonthModal(targetDate, dayNum, offset) {
  closeFullMonthCalendarModal();

  const prevOffset = selectedOffset;

  if (offset < minOffset) minOffset = offset - 10;
  if (offset > maxOffset) maxOffset = offset + 10;
  generateDaysData();

  selectedOffset = offset;
  selectedDay = dayNum;

  switchScreen('screen-workout');

  // Smart centering animation speed:
  // If distance > 5 days -> instant jump (smooth = false)
  // If distance <= 5 days -> smooth scroll (smooth = true)
  const isFar = Math.abs(offset - prevOffset) > 5;
  renderCalendarDays(!isFar);
  loadDayWorkoutState(dayNum, offset);
}

function initCalendarDragScroll() {
  const container = document.getElementById('calendar-days-strip');
  if (!container || container.dataset.dragScrollInit) return;
  container.dataset.dragScrollInit = 'true';

  let isDown = false;
  let startX;
  let scrollLeft;

  container.addEventListener('mousedown', (e) => {
    isDown = true;
    container.classList.add('is-dragging');
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });

  container.addEventListener('mouseleave', () => {
    isDown = false;
    container.classList.remove('is-dragging');
  });

  container.addEventListener('mouseup', () => {
    isDown = false;
    container.classList.remove('is-dragging');
  });

  container.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5;
    container.scrollLeft = scrollLeft - walk;
  });
}

function centerTodayCalendar(smooth = true) {
  isCalendarCentered = false;
  let attempts = 0;
  const doCenter = () => {
    const container = document.getElementById('calendar-days-strip');
    if (!container) return;

    // If container is hidden (clientWidth === 0), retry when layout is visible
    if (container.clientWidth === 0 && attempts < 10) {
      attempts++;
      setTimeout(doCenter, 20);
      return;
    }

    const targetEl = container.querySelector('.cal-day-item.active') || container.querySelector('.cal-day-item.is-today');
    if (targetEl) {
      const containerWidth = container.clientWidth;
      const elLeft = targetEl.offsetLeft;
      const elWidth = targetEl.offsetWidth;
      const targetScroll = elLeft - (containerWidth / 2) + (elWidth / 2);

      const distance = Math.abs(container.scrollLeft - targetScroll);
      // Use smooth scroll only if distance < 500px (~6 days). If further, jump instantly to avoid long animation!
      const useSmooth = smooth && (distance < 500);

      container.scrollTo({
        left: Math.max(0, targetScroll),
        behavior: useSmooth ? 'smooth' : 'auto'
      });
      updateVisibleMonthTitle();
      setTimeout(() => {
        isCalendarCentered = true;
        updateVisibleMonthTitle();
      }, 150);
    }
  };

  requestAnimationFrame(doCenter);
  setTimeout(doCenter, 40);
}

function selectCalendarDay(item, name) {
  let targetItem = item;
  if (typeof item === 'number') {
    targetItem = daysData.find(d => d.day === item && Math.abs(d.offset - selectedOffset) < 15) ||
                 daysData.find(d => d.day === item && d.offset >= 0) ||
                 daysData.find(d => d.day === item) ||
                 { day: item, offset: item - TODAY_DAY, name: name || '' };
  }

  saveCurrentDayWorkoutState(selectedDay, selectedOffset);

  selectedOffset = targetItem.offset;
  selectedDay = targetItem.day;

  renderCalendarDays();
  loadDayWorkoutState(selectedDay, selectedOffset);
}

// ── Exercise Metadata Dictionaries ──
const equipmentLabels = {
  BARBELL: 'Штанга',
  DUMBBELL: 'Гантели',
  CABLE: 'Блочный тренажёр',
  MACHINE: 'Тренажёр',
  SMITH_MACHINE: 'Тренажёр Смита',
  BODYWEIGHT: 'Свой вес',
  KETTLEBELL: 'Гиря',
  BANDS: 'Резина',
  PLATE: 'Диск / Блин'
};

const equipmentIcons = {
  BARBELL: '🏋️',
  DUMBBELL: '🔩',
  CABLE: '⚡',
  MACHINE: '⚙️',
  SMITH_MACHINE: '🏗️',
  BODYWEIGHT: '🦾',
  KETTLEBELL: '🔔',
  BANDS: '🎗️',
  PLATE: '💿'
};

const muscleLabels = {
  'tibialis': 'Передняя большеберцовая мышца',
  'neck': 'Мышцы шеи',
  'full-body': 'Все тело',

  // Грудные мышцы
  'chest': 'Большая грудная мышца',
  'chest-upper': 'Большая грудная (ключичная часть)',
  'chest-lower': 'Большая грудная (грудинно-реберная)',
  'pectoralis-minor': 'Малая грудная мышца',
  'serratus': 'Передняя зубчатая мышца',

  // Спина
  'lats': 'Широчайшая мышца спины',
  'upper-back': 'Верхняя часть спины / Трапеции',
  'middle-back': 'Средняя часть спины',
  'lower-back': 'Разгибатели позвоночника (поясница)',
  'trapezius-upper': 'Верхняя трапециевидная',
  'trapezius-middle': 'Средняя трапециевидная',
  'trapezius-lower': 'Нижняя трапециевидная',
  'rhomboids': 'Ромбовидные мышцы',
  'teres-major': 'Большая круглая мышца',
  'teres-minor': 'Малая круглая мышца',
  'infraspinatus': 'Подостная мышца',
  'supraspinatus': 'Надостная мышца',

  // Плечи / Дельты
  'front-delts': 'Передняя дельтовидная мышца',
  'side-delts': 'Средняя (латеральная) дельта',
  'rear-delts': 'Задняя дельтовидная мышца',

  // Руки
  'biceps': 'Двуглавая мышца плеча (бицепс)',
  'brachialis': 'Плечевая мышца (брахиалис)',
  'brachioradialis': 'Плечелучевая мышца',
  'triceps': 'Трёхглавая мышца плеча (трицепс)',
  'triceps-long': 'Длинная головка трицепса',
  'forearms': 'Мышцы предплечья',

  // Ноги и ягодицы
  'quads': 'Четырёхглавая мышца бедра (квадрицепс)',
  'rectus-femoris': 'Прямая мышца бедра',
  'hamstrings': 'Двуглавая мышца бедра (бицепс бедра)',
  'glutes': 'Большая ягодичная мышца',
  'gluteus-medius': 'Средняя ягодичная мышца',
  'adductor-magnus': 'Большая приводящая мышца',
  'calves': 'Икроножная мышца',
  'soleus': 'Камбаловидная мышца',

  // Пресс и кор
  'abs': 'Прямая мышца живота (пресс)',
  'obliques': 'Косые мышцы живота',
  'transverse-abdominis': 'Поперечная мышца живота'
};

const muscleAnatomySvgs = {
  chest: `<svg viewBox="0 0 120 120" width="80" height="80"><path d="M30 45 C45 35 75 35 90 45 C85 65 65 75 60 75 C55 75 35 65 30 45 Z" fill="#B8F526" opacity="0.9"/><circle cx="45" cy="52" r="3" fill="#0F1115"/><circle cx="75" cy="52" r="3" fill="#0F1115"/><path d="M60 45 L60 70" stroke="#0F1115" stroke-width="2"/></svg>`,
  lats: `<svg viewBox="0 0 120 120" width="80" height="80"><path d="M35 35 C20 50 30 85 60 95 C90 85 100 50 85 35 C75 50 45 50 35 35 Z" fill="#B8F526" opacity="0.9"/><path d="M60 35 L60 90" stroke="#0F1115" stroke-width="2"/></svg>`,
  quads: `<svg viewBox="0 0 120 120" width="80" height="80"><rect x="35" y="30" width="22" height="60" rx="10" fill="#B8F526" opacity="0.9"/><rect x="63" y="30" width="22" height="60" rx="10" fill="#B8F526" opacity="0.9"/></svg>`,
  'front-delts': `<svg viewBox="0 0 120 120" width="80" height="80"><circle cx="35" cy="45" r="14" fill="#B8F526" opacity="0.9"/><circle cx="85" cy="45" r="14" fill="#B8F526" opacity="0.9"/><path d="M48 48 C55 40 65 40 72 48" stroke="#FFFFFF" stroke-width="2" fill="none"/></svg>`,
  biceps: `<svg viewBox="0 0 120 120" width="80" height="80"><ellipse cx="40" cy="55" rx="12" ry="22" fill="#B8F526" opacity="0.9" transform="rotate(-15 40 55)"/><ellipse cx="80" cy="55" rx="12" ry="22" fill="#B8F526" opacity="0.9" transform="rotate(15 80 55)"/></svg>`,
  triceps: `<svg viewBox="0 0 120 120" width="80" height="80"><ellipse cx="40" cy="55" rx="12" ry="24" fill="#B8F526" opacity="0.9" transform="rotate(15 40 55)"/><ellipse cx="80" cy="55" rx="12" ry="24" fill="#B8F526" opacity="0.9" transform="rotate(-15 80 55)"/></svg>`,
  abs: `<svg viewBox="0 0 120 120" width="80" height="80"><rect x="42" y="30" width="16" height="14" rx="3" fill="#B8F526"/><rect x="62" y="30" width="16" height="14" rx="3" fill="#B8F526"/><rect x="42" y="48" width="16" height="14" rx="3" fill="#B8F526"/><rect x="62" y="48" width="16" height="14" rx="3" fill="#B8F526"/><rect x="42" y="66" width="16" height="14" rx="3" fill="#B8F526"/><rect x="62" y="66" width="16" height="14" rx="3" fill="#B8F526"/></svg>`
};

// ── Category Group Mapping for Smart Filtering ──
const categoryGroups = {
  'chest': ['chest'],
  'lats': ['lats', 'upper-back', 'middle-back', 'lower-back'],
  'quads': ['quads', 'hamstrings', 'glutes', 'calves'],
  'front-delts': ['front-delts', 'side-delts', 'rear-delts'],
  'biceps': ['biceps', 'forearms'],
  'triceps': ['triceps'],
  'abs': ['abs', 'obliques']
};

function getCategoryMatchScore(ex, categoryFilter) {
  if (categoryFilter === 'all') return 100;

  const targetMuscles = categoryGroups[categoryFilter] || [categoryFilter];
  const primaryList = ex.primary || [];
  const secondaryList = ex.secondary || [];

  const isPrimary = primaryList.some(m => targetMuscles.includes(m));
  if (isPrimary) {
    // Primary target: pure isolation exercises with fewer secondaries score higher
    return 100 - (secondaryList.length * 2);
  }

  const isSecondary = secondaryList.some(m => targetMuscles.includes(m));
  if (isSecondary) {
    return 10;
  }

  return 0; // Not related
}

// ── Thumbnail Canvas Pipeline (128x128) ──
const _exerciseThumbCache = new Map();
function getExerciseThumbnailUrl(src, targetSize = 128) {
  if (!src) return '';
  if (typeof src === 'string' && (src.includes('data:image/svg+xml') || src.endsWith('.svg'))) {
    return src;
  }
  const cacheKey = `${src}_${targetSize}`;
  if (_exerciseThumbCache.has(cacheKey)) {
    return _exerciseThumbCache.get(cacheKey);
  }

  // Set initial fallback while image scales in background
  _exerciseThumbCache.set(cacheKey, src);

  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'medium';
          ctx.drawImage(img, 0, 0, targetSize, targetSize);
          const thumbUrl = canvas.toDataURL('image/jpeg', 0.82);
          _exerciseThumbCache.set(cacheKey, thumbUrl);
        }
      } catch (e) {}
    };
    img.src = src;
  } catch (e) {}

  return src;
}

// ── Exercise Library Renderer with Virtual Scroll DOM Recycling Pool ──
let currentVirtualMatchedList = [];
const VIRTUAL_ITEM_HEIGHT = 92; // 82px item + 10px gap
const VIRTUAL_POOL_SIZE = 28; // Fixed DOM Recycling Pool
let virtualDomPool = [];
let isVirtualScrollAttached = false;
let lastRenderedStartIndex = -1;
let lastRenderedEndIndex = -1;
let lastRenderedMatchedList = null;

function updateVirtualLibraryScroll(forceRebuild = false) {
  const container = document.getElementById('library-exercises-list');
  if (!container || !currentVirtualMatchedList) return;

  const phantom = container.querySelector('.virtual-scroll-phantom');
  const viewport = container.querySelector('.virtual-scroll-viewport');
  if (!phantom || !viewport) return;

  const scrollTop = container.scrollTop;
  const containerHeight = container.clientHeight || 600;
  const totalItems = currentVirtualMatchedList.length;

  phantom.style.height = `${totalItems * VIRTUAL_ITEM_HEIGHT}px`;

  const startIndex = Math.max(0, Math.floor(scrollTop / VIRTUAL_ITEM_HEIGHT) - 2);
  const endIndex = Math.min(totalItems, Math.ceil((scrollTop + containerHeight) / VIRTUAL_ITEM_HEIGHT) + 2);

  if (!forceRebuild &&
      startIndex === lastRenderedStartIndex &&
      endIndex === lastRenderedEndIndex &&
      currentVirtualMatchedList === lastRenderedMatchedList) {
    return;
  }

  lastRenderedStartIndex = startIndex;
  lastRenderedEndIndex = endIndex;
  lastRenderedMatchedList = currentVirtualMatchedList;

  // Build / Ensure DOM Recycling Pool inside viewport (28 fixed elements maximum)
  if (virtualDomPool.length !== VIRTUAL_POOL_SIZE || !viewport.firstElementChild) {
    viewport.innerHTML = '';
    virtualDomPool = [];
    for (let k = 0; k < VIRTUAL_POOL_SIZE; k++) {
      const itemEl = document.createElement('div');
      itemEl.className = 'lib-exercise-item';
      itemEl.style.cssText = `position: absolute; left: 0; right: 0; height: 82px; top: 0; display: none; box-sizing: border-box;`;
      itemEl.innerHTML = `
        <div class="lib-item-thumb-box"></div>
        <div class="lib-item-info">
          <span class="lib-item-name"></span>
          <div class="lib-item-meta"></div>
        </div>
        <div class="lib-item-chevron">›</div>
      `;
      viewport.appendChild(itemEl);
      virtualDomPool.push(itemEl);
    }
  }

  // Bind active row data onto recycled DOM nodes
  for (let k = 0; k < VIRTUAL_POOL_SIZE; k++) {
    const poolNode = virtualDomPool[k];
    const itemIndex = startIndex + k;

    if (itemIndex < endIndex && itemIndex < totalItems) {
      const { ex, isPrimary } = currentVirtualMatchedList[itemIndex];
      const icon = equipmentIcons[ex.equipment] || '🏋️';
      const equipName = equipmentLabels[ex.equipment] || (ex.equipment && ex.equipment !== 'NONE' ? ex.equipment : '');
      const firstMuscleKey = (ex.primary && ex.primary.length > 0) ? ex.primary[0] : null;
      const primaryNames = firstMuscleKey ? (muscleLabels[firstMuscleKey] || firstMuscleKey) : 'Все тело';

      // 128x128 Thumbnail pipeline
      const thumbUrl = ex.image ? getExerciseThumbnailUrl(ex.image, 128) : null;
      const thumbBox = poolNode.querySelector('.lib-item-thumb-box');
      if (thumbBox) {
        thumbBox.innerHTML = thumbUrl
          ? `<img src="${thumbUrl}" alt="${ex.name}" class="lib-item-thumb-img" width="44" height="44" loading="lazy" decoding="async" onerror="this.onerror=null; this.parentNode.innerHTML='<span class=\\'lib-item-fallback-icon\\'>${icon}</span>';">`
          : `<span class="lib-item-fallback-icon">${icon}</span>`;
      }

      poolNode.className = `lib-exercise-item ${isPrimary ? 'primary-match' : 'secondary-match'}`;
      poolNode.style.top = `${itemIndex * VIRTUAL_ITEM_HEIGHT}px`;
      poolNode.style.display = 'flex';

      const nameEl = poolNode.querySelector('.lib-item-name');
      const metaEl = poolNode.querySelector('.lib-item-meta');

      if (nameEl) nameEl.textContent = ex.name || 'Упражнение';
      if (metaEl) {
        const equipHtml = equipName ? `<span style="color: var(--text-muted); margin: 0 4px;">•</span><span>${equipName}</span>` : '';
        metaEl.innerHTML = `<span class="muscle-highlight">${primaryNames || 'Все тело'}</span>${equipHtml}`;
      }

      poolNode.onclick = () => {
        if (typeof window.pulseupMeasurePerf === 'function') {
          window.pulseupMeasurePerf(`Detail open (${ex.name})`, () => openExerciseDetail(ex));
        } else {
          openExerciseDetail(ex);
        }
      };
    } else {
      poolNode.style.display = 'none';
    }
  }
}

// ── Exercise Library Renderer with Virtual Scroll ──
function renderLibraryExercises() {
  const container = document.getElementById('library-exercises-list');
  if (!container || !window.ALL_EXERCISES) return;

  const searchQuery = document.getElementById('library-search-input')?.value.toLowerCase().trim() || '';

  const matchedList = [];

  window.ALL_EXERCISES.forEach((ex) => {
    if (!ex || !ex.name || ex.name.trim() === '' || ex.name.trim() === '.') return;

    const score = getCategoryMatchScore(ex, currentCategoryFilter);
    if (score === 0) return;

    const primaryList = ex.primary || [];
    const secondaryList = ex.secondary || [];

    const nameMatch = ex.name.toLowerCase().includes(searchQuery);
    const descMatch = (ex.description || '').toLowerCase().includes(searchQuery);
    const equipMatch = (equipmentLabels[ex.equipment] || '').toLowerCase().includes(searchQuery);
    const muscleMatch = [...primaryList, ...secondaryList].some(m => (muscleLabels[m] || '').toLowerCase().includes(searchQuery));

    if (searchQuery === '' || nameMatch || descMatch || equipMatch || muscleMatch) {
      matchedList.push({ ex, score, isPrimary: score >= 50 });
    }
  });

  // Sort: Primary targeted exercises ALWAYS come first!
  matchedList.sort((a, b) => b.score - a.score);
  currentVirtualMatchedList = matchedList;

  // Prepare virtual scroll DOM structure if missing
  if (!container.querySelector('.virtual-scroll-phantom')) {
    container.style.position = 'relative';
    container.innerHTML = `
      <div class="virtual-scroll-phantom" style="position: relative; width: 100%; pointer-events: none;"></div>
      <div class="virtual-scroll-viewport" style="position: absolute; top: 0; left: 0; right: 0;"></div>
    `;
  }

  if (!isVirtualScrollAttached) {
    let ticking = false;
    container.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateVirtualLibraryScroll();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
    isVirtualScrollAttached = true;
  }

  container.scrollTop = 0;
  // Reset cache on new search/filter render
  lastRenderedStartIndex = -1;
  lastRenderedEndIndex = -1;
  lastRenderedMatchedList = null;
  updateVirtualLibraryScroll(true);

  const countLabel = document.getElementById('lib-count-label');
  if (countLabel) {
    countLabel.textContent = `${matchedList.length} из ${window.ALL_EXERCISES.length} упражнений`;
  }
}

function openExerciseLibraryModal() {
  const actionFn = () => {
    const modal = document.getElementById('exercise-library-modal');
    if (modal) {
      modal.classList.add('open');
      renderLibraryExercises();
    }
  };

  if (typeof window.pulseupMeasurePerf === 'function') {
    window.pulseupMeasurePerf('Library open', actionFn);
  } else {
    actionFn();
  }
}

function closeExerciseLibraryModal() {
  const modal = document.getElementById('exercise-library-modal');
  if (modal) {
    modal.classList.remove('open');
  }

  const banner = document.getElementById('library-preset-mode-banner');
  if (banner) banner.style.display = 'none';

  if (isPresetExerciseSelectionMode) {
    isPresetExerciseSelectionMode = false;
    const presetsOverlay = document.getElementById('presets-modal-overlay');
    if (presetsOverlay) presetsOverlay.classList.add('open');
    showPresetView('editor');
  }
}

function filterLibraryByCategory(cat, btnEl) {
  currentCategoryFilter = cat;
  document.querySelectorAll('#exercise-library-modal .lib-chip').forEach(chip => {
    chip.classList.remove('active');
  });
  if (btnEl) {
    btnEl.classList.add('active');
  } else if (typeof event !== 'undefined' && event && event.target) {
    const chip = event.target.closest('.lib-chip');
    if (chip) chip.classList.add('active');
  }
  renderLibraryExercises();
}

let isPresetExerciseSelectionMode = false;

// ── Detail Screen Logic ──
function openExerciseDetail(ex) {
  if (isPresetExerciseSelectionMode) {
    addExerciseToEditingPreset(ex.name);
    closeExerciseLibraryModal();
    isPresetExerciseSelectionMode = false;
    return;
  }

  currentSelectedExerciseForDetail = ex;
  const modal = document.getElementById('exercise-detail-modal');
  if (!modal) return;

  // Trigger modal open animation instantly on 60 FPS before doing heavy DOM renders
  modal.classList.add('open');

  const equipName = equipmentLabels[ex.equipment] || ex.equipment;
  const primaryKey = (ex.primary && ex.primary[0]) || 'chest';
  const primaryName = muscleLabels[primaryKey] || primaryKey;

  // Title & Meta
  const titleEl = document.getElementById('detail-title-text');
  const metaEl = document.getElementById('detail-meta-text');
  if (titleEl) titleEl.textContent = ex.name;
  if (metaEl) metaEl.textContent = `${equipName} • ${ex.difficulty || 'Базовый уровень'}`;

  // Reset top video container
  const videoContainer = document.querySelector('.detail-video-container');
  if (videoContainer) {
    videoContainer.style.background = 'radial-gradient(circle at 50% 35%, #1F2533 0%, #12151D 60%, #0A0C10 100%)';
    const poster = videoContainer.querySelector('.video-canvas-poster');
    if (poster) poster.style.display = 'flex';
  }

  // ── Biomechanical Focus Calculation ──
  const focusBadge = document.getElementById('detail-focus-badge');
  const focusText = document.getElementById('detail-focus-text');
  const secCount = (ex.secondary && ex.secondary.length) || 0;
  if (focusBadge && focusText) {
    focusBadge.classList.remove('isolation', 'complex');
    if (secCount === 0) {
      focusText.textContent = 'Изоляция • 100%';
      focusBadge.classList.add('isolation');
    } else if (secCount === 1) {
      focusText.textContent = 'Базовый фокус • 75%';
    } else if (secCount === 2) {
      focusText.textContent = 'Базовый фокус • 65%';
    } else {
      focusText.textContent = 'Комплексный • 50%';
      focusBadge.classList.add('complex');
    }
  }

  const anatomyImageWrap = document.getElementById('detail-anatomy-image-wrap');
  const anatomyFallbackWrap = document.getElementById('detail-anatomy-fallback-wrap');
  const customImg = document.getElementById('detail-anatomy-custom-img');
  const legendPrimary = document.getElementById('legend-primary-text');
  const legendSecondary = document.getElementById('legend-secondary-text');
  const legendTertiaryWrap = document.getElementById('legend-tertiary-wrap');
  const legendTertiary = document.getElementById('legend-tertiary-text');

  // Always populate 3-Tier Heatmap Legend for ALL exercises
  const pNames = (ex.primary && ex.primary.length > 0)
    ? ex.primary.map(m => muscleLabels[m] || m).join(', ')
    : primaryName;
  if (legendPrimary) legendPrimary.textContent = `${pNames} (Основная)`;

  if (legendSecondary) {
    const secList = (ex.secondary && ex.secondary.length > 0) ? ex.secondary : [];
    const secText = secList.length > 0
      ? secList.map(m => muscleLabels[m] || m).join(', ')
      : 'Изолированная нагрузка';
    legendSecondary.textContent = `${secText} (Синергисты)`;
  }

  if (legendTertiaryWrap && legendTertiary) {
    const tertList = (ex.tertiary && ex.tertiary.length > 0) ? ex.tertiary : [];
    if (tertList.length > 0) {
      const stabText = tertList.map(m => muscleLabels[m] || m).join(', ');
      legendTertiary.textContent = `${stabText} (Стабилизаторы)`;
      legendTertiaryWrap.style.display = 'inline-flex';
    } else {
      legendTertiaryWrap.style.display = 'none';
    }
  }

  if (ex.image && anatomyImageWrap && customImg) {
    customImg.src = ex.image;
    anatomyImageWrap.style.display = 'flex';
    if (anatomyFallbackWrap) anatomyFallbackWrap.style.display = 'none';
  } else {
    if (anatomyImageWrap) anatomyImageWrap.style.display = 'none';
    if (anatomyFallbackWrap) anatomyFallbackWrap.style.display = 'flex';

    const anatomySvg = muscleAnatomySvgs[primaryKey] || muscleAnatomySvgs['chest'];
    const anatomyBox = document.getElementById('detail-anatomy-svg-box');
    const anatomyName = document.getElementById('detail-anatomy-name');
    const anatomyDesc = document.getElementById('detail-anatomy-desc');
    if (anatomyBox) anatomyBox.innerHTML = anatomySvg;
    if (anatomyName) anatomyName.textContent = primaryName;
    if (anatomyDesc) anatomyDesc.textContent = ex.description || 'Максимальное механическое напряжение и растяжение целевых волокон.';
  }

  // Alternatives (Infinite Looped Carousel)
  const altBox = document.getElementById('detail-alternatives-list');
  const altContainer = document.getElementById('alt-carousel-container');
  if (altBox) {
    const exPrimaryList = ex.primary || [primaryKey];
    let alternatives = window.ALL_EXERCISES.filter(item =>
      item.name !== ex.name && item.primary && item.primary.some(p => exPrimaryList.includes(p))
    );

    if (alternatives.length < 12) {
      const regionMatches = window.ALL_EXERCISES.filter(item =>
        item.name !== ex.name &&
        item.bodyRegion === ex.bodyRegion &&
        !alternatives.some(a => a.name === item.name)
      );
      alternatives = [...alternatives, ...regionMatches];
    }

    if (alternatives.length < 12) {
      const extraMatches = window.ALL_EXERCISES.filter(item =>
        item.name !== ex.name &&
        !alternatives.some(a => a.name === item.name)
      );
      alternatives = [...alternatives, ...extraMatches];
    }

    if (alternatives.length > 0) {
      // Option 2: Truly seamless infinite carousel via Dynamic DOM Node Relocation
      const baseAlts = alternatives.slice(0, 15);

      // Pre-rotate so the last item is placed before the first item in the DOM
      // This allows immediate left scrolling from moment 1!
      const rotatedList = baseAlts.length > 1
        ? [baseAlts[baseAlts.length - 1], ...baseAlts.slice(0, baseAlts.length - 1)]
        : baseAlts;

      altBox.innerHTML = rotatedList.map(alt => {
        const altIcon = equipmentIcons[alt.equipment] || '🏋️';
        const altEquip = equipmentLabels[alt.equipment] || alt.equipment;
        const altPreviewHtml = alt.image
          ? `<img src="${alt.image}" alt="${alt.name}" class="alt-card-thumb-img" width="44" height="44" draggable="false" loading="lazy" decoding="async" onerror="this.onerror=null;this.style.display='none'">`
          : `<span class="alt-card-fallback-icon">${altIcon}</span>`;

        return `
          <div class="alt-carousel-card" onclick="openExerciseDetailByName('${alt.name.replace(/'/g, "\\'")}')">
            <div class="alt-card-thumb-wrap">
              ${altPreviewHtml}
            </div>
            <div class="alt-card-body">
              <div class="alt-card-title" title="${alt.name}">${alt.name}</div>
              <div class="alt-card-meta-row">
                <span class="alt-card-equip">${altEquip}</span>
              </div>
            </div>
          </div>
        `;
      }).join('');

      if (altContainer) {
        initAltCarouselDrag(altContainer, altBox);

        const cardStep = 274; // 260px card + 14px gap

        // Start at index 1 so exercise #1 is centered, but left scrolling is instantly active!
        setTimeout(() => {
          altContainer.style.scrollBehavior = 'auto';
          altContainer.scrollLeft = cardStep;
          setTimeout(() => { altContainer.style.scrollBehavior = 'smooth'; }, 50);
        }, 20);

        // Responsive 1-card step per mouse wheel tick
        let wheelThrottle = false;
        altContainer.onwheel = (e) => {
          const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          if (Math.abs(delta) > 3) {
            e.preventDefault();
            if (wheelThrottle) return;
            wheelThrottle = true;
            setTimeout(() => { wheelThrottle = false; }, 140);

            const direction = delta > 0 ? 1 : -1;
            const currentScroll = altContainer.scrollLeft;
            const currentIndex = Math.round(currentScroll / cardStep);
            const targetIndex = currentIndex + direction;

            altContainer.scrollTo({
              left: Math.max(0, targetIndex * cardStep),
              behavior: 'smooth'
            });
          }
        };

        // 100% Seam-Free Dynamic DOM Relocation on scroll
        let ticking = false;

        altContainer.onscroll = () => {
          if (!ticking) {
            requestAnimationFrame(() => {
              const currentScroll = altContainer.scrollLeft;

              // When first card moves out of view to the left, move it to the end cleanly
              if (currentScroll >= cardStep * 1.8 && altBox.children.length > 2) {
                const firstCard = altBox.firstElementChild;
                if (firstCard) {
                  altContainer.style.scrollBehavior = 'auto';
                  altBox.appendChild(firstCard);
                  altContainer.scrollLeft -= cardStep;
                  requestAnimationFrame(() => { altContainer.style.scrollBehavior = 'smooth'; });
                }
              }
              // When scrolling back left near start, prepend last card to front cleanly
              else if (currentScroll <= 30 && altBox.children.length > 2) {
                const lastCard = altBox.lastElementChild;
                if (lastCard) {
                  altContainer.style.scrollBehavior = 'auto';
                  altBox.insertBefore(lastCard, altBox.firstElementChild);
                  altContainer.scrollLeft += cardStep;
                  requestAnimationFrame(() => { altContainer.style.scrollBehavior = 'smooth'; });
                }
              }

              ticking = false;
            });
            ticking = true;
          }
        };
      }
    } else {
      altBox.innerHTML = '<div style="color: var(--text-muted); font-size: 12px; padding: 12px;">Альтернатив не найдено.</div>';
    }
  }

  // Dynamic Button Adaptation based on Navigation Source
  const backLabel = document.getElementById('detail-modal-back-label');
  const addBtn = document.getElementById('btn-add-from-detail');

  if (isViewingDetailFromPresetEditor) {
    if (backLabel) backLabel.textContent = 'К пресету';
    if (addBtn) {
      addBtn.innerHTML = '<span>+ Добавить в пресет</span>';
      addBtn.onclick = function() {
        if (ex && ex.name) {
          addExerciseToEditingPresetByName(ex.name);
          closeExerciseDetailModal();
        }
      };
    }
  } else {
    if (backLabel) backLabel.textContent = 'Библиотека';
    if (addBtn) {
      addBtn.innerHTML = '<span>+ Добавить в тренировку</span>';
      addBtn.onclick = function() {
        addCurrentDetailedExerciseToWorkout();
      };
    }
  }

  // Reset scroll to top
  modal.scrollTop = 0;
  const cardBox = modal.querySelector('.library-modal-card');
  if (cardBox) cardBox.scrollTop = 0;
  const scrollBody = document.getElementById('detail-modal-content');
  if (scrollBody) scrollBody.scrollTop = 0;

  requestAnimationFrame(() => {
    if (modal) modal.scrollTop = 0;
    if (cardBox) cardBox.scrollTop = 0;
    if (scrollBody) scrollBody.scrollTop = 0;
  });
}

function addExerciseToEditingPresetByName(exerciseName) {
  if (!editingPresetObject) return;
  if (!editingPresetObject.exercises) editingPresetObject.exercises = [];

  const found = (window.ALL_EXERCISES && window.ALL_EXERCISES.length > 0)
    ? window.ALL_EXERCISES.find(e => e.name.toLowerCase() === exerciseName.toLowerCase())
    : null;

  const firstMuscle = (found && found.primary && found.primary.length > 0) ? found.primary[0] : 'Грудь';
  const muscleLabel = muscleLabels[firstMuscle] || firstMuscle;

  editingPresetObject.exercises.push({
    name: exerciseName,
    muscle: muscleLabel,
    sets: [
      { weight: 0, reps: 10 },
      { weight: 0, reps: 10 },
      { weight: 0, reps: 10 }
    ]
  });

  renderEditPresetExercisesList();
  showToastNotification(`Упражнение «${exerciseName}» добавлено в пресет`);
}

function initAltCarouselDrag(container, track) {
  if (!container || !track || container.dataset.dragScrollInit) return;
  container.dataset.dragScrollInit = 'true';

  let isDown = false;
  let startX;
  let scrollLeft;

  container.addEventListener('mousedown', (e) => {
    isDown = true;
    container.classList.add('is-dragging');
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });

  container.addEventListener('mouseleave', () => {
    isDown = false;
    container.classList.remove('is-dragging');
  });

  container.addEventListener('mouseup', () => {
    isDown = false;
    container.classList.remove('is-dragging');
  });

  container.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5;
    container.scrollLeft = scrollLeft - walk;
  });
}

function scrollAltCarousel(delta) {
  const container = document.getElementById('alt-carousel-container');
  if (container) {
    const cardWidth = 192;
    const direction = delta > 0 ? 1 : -1;
    const currentPos = container.scrollLeft;
    const targetPos = Math.max(0, Math.round(currentPos / cardWidth + direction) * cardWidth);
    smoothSnapToCenter(container, targetPos, 300);
  }
}

function openExerciseDetailByName(name) {
  const found = window.ALL_EXERCISES.find(ex => ex.name === name);
  if (found) {
    openExerciseDetail(found);
  }
}

let isViewingDetailFromPresetEditor = false;

function closeExerciseDetailModal() {
  const modal = document.getElementById('exercise-detail-modal');
  if (modal) {
    modal.classList.remove('open');
  }
  if (isViewingDetailFromPresetEditor) {
    isViewingDetailFromPresetEditor = false;
    const presetsOverlay = document.getElementById('presets-modal-overlay');
    if (presetsOverlay) presetsOverlay.classList.add('open');
    showPresetView('editor');
  }
}

function closeAllExerciseModals() {
  closeExerciseDetailModal();
  closeExerciseLibraryModal();
  closeFocusTooltipModal();
}

function openFocusTooltipModal() {
  const modal = document.getElementById('focus-info-modal');
  if (modal) {
    modal.classList.add('open');
  }
}

function closeFocusTooltipModal(e) {
  if (e && e.target && e.target.closest('.focus-tooltip-card') && !e.target.closest('.modal-close-btn') && !e.target.closest('.btn-submit-exercise-admin')) {
    return;
  }
  const modal = document.getElementById('focus-info-modal');
  if (modal) {
    modal.classList.remove('open');
  }
}

function addCurrentDetailedExerciseToWorkout() {
  if (!currentSelectedExerciseForDetail) return;
  const equipName = equipmentLabels[currentSelectedExerciseForDetail.equipment] || currentSelectedExerciseForDetail.equipment;
  const primaryList = (currentSelectedExerciseForDetail.primary || []).map(m => muscleLabels[m] || m).join(', ');
  const meta = `${primaryList} • ${equipName}`;

  addExerciseToWorkout(currentSelectedExerciseForDetail.name, meta);
  closeAllExerciseModals();
}

// ── Workout Manager & Sets Controller ──
let customExCounter = 0;

function initCardSwipeToDelete(cardEl, wrapperEl, id) {
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let startTime = 0;
  let isSwiping = false;
  let isHorizontal = null;

  function onTouchStart(e) {
    if (e.target.closest('input, button, .wec-check-circle, .wec-header-left, .wec-completed-pill, .wec-drag-icon')) return;

    const touch = e.touches ? e.touches[0] : e;
    startX = touch.clientX;
    startY = touch.clientY;
    startTime = performance.now();
    currentX = 0;
    isSwiping = true;
    isHorizontal = null;
  }

  function onTouchMove(e) {
    if (!isSwiping) return;
    const touch = e.touches ? e.touches[0] : e;
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;

    if (isHorizontal === null) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        isHorizontal = Math.abs(dx) > Math.abs(dy);
      }
    }

    if (!isHorizontal) return;

    if (e.cancelable && e.touches) e.preventDefault();

    // Only swipe to the left, and clamp max drag so >= 65% of the card is always visible
    if (dx < -10) {
      cardEl.classList.add('swiping');
      if (wrapperEl) wrapperEl.classList.add('swiping');
      cardEl.style.transition = 'none';

      if (dx < -70) {
        currentX = Math.max(-100, -70 + (dx + 70) * 0.2);
      } else {
        currentX = dx;
      }
      cardEl.style.transform = `translateX(${currentX}px)`;
    } else {
      currentX = 0;
      cardEl.style.transform = 'translateX(0px)';
    }
  }

  function onTouchEnd(e) {
    if (!isSwiping) return;
    isSwiping = false;
    cardEl.classList.remove('swiping');
    if (wrapperEl) wrapperEl.classList.remove('swiping');
    cardEl.style.transition = 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)';

    const elapsed = performance.now() - startTime;
    const velocity = Math.abs(currentX) / Math.max(1, elapsed); // px/ms

    // Trigger delete if dragged past -40px (while card was still mostly visible) or quick flick
    if (currentX <= -40 || (currentX < -22 && velocity > 0.22)) {
      cardEl.style.transform = 'translateX(-115%)';
      wrapperEl.classList.add('deleting');
      setTimeout(() => {
        removeExerciseFromWorkout(id);
      }, 280);
    } else {
      cardEl.style.transform = 'translateX(0px)';
    }
  }

  cardEl.addEventListener('touchstart', onTouchStart, { passive: true });
  cardEl.addEventListener('touchmove', onTouchMove, { passive: false });
  cardEl.addEventListener('touchend', onTouchEnd, { passive: true });
  cardEl.addEventListener('touchcancel', onTouchEnd, { passive: true });

  // Mouse support for desktop swipe testing
  let isMouseDown = false;
  cardEl.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('input, button, .wec-check-circle, .wec-header-left, .wec-drag-icon')) return;
    isMouseDown = true;
    onTouchStart(e);
  });
  window.addEventListener('mousemove', (e) => {
    if (!isMouseDown) return;
    onTouchMove(e);
  });
  window.addEventListener('mouseup', (e) => {
    if (!isMouseDown) return;
    isMouseDown = false;
    onTouchEnd(e);
  });
}

function renderExerciseCardToDOM(name, meta, customSets = null) {
  notifyExerciseOrPresetAdded();
  customExCounter++;
  const id = `ex-${customExCounter}`;
  const list = document.getElementById('current-workout-exercises-list');
  if (!list) return;

  const emptyState = document.getElementById('empty-workout-state');
  if (emptyState) emptyState.remove();

  const foundEx = window.ALL_EXERCISES ? window.ALL_EXERCISES.find(e => e.name === name) : null;
  const isCardio = checkIfCardioExercise(name, foundEx);

  const icon = (foundEx && equipmentIcons[foundEx.equipment]) || (isCardio ? '🏃' : '🏋️');
  const equipName = (foundEx && equipmentLabels[foundEx.equipment]) || '';
  const firstMuscleKey = (foundEx && foundEx.primary && foundEx.primary.length > 0) ? foundEx.primary[0] : null;
  const primaryNames = firstMuscleKey ? (muscleLabels[firstMuscleKey] || firstMuscleKey) : meta;

  const thumbHtml = (foundEx && foundEx.image)
    ? `<img src="${foundEx.image}" alt="${name}" class="wec-thumb-img" width="44" height="44" loading="lazy" decoding="async" draggable="false">`
    : `<span class="wec-fallback-icon">${icon}</span>`;

  const wrapper = document.createElement('div');
  wrapper.className = 'workout-exercise-card-wrapper';
  wrapper.setAttribute('data-id', id);

  const defaultSets = customSets && customSets.length > 0 ? customSets : (
    isCardio
      ? [{ isCardio: true, distance: '3.0', minutes: '15', pace: '5:00', isDone: false }]
      : [
        { weight: '60', reps: '10', isDone: false },
        { weight: '60', reps: '10', isDone: false },
        { weight: '60', reps: '10', isDone: false }
      ]
  );

  let setsRowsHtml = defaultSets.map((s, idx) => {
    if (isCardio || s.isCardio) {
      const dist = s.distance || '3.0';
      const mins = s.minutes || '15';
      const pace = s.pace || calculatePaceText(dist, mins) || '5:00';
      return `
        <div class="wec-set-row cardio-row" data-type="cardio">
          <span class="wec-set-num">${idx + 1}</span>
          <input type="number" step="0.1" class="wec-input distance" name="distance" value="${dist}" placeholder="км" oninput="onCardioInputChange(this, 'dist'); recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)">
          <span class="wec-sep">км</span>
          <input type="number" step="0.5" class="wec-input minutes" name="minutes" value="${mins}" placeholder="мин" oninput="onCardioInputChange(this, 'mins'); recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)">
          <span class="wec-sep">мин</span>
          <input type="text" class="wec-input pace" name="pace" value="${pace}" placeholder="5:00" oninput="onCardioInputChange(this, 'pace'); recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)" title="Настраиваемый темп бега (мин/км)">
          <div class="wec-check-circle ${s.isDone ? 'done' : ''}" onclick="toggleSetDone(this)">✓</div>
          <button class="wec-remove-row-btn" onclick="removeSingleSetRow(this)" title="Удалить забег">✕</button>
        </div>
      `;
    } else {
      return `
        <div class="wec-set-row">
          <span class="wec-set-num">${idx + 1}</span>
          <input type="number" class="wec-input weight" name="weight" value="${s.weight}" placeholder="кг" oninput="recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)">
          <span class="wec-sep">×</span>
          <input type="number" class="wec-input reps" name="reps" value="${s.reps}" placeholder="повт" oninput="recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)">
          <div class="wec-check-circle ${s.isDone ? 'done' : ''}" onclick="toggleSetDone(this)">✓</div>
          <button class="wec-remove-row-btn" onclick="removeSingleSetRow(this)" title="Удалить подход">✕</button>
        </div>
      `;
    }
  }).join('');

  const tableHeaderHtml = isCardio ? `
    <div class="wec-table-head-row">
      <span style="width: 22px; text-align: center;">№</span>
      <span style="flex: 1; text-align: center;">ДИСТ (КМ)</span>
      <span style="width: 10px;"></span>
      <span style="flex: 1; text-align: center;">ВРЕМЯ (МИН)</span>
      <span style="width: 10px;"></span>
      <span style="flex: 1; text-align: center;">ТЕМП (МИН/КМ)</span>
      <span style="width: 32px; text-align: center;">СТАТУС</span>
      <span style="width: 24px;"></span>
    </div>
  ` : `
    <div class="wec-table-head-row">
      <span style="width: 22px; text-align: center;">СЕТ</span>
      <span style="flex: 1; text-align: center;">КГ</span>
      <span style="width: 10px;"></span>
      <span style="flex: 1; text-align: center;">ПОВТ</span>
      <span style="width: 32px; text-align: center;">СТАТУС</span>
      <span style="width: 24px;"></span>
    </div>
  `;

  const addBtnText = isCardio ? '+ Добавить интервал / забег' : '+ Добавить подход';
  const removeBtnText = isCardio ? '– Удалить интервал' : '– Удалить подход';

  wrapper.innerHTML = `
    <div class="wec-swipe-delete-bg">
      <div class="wec-swipe-delete-action" onclick="removeExerciseFromWorkout('${id}')" title="Удалить упражнение">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
        <span>Удалить</span>
      </div>
    </div>
    <div class="workout-exercise-card" data-id="${id}" data-is-cardio="${isCardio}">
      <div class="wec-header" onclick="if (this.closest('.completed-exercise-card')) toggleExpandCompletedCard(this)">
        <div class="wec-drag-icon" title="Зажмите и тяните для перестановки упражнения">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="5" r="1.2" fill="currentColor"></circle>
            <circle cx="9" cy="12" r="1.2" fill="currentColor"></circle>
            <circle cx="9" cy="19" r="1.2" fill="currentColor"></circle>
            <circle cx="15" cy="5" r="1.2" fill="currentColor"></circle>
            <circle cx="15" cy="12" r="1.2" fill="currentColor"></circle>
            <circle cx="15" cy="19" r="1.2" fill="currentColor"></circle>
          </svg>
        </div>
        <div class="wec-header-left" onclick="if (!this.closest('.completed-exercise-card')) openExerciseDetailByName('${name.replace(/'/g, "\\'")}')" title="Открыть технику и анатомию">
          <div class="wec-thumb-box">
            ${thumbHtml}
            <div class="wec-thumb-completed-badge">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#B8F526" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
          </div>
          <div class="wec-info">
            <span class="wec-name" title="${name}">${name}</span>
            <div class="wec-meta-row">
              <span class="muscle-highlight">${primaryNames || 'Кардио'}</span>
              ${equipName ? `<span style="color: var(--text-muted);">•</span><span>${equipName}</span>` : ''}
            </div>
          </div>
        </div>
        <button class="wec-delete-btn" onclick="removeExerciseFromWorkout('${id}')" title="Удалить упражнение">✕</button>
      </div>
      
      <div class="wec-sets-table" id="sets-table-${id}">
        ${tableHeaderHtml}
        ${setsRowsHtml}
      </div>

      <div class="wec-card-actions-row">
        <button class="btn-card-add-set" onclick="addSetRowToExercise('${id}')">
          <span>${addBtnText}</span>
        </button>
        <button class="btn-card-remove-set" onclick="removeLastSetRowFromExercise('${id}')">
          <span>${removeBtnText}</span>
        </button>
      </div>
    </div>
  `;

  list.appendChild(wrapper);

  const cardEl = wrapper.querySelector('.workout-exercise-card');
  if (cardEl) {
    initCardSwipeToDelete(cardEl, wrapper, id);
  }
  updateActiveExerciseFocus();
  if (typeof attachWorkoutDragAndDropListeners === 'function') {
    attachWorkoutDragAndDropListeners();
  }
  return wrapper;
}

function addExerciseToWorkout(name, meta) {
  renderExerciseCardToDOM(name, meta);
  saveCurrentDayWorkoutState(selectedDay);
  renderCalendarDays();
  renderEmptyStateIfNoExercises();
  recalculateWorkoutStats();
  updateWorkoutModeForDay(selectedDay);
  closeAllExerciseModals();
}

function addSetRowToExercise(cardId) {
  const table = document.getElementById(`sets-table-${cardId}`);
  if (!table) return;

  const card = table.closest('.workout-exercise-card');
  const isCardio = card ? card.getAttribute('data-is-cardio') === 'true' : false;

  const rows = table.querySelectorAll('.wec-set-row');
  const nextNum = rows.length + 1;

  const newRow = document.createElement('div');

  if (isCardio) {
    let lastDist = '3.0';
    let lastMins = '15';
    let lastPace = '5:00';
    if (rows.length > 0) {
      const lastRow = rows[rows.length - 1];
      lastDist = lastRow.querySelector('.wec-input.distance')?.value || '3.0';
      lastMins = lastRow.querySelector('.wec-input.minutes')?.value || '15';
      lastPace = lastRow.querySelector('.wec-input.pace')?.value || '5:00';
    }
    newRow.className = 'wec-set-row cardio-row';
    newRow.setAttribute('data-type', 'cardio');
    newRow.innerHTML = `
      <span class="wec-set-num">${nextNum}</span>
      <input type="number" step="0.1" class="wec-input distance" name="distance" value="${lastDist}" placeholder="км" oninput="onCardioInputChange(this, 'dist'); recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)">
      <span class="wec-sep">км</span>
      <input type="number" step="0.5" class="wec-input minutes" name="minutes" value="${lastMins}" placeholder="мин" oninput="onCardioInputChange(this, 'mins'); recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)">
      <span class="wec-sep">мин</span>
      <input type="text" class="wec-input pace" name="pace" value="${lastPace}" placeholder="5:00" oninput="onCardioInputChange(this, 'pace'); recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)" title="Настраиваемый темп бега (мин/км)">
      <div class="wec-check-circle" onclick="toggleSetDone(this)">✓</div>
      <button class="wec-remove-row-btn" onclick="removeSingleSetRow(this)" title="Удалить забег">✕</button>
    `;
  } else {
    let lastWeight = '60';
    let lastReps = '10';
    if (rows.length > 0) {
      const lastRow = rows[rows.length - 1];
      lastWeight = lastRow.querySelector('.wec-input.weight')?.value || '60';
      lastReps = lastRow.querySelector('.wec-input.reps')?.value || '10';
    }
    newRow.className = 'wec-set-row';
    newRow.innerHTML = `
      <span class="wec-set-num">${nextNum}</span>
      <input type="number" class="wec-input weight" name="weight" value="${lastWeight}" placeholder="кг" oninput="recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)">
      <span class="wec-sep">×</span>
      <input type="number" class="wec-input reps" name="reps" value="${lastReps}" placeholder="повт" oninput="recalculateWorkoutStats(); debouncedSaveCurrentDayWorkoutState(selectedDay)">
      <div class="wec-check-circle" onclick="toggleSetDone(this)">✓</div>
      <button class="wec-remove-row-btn" onclick="removeSingleSetRow(this)" title="Удалить подход">✕</button>
    `;
  }

  table.appendChild(newRow);
  renumberSetsInCard(table);
  saveCurrentDayWorkoutState(selectedDay);
  recalculateWorkoutStats();
}

function removeLastSetRowFromExercise(cardId) {
  const table = document.getElementById(`sets-table-${cardId}`);
  if (!table) return;

  const rows = table.querySelectorAll('.wec-set-row');
  if (rows.length > 1) {
    rows[rows.length - 1].remove();
    renumberSetsInCard(table);
    saveCurrentDayWorkoutState(selectedDay);
    recalculateWorkoutStats();
  }
}

function removeSingleSetRow(btn) {
  const row = btn.closest('.wec-set-row');
  if (!row) return;
  const table = row.parentElement;
  if (!table) return;

  const rows = table.querySelectorAll('.wec-set-row');
  if (rows.length > 1) {
    row.remove();
    renumberSetsInCard(table);
    saveCurrentDayWorkoutState(selectedDay);
    recalculateWorkoutStats();
  } else {
    // If only 1 set remains, remove the whole exercise card
    const wrapper = table.closest('.workout-exercise-card-wrapper') || table.closest('.workout-exercise-card');
    if (wrapper) {
      const id = wrapper.getAttribute('data-id');
      removeExerciseFromWorkout(id);
    }
  }
}

function renumberSetsInCard(tableEl) {
  const rows = tableEl.querySelectorAll('.wec-set-row');
  rows.forEach((r, idx) => {
    const numEl = r.querySelector('.wec-set-num');
    if (numEl) numEl.textContent = idx + 1;
  });
}

function triggerSetCheckmarkEffect(btn) {
  if (!btn) return;

  // 1. Elastic 3D Spring Bounce on checkmark
  btn.classList.add('anim-check-bounce');
  setTimeout(() => btn.classList.remove('anim-check-bounce'), 500);

  // 2. Micro-Confetti Sparks around checkmark (reduced on mobile for perf)
  const colors = ['#B8F526', '#00F0FF', '#FFFFFF', '#FFE600'];
  const sparkCount = _isTouchDevice ? 4 : 8;
  for (let i = 0; i < sparkCount; i++) {
    const spark = document.createElement('div');
    spark.className = 'set-check-spark';
    const angle = (i / sparkCount) * 360 + (Math.random() * 15 - 7.5);
    const dist = 18 + Math.random() * 22;
    const color = colors[i % colors.length];

    spark.style.setProperty('--angle', `${angle}deg`);
    spark.style.setProperty('--dist', `${dist}px`);
    spark.style.backgroundColor = color;
    spark.style.boxShadow = `0 0 6px ${color}`;

    btn.appendChild(spark);
    setTimeout(() => spark.remove(), _isTouchDevice ? 350 : 450);
  }

  // 3. Slot-Machine Roll Flash on Weight & Reps inputs in same row
  const row = btn.closest('.wec-set-row');
  if (row) {
    const inputs = row.querySelectorAll('.wec-input');
    inputs.forEach(input => {
      input.classList.add('anim-slot-roll');
      setTimeout(() => input.classList.remove('anim-slot-roll'), 450);
    });
  }
}

function toggleExpandCompletedCard(el) {
  const wrapper = el.closest('.workout-exercise-card-wrapper');
  if (wrapper) {
    wrapper.classList.toggle('is-manually-expanded');
  }
}

let currentFocusEffectIndex = -1;
let focusEffectTimeout = null;
let effectDurationTimeout = null;
let lastExerciseAddedTimestamp = 0;
let currentActiveFocusWrapper = null;

const FOCUS_EFFECT_CLASSES = [
  'focus-fx-snake',         // 🐍 1. Одиночная неоновая змейка по кругу с 11 часов
  'focus-fx-breath',        // 🫁 2. Мягкое неоновое дыхание всей рамочки
  'focus-fx-corners-wave'   // ⚡ 3. Бесшовная волна 2-х углов (верхний-левый -> нижний-правый)
];

// Called whenever an exercise/preset is added or when navigating to the workout screen to activate 10-second silence grace period
function activateSilenceGracePeriod() {
  lastExerciseAddedTimestamp = Date.now();

  // Reset current active wrapper effect immediately
  if (effectDurationTimeout) {
    clearTimeout(effectDurationTimeout);
    effectDurationTimeout = null;
  }
  if (focusEffectTimeout) {
    clearTimeout(focusEffectTimeout);
    focusEffectTimeout = null;
  }

  const activeWrapper = document.querySelector('.workout-exercise-card-wrapper.active-focus-exercise');
  if (activeWrapper) {
    FOCUS_EFFECT_CLASSES.forEach(cls => activeWrapper.classList.remove(cls));
  }

  // Schedule first effect after 10-second silence grace period
  scheduleNextRandomFocusEffect(10000);
}

function notifyExerciseOrPresetAdded() {
  activateSilenceGracePeriod();
}

function scheduleNextRandomFocusEffect(explicitDelay = null) {
  if (focusEffectTimeout) {
    clearTimeout(focusEffectTimeout);
    focusEffectTimeout = null;
  }

  const activeWrapper = document.querySelector('.workout-exercise-card-wrapper.active-focus-exercise');
  if (!activeWrapper) return;

  const elapsedSinceAdded = Date.now() - lastExerciseAddedTimestamp;
  let waitMs = 0;

  if (explicitDelay !== null) {
    waitMs = explicitDelay;
  } else if (elapsedSinceAdded < 10000) {
    // ⏳ Still inside 10-second grace period after adding exercise/preset
    waitMs = 10000 - elapsedSinceAdded;
  } else {
    // 🎲 Random comfortable delay between effects (10.0s to 20.0s rest pause)
    waitMs = Math.floor(10000 + Math.random() * 10000);
  }

  focusEffectTimeout = setTimeout(() => {
    triggerRandomFocusEffect();
  }, waitMs);
}

function triggerRandomFocusEffect() {
  const activeWrapper = document.querySelector('.workout-exercise-card-wrapper.active-focus-exercise');
  if (!activeWrapper) return;

  // Enforce 10-second silence grace period check
  if (lastExerciseAddedTimestamp > 0 && Date.now() - lastExerciseAddedTimestamp < 10000) {
    scheduleNextRandomFocusEffect();
    return;
  }

  // Pick a random effect index GUARANTEED to be DIFFERENT from currentFocusEffectIndex
  let nextIndex;
  do {
    nextIndex = Math.floor(Math.random() * FOCUS_EFFECT_CLASSES.length);
  } while (nextIndex === currentFocusEffectIndex && FOCUS_EFFECT_CLASSES.length > 1);

  currentFocusEffectIndex = nextIndex;
  const nextClass = FOCUS_EFFECT_CLASSES[nextIndex];

  // Clean all focus effect classes
  FOCUS_EFFECT_CLASSES.forEach(cls => activeWrapper.classList.remove(cls));

  // Force reflow so animation restarts smoothly
  void activeWrapper.offsetWidth;

  // Apply new random effect class
  activeWrapper.classList.add(nextClass);

  // Each effect animation runs for 2.8s. After 2.8s, clean up class and schedule next effect after random comfortable delay!
  if (effectDurationTimeout) clearTimeout(effectDurationTimeout);
  effectDurationTimeout = setTimeout(() => {
    const currentActive = document.querySelector('.workout-exercise-card-wrapper.active-focus-exercise');
    if (currentActive) {
      FOCUS_EFFECT_CLASSES.forEach(cls => currentActive.classList.remove(cls));
    }
    scheduleNextRandomFocusEffect();
  }, 2800);
}

function updateActiveExerciseFocus() {
  const list = document.getElementById('current-workout-exercises-list');
  if (!list) return;

  const wrappers = list.querySelectorAll('.workout-exercise-card-wrapper');
  let firstIncompleteFound = false;
  let activeWrapperFound = null;

  wrappers.forEach(wrapper => {
    const card = wrapper.querySelector('.workout-exercise-card');
    if (!card) return;

    const checkCircles = card.querySelectorAll('.wec-check-circle');
    const doneCircles = card.querySelectorAll('.wec-check-circle.done');

    const isFullyCompleted = checkCircles.length > 0 && doneCircles.length === checkCircles.length;

    if (isFullyCompleted) {
      wrapper.classList.add('completed-exercise-card');
      wrapper.classList.remove('active-focus-exercise');
      FOCUS_EFFECT_CLASSES.forEach(cls => wrapper.classList.remove(cls));
    } else {
      wrapper.classList.remove('completed-exercise-card', 'is-manually-expanded');
      if (!firstIncompleteFound) {
        firstIncompleteFound = true;
        wrapper.classList.add('active-focus-exercise');
        activeWrapperFound = wrapper;
      } else {
        wrapper.classList.remove('active-focus-exercise');
        FOCUS_EFFECT_CLASSES.forEach(cls => wrapper.classList.remove(cls));
      }
    }
  });

  if (activeWrapperFound) {
    if (currentActiveFocusWrapper !== activeWrapperFound) {
      currentActiveFocusWrapper = activeWrapperFound;
      scheduleNextRandomFocusEffect();
    }
  } else {
    currentActiveFocusWrapper = null;
    if (focusEffectTimeout) {
      clearTimeout(focusEffectTimeout);
      focusEffectTimeout = null;
    }
    if (effectDurationTimeout) {
      clearTimeout(effectDurationTimeout);
      effectDurationTimeout = null;
    }
  }
}

function toggleSetDone(btn) {
  const isDone = btn.classList.toggle('done');
  if (isDone) {
    triggerSetCheckmarkEffect(btn);
  }
  saveCurrentDayWorkoutState(selectedDay);
  recalculateWorkoutStats();
  updateActiveExerciseFocus();
}

function removeExerciseFromWorkout(id) {
  const wrapper = document.querySelector(`.workout-exercise-card-wrapper[data-id="${id}"]`) ||
    document.querySelector(`.workout-exercise-card[data-id="${id}"]`);
  if (wrapper) {
    wrapper.remove();
    saveCurrentDayWorkoutState(selectedDay);
    renderCalendarDays();
    renderEmptyStateIfNoExercises();
    recalculateWorkoutStats();
    updateWorkoutModeForDay(selectedDay);
    updateActiveExerciseFocus();
  }
}

function renderEmptyStateIfNoExercises() {
  const list = document.getElementById('current-workout-exercises-list');
  const fixedBar = document.getElementById('workout-fixed-bottom-bar');
  const holdBtn = document.getElementById('btn-hold-to-finish');
  const innerText = document.getElementById('hold-fill-inner-text');
  const workoutScreen = document.getElementById('screen-workout');
  const isWorkoutActive = workoutScreen ? workoutScreen.classList.contains('active') : false;

  if (!list) return;
  const cards = list.querySelectorAll('.workout-exercise-card');
  const emptyStateEl = list.querySelector('#empty-workout-state');

  if (cards.length === 0) {
    if (!emptyStateEl) {
      list.innerHTML = `
        <div id="empty-workout-state" style="text-align: center; padding: 35px 20px; color: var(--text-muted); font-size: 13px; font-weight: 500;">
          Нажмите <b style="color: var(--neon-lime);">«+ Добавить упражнение»</b>, чтобы составить план тренировки
        </div>
      `;
    }
  } else {
    if (emptyStateEl) {
      emptyStateEl.remove();
    }
  }

  if (fixedBar) {
    const shouldShowBar = isWorkoutActive;
    fixedBar.style.display = shouldShowBar ? 'flex' : 'none';
    if (holdBtn) holdBtn.style.display = 'flex';
    if (innerText && holdBtn && holdBtn.offsetWidth > 0) {
      innerText.style.width = `${holdBtn.offsetWidth}px`;
    }
  }
}

function calculateRealisticWorkoutCalories(durationSec = 0) {
  const list = document.getElementById('current-workout-exercises-list');

  const cardWrappers = list ? list.querySelectorAll('.workout-exercise-card-wrapper') : [];
  let setCalories = 0;
  let completedSetsCount = 0;

  // 1. Time / Basal active metabolic rate (~1.6 kcal/min dripping continuously during gym session)
  const elapsedSec = (durationSec || workoutSeconds || 0);
  const timeMinutes = elapsedSec / 60;
  const timeCalories = timeMinutes * 1.6;

  cardWrappers.forEach(wrapper => {
    const nameEl = wrapper.querySelector('.wec-name');
    const exName = nameEl ? nameEl.textContent.trim() : '';

    const foundEx = window.ALL_EXERCISES ? window.ALL_EXERCISES.find(e => e.name === exName) : null;
    const isCardioCard = checkIfCardioExercise(exName, foundEx);
    const primaryMuscles = foundEx && foundEx.primary ? foundEx.primary : [];
    const equip = foundEx ? foundEx.equipment : 'BARBELL';

    // Muscle Group Multiplier (Legs/Back burn significantly more energy than arms/abs)
    let muscleMult = 1.0;
    const isLegsOrBack = primaryMuscles.some(m => ['quads', 'hamstrings', 'glutes', 'lats', 'back', 'calves'].includes(m));
    const isChestOrDelts = primaryMuscles.some(m => ['chest', 'front-delts', 'side-delts', 'rear-delts', 'traps'].includes(m));
    const isArmsOrAbs = primaryMuscles.some(m => ['biceps', 'triceps', 'abs', 'forearms'].includes(m));

    if (isLegsOrBack) {
      muscleMult = 1.38;
    } else if (isChestOrDelts) {
      muscleMult = 1.12;
    } else if (isArmsOrAbs) {
      muscleMult = 0.88;
    }

    // Equipment Multiplier
    let equipMult = 1.0;
    if (equip === 'BARBELL' || equip === 'BODYWEIGHT') {
      equipMult = 1.15;
    } else if (equip === 'DUMBBELL') {
      equipMult = 1.05;
    } else if (equip === 'CABLE' || equip === 'MACHINE' || equip === 'SMITH') {
      equipMult = 0.95;
    }

    const rows = wrapper.querySelectorAll('.wec-set-row');
    rows.forEach(row => {
      const isDone = row.querySelector('.wec-check-circle')?.classList.contains('done') || false;
      const isCardioRow = row.classList.contains('cardio-row') || isCardioCard;

      if (isDone) {
        completedSetsCount++;
        if (isCardioRow) {
          const dist = parseFloat(row.querySelector('.wec-input.distance')?.value) || 0;
          const mins = parseFloat(row.querySelector('.wec-input.minutes')?.value) || 0;

          const distKcal = dist * 68;
          const timeKcal = mins * 10.5;
          const cardioKcal = Math.max(distKcal, timeKcal);

          setCalories += cardioKcal;
        } else {
          const weight = parseFloat(row.querySelector('.wec-input.weight')?.value) || 0;
          const reps = parseFloat(row.querySelector('.wec-input.reps')?.value) || 0;

          const baseSetKcal = 10.0 * muscleMult * equipMult;
          const volumeKcal = (weight * reps) * 0.0055;

          setCalories += (baseSetKcal + volumeKcal);
        }
      }
    });
  });

  return Math.round(timeCalories + setCalories);
}

function recalculateWorkoutStats() {
  const rows = document.querySelectorAll('.wec-set-row');
  let totalSetsDone = 0;
  let totalVolumeKg = 0;

  rows.forEach(row => {
    const isDone = row.querySelector('.wec-check-circle')?.classList.contains('done') || false;
    if (isDone) {
      totalSetsDone++;
      const weight = parseFloat(row.querySelector('.wec-input.weight')?.value) || 0;
      const reps = parseFloat(row.querySelector('.wec-input.reps')?.value) || 0;
      totalVolumeKg += (weight * reps);
    }
  });

  const estimatedCals = calculateRealisticWorkoutCalories(workoutSeconds);

  const setsDisplay = document.getElementById('live-session-sets');
  const volumeDisplay = document.getElementById('live-session-volume');
  const calsDisplay = document.getElementById('live-session-cals');

  if (setsDisplay) setsDisplay.textContent = totalSetsDone;
  if (volumeDisplay) volumeDisplay.innerHTML = formatWorkoutVolume(totalVolumeKg);
  if (calsDisplay) calsDisplay.innerHTML = formatWorkoutCalories(estimatedCals);
}
// ── PLAYFUL NEON JELLY BOUNCE & FLOATING SPARKLES ANIMATION ──
function triggerPlanConfirmationAnim(btn) {
  if (!btn) return;
  const fill = document.getElementById('hold-progress-fill');
  if (fill) {
    fill.style.transition = 'none';
    fill.style.width = '0%';
  }
  btn.classList.remove('plan-jelly-bounce', 'plan-liquid-ripple', 'holding', 'completed');
  void btn.offsetWidth; // Force reflow
  btn.classList.add('plan-jelly-bounce');

  // Spawn 14 signature Neon Lime vector sparkles all around the button!
  const rect = btn.getBoundingClientRect();
  const sparkles = ['✦', '★', '✸', '❇', '✦', '★', '✹', '◆', '✦', '★', '✸', '❇', '✦', '★'];
  const jellySparkleCount = _isTouchDevice ? 6 : 14;
  for (let i = 0; i < jellySparkleCount; i++) {
    const sp = document.createElement('div');
    sp.className = 'playful-floating-sparkle';
    sp.textContent = sparkles[i % sparkles.length];

    const padding = 15;
    const posX = rect.left - padding + Math.random() * (rect.width + padding * 2);
    const posY = rect.top - padding + Math.random() * (rect.height + padding * 2);
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.floor(Math.random() * 65) + 30;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - 20;
    const fontSize = Math.floor(Math.random() * 10) + 14;

    sp.style.color = '#B8F526';
    sp.style.left = `${posX}px`;
    sp.style.top = `${posY}px`;
    sp.style.fontSize = `${fontSize}px`;
    sp.style.setProperty('--tx', `${tx}px`);
    sp.style.setProperty('--ty', `${ty}px`);

    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), _isTouchDevice ? 600 : 850);
  }

  if (navigator.vibrate) {
    try { navigator.vibrate([40, 60, 40]); } catch (_) { }
  }

  setTimeout(() => {
    btn.classList.remove('plan-jelly-bounce');
  }, 660);
}

// ── HOLD-TO-FINISH / HOLD-TO-PLAN WORKOUT CONTROLLER ──
function initHoldToFinishButton() {
  const btn = document.getElementById('btn-hold-to-finish');
  const fill = document.getElementById('hold-progress-fill');
  const label = document.getElementById('hold-btn-label');
  const innerText = document.getElementById('hold-fill-inner-text');

  if (!btn || !fill || !label) return;

  function syncInnerTextWidth() {
    if (innerText && btn.offsetWidth > 0) {
      innerText.style.width = `${btn.offsetWidth}px`;
    }
  }
  syncInnerTextWidth();
  window.addEventListener('resize', syncInnerTextWidth);

  const HOLD_DURATION_MS = 500; // 0.5 seconds fast continuous hold
  let holdStartTime = 0;
  let holdAnimationId = null;
  let isHolding = false;
  let isCompleted = false;

  function resetHoldState() {
    isHolding = false;
    if (holdAnimationId) {
      cancelAnimationFrame(holdAnimationId);
      holdAnimationId = null;
    }
    if (!isCompleted && !window.isHoldCompleted) {
      fill.style.transition = 'width 0.22s cubic-bezier(0.16, 1, 0.3, 1)';
      fill.style.width = '0%';
      btn.classList.remove('holding', 'completed');

      let defaultText = 'Закончить тренировку';
      if (selectedOffset > 0) {
        const dateKey = getISOKeyForOffset(selectedOffset);
        const isPlanned = workoutDaysStore[dateKey] !== undefined && workoutDaysStore[dateKey] !== null;
        defaultText = isPlanned ? 'Обновить план тренировки' : 'Запланировать тренировку';
      } else if (selectedOffset < 0) {
        defaultText = 'Записать в историю';
      }
      label.textContent = defaultText;
      if (innerText) innerText.textContent = defaultText;
    }
  }

let isMascotAnimPlaying = false;
let mascotAnimTimerId = null;

function triggerMascotAttentionAnimation() {
  if (isMascotAnimPlaying) return; // Strict Anti-Spam Lock: ignore clicks while animation is active!
  isMascotAnimPlaying = true;

  const mascotBtn = document.getElementById('mascot-giant-btn');
  if (!mascotBtn) {
    isMascotAnimPlaying = false;
    return;
  }

  mascotBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  const animClasses = ['anim-bounce', 'anim-wiggle', 'anim-pop', 'anim-jelly', 'anim-heartbeat', 'anim-float', 'anim-mascot-attention-wave'];
  animClasses.forEach(cls => mascotBtn.classList.remove(cls));
  void mascotBtn.offsetWidth;

  mascotBtn.classList.add('anim-mascot-attention-wave');

  if (navigator.vibrate) {
    try { navigator.vibrate([40, 60, 40]); } catch (_) {}
  }

  if (mascotAnimTimerId) clearTimeout(mascotAnimTimerId);
  mascotAnimTimerId = setTimeout(() => {
    mascotBtn.classList.remove('anim-mascot-attention-wave');
    isMascotAnimPlaying = false;
  }, 950);
}

  function startHold(e) {
    if (isCompleted) return;
    if (selectedOffset < 0) return; // Past day: no hold needed

    const holdDuration = (selectedOffset > 0) ? 500 : 1400; // 0.5s for planning future, 1.4s for finishing live workout today

    syncInnerTextWidth();
    isHolding = true;
    holdStartTime = performance.now();
    btn.classList.add('holding');
    let lastHapticStep = -1;

    function tick(now) {
      if (!isHolding) return;
      const elapsed = now - holdStartTime;
      const progress = Math.min(1, elapsed / holdDuration);

      fill.style.width = `${progress * 100}%`;

      // Real-time crescendo visual vibration amplitude (builds up smoothly from 0px to 1.8px)
      const shakeAmp = progress * 1.8;
      const direction = (Math.floor(elapsed / 45) % 2 === 0) ? 1 : -1;
      const currentShake = (direction * shakeAmp).toFixed(2);
      btn.style.setProperty('--crescendo-shake', `${currentShake}px`);

      // Soft pleasant haptic micro-ticks while holding
      const currentHapticStep = Math.floor(progress * 10);
      if (currentHapticStep > lastHapticStep) {
        lastHapticStep = currentHapticStep;
        if (navigator.vibrate) {
          try { navigator.vibrate(12); } catch (_) {}
        }
      }

      if (progress < 1) {
        holdAnimationId = requestAnimationFrame(tick);
      } else {
        // 100% Reached! Auto-release holding state immediately!
        isHolding = false;
        isCompleted = true;
        btn.classList.remove('holding');
        if (btn.blur) btn.blur();
        if (document.activeElement && document.activeElement.blur) {
          try { document.activeElement.blur(); } catch (_) {}
        }
        if (fill) {
          fill.style.transition = 'none';
          fill.style.width = '0%';
        }

        if (selectedOffset > 0) {
          // ── Save Planned Workout with Liquid Color Morph ──
          const dateKey = getISOKeyForOffset(selectedOffset);
          const isUpdate = workoutDaysStore[dateKey] !== undefined && workoutDaysStore[dateKey] !== null;
          const confirmText = isUpdate ? '✓ План обновлён!' : '✓ План сохранён!';

          // 1. Save state
          saveCurrentDayWorkoutState(selectedDay, selectedOffset);
          renderCalendarDays();

          // 2. Turn button solid neon lime & update text
          btn.classList.add('plan-confirm-morph-active');
          label.textContent = confirmText;
          if (innerText) innerText.textContent = confirmText;

          // 3. Trigger Jelly Bounce & Floating Sparkles
          triggerPlanConfirmationAnim(btn);

          // 4. After 950ms, morph smoothly back into normal plan mode
          setTimeout(() => {
            btn.classList.add('plan-morph-returning');
            btn.classList.remove('plan-confirm-morph-active');

            setTimeout(() => {
              isCompleted = false;
              resetHoldState();
              updateWorkoutModeForDay(selectedDay, selectedOffset);
              setTimeout(() => {
                btn.classList.remove('plan-morph-returning');
              }, 500);
            }, 50);
          }, 950);
        } else {
          // ── Finish Live Workout (Today) ──
          label.textContent = 'Завершено!';
          if (innerText) innerText.textContent = 'Завершено!';

          // Trigger powerful completion vibration haptic pattern [50ms pulse, 70ms pause, 100ms finish pulse]
          if (navigator.vibrate) {
            try { navigator.vibrate([50, 70, 100]); } catch (_) { }
          }

          setTimeout(() => {
            executeFinishWorkout();
            setTimeout(() => {
              isCompleted = false;
              resetHoldState();
            }, 600);
          }, 220);
        }
      }
    }

    holdAnimationId = requestAnimationFrame(tick);
  }

  // Pointer & Touch events
  btn.addEventListener('click', (e) => {
    if (!isHolding && !isCompleted) {
      if (selectedOffset < 0) {
        // Past day: "Записать в историю"
        const list = document.getElementById('current-workout-exercises-list');
        const hasExercises = list && list.querySelectorAll('.workout-exercise-card-wrapper').length > 0;
        if (!hasExercises) {
          triggerMascotAttentionAnimation();
          return;
        }
        executeFinishWorkout();
      }
    }
  });

  btn.addEventListener('mousedown', (e) => {
    if (e.button === 0) startHold(e);
  });
  window.addEventListener('mouseup', resetHoldState);
  btn.addEventListener('mouseleave', resetHoldState);

  btn.addEventListener('touchstart', (e) => {
    startHold(e);
  }, { passive: true });
  btn.addEventListener('touchend', resetHoldState, { passive: true });
  btn.addEventListener('touchcancel', resetHoldState, { passive: true });
}

// ── Finish Workout Logic ──
function openConfirmFinishModal() {
  const modal = document.getElementById('workout-confirm-finish-modal');
  if (modal) {
    const titleEl = modal.querySelector('h2');
    const subtitleEl = modal.querySelector('span');
    const isPast = selectedOffset < 0;

    if (isPast && titleEl) {
      const targetDateObj = new Date(_now.getTime() + (selectedOffset * 86400000));
      const monthsShort = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
      const dateStr = `${targetDateObj.getDate()} ${monthsShort[targetDateObj.getMonth()]}`;
      titleEl.textContent = `Записать тренировку за ${dateStr} в историю?`;
      if (subtitleEl) subtitleEl.textContent = 'Все выполненные подходы и объём будут сохранены в историю за выбранную дату.';
    } else if (titleEl) {
      titleEl.textContent = 'Действительно завершить тренировку?';
      if (subtitleEl) subtitleEl.textContent = 'Все выполненные подходы и поднятый объём будут сохранены в ваш недельный обзор.';
    }
    modal.classList.add('open');
  }
}

function closeConfirmFinishModal() {
  const modal = document.getElementById('workout-confirm-finish-modal');
  if (modal) {
    modal.classList.remove('open');
  }
}

// ── FLOATING CENTERED NEON GREEN HISTORY CLOCK CELEBRATION (NO MODAL OVERLAY) ──
function triggerHistorySaveCelebrationAnim(dateStr) {
  document.querySelectorAll('.history-clock-floating-badge').forEach(el => el.remove());

  const container = document.createElement('div');
  container.className = 'history-clock-floating-badge';

  container.innerHTML = `
    <div class="history-clock-icon-box-neon">
      <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#B8F526" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9"/>
        <polyline points="12 7 12 12 15 15"/>
      </svg>
    </div>
    <div class="history-clock-toast-pill-neon">Сохранено</div>
  `;

  document.body.appendChild(container);

  // Spawn neon lime vector sparkles around screen center
  const sparkles = ['✦', '★', '✸', '❇', '✦', '★', '◆'];
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight * 0.48;

  const celebSparkleCount = _isTouchDevice ? 6 : 14;
  for (let i = 0; i < celebSparkleCount; i++) {
    const sp = document.createElement('div');
    sp.className = 'playful-floating-sparkle';
    sp.textContent = sparkles[i % sparkles.length];

    const angle = Math.random() * Math.PI * 2;
    const distance = Math.floor(Math.random() * 75) + 30;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - 30;
    const fontSize = Math.floor(Math.random() * 10) + 13;

    sp.style.color = '#B8F526';
    sp.style.left = `${centerX + (Math.random() * 40 - 20)}px`;
    sp.style.top = `${centerY + (Math.random() * 40 - 20)}px`;
    sp.style.fontSize = `${fontSize}px`;
    sp.style.setProperty('--tx', `${tx}px`);
    sp.style.setProperty('--ty', `${ty}px`);

    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), _isTouchDevice ? 700 : 1100);
  }

  if (navigator.vibrate) {
    try { navigator.vibrate([40, 60, 40]); } catch (_) {}
  }

  setTimeout(() => {
    container.remove();
  }, 1500);
}

// ── ULTRA-CLEAN SMOOTH HEIGHT FOLD ANIMATION (APPLE NATIVE QUALITY, 60 FPS) ──
function triggerCleanCardFoldAnimation(callback) {
  const list = document.getElementById('current-workout-exercises-list');
  const cards = list ? list.querySelectorAll('.workout-exercise-card') : [];

  if (cards.length === 0) {
    if (typeof callback === 'function') callback();
    return;
  }

  cards.forEach((card, index) => {
    setTimeout(() => {
      card.classList.add('card-clean-fold-active');
    }, index * 40);
  });

  const totalDuration = 380 + cards.length * 40;
  setTimeout(() => {
    if (list) list.innerHTML = '';
    if (typeof renderEmptyStateIfNoExercises === 'function') renderEmptyStateIfNoExercises();
    if (typeof recalculateWorkoutStats === 'function') recalculateWorkoutStats();
    if (typeof callback === 'function') callback();
  }, totalDuration);
}

let isExecutingFinish = false;

function executeFinishWorkout() {
  if (isExecutingFinish) return;
  isExecutingFinish = true;
  setTimeout(() => { isExecutingFinish = false; }, 1000);

  closeConfirmFinishModal();

  const btn = document.getElementById('btn-hold-to-finish');
  const label = document.getElementById('hold-btn-label');
  const innerText = document.getElementById('hold-fill-inner-text');

  // Stop Live Timer if active
  if (workoutTimer) {
    clearInterval(workoutTimer);
    workoutTimer = null;
  }

  const monthsShort = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const targetDateObj = new Date(_now.getTime() + (selectedOffset * 86400000));
  const shortDate = `${targetDateObj.getDate()} ${monthsShort[targetDateObj.getMonth()]}`;

  if (selectedOffset < 0) {
    // ── PAST DATES: Save to history & play center neon green "Сохранено" animation ──
    const savedSuccess = closeWorkoutCelebration(false, false, false);
    if (savedSuccess === false) {
      isExecutingFinish = false;
      return;
    }
    window.isHoldCompleted = true;

    triggerHistorySaveCelebrationAnim(shortDate);

    if (typeof saveWorkoutDebounceTimer !== 'undefined' && saveWorkoutDebounceTimer) {
      clearTimeout(saveWorkoutDebounceTimer);
    }

    triggerCleanCardFoldAnimation(() => {
      const dateKey = getISOKeyForOffset(selectedOffset);
      delete workoutDaysStore[dateKey];
      delete workoutDaysStore[selectedDay];
      try {
        localStorage.setItem('GYM_WORKOUT_DAYS_STORE', JSON.stringify(workoutDaysStore));
      } catch (e) {}

      window.isHoldCompleted = false;
      if (typeof resetHoldState === 'function') resetHoldState();
      if (typeof updateWorkoutModeForDay === 'function') updateWorkoutModeForDay(selectedDay, selectedOffset);
      if (typeof switchScreen === 'function') switchScreen('screen-home');
      if (typeof openHistoryModal === 'function') openHistoryModal();
    });
  } else {
    // ── TODAY LIVE WORKOUT: Open Celebration Trophy Modal with Rocket Launch & Confetti Burst ──
    const rows = document.querySelectorAll('.wec-set-row');
    let setsCount = 0;
    rows.forEach(row => {
      if (row.querySelector('.wec-check-circle')?.classList.contains('done')) {
        setsCount++;
      }
    });

    if (typeof triggerWorkoutFinishCelebration === 'function') {
      triggerWorkoutFinishCelebration(formatWorkoutTime(workoutSeconds), '0 кг', `${setsCount} подходов`);
    }

    window.isHoldCompleted = true;
    setTimeout(() => {
      window.isHoldCompleted = false;
    }, 1200);
  }
}

let confettiAnimationId = null;

function runCelebrationConfetti() {
  const canvas = document.getElementById('celebration-confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth > 0 ? canvas.offsetWidth : window.innerWidth;
  canvas.height = canvas.offsetHeight > 0 ? canvas.offsetHeight : window.innerHeight;

  // PulseUp Signature Aesthetic: Neon Lime, Electric Chartreuse, Victory Gold & Platinum White
  const colors = [
    '#B8F526', // PulseUp Neon Lime (Dominant)
    '#B8F526',
    '#D4FF33', // Electric Chartreuse
    '#A3E635', // Deep Lime
    '#FFFFFF', // Crisp Platinum Spark
    '#FDE047', // Victory Gold
    'rgba(184, 245, 38, 0.85)' // Soft Neon Glow
  ];
  const particles = [];

  for (let i = 0; i < 130; i++) {
    particles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * 50,
      y: canvas.height / 2 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.85) * 19,
      size: Math.random() * 7 + 3.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 16,
      opacity: 1,
      shape: Math.random() > 0.35 ? 'rect' : 'circle',
      isStar: Math.random() > 0.85
    });
  }

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let activeCount = 0;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.38; // gravity
      p.vx *= 0.985;
      p.rotation += p.vRot;
      if (p.y > canvas.height * 0.65) {
        p.opacity -= 0.016;
      }

      if (p.opacity > 0) {
        activeCount++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    });

    if (activeCount > 0) {
      confettiAnimationId = requestAnimationFrame(frame);
    }
  }

  if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
  confettiAnimationId = requestAnimationFrame(frame);
}

function triggerWorkoutFinishCelebration(timeStr, volumeStr, setsStr) {
  const overlay = document.getElementById('workout-celebration-overlay');
  const btn = document.getElementById('mascot-giant-btn');
  const app = document.getElementById('app');

  const formattedTime = formatWorkoutTime(workoutSeconds);
  const estimatedCals = calculateRealisticWorkoutCalories(workoutSeconds);

  const rows = document.querySelectorAll('.wec-set-row');
  let totalVolumeKg = 0;
  rows.forEach(row => {
    const isDone = row.querySelector('.wec-check-circle')?.classList.contains('done') || false;
    if (isDone) {
      const weight = parseFloat(row.querySelector('.wec-input.weight')?.value) || 0;
      const reps = parseFloat(row.querySelector('.wec-input.reps')?.value) || 0;
      totalVolumeKg += (weight * reps);
    }
  });

  const formattedVolHTML = formatWorkoutVolume(totalVolumeKg);
  const formattedCalsHTML = formatWorkoutCalories(estimatedCals);
  const formattedCalsText = formattedCalsHTML.replace(/<[^>]*>/g, '');
  const formattedVolText = formattedVolHTML.replace(/<[^>]*>/g, '');

  // Populate celebration stats
  const cTime = document.getElementById('c-stat-time');
  const cVol = document.getElementById('c-stat-volume');
  const cSets = document.getElementById('c-stat-sets');
  const cCals = document.getElementById('c-stat-cals');

  if (cTime) cTime.textContent = formattedTime;
  if (cVol) cVol.textContent = formattedVolText;
  if (cSets) cSets.textContent = setsStr;
  if (cCals) cCals.textContent = `~${formattedCalsText}`;

  const sTime = document.getElementById('summary-workout-time');
  const sVol = document.getElementById('summary-workout-volume');
  const sSets = document.getElementById('summary-workout-sets');
  const sCals = document.getElementById('summary-workout-cals');

  if (sTime) sTime.textContent = formattedTime;
  if (sVol) sVol.innerHTML = formattedVolHTML;
  if (sSets) sSets.textContent = setsStr;
  if (sCals) sCals.innerHTML = formattedCalsHTML;

  if (btn && app) {
    // Mascot rocket launch to screen center with Victory Trophy icon
    document.querySelectorAll('.flying-neon-hero-plus').forEach(el => el.remove());

    const btnRect = btn.getBoundingClientRect();
    const appRect = app.getBoundingClientRect();

    const rocket = document.createElement('div');
    rocket.className = 'flying-neon-hero-plus';
    rocket.style.left = `${btnRect.left - appRect.left}px`;
    rocket.style.top = `${btnRect.top - appRect.top}px`;
    rocket.style.width = '54px';
    rocket.style.height = '54px';
    rocket.innerHTML = `
      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#0E1107" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" />
        <path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" />
        <path d="M6 3h12v7a6 6 0 0 1-12 0V3z" />
        <path d="M12 16v4M8 20h8" />
      </svg>
    `;
    app.appendChild(rocket);

    // Launch rocket to center with 720-degree spin
    requestAnimationFrame(() => {
      rocket.style.left = '50%';
      rocket.style.top = '40%';
      rocket.style.transform = 'translate(-50%, -50%) scale(1.6) rotate(720deg)';
      rocket.style.boxShadow = '0 0 60px rgba(184, 245, 38, 1), 0 0 30px rgba(253, 224, 71, 1)';
    });

    setTimeout(() => {
      // Explode and dissolve rocket
      rocket.style.opacity = '0';
      rocket.style.transform = 'translate(-50%, -50%) scale(2.2) rotate(840deg)';

      setTimeout(() => {
        rocket.remove();
        document.querySelectorAll('.flying-neon-hero-plus').forEach(el => el.remove());
      }, 150);

      // Open celebration overlay with confetti
      if (overlay) overlay.classList.add('active');
      runCelebrationConfetti();
    }, 420);
  } else {
    if (overlay) overlay.classList.add('active');
    runCelebrationConfetti();
  }
}

function closeWorkoutCelebration(openModal = false, redirectHome = true, clearDOM = true) {
  const overlay = document.getElementById('workout-celebration-overlay');
  const wasOverlayActive = overlay && overlay.classList.contains('active');
  if (overlay) overlay.classList.remove('active');
  if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);

  const modal = document.getElementById('workout-summary-modal');
  if (modal) {
    modal.classList.remove('open');
  }

  const dateKey = getISOKeyForOffset(selectedOffset);

  // Calculate session duration in minutes (0 for past recorded workouts, or elapsed workoutSeconds for live workouts)
  const sessionMins = selectedOffset < 0 ? 0 : Math.max(1, Math.round(workoutSeconds / 60));

  // 1. Force save active DOM state to workoutDaysStore for selected date
  saveCurrentDayWorkoutState(selectedDay, selectedOffset);

  // 2. Parse active DOM cards directly if present, else fallback to workoutDaysStore
  const exercisesData = [];
  let sessionVolumeKg = 0;

  const listContainer = document.getElementById('current-workout-exercises-list');
  const domCards = listContainer ? listContainer.querySelectorAll('.workout-exercise-card') : [];

  if (domCards.length > 0) {
    domCards.forEach(card => {
      const name = card.querySelector('.wec-name')?.textContent.trim() || 'Упражнение';
      const setRows = card.querySelectorAll('.wec-set-row');
      const sets = [];
      setRows.forEach(row => {
        const isCardioRow = row.classList.contains('cardio-row');
        if (isCardioRow) {
          const distance = parseFloat(row.querySelector('.wec-input.distance')?.value) || 0;
          const minutes = parseFloat(row.querySelector('.wec-input.minutes')?.value) || 0;
          sets.push({ distance, minutes, isCardio: true });
        } else {
          const weight = parseFloat(row.querySelector('.wec-input.weight')?.value) || 0;
          const reps = parseFloat(row.querySelector('.wec-input.reps')?.value) || 0;
          sets.push({ weight, reps });
          sessionVolumeKg += (weight * reps);
        }
      });
      exercisesData.push({
        name,
        sets: sets.length > 0 ? sets : [{ weight: 60, reps: 10 }]
      });
    });
  } else {
    const storedExercises = workoutDaysStore[dateKey] || workoutDaysStore[selectedDay] || [];
    if (storedExercises.length > 0) {
      storedExercises.forEach(ex => {
        const sets = (ex.sets || []).map(s => ({
          weight: parseFloat(s.weight || s.distance || s.dist || s.w) || 0,
          reps: parseFloat(s.reps || s.minutes || s.mins || s.r) || 0
        }));
        const vol = sets.reduce((acc, curr) => acc + (curr.weight * curr.reps), 0);
        sessionVolumeKg += vol;
        exercisesData.push({
          name: ex.name || 'Упражнение',
          sets: sets.length > 0 ? sets : [{ weight: 60, reps: 10 }]
        });
      });
    }
  }

  // If no exercises in DOM or store, exit cleanly to home screen without saving empty phantom workout
  if (exercisesData.length === 0) {
    if (typeof switchScreen === 'function') {
      switchScreen('screen-home');
    }
    return true;
  }

  const monthsShort = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const targetDateObj = new Date(_now.getTime() + (selectedOffset * 86400000));
  const formattedDate = `${targetDateObj.getDate()} ${monthsShort[targetDateObj.getMonth()]} ${targetDateObj.getFullYear()}`;

  const newHistoryItem = {
    id: 'hist_' + Date.now(),
    date: formattedDate,
    timestamp: targetDateObj.getTime(),
    durationMins: sessionMins,
    totalVolumeKg: sessionVolumeKg,
    exercises: exercisesData
  };

  // Always append new workout session so multiple workouts per day are preserved!
  const currentHistory = getWorkoutHistory();
  currentHistory.unshift(newHistoryItem);
  saveWorkoutHistory(currentHistory);

  // Increment weekly overview metrics
  if (typeof weeklyStats !== 'undefined') {
    weeklyStats.workouts = (weeklyStats.workouts || 0) + 1;
    weeklyStats.totalMinutes = (weeklyStats.totalMinutes || 0) + sessionMins;
    weeklyStats.totalVolumeKg = (weeklyStats.totalVolumeKg || 0) + sessionVolumeKg;
    if (typeof saveWeeklyStats === 'function') saveWeeklyStats();
  }

  // Mark current selected day as completed in calendar
  if (typeof daysData !== 'undefined' && Array.isArray(daysData)) {
    const activeDayObj = daysData.find(d => d.day === selectedDay);
    if (activeDayObj) activeDayObj.hasEvent = true;
  }

  // Clear live workout state & timer
  workoutSeconds = 0;
  if (workoutTimer) {
    clearInterval(workoutTimer);
    workoutTimer = null;
  }
  const timeEl = document.getElementById('live-session-time');
  if (timeEl) timeEl.textContent = '00:00';

  // Clear active day store & list for completed live workout so active mini bar vanishes
  delete workoutDaysStore[dateKey];
  delete workoutDaysStore[selectedDay];
  try {
    localStorage.setItem('GYM_WORKOUT_DAYS_STORE', JSON.stringify(workoutDaysStore));
  } catch (e) {}

  if (clearDOM && listContainer) listContainer.innerHTML = '';
  if (typeof renderEmptyStateIfNoExercises === 'function') renderEmptyStateIfNoExercises();
  if (typeof recalculateWorkoutStats === 'function') recalculateWorkoutStats();
  if (typeof updateFloatingWorkoutBar === 'function') updateFloatingWorkoutBar('screen-home');

  if (redirectHome && typeof switchScreen === 'function') {
    switchScreen('screen-home');
  }

  // Defer heavy background DOM grid re-renders to requestAnimationFrame so screen switch is 60 FPS
  requestAnimationFrame(() => {
    if (typeof renderHistoryList === 'function') renderHistoryList();
    if (typeof renderCalendarDays === 'function') renderCalendarDays();
    if (typeof renderFullMonthGrid === 'function') renderFullMonthGrid();
  });
  return true;
}

// ==========================================================================
// ADMIN DATABASE MANAGEMENT CONTROLLER
// ==========================================================================

function updateAdminSummaryStats() {
  const count = window.ALL_EXERCISES ? window.ALL_EXERCISES.length : 185;
  const adminSummary = document.getElementById('admin-summary-count');
  const adminDbTotal = document.getElementById('admin-db-total-count');
  if (adminSummary) adminSummary.textContent = `${count} упражнений в базе`;
  if (adminDbTotal) adminDbTotal.textContent = `Всего: ${count} упражнений`;
}

function renderAdminExercisesList() {
  const container = document.getElementById('admin-exercises-list');
  if (!container || !window.ALL_EXERCISES) return;

  const searchQuery = document.getElementById('admin-search-input')?.value.toLowerCase().trim() || '';
  container.innerHTML = '';

  let matchedCount = 0;

  const fragment = document.createDocumentFragment();

  window.ALL_EXERCISES.forEach((ex, index) => {
    const primaryList = ex.primary || [];
    const secondaryList = ex.secondary || [];

    let categoryMatch = true;
    if (currentAdminCategoryFilter !== 'all') {
      categoryMatch = primaryList.includes(currentAdminCategoryFilter) || secondaryList.includes(currentAdminCategoryFilter);
    }

    const nameMatch = ex.name.toLowerCase().includes(searchQuery);
    const equipMatch = (equipmentLabels[ex.equipment] || '').toLowerCase().includes(searchQuery);

    if (categoryMatch && (searchQuery === '' || nameMatch || equipMatch)) {
      matchedCount++;
      const icon = equipmentIcons[ex.equipment] || '🏋️';
      const equipName = equipmentLabels[ex.equipment] || ex.equipment;
      const firstMuscleKey = (primaryList.length > 0) ? primaryList[0] : null;
      const primaryNames = firstMuscleKey ? (muscleLabels[firstMuscleKey] || firstMuscleKey) : 'Все тело';

      const card = document.createElement('div');
      card.className = 'admin-ex-card';

      const adminPreviewHtml = ex.image
        ? `<img src="${ex.image}" alt="${ex.name}" class="admin-preview-img" width="42" height="42" loading="lazy" decoding="async">`
        : `<div class="admin-card-icon">${icon}</div>`;

      card.innerHTML = `
        <div class="admin-card-left">
          ${adminPreviewHtml}
          <div class="admin-card-text">
            <span class="admin-card-name" title="${ex.name}">${ex.name}</span>
            <span class="admin-card-meta">${primaryNames || 'Все тело'} • ${equipName}</span>
          </div>
        </div>
        <div class="admin-actions-row">
          <button class="admin-btn-action" onclick="openExerciseDetailByName('${ex.name.replace(/'/g, "\\'")}')" title="Просмотр">👁️</button>
          <button class="admin-btn-action delete" onclick="deleteExerciseFromDatabase('${ex.name.replace(/'/g, "\\'")}')" title="Удалить из базы">🗑️</button>
        </div>
      `;

      fragment.appendChild(card);
    }
  });

  container.appendChild(fragment);

  updateAdminSummaryStats();
}

function filterAdminCategory(cat) {
  currentAdminCategoryFilter = cat;
  document.querySelectorAll('#screen-admin .lib-chip').forEach(chip => {
    chip.classList.remove('active');
  });
  if (event && event.target) {
    event.target.classList.add('active');
  }
  renderAdminExercisesList();
}

function deleteExerciseFromDatabase(name) {
  if (confirm(`Вы уверены, что хотите удалить упражнение «${name}» из общей базы данных?`)) {
    window.ALL_EXERCISES = window.ALL_EXERCISES.filter(ex => ex.name !== name);

    // Also remove from local storage custom list if present
    try {
      const existing = localStorage.getItem('CUSTOM_GYM_EXERCISES');
      if (existing) {
        let customList = JSON.parse(existing).filter(ex => ex.name !== name);
        localStorage.setItem('CUSTOM_GYM_EXERCISES', JSON.stringify(customList));
      }
    } catch (e) { }

    renderAdminExercisesList();
    renderLibraryExercises();
  }
}

function openCreateExerciseModal() {
  const modal = document.getElementById('create-exercise-modal');
  if (modal) {
    modal.classList.add('open');
  }
}

function closeCreateExerciseModal() {
  const modal = document.getElementById('create-exercise-modal');
  if (modal) {
    modal.classList.remove('open');
  }
}

function handleCreateExerciseSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('new-ex-name')?.value.trim();
  const image = document.getElementById('new-ex-image')?.value.trim() || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80';
  const region = document.getElementById('new-ex-region')?.value || 'chest';
  const equipment = document.getElementById('new-ex-equipment')?.value || 'BARBELL';
  const technique = document.getElementById('new-ex-technique')?.value.trim() || '';

  // Read text inputs for primary & secondary muscles
  const primaryRaw = document.getElementById('new-ex-primary-text')?.value.trim() || region;
  const secondaryRaw = document.getElementById('new-ex-secondary-text')?.value.trim() || '';

  const primary = primaryRaw.split(',').map(s => s.trim()).filter(Boolean);
  if (primary.length === 0) primary.push(region);

  const secondary = secondaryRaw.split(',').map(s => s.trim()).filter(Boolean);

  const newExercise = {
    name,
    equipment,
    difficulty: 'MEDIUM',
    exerciseType: 'STRENGTH',
    description: `Целевые мышцы: ${primary.join(', ')}.`,
    technique,
    primary,
    secondary,
    image
  };

  // Add to in-memory global array
  window.ALL_EXERCISES.unshift(newExercise);

  // Save to LocalStorage
  saveCustomExerciseToLocalStorage(newExercise);

  // Reset form
  document.getElementById('create-exercise-form')?.reset();
  closeCreateExerciseModal();

  // Refresh lists
  renderAdminExercisesList();
  renderLibraryExercises();

  alert(`✅ Упражнение «${name}» успешно добавлено в общую базу данных!`);
}

// ==========================================================================
// BARBELL PLATE CALCULATOR CONTROLLER
// ==========================================================================

let currentBarWeight = 20;
let currentTargetWeight = 100;
const plateDenominations = [25, 20, 15, 10, 5, 2.5, 1.25];

const plateColorClasses = {
  25: 'p-25',
  20: 'p-20',
  15: 'p-15',
  10: 'p-10',
  5: 'p-5',
  2.5: 'p-2-5',
  1.25: 'p-1-25'
};

function openBarbellCalculatorModal() {
  const modal = document.getElementById('barbell-calculator-modal');
  if (!modal) return;

  // Auto-detect last uncompleted set weight in active workout
  const allSetRows = document.querySelectorAll('.wec-set-row');
  let detectedWeight = null;

  for (let i = 0; i < allSetRows.length; i++) {
    const row = allSetRows[i];
    const checkBtn = row.querySelector('.wec-check-circle');
    const isDone = checkBtn && checkBtn.classList.contains('done');
    if (!isDone) {
      const w = parseFloat(row.querySelector('.wec-input.weight')?.value);
      if (!isNaN(w) && w > 0) {
        detectedWeight = w;
        break;
      }
    }
  }

  // If all are completed or none started, pick the last row's weight
  if (detectedWeight === null && allSetRows.length > 0) {
    const lastRow = allSetRows[allSetRows.length - 1];
    const w = parseFloat(lastRow.querySelector('.wec-input.weight')?.value);
    if (!isNaN(w) && w > 0) detectedWeight = w;
  }

  if (detectedWeight !== null) {
    currentTargetWeight = detectedWeight;
    const input = document.getElementById('calc-target-weight-input');
    if (input) input.value = currentTargetWeight;
  }

  modal.classList.add('open');
  updateBarbellCalculator();
  requestAnimationFrame(() => {
    if (modal) modal.scrollTop = 0;
    const card = modal.querySelector('.library-modal-card');
    if (card) card.scrollTop = 0;
    const body = modal.querySelector('.scroll-body');
    if (body) body.scrollTop = 0;
  });
}

function closeBarbellCalculatorModal() {
  const modal = document.getElementById('barbell-calculator-modal');
  if (modal) {
    modal.classList.remove('open');
  }
}

function selectBarWeight(weight, btn) {
  currentBarWeight = weight;
  document.querySelectorAll('.calc-bar-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  updateBarbellCalculator();
}

const MAX_BARBELL_WEIGHT = 1000;

function adjustBarbellWeight(delta) {
  currentTargetWeight = Math.round(Math.min(MAX_BARBELL_WEIGHT, Math.max(currentBarWeight, currentTargetWeight + delta)) * 100) / 100;
  const input = document.getElementById('calc-target-weight-input');
  if (input) input.value = currentTargetWeight;
  updateBarbellCalculator();
}

function onTargetWeightInput() {
  const input = document.getElementById('calc-target-weight-input');
  let val = parseFloat(input?.value);
  if (isNaN(val)) val = currentBarWeight;
  if (val > MAX_BARBELL_WEIGHT) {
    val = MAX_BARBELL_WEIGHT;
    if (input) input.value = MAX_BARBELL_WEIGHT;
  }
  currentTargetWeight = Math.round(Math.min(MAX_BARBELL_WEIGHT, Math.max(currentBarWeight, val)) * 100) / 100;
  updateBarbellCalculator();
}

function updateBarbellCalculator() {
  const container = document.getElementById('barbell-visual-container');
  if (container) {
    if (currentBarWeight === 10) {
      container.classList.add('is-ez-bar');
    } else {
      container.classList.remove('is-ez-bar');
    }
  }

  const totalBadge = document.getElementById('visual-total-badge');
  const totalPlatesEl = document.getElementById('calc-total-plates-weight');
  const platesListEl = document.getElementById('calc-plates-list');
  const leftSleeveEl = document.getElementById('visual-plates-left');
  const rightSleeveEl = document.getElementById('visual-plates-right');

  if (totalBadge) totalBadge.textContent = `${currentTargetWeight} кг`;

  const weightNeeded = Math.max(0, currentTargetWeight - currentBarWeight);
  const perSideWeight = weightNeeded / 2;

  if (totalPlatesEl) {
    const totalPlatesFormatted = weightNeeded.toFixed(2).replace(/\.00$/, '');
    totalPlatesEl.textContent = `${totalPlatesFormatted} кг`;
  }

  // Greedy plate calculation per side
  let remainder = perSideWeight;
  const plateCounts = {};
  const orderedPlates = [];

  plateDenominations.forEach(plate => {
    if (remainder >= plate) {
      const count = Math.floor(remainder / plate);
      plateCounts[plate] = count;
      remainder = Math.round((remainder - (count * plate)) * 100) / 100;
      for (let i = 0; i < count; i++) {
        orderedPlates.push(plate);
      }
    }
  });

  // Render Breakdown List Pills (Простой общий вид 2x10, 4x20 и т.д.)
  if (platesListEl) {
    platesListEl.innerHTML = '';
    const keys = Object.keys(plateCounts);
    if (keys.length === 0 && remainder === 0) {
      platesListEl.innerHTML = '<span style="font-size: 12px; color: var(--text-muted);">Только пустой гриф (без блинов)</span>';
    } else {
      keys.forEach(pStr => {
        const p = parseFloat(pStr);
        const countPerSide = plateCounts[p];
        const totalCount = countPerSide * 2;
        const colorClass = plateColorClasses[p] || 'p-20';

        const pill = document.createElement('div');
        pill.className = 'calc-plate-pill';
        pill.innerHTML = `
          <div class="calc-plate-dot ${colorClass}"></div>
          <span><b>${totalCount} × ${p} кг</b></span>
        `;
        platesListEl.appendChild(pill);
      });
    }
  }

  // Render Visual Plates on Barbell (Safety capped to max 12 visual plates per sleeve)
  if (leftSleeveEl && rightSleeveEl) {
    leftSleeveEl.innerHTML = '';
    rightSleeveEl.innerHTML = '';

    const visiblePlates = orderedPlates.slice(0, 12);
    visiblePlates.forEach(plate => {
      const colorClass = plateColorClasses[plate] || 'p-20';
      const leftPlate = document.createElement('div');
      leftPlate.className = `visual-plate-item ${colorClass}`;
      leftPlate.title = `${plate} кг`;

      const rightPlate = document.createElement('div');
      rightPlate.className = `visual-plate-item ${colorClass}`;
      rightPlate.title = `${plate} кг`;

      leftSleeveEl.appendChild(leftPlate);
      rightSleeveEl.appendChild(rightPlate);
    });
  }
}

// ── Mobile Bottom Sheet Velocity Swipe-Down to Dismiss (TOP HANDLE ONLY) ──
function initBottomSheetSwipeDown(modalId, closeFn) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  const card = modal.querySelector('.library-modal-card, .detail-modal-card');
  if (!card) return;

  const dragIndicator = card.querySelector('.modal-drag-indicator');

  let startY = 0;
  let currentY = 0;
  let lastY = 0;
  let lastTime = 0;
  let velocity = 0;
  let isDragging = false;
  let rafId = null;

  const updateDragPosition = () => {
    if (!isDragging) return;
    let deltaY = currentY - startY;
    if (deltaY < 0) {
      deltaY = deltaY * 0.45;
    }
    card.style.transform = `translateY(${deltaY}px)`;
    rafId = null;
  };

  const onTouchStart = (e) => {
    // If target is inside interactive elements, forms, search, filters, or scrollable list content, NEVER start drag
    if (e.target && (
      e.target.tagName === 'INPUT' ||
      e.target.tagName === 'BUTTON' ||
      e.target.tagName === 'SELECT' ||
      e.target.tagName === 'TEXTAREA' ||
      e.target.closest('button') ||
      e.target.closest('input') ||
      e.target.closest('select') ||
      e.target.closest('textarea') ||
      e.target.closest('.modal-search-box') ||
      e.target.closest('.modal-filter-chips-row') ||
      e.target.closest('.library-items-scroll-list') ||
      e.target.closest('.detail-modal-scroll-body') ||
      e.target.closest('.lib-exercise-item') ||
      e.target.closest('.alt-exercise-card') ||
      e.target.closest('.create-exercise-form-scroll') ||
      e.target.closest('.calc-weight-control-card') ||
      e.target.closest('.calc-control-group')
    )) {
      return;
    }

    const touchY = e.touches ? e.touches[0].clientY : e.clientY;
    const rect = card.getBoundingClientRect();

    const isTopDragIndicator = !!e.target.closest('.modal-drag-indicator');
    const isTopBarHeader = !!e.target.closest('.modal-top-bar') || !!e.target.closest('.full-cal-modal-header');
    const isTopCardZone = (touchY >= rect.top && touchY <= rect.top + 60);

    if (isTopDragIndicator || isTopBarHeader || isTopCardZone) {
      startY = touchY;
      currentY = startY;
      lastY = startY;
      lastTime = performance.now();
      velocity = 0;
      isDragging = true;
      card.style.transition = 'none';
      card.style.willChange = 'transform';
      if (dragIndicator) dragIndicator.classList.add('dragging');
    }
  };

  const onTouchMove = (e) => {
    if (!isDragging) return;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    const now = performance.now();
    const dt = now - lastTime;

    if (dt > 0) {
      velocity = (y - lastY) / dt;
      lastY = y;
      lastTime = now;
    }

    currentY = y;
    if (!rafId) {
      rafId = requestAnimationFrame(updateDragPosition);
    }
    if (e.cancelable && (y - startY > 5)) {
      e.preventDefault();
    }
  };

  const onTouchEnd = () => {
    if (!isDragging) return;
    isDragging = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (dragIndicator) dragIndicator.classList.remove('dragging');

    const deltaY = currentY - startY;

    const shouldDismiss = (deltaY > 75) || (velocity > 0.4 && deltaY > 15);

    if (shouldDismiss) {
      const duration = Math.max(0.14, Math.min(0.28, 0.25 / (Math.abs(velocity) || 1)));
      card.style.transition = `transform ${duration}s cubic-bezier(0.32, 1, 0.23, 1)`;
      card.style.transform = 'translateY(105%)';

      if (navigator.vibrate) {
        try { navigator.vibrate(12); } catch (_) { }
      }

      setTimeout(() => {
        closeFn();
        card.style.transform = '';
        card.style.transition = '';
        card.style.willChange = '';
      }, duration * 1000);
    } else {
      card.style.transition = 'transform 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      card.style.transform = 'translateY(0)';
      setTimeout(() => {
        card.style.transition = '';
        card.style.willChange = '';
      }, 350);
    }
  };

  card.addEventListener('touchstart', onTouchStart, { passive: true });
  card.addEventListener('touchmove', onTouchMove, { passive: false });
  card.addEventListener('touchend', onTouchEnd, { passive: true });
  card.addEventListener('mousedown', onTouchStart);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeFn();
    }
  });

  window.addEventListener('mousemove', (e) => { if (isDragging) onTouchMove(e); });
  window.addEventListener('mouseup', () => { if (isDragging) onTouchEnd(); });
}

function isLiveWorkoutActive() {
  const currentScreen = document.querySelector('.screen.active')?.id;
  // If user is actively inside screen-workout during live session
  if (currentScreen === 'screen-workout') return true;
  // If live workout is running in background (mini-bar is active)
  if (workoutTimer !== null && workoutSeconds > 0) return true;
  return false;
}

function initRandomGiantBtnAnimation() {
  const btn = document.querySelector('.giant-neon-action-btn');
  if (!btn) return;

  const animList = ['anim-bounce', 'anim-wiggle', 'anim-pop', 'anim-spin', 'anim-jelly', 'anim-heartbeat', 'anim-float'];
  let lastAnim = '';

  function triggerRandomBounce() {
    // Only animate when NO live workout is currently in progress, and user is not hovering/interacting
    if (!isLiveWorkoutActive() && !btn.matches(':hover') && !btn.matches(':active')) {
      // Pick a random animation guaranteed NOT to repeat the previous one
      const pool = animList.filter(a => a !== lastAnim);
      const chosenAnim = pool[Math.floor(Math.random() * pool.length)];
      lastAnim = chosenAnim;

      btn.classList.remove(...animList);
      void btn.offsetWidth; // trigger reflow
      btn.classList.add(chosenAnim);

      setTimeout(() => {
        btn.classList.remove(chosenAnim);
      }, 1350);
    }

    // Trigger next animation every 4 to 7.5 seconds
    const nextDelay = Math.random() * 3500 + 4000;
    setTimeout(triggerRandomBounce, nextDelay);
  }

  // First playful jump after 2.2 seconds
  setTimeout(triggerRandomBounce, 2200);
}

// ==========================================================================
// MASCOT HOLD & DRAG REST TIMER CONTROLLER
// ==========================================================================

let mascotTimerAnimFrame = null;
let mascotRestTimerTotalSec = 90; // default 1:30
let mascotTimerStartTime = 0;
let mascotTimerEndTime = 0;
let isMascotTimerRunning = false;

let isMascotHolding = false;
let isMascotScrubbing = false;
let mascotHoldStartTimer = null;
let mascotTouchStartX = 0;

const CIRCUMFERENCE = 2 * Math.PI * 30; // ~188.495

function updateMascotTimerRingUI(remainingFraction, displaySec) {
  const circle = document.getElementById('mascot-timer-progress-circle');
  const btn = document.getElementById('mascot-giant-btn');

  const fraction = Math.max(0, Math.min(1, remainingFraction));

  if (circle) {
    const offset = CIRCUMFERENCE * (1 - fraction);
    circle.style.strokeDashoffset = offset;
  }

  // 15 seconds warning pulse (Pulses 15s before countdown finishes)
  if (btn) {
    const isWarning = displaySec > 0 && displaySec <= 15;
    if (isWarning && !btn.classList.contains('timer-warning')) {
      btn.classList.add('timer-warning');
    } else if (!isWarning && btn.classList.contains('timer-warning')) {
      btn.classList.remove('timer-warning');
    }
  }
}

function startMascotRestTimer(durationSec) {
  stopMascotRestTimer();
  lastTimerStartTimestamp = Date.now();
  mascotRestTimerTotalSec = durationSec;
  isMascotTimerRunning = true;

  const btn = document.getElementById('mascot-giant-btn');
  const ringSvg = document.getElementById('mascot-timer-ring-svg');
  const hud = document.getElementById('mascot-timer-hud');
  if (ringSvg) ringSvg.classList.add('active');
  if (hud) hud.classList.remove('active');
  if (btn) btn.classList.add('timer-running');

  // Keep Hourglass icon active during entire rest countdown
  setMascotActiveIcon('mascot-icon-hourglass');

  const durationMs = durationSec * 1000;
  mascotTimerStartTime = performance.now();
  mascotTimerEndTime = mascotTimerStartTime + durationMs;

  function loop(now) {
    if (!isMascotTimerRunning) return;

    const remainingMs = Math.max(0, mascotTimerEndTime - now);
    const fraction = remainingMs / durationMs;
    const remainingSecCeil = Math.ceil(remainingMs / 1000);

    updateMascotTimerRingUI(fraction, remainingSecCeil);

    if (remainingMs > 0) {
      mascotTimerAnimFrame = requestAnimationFrame(loop);
    } else {
      finishMascotRestTimer();
    }
  }

  mascotTimerAnimFrame = requestAnimationFrame(loop);
}

function triggerMascotCelebration(btn) {
  if (!btn) return;

  // 1. Jelly celebration bounce on button
  btn.classList.add('anim-jelly');
  setTimeout(() => btn.classList.remove('anim-jelly'), 900);

  // 2. Neon Shockwave Ring
  const ring = document.createElement('div');
  ring.className = 'mascot-timer-shockwave';
  btn.appendChild(ring);
  setTimeout(() => ring.remove(), 700);

  // 3. Neon Spark Particles Burst
  const colors = ['#B8F526', '#00F0FF', '#FFFFFF', '#FFE600'];
  for (let i = 0; i < 14; i++) {
    const spark = document.createElement('div');
    spark.className = 'mascot-timer-spark';
    const angle = (i / 14) * 360 + (Math.random() * 20 - 10);
    const dist = 35 + Math.random() * 45;
    const color = colors[i % colors.length];

    spark.style.setProperty('--angle', `${angle}deg`);
    spark.style.setProperty('--dist', `${dist}px`);
    spark.style.backgroundColor = color;
    spark.style.boxShadow = `0 0 8px ${color}`;

    btn.appendChild(spark);
    setTimeout(() => spark.remove(), 600);
  }
}

function finishMascotRestTimer() {
  stopMascotRestTimer();

  const btn = document.getElementById('mascot-giant-btn');
  const hud = document.getElementById('mascot-timer-hud');
  if (hud) hud.classList.remove('active');

  if (btn) {
    btn.classList.remove('timer-warning', 'timer-running');
    triggerMascotCelebration(btn);
  }

  if (navigator.vibrate) {
    try { navigator.vibrate([80, 100, 80, 100]); } catch (_) { }
  }
}

function stopMascotRestTimer() {
  if (mascotTimerAnimFrame) {
    cancelAnimationFrame(mascotTimerAnimFrame);
    mascotTimerAnimFrame = null;
  }
  isMascotTimerRunning = false;

  const ringSvg = document.getElementById('mascot-timer-ring-svg');
  const hud = document.getElementById('mascot-timer-hud');
  const btn = document.getElementById('mascot-giant-btn');

  if (ringSvg) ringSvg.classList.remove('active');
  if (hud) hud.classList.remove('active');
  if (btn) btn.classList.remove('timer-warning', 'timer-running');

  const currentActive = document.querySelector('.screen.active');
  const currentScreenId = currentActive ? currentActive.id : 'screen-home';
  updateMascotIconForScreen(currentScreenId);
}

function isWorkoutScreenActive() {
  const currentActive = document.querySelector('.screen.active');
  const currentScreenId = currentActive ? currentActive.id : 'screen-home';
  return currentScreenId === 'screen-workout';
}

function selectTimerPreset(sec) {
  mascotRestTimerTotalSec = sec;
  const btn = document.getElementById('mascot-giant-btn');
  if (btn) btn.setAttribute('data-preset', sec);
  document.querySelectorAll('.timer-preset-chip').forEach(chip => {
    const chipSec = parseInt(chip.getAttribute('data-sec'), 10);
    if (chipSec === sec) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });
}

function initMascotTimerGesture() {
  const btn = document.getElementById('mascot-giant-btn');
  const hud = document.getElementById('mascot-timer-hud');
  if (!btn) return;

  function onPointerDown(e) {
    isMascotHolding = true;
    isMascotScrubbing = false;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    mascotTouchStartX = clientX;
    selectTimerPreset(60); // Default to 60s

    // After 180ms of holding, enter timer scrub mode with Hourglass icon!
    mascotHoldStartTimer = setTimeout(() => {
      if (isMascotHolding) {
        isMascotScrubbing = true;
        btn.classList.add('timer-scrubbing');

        // Morph icon to glowing Hourglass
        setMascotActiveIcon('mascot-icon-hourglass');

        if (hud) hud.classList.add('active');

        const ringSvg = document.getElementById('mascot-timer-ring-svg');
        if (ringSvg) ringSvg.classList.add('active');
        updateMascotTimerRingUI(1, mascotRestTimerTotalSec);

        if (navigator.vibrate) {
          try { navigator.vibrate(30); } catch (_) { }
        }
      }
    }, 180);
  }

  function onPointerMove(e) {
    if (!isMascotHolding) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const deltaX = clientX - mascotTouchStartX;

    // If moved > 8px before 180ms, trigger scrub mode immediately
    if (!isMascotScrubbing && Math.abs(deltaX) > 8) {
      clearTimeout(mascotHoldStartTimer);
      isMascotScrubbing = true;
      btn.classList.add('timer-scrubbing');
      setMascotActiveIcon('mascot-icon-hourglass');
      if (hud) hud.classList.add('active');
      const ringSvg = document.getElementById('mascot-timer-ring-svg');
      if (ringSvg) ringSvg.classList.add('active');
    }

    if (isMascotScrubbing) {
      // 3 Snap Presets: 30s (left), 60s (center), 120s (right)
      let selectedSec = 60;
      if (deltaX < -25) {
        selectedSec = 30;
      } else if (deltaX > 25) {
        selectedSec = 120;
      }

      if (selectedSec !== mascotRestTimerTotalSec) {
        selectTimerPreset(selectedSec);
        if (navigator.vibrate) {
          try { navigator.vibrate(15); } catch (_) { }
        }
      }

      updateMascotTimerRingUI(1, mascotRestTimerTotalSec);
    }
  }

  function onPointerUp(e) {
    clearTimeout(mascotHoldStartTimer);
    btn.classList.remove('timer-scrubbing');
    if (hud) hud.classList.remove('active');

    if (isMascotScrubbing) {
      isMascotHolding = false;
      isMascotScrubbing = false;
      startMascotRestTimer(mascotRestTimerTotalSec);
    } else if (isMascotHolding) {
      isMascotHolding = false;
      if (isMascotTimerRunning) {
        lastTimerCancelTimestamp = Date.now();
        stopMascotRestTimer();
      }
    }
  }

  // Touch Events
  btn.addEventListener('touchstart', onPointerDown, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: true });
  window.addEventListener('touchend', onPointerUp, { passive: true });

  // Mouse Events
  btn.addEventListener('mousedown', (e) => {
    if (e.button === 0) onPointerDown(e);
  });
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);
}

// Mobile performance: detect touch device once
const _isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

function init3DParallaxCards() {
  // Skip 3D parallax entirely on touch devices — no hover, saves CPU/GPU
  if (_isTouchDevice) return;

  let ticking = false;
  document.addEventListener('mousemove', (e) => {
    if (!ticking) {
      const target = e.target;
      const clientX = e.clientX;
      const clientY = e.clientY;
      window.requestAnimationFrame(() => {
        ticking = false;
        const card = target && target.closest ? target.closest('.workout-exercise-card, .library-exercise-item, .calc-breakdown-card') : null;
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -3.5; // Subtle, elegant 3.5deg tilt
        const rotateY = ((x - centerX) / centerX) * 3.5;  // Subtle, elegant 3.5deg tilt

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(3px)`;
      });
      ticking = true;
    }
  }, { passive: true });

  document.addEventListener('mouseout', (e) => {
    const card = e.target && e.target.closest ? e.target.closest('.workout-exercise-card, .library-exercise-item, .calc-breakdown-card') : null;
    if (card) {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    }
  }, { passive: true });
}

// Debounce utility for search inputs
function _debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ── Search & Filter Listeners ──
document.addEventListener('DOMContentLoaded', () => {
  initDatabase();
  renderCalendarDays();
  renderEmptyStateIfNoExercises();
  updateMascotIconForScreen('screen-home');

  const runIdleTasks = window.requestIdleCallback || function(cb) { setTimeout(cb, 50); };
  runIdleTasks(() => {
    updateAdminSummaryStats();

    // Initialize swipe down to dismiss for modals (only for top handles)
    initBottomSheetSwipeDown('barbell-calculator-modal', closeBarbellCalculatorModal);
    initBottomSheetSwipeDown('exercise-library-modal', closeExerciseLibraryModal);
    initBottomSheetSwipeDown('exercise-detail-modal', closeExerciseDetailModal);
    initBottomSheetSwipeDown('create-exercise-modal', closeCreateExerciseModal);
    initBottomSheetSwipeDown('full-month-calendar-modal', closeFullMonthCalendarModal);
    initBottomSheetSwipeDown('presets-modal-overlay', closePresetsModal);
    initBottomSheetSwipeDown('preset-create-form-modal', closeCreatePresetForm);
    initBottomSheetSwipeDown('preset-delete-confirm-modal', closeDeleteConfirmModal);
    initBottomSheetSwipeDown('preset-edit-modal', closeEditPresetModal);
    initBottomSheetSwipeDown('preset-picker-modal', closePresetExercisePicker);

    // Initialize Hold to Finish Workout button
    initHoldToFinishButton();

    // Initialize Playful Bouncy Button Micro-Animation
    initRandomGiantBtnAnimation();

    // Initialize Mascot Hold & Drag Rest Timer Gesture
    initMascotTimerGesture();

    // Initialize 3D Parallax Tilt Cards
    init3DParallaxCards();
  });

  const searchLib = document.getElementById('library-search-input');
  if (searchLib) {
    searchLib.addEventListener('input', _debounce(() => {
      renderLibraryExercises();
    }, 150));
  }

  const searchAdmin = document.getElementById('admin-search-input');
  if (searchAdmin) {
    searchAdmin.addEventListener('input', _debounce(() => {
      renderAdminExercisesList();
    }, 150));
  }
});

// ==========================================================================
// PRESETS FEATURE CONTROLLER FOR WEB PROTOTYPE (PORT 8080)
// ==========================================================================

const DEFAULT_WEB_PRESETS = [
  {
    id: 'web_preset_push',
    name: 'Мощный Push Day (Грудь и Плечи)',
    exercises: [
      { name: 'Жим штанги лёжа на горизонтальной скамье', muscle: 'Грудь', sets: [ { weight: 80, reps: 10 }, { weight: 85, reps: 8 }, { weight: 90, reps: 6 } ] },
      { name: 'Жим гантелей на наклонной скамье (30-45°)', muscle: 'Грудь', sets: [ { weight: 28, reps: 10 }, { weight: 30, reps: 10 } ] },
      { name: 'Жим в тренажёре Хаммер (Hammer Strength)', muscle: 'Грудь', sets: [ { weight: 60, reps: 12 }, { weight: 65, reps: 10 } ] }
    ]
  },
  {
    id: 'web_preset_incline',
    name: 'Верх груди и дельты (Incline Focus)',
    exercises: [
      { name: 'Жим штанги на наклонной скамье (30-45°)', muscle: 'Верх груди', sets: [ { weight: 70, reps: 10 }, { weight: 75, reps: 8 } ] },
      { name: 'Жим гантелей лёжа на горизонтальной скамье', muscle: 'Грудь', sets: [ { weight: 32, reps: 10 }, { weight: 34, reps: 8 } ] }
    ]
  },
  {
    id: 'web_preset_dumbbell',
    name: 'Гантельный сет для объёма',
    exercises: [
      { name: 'Жим гантелей лёжа на горизонтальной скамье', muscle: 'Грудь', sets: [ { weight: 30, reps: 10 }, { weight: 32, reps: 10 } ] },
      { name: 'Жим гантелей на наклонной скамье (30-45°)', muscle: 'Верх груди', sets: [ { weight: 26, reps: 12 }, { weight: 28, reps: 10 } ] }
    ]
  }
];

function getWebPresets() {
  let presets = [];
  try {
    const saved = localStorage.getItem('WEB_PRESETS_V5');
    if (saved) presets = JSON.parse(saved);
  } catch(e) {}

  if (!presets || presets.length === 0) {
    presets = JSON.parse(JSON.stringify(DEFAULT_WEB_PRESETS));
  } else {
    DEFAULT_WEB_PRESETS.forEach(defP => {
      const idx = presets.findIndex(p => p.id === defP.id);
      if (idx === -1) {
        presets.push(JSON.parse(JSON.stringify(defP)));
      }
    });
  }

  localStorage.setItem('WEB_PRESETS_V5', JSON.stringify(presets));
  return presets;
}

function openPresetsModal() {
  const overlay = document.getElementById('presets-modal-overlay');
  if (overlay) {
    overlay.classList.add('open');
    requestAnimationFrame(() => {
      showPresetView('list');
    });
  }
}

function closePresetsModal() {
  const overlay = document.getElementById('presets-modal-overlay');
  if (overlay) {
    overlay.classList.remove('open');
  }
}

function showPresetView(viewName, forceRender = false) {
  const listView = document.getElementById('preset-subview-list');
  const editorView = document.getElementById('preset-subview-editor');
  const backBtn = document.getElementById('preset-back-btn');
  const titleEl = document.getElementById('preset-modal-title');
  const subtitleEl = document.getElementById('preset-modal-subtitle');

  if (viewName === 'list') {
    if (listView) listView.style.display = 'flex';
    if (editorView) editorView.style.display = 'none';
    if (backBtn) backBtn.style.display = 'none';
    if (titleEl) titleEl.textContent = 'Пресеты тренировок';
    if (subtitleEl) subtitleEl.textContent = 'Быстрый запуск сохранённых программ';
    renderPresetsModalList();
  } else if (viewName === 'editor') {
    if (listView) listView.style.display = 'none';
    if (editorView) editorView.style.display = 'flex';
    if (backBtn) backBtn.style.display = 'flex';

    const isEditMode = editingPresetObject && editingPresetObject.isExisting;
    if (titleEl) titleEl.textContent = isEditMode ? 'Изменение пресета' : 'Новый пресет';
    if (subtitleEl) subtitleEl.textContent = 'Настройка упражнений, весов и повторений';

    const input = document.getElementById('preset-editor-name-input');
    if (input && editingPresetObject) input.value = editingPresetObject.name || '';

    const container = document.getElementById('preset-editor-exercises-list');
    if (forceRender || !container || container.children.length === 0) {
      renderEditPresetExercisesList();
    }
  }
}

function navPresetBack() {
  showPresetView('list');
}

function renderPresetsModalList() {
  const container = document.getElementById('presets-list-container');
  if (!container) return;

  const presets = getWebPresets();

  if (!presets || presets.length === 0) {
    container.innerHTML = `<div style="text-align: center; color: #94A3B8; padding: 40px 10px;">
      <div style="font-weight: 800; font-size: 16px; color: #fff;">Нет созданных пресетов</div>
      <div style="font-size: 12px; margin-top: 4px;">Создайте первый пресет для быстрого старта</div>
    </div>`;
    return;
  }

  container.innerHTML = presets.map(p => {
    const totalEx = p.exercises ? p.exercises.length : 0;
    const totalSets = (p.exercises || []).reduce((sum, ex) => sum + (ex.sets ? ex.sets.length : 0), 0);

    let totalTonnage = 0;
    (p.exercises || []).forEach(ex => {
      (ex.sets || []).forEach(s => {
        totalTonnage += (parseFloat(s.weight) || 0) * (parseInt(s.reps, 10) || 0);
      });
    });

    const tonnageFormatted = totalTonnage > 0
      ? (totalTonnage >= 1000 ? `${(totalTonnage / 1000).toFixed(1)} т` : `${Math.round(totalTonnage)} кг`)
      : '0 кг';

    return `
      <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 20px; padding: 18px; margin-bottom: 14px; backdrop-filter: blur(12px); box-shadow: 0 10px 25px rgba(0,0,0,0.35);">
        <!-- Top Row: Preset Title & Minimalist Control Buttons -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; gap: 12px;">
          <h3 style="margin: 0; font-size: 16px; font-weight: 800; color: #FFFFFF; line-height: 1.35; flex: 1;">${p.name}</h3>
          <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
            <button onclick="openEditPresetModal('${p.id}')" style="background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.9); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 6px 14px; font-size: 12px; font-weight: 700; cursor: pointer;" title="Изменить пресет">Изменить</button>
            <button onclick="deleteWebPreset('${p.id}')" style="background: rgba(239,68,68,0.08); color: #F87171; border: 1px solid rgba(239,68,68,0.2); border-radius: 10px; width: 32px; height: 32px; font-size: 13px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center;" title="Удалить пресет">✕</button>
          </div>
        </div>

        <!-- Middle Row: Clean Statistics Pills -->
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px; flex-wrap: wrap;">
          <span style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 5px 12px; font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.85);">${totalEx} упр.</span>
          <span style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 5px 12px; font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.85);">${totalSets} подходов</span>
          <span style="background: rgba(184,245,38,0.08); border: 1px solid rgba(184,245,38,0.2); border-radius: 10px; padding: 5px 12px; font-size: 12px; font-weight: 800; color: #B8F526;">Тоннаж: ${tonnageFormatted}</span>
        </div>

        <!-- Bottom Row: Clean Icon-Free Load Workout Action Button -->
        <button onclick="applyPresetToWorkout('${p.id}')" style="width: 100%; height: 46px; background: rgba(184,245,38,0.12); color: #B8F526; border: 1px solid rgba(184,245,38,0.32); border-radius: 14px; font-weight: 800; font-size: 14px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;">
          <span>Загрузить тренировку</span>
        </button>
      </div>
    `;
  }).join('');
}

let editingPresetObject = null;

function openCreatePresetView() {
  editingPresetObject = {
    id: 'web_preset_' + Date.now(),
    name: '',
    isExisting: false,
    exercises: []
  };
  showPresetView('editor', true);
}

function openEditPresetModal(presetId) {
  const presets = getWebPresets();
  const preset = presets.find(p => p.id === presetId);
  if (!preset) return;

  editingPresetObject = JSON.parse(JSON.stringify(preset));
  editingPresetObject.isExisting = true;

  showPresetView('editor', true);
}

function onEditPresetWeightChange(exIndex, setIndex, val) {
  if (!editingPresetObject) return;
  const num = parseFloat(val);
  editingPresetObject.exercises[exIndex].sets[setIndex].weight = isNaN(num) ? 0 : num;
}

function onEditPresetRepsChange(exIndex, setIndex, val) {
  if (!editingPresetObject) return;
  const num = parseInt(val, 10);
  editingPresetObject.exercises[exIndex].sets[setIndex].reps = isNaN(num) ? 1 : Math.max(1, num);
}

function swapPresetExercises(idx1, idx2) {
  if (!editingPresetObject || !editingPresetObject.exercises) return;
  const temp = editingPresetObject.exercises[idx1];
  editingPresetObject.exercises[idx1] = editingPresetObject.exercises[idx2];
  editingPresetObject.exercises[idx2] = temp;
  renderEditPresetExercisesList();
}

function openPresetExerciseDetail(exerciseName) {
  const found = (window.ALL_EXERCISES && window.ALL_EXERCISES.length > 0)
    ? window.ALL_EXERCISES.find(ex => ex.name.toLowerCase() === exerciseName.toLowerCase())
    : null;

  if (found) {
    isViewingDetailFromPresetEditor = true;
    const presetsOverlay = document.getElementById('presets-modal-overlay');
    if (presetsOverlay) presetsOverlay.classList.remove('open');
    openExerciseDetail(found);
  }
}

function renderEditPresetExercisesList() {
  const container = document.getElementById('preset-editor-exercises-list');
  if (!container || !editingPresetObject) return;

  if (!editingPresetObject.exercises || editingPresetObject.exercises.length === 0) {
    container.innerHTML = `<div style="text-align: center; color: #94A3B8; padding: 32px 10px; background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.1); border-radius: 14px;">
      <div style="font-size: 14px; font-weight: 700; color: #fff;">Упражнения не добавлены</div>
      <div style="font-size: 12px; margin-top: 4px; color: #94A3B8;">Нажмите «+ Упражнение», чтобы добавить упражнение из библиотеки</div>
    </div>`;
    return;
  }

  container.innerHTML = editingPresetObject.exercises.map((ex, exIndex) => {
    const exObj = (window.ALL_EXERCISES && window.ALL_EXERCISES.length > 0)
      ? window.ALL_EXERCISES.find(item => item.name.toLowerCase() === ex.name.toLowerCase())
      : null;

    const firstMuscleKey = (exObj && exObj.primary && exObj.primary.length > 0) ? exObj.primary[0] : null;
    const muscleName = firstMuscleKey ? (muscleLabels[firstMuscleKey] || firstMuscleKey) : (ex.muscle || 'Базовое');
    const equipName = exObj ? (equipmentLabels[exObj.equipment] || exObj.equipment) : '';

    const thumbHtml = (exObj && exObj.image)
      ? `<img src="${exObj.image}" alt="${ex.name}" class="wec-thumb-img" loading="lazy" decoding="async" onerror="this.onerror=null; this.parentNode.innerHTML='<span class=\\'wec-fallback-icon\\'>🏋️</span>';">`
      : `<span class="wec-fallback-icon">🏋️</span>`;

    const setsRowsHtml = (ex.sets || []).map((s, setIndex) => `
      <div class="wec-set-row">
        <span class="wec-set-num">${setIndex + 1}</span>
        <input type="number" class="wec-input weight" name="weight" value="${s.weight || 0}" placeholder="кг" oninput="onEditPresetWeightChange(${exIndex}, ${setIndex}, this.value)">
        <span class="wec-sep">×</span>
        <input type="number" class="wec-input reps" name="reps" value="${s.reps || 10}" placeholder="повт" oninput="onEditPresetRepsChange(${exIndex}, ${setIndex}, this.value)">
        <button class="wec-remove-row-btn" onclick="removeSetFromEditingExercise(${exIndex}, ${setIndex})" title="Удалить подход">✕</button>
      </div>
    `).join('');

    return `
      <div class="workout-exercise-card preset-card-draggable" data-index="${exIndex}" style="margin-bottom: 0; transition: transform 0.15s ease, box-shadow 0.15s ease;">
        <div class="wec-header">
          <div class="wec-drag-icon" title="Зажмите и тяните для перестановки упражнения">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="5" r="1.2" fill="currentColor"></circle>
              <circle cx="9" cy="12" r="1.2" fill="currentColor"></circle>
              <circle cx="9" cy="19" r="1.2" fill="currentColor"></circle>
              <circle cx="15" cy="5" r="1.2" fill="currentColor"></circle>
              <circle cx="15" cy="12" r="1.2" fill="currentColor"></circle>
              <circle cx="15" cy="19" r="1.2" fill="currentColor"></circle>
            </svg>
          </div>
          <div class="wec-header-left" style="display: flex; align-items: center; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 8px; cursor: pointer;" onclick="openPresetExerciseDetail('${ex.name.replace(/'/g, "\\'")}')" title="Открыть технику и описание упражнения">
              <div class="wec-thumb-box">
                ${thumbHtml}
              </div>
              <div class="wec-info">
                <span class="wec-name">${ex.name}</span>
                <div class="wec-meta-row">
                  <span class="muscle-highlight">${muscleName}</span>
                  ${equipName ? `<span style="color: var(--text-muted);">•</span><span>${equipName}</span>` : ''}
                </div>
              </div>
            </div>
          </div>
          <button class="wec-delete-btn" onclick="removeExerciseFromEditingPreset(${exIndex})" title="Удалить упражнение">✕</button>
        </div>

        <div class="wec-sets-table">
          <div class="wec-table-head-row">
            <span style="width: 22px; text-align: center;">СЕТ</span>
            <span style="flex: 1; text-align: center;">КГ</span>
            <span style="width: 10px;"></span>
            <span style="flex: 1; text-align: center;">ПОВТ</span>
            <span style="width: 24px;"></span>
          </div>
          ${setsRowsHtml}
        </div>

        <div class="wec-card-actions-row" style="margin-top: 8px;">
          <button class="btn-card-add-set" onclick="addSetToEditingExercise(${exIndex})" style="width: 100%;">
            <span>+ Добавить подход</span>
          </button>
        </div>
      </div>
    `;
  }).join('');

  attachPresetDragAndDropListeners(container);
}

function triggerKineticDropWave(droppedWrapper, container) {
  if (!droppedWrapper || !container) return;

  const allWrappers = Array.from(container.querySelectorAll('.workout-exercise-card-wrapper, .preset-card-draggable'));
  const targetIdx = allWrappers.indexOf(droppedWrapper);
  if (targetIdx === -1) return;

  const droppedCardInner = droppedWrapper.querySelector('.workout-exercise-card') || droppedWrapper;
  droppedCardInner.classList.remove('drop-snap-pop');
  void droppedCardInner.offsetWidth;
  droppedCardInner.classList.add('drop-snap-pop');

  allWrappers.forEach((wrapper, idx) => {
    if (wrapper === droppedWrapper) return;
    const distance = Math.abs(idx - targetIdx);

    if (distance <= 3) {
      const direction = idx < targetIdx ? -1 : 1;
      const nudgeAmount = (4 - distance) * 2 * direction;
      const delay = distance * 40;

      const inner = wrapper.querySelector('.workout-exercise-card') || wrapper;
      inner.style.transition = 'none';

      setTimeout(() => {
        inner.style.transition = 'transform 0.32s cubic-bezier(0.2, 1, 0.35, 1)';
        inner.style.transform = `translateY(${nudgeAmount}px)`;

        setTimeout(() => {
          inner.style.transform = 'translateY(0px)';
          setTimeout(() => {
            inner.style.transition = '';
            inner.style.transform = '';
          }, 320);
        }, 90);
      }, delay);
    }
  });

  setTimeout(() => {
    droppedCardInner.classList.remove('drop-snap-pop');
  }, 450);
}

function getScrollParent(element) {
  let parent = element ? element.parentElement : null;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const overflowY = window.getComputedStyle(parent).overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll') && parent.scrollHeight > parent.clientHeight) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return window;
}

function attachFLIPDragAndDropListeners(container, cardSelector, handleSelector, onReorderComplete) {
  const cards = Array.from(container.querySelectorAll(cardSelector));
  if (cards.length < 2) return;

  const scrollParent = getScrollParent(container);

  cards.forEach((card) => {
    const handle = card.querySelector(handleSelector) || card.querySelector('.wec-drag-icon') || card.querySelector('.wec-header');
    if (!handle) return;

    if (handle._flipDragAttached) return;
    handle._flipDragAttached = true;

    handle.addEventListener('pointerdown', (e) => {
      if (e.target.closest('input, button, .wec-delete-btn, .wec-remove-row-btn, .btn-card-add-set, .btn-card-remove-set, .wec-check-circle')) {
        return;
      }

      if (!e.target.closest('.wec-drag-icon') && e.target.closest('.wec-header-left')) {
        return;
      }

      e.preventDefault();

      if (handle.setPointerCapture && e.pointerId !== undefined) {
        try { handle.setPointerCapture(e.pointerId); } catch (err) { }
      }

      let isDragging = true;
      let lastPointerMoveEvent = e;
      let autoScrollFrameId = null;
      const draggedCard = card;

      document.body.classList.add('is-reordering-drag-active');
      container.classList.add('is-reordering-drag-active');

      const draggedRect = draggedCard.getBoundingClientRect();
      const touchOffsetY = e.clientY - draggedRect.top;

      // Create a smooth placeholder matching draggedCard's exact height and width
      const placeholder = document.createElement('div');
      placeholder.className = 'preset-card-placeholder';
      const isWorkoutStack = container.classList.contains('exercise-cards-stack');
      const marginBottomStyle = isWorkoutStack ? 'margin-bottom: 0;' : 'margin-bottom: 12px;';
      placeholder.style.cssText = `height: ${draggedRect.height}px; width: ${draggedRect.width}px; border: 1.5px dashed rgba(184, 245, 38, 0.4); background: rgba(184, 245, 38, 0.04); border-radius: 20px; ${marginBottomStyle} box-sizing: border-box; transition: height 0.15s ease;`;

      container.insertBefore(placeholder, draggedCard);

      // Append floating card directly to document.body to prevent ancestor CSS transforms from offsetting position:fixed left/top!
      document.body.appendChild(draggedCard);

      draggedCard.style.cssText = `position: fixed; top: ${draggedRect.top}px; left: ${draggedRect.left}px; width: ${draggedRect.width}px; height: ${draggedRect.height}px; z-index: 99999; pointer-events: none; opacity: 0.98; background: #161920; border: 1.5px solid rgba(184, 245, 38, 0.4); border-radius: 20px; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.95); transform: scale(1.02); transition: transform 0.15s ease, box-shadow 0.15s ease; margin: 0;`;

      function movePlaceholderWithFLIP(targetNextSibling) {
        const siblings = Array.from(container.querySelectorAll(`${cardSelector}:not([style*="position: fixed"])`));

        // 1. FIRST: Measure initial screen positions
        const firstPositions = new Map();
        siblings.forEach(c => firstPositions.set(c, c.getBoundingClientRect().top));

        // 2. DOM MOVE: Insert placeholder in target slot
        if (targetNextSibling) {
          container.insertBefore(placeholder, targetNextSibling);
        } else {
          container.appendChild(placeholder);
        }

        // 3. INVERT: Instantly offset siblings back to their initial positions
        siblings.forEach(c => {
          const firstTop = firstPositions.get(c);
          const lastTop = c.getBoundingClientRect().top;
          const deltaY = firstTop - lastTop;
          if (deltaY !== 0) {
            c.style.setProperty('transition', 'none', 'important');
            c.style.transform = `translateY(${deltaY}px)`;
          } else {
            c.style.transform = '';
          }
        });

        // Force browser layout flush so deltaY is committed before initiating slide transition
        void placeholder.offsetWidth;

        // 4. PLAY: Animate smoothly to 0px on next frame
        requestAnimationFrame(() => {
          siblings.forEach(c => {
            if (c.style.transform && c.style.transform !== 'none') {
              c.style.setProperty('transition', 'transform 0.24s cubic-bezier(0.16, 1, 0.3, 1)', 'important');
              c.style.transform = 'translateY(0px)';
            }
          });
        });
      }

      function findTargetNextSibling(pointerY) {
        const siblings = Array.from(container.querySelectorAll(`${cardSelector}:not([style*="position: fixed"])`));
        const currentNext = placeholder.nextSibling;
        return siblings.find(sibling => {
          if (sibling === placeholder) return false;
          const box = sibling.getBoundingClientRect();
          // Proximity threshold: react when approaching within 50px of top edge (or 85px if already next)
          const activeZone = (sibling === currentNext) ? Math.min(85, box.height * 0.65) : Math.min(50, box.height * 0.45);
          return pointerY <= box.top + activeZone;
        });
      }

      function checkAutoScrollAndFLIP() {
        if (!isDragging) return;

        if (lastPointerMoveEvent) {
          const clientY = lastPointerMoveEvent.clientY;
          const viewportHeight = window.innerHeight;
          let containerTop = 0;
          let containerBottom = viewportHeight;

          if (scrollParent !== window && scrollParent.getBoundingClientRect) {
            const parentRect = scrollParent.getBoundingClientRect();
            containerTop = parentRect.top;
            containerBottom = parentRect.bottom;
          }

          const edgeZone = 90;
          let scrollDelta = 0;

          if (clientY < containerTop + edgeZone) {
            const intensity = Math.min(1, (containerTop + edgeZone - clientY) / edgeZone);
            scrollDelta = -Math.max(4, Math.round(intensity * 16));
          } else if (clientY > containerBottom - edgeZone) {
            const intensity = Math.min(1, (clientY - (containerBottom - edgeZone)) / edgeZone);
            scrollDelta = Math.max(4, Math.round(intensity * 16));
          }

          if (scrollDelta !== 0) {
            if (scrollParent === window) {
              window.scrollBy(0, scrollDelta);
            } else {
              scrollParent.scrollTop += scrollDelta;
            }

            const currentTop = lastPointerMoveEvent.clientY - touchOffsetY;
            draggedCard.style.top = currentTop + 'px';

            const nextSibling = findTargetNextSibling(lastPointerMoveEvent.clientY);
            if (nextSibling !== placeholder.nextSibling) {
              movePlaceholderWithFLIP(nextSibling || null);
            }
          }
        }

        autoScrollFrameId = requestAnimationFrame(checkAutoScrollAndFLIP);
      }

      autoScrollFrameId = requestAnimationFrame(checkAutoScrollAndFLIP);

      function onPointerMove(moveEvent) {
        if (!isDragging) return;
        moveEvent.preventDefault();
        lastPointerMoveEvent = moveEvent;

        // Position floating card under finger/cursor
        const currentTop = moveEvent.clientY - touchOffsetY;
        draggedCard.style.top = currentTop + 'px';

        // Find next sibling and move placeholder with 60 FPS FLIP slide animation
        const nextSibling = findTargetNextSibling(moveEvent.clientY);
        if (nextSibling !== placeholder.nextSibling) {
          movePlaceholderWithFLIP(nextSibling || null);
        }
      }

      function onPointerUp(upEvent) {
        if (!isDragging) return;
        isDragging = false;

        if (autoScrollFrameId) {
          cancelAnimationFrame(autoScrollFrameId);
          autoScrollFrameId = null;
        }
        lastPointerMoveEvent = null;

        if (handle.releasePointerCapture && upEvent && upEvent.pointerId !== undefined) {
          try { handle.releasePointerCapture(upEvent.pointerId); } catch (err) { }
        }

        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);

        // Animate floating card smoothly onto placeholder
        const targetRect = placeholder.getBoundingClientRect();
        draggedCard.style.transition = 'top 0.12s cubic-bezier(0.2, 1, 0.35, 1), left 0.12s cubic-bezier(0.2, 1, 0.35, 1), transform 0.12s ease, box-shadow 0.12s ease';
        draggedCard.style.top = targetRect.top + 'px';
        draggedCard.style.left = targetRect.left + 'px';
        draggedCard.style.transform = 'scale(1.0)';

        setTimeout(() => {
          container.insertBefore(draggedCard, placeholder);
          placeholder.remove();

          draggedCard.style.cssText = '';
          const allCards = Array.from(container.querySelectorAll(cardSelector));
          allCards.forEach(c => {
            c.style.transform = '';
            c.style.transition = '';
          });

          document.body.classList.remove('is-reordering-drag-active');
          container.classList.remove('is-reordering-drag-active');

          triggerKineticDropWave(draggedCard, container);

          if (typeof onReorderComplete === 'function') {
            onReorderComplete();
          }
        }, 120);
      }

      window.addEventListener('pointermove', onPointerMove, { passive: false });
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    });
  });
}

function attachWorkoutDragAndDropListeners() {
  const container = document.getElementById('current-workout-exercises-list');
  if (!container) return;

  attachFLIPDragAndDropListeners(container, '.workout-exercise-card-wrapper', '.wec-drag-icon, .wec-header', () => {
    saveCurrentDayWorkoutState(selectedDay, selectedOffset);
    updateActiveExerciseFocus();
    recalculateWorkoutStats();
  });
}

function syncPresetEditorDOMToData() {
  if (!editingPresetObject) return;
  const container = document.getElementById('preset-editor-exercises-list');
  if (!container) return;

  const cardElements = Array.from(container.querySelectorAll('.preset-card-draggable'));
  if (cardElements.length === 0) return;

  const reorderedExercises = [];
  cardElements.forEach((card, newIdx) => {
    const origIndexStr = card.getAttribute('data-index');
    let exCopy = null;
    if (origIndexStr !== null) {
      const origIdx = parseInt(origIndexStr, 10);
      if (editingPresetObject.exercises[origIdx]) {
        exCopy = JSON.parse(JSON.stringify(editingPresetObject.exercises[origIdx]));
      }
    }

    if (!exCopy) {
      const exName = card.querySelector('.wec-name')?.textContent.trim() || 'Упражнение';
      exCopy = { name: exName, muscle: 'Базовое', sets: [] };
    }

    // Read real-time set rows inputs from card DOM
    const rows = Array.from(card.querySelectorAll('.wec-set-row'));
    if (rows.length > 0) {
      exCopy.sets = rows.map(r => {
        const wInput = r.querySelector('.wec-input.weight');
        const rInput = r.querySelector('.wec-input.reps');
        return {
          weight: wInput ? wInput.value : '0',
          reps: rInput ? rInput.value : '10',
          isDone: false
        };
      });
    }

    card.setAttribute('data-index', newIdx);

    const deleteBtn = card.querySelector('.wec-delete-btn');
    if (deleteBtn) deleteBtn.setAttribute('onclick', `removeExerciseFromEditingPreset(${newIdx})`);

    const addSetBtn = card.querySelector('.btn-card-add-set');
    if (addSetBtn) addSetBtn.setAttribute('onclick', `addSetToEditingExercise(${newIdx})`);

    const removeRowBtns = card.querySelectorAll('.wec-remove-row-btn');
    removeRowBtns.forEach((btn, sIdx) => {
      btn.setAttribute('onclick', `removeSetFromEditingExercise(${newIdx}, ${sIdx})`);
    });

    reorderedExercises.push(exCopy);
  });

  if (reorderedExercises.length > 0) {
    editingPresetObject.exercises = reorderedExercises;
  }
}

function attachPresetDragAndDropListeners(container) {
  attachFLIPDragAndDropListeners(container, '.preset-card-draggable', '.wec-drag-icon, .preset-drag-handle, .wec-header', () => {
    syncPresetEditorDOMToData();
  });
}

function savePresetFromEditor() {
  if (!editingPresetObject) return;
  const input = document.getElementById('preset-editor-name-input');
  const name = input ? input.value.trim() : '';

  if (!name) {
    showInAppToast('Введите название пресета!');
    return;
  }

  editingPresetObject.name = name;

  // 1. Sync real-time DOM card order and input values into editingPresetObject before saving
  syncPresetEditorDOMToData();

  const presets = getWebPresets();
  const index = presets.findIndex(p => p.id === editingPresetObject.id);
  const savedId = editingPresetObject.id;

  if (index >= 0) {
    presets[index] = editingPresetObject;
  } else {
    presets.unshift(editingPresetObject);
  }

  // 2. Persist to WEB_PRESETS_V5 (matching getWebPresets key)
  localStorage.setItem('WEB_PRESETS_V5', JSON.stringify(presets));

  const btn = document.querySelector('#preset-subview-editor button[onclick="savePresetFromEditor()"]');
  if (btn) {
    btn.style.transition = 'box-shadow 0.14s ease, opacity 0.14s ease';
    btn.style.opacity = '0.85';
    btn.style.boxShadow = '0 0 28px rgba(184, 245, 38, 0.8)';

    setTimeout(() => {
      btn.style.opacity = '1';
      btn.style.boxShadow = '0 6px 20px rgba(184,245,38,0.35)';

      showPresetView('list');
      highlightSavedPresetCard(savedId);
    }, 120);
  } else {
    showPresetView('list');
    highlightSavedPresetCard(savedId);
  }
}

function highlightSavedPresetCard(savedPresetId) {
  setTimeout(() => {
    const container = document.getElementById('presets-list-container');
    if (!container) return;

    let cardToHighlight = container.firstElementChild;
    const cards = Array.from(container.children);
    const foundCard = cards.find(card => card.innerHTML.includes(savedPresetId));
    if (foundCard) cardToHighlight = foundCard;

    if (cardToHighlight) {
      cardToHighlight.style.position = 'relative';
      cardToHighlight.style.overflow = 'hidden';

      // Soft pastel border glow
      cardToHighlight.style.transition = 'border-color 0.4s ease, box-shadow 0.4s ease';
      cardToHighlight.style.borderColor = 'rgba(184, 245, 38, 0.75)';
      cardToHighlight.style.boxShadow = '0 10px 28px rgba(184, 245, 38, 0.22), 0 10px 25px rgba(0,0,0,0.35)';

      // Trigger 60 FPS GPU Sunbeam Glare Sweep across the card!
      let glare = cardToHighlight.querySelector('.preset-card-glare-overlay');
      if (glare) glare.remove();

      glare = document.createElement('div');
      glare.className = 'preset-card-glare-overlay';
      cardToHighlight.appendChild(glare);

      setTimeout(() => {
        cardToHighlight.style.borderColor = 'rgba(255, 255, 255, 0.08)';
        cardToHighlight.style.boxShadow = '0 10px 25px rgba(0,0,0,0.35)';
        if (glare && glare.parentNode) {
          glare.remove();
        }
      }, 1100);
    }
  }, 40);
}

function updateEditSetWeight(exIndex, setIndex, delta) {
  if (!editingPresetObject) return;
  const set = editingPresetObject.exercises[exIndex].sets[setIndex];
  set.weight = Math.max(0, (set.weight || 0) + delta);
  renderEditPresetExercisesList();
}

function updateEditSetReps(exIndex, setIndex, delta) {
  if (!editingPresetObject) return;
  const set = editingPresetObject.exercises[exIndex].sets[setIndex];
  set.reps = Math.max(1, (set.reps || 10) + delta);
  renderEditPresetExercisesList();
}

function addSetToEditingExercise(exIndex) {
  if (!editingPresetObject) return;
  const sets = editingPresetObject.exercises[exIndex].sets;
  const lastSet = sets.length > 0 ? sets[sets.length - 1] : { weight: 60, reps: 10 };
  const newSet = { weight: lastSet.weight || 60, reps: lastSet.reps || 10 };
  sets.push(newSet);

  const card = document.querySelector(`.workout-exercise-card[data-index="${exIndex}"]`);
  const setsList = card ? card.querySelector('.wec-sets-list') : null;
  if (setsList) {
    const setIndex = sets.length - 1;
    const row = document.createElement('div');
    row.className = 'wec-set-row';
    row.innerHTML = `
      <span class="wec-set-num">${setIndex + 1}</span>
      <input type="number" class="wec-input weight" name="weight" value="${newSet.weight}" placeholder="кг" oninput="onEditPresetWeightChange(${exIndex}, ${setIndex}, this.value)">
      <span class="wec-sep">×</span>
      <input type="number" class="wec-input reps" name="reps" value="${newSet.reps}" placeholder="повт" oninput="onEditPresetRepsChange(${exIndex}, ${setIndex}, this.value)">
      <button class="wec-remove-row-btn" onclick="removeSetFromEditingExercise(${exIndex}, ${setIndex})" title="Удалить подход">✕</button>
    `;
    setsList.appendChild(row);
  } else {
    renderEditPresetExercisesList();
  }
}

function removeSetFromEditingExercise(exIndex, setIndex) {
  if (!editingPresetObject) return;
  editingPresetObject.exercises[exIndex].sets.splice(setIndex, 1);
  renderEditPresetExercisesList();
}

function removeExerciseFromEditingPreset(exIndex) {
  if (!editingPresetObject) return;
  editingPresetObject.exercises.splice(exIndex, 1);
  renderEditPresetExercisesList();
}

function saveEditedPreset() {
  if (!editingPresetObject) return;
  const input = document.getElementById('edit-preset-name-input');
  const newName = input ? input.value.trim() : '';

  if (!newName) {
    showInAppToast('Введите название пресета');
    return;
  }

  editingPresetObject.name = newName;

  const presets = getWebPresets();
  const index = presets.findIndex(p => p.id === editingPresetObject.id);
  if (index >= 0) {
    presets[index] = editingPresetObject;
  }

  localStorage.setItem('WEB_PRESETS_V1', JSON.stringify(presets));
  closeEditPresetModal();
  renderPresetsModalList();
  showInAppToast('Изменения успешно сохранены!');
}

function closeEditPresetModal() {
  const modal = document.getElementById('preset-edit-modal');
  if (modal) modal.classList.remove('open');
  editingPresetObject = null;
}

function openPresetExercisePicker() {
  isPresetExerciseSelectionMode = true;

  const presetsOverlay = document.getElementById('presets-modal-overlay');
  if (presetsOverlay) presetsOverlay.classList.remove('open');

  const banner = document.getElementById('library-preset-mode-banner');
  if (banner) banner.style.display = 'flex';

  openExerciseLibraryModal();
}

function closePresetExercisePicker() {
  closeExerciseLibraryModal();
}

function addExerciseToEditingPreset(exerciseName) {
  if (!editingPresetObject) {
    editingPresetObject = {
      id: 'web_preset_' + Date.now(),
      name: 'Новый пресет',
      exercises: []
    };
  }

  if (!editingPresetObject.exercises) editingPresetObject.exercises = [];

  editingPresetObject.exercises.push({
    name: exerciseName,
    sets: [
      { weight: 60, reps: 10 },
      { weight: 60, reps: 10 },
      { weight: 60, reps: 10 }
    ]
  });

  const libModal = document.getElementById('exercise-library-modal');
  if (libModal) libModal.classList.remove('open');

  const banner = document.getElementById('library-preset-mode-banner');
  if (banner) banner.style.display = 'none';

  isPresetExerciseSelectionMode = false;

  const presetsOverlay = document.getElementById('presets-modal-overlay');
  if (presetsOverlay) presetsOverlay.classList.add('open');

  showPresetView('editor');
  renderEditPresetExercisesList();
  showInAppToast(`Добавлено: ${exerciseName}`);
}

let pendingDeletePresetId = null;

function showInAppToast(text) {
  const toast = document.getElementById('in-app-toast');
  const toastText = document.getElementById('in-app-toast-text');
  if (!toast || !toastText) return;

  toastText.textContent = text;
  toast.style.display = 'flex';
  toast.style.animation = 'slideDownFloat 0.3s ease';

  setTimeout(() => {
    toast.style.display = 'none';
  }, 2500);
}

function applyPresetToWorkout(presetId) {
  const presets = getWebPresets();
  const preset = presets.find(p => p.id === presetId);
  if (!preset) return;

  if (!preset.exercises || preset.exercises.length === 0) {
    showInAppToast('В этом пресете нет упражнений!');
    return;
  }

  // Clear current active day workout exercise list
  const listContainer = document.getElementById('current-workout-exercises-list');
  if (listContainer) {
    listContainer.innerHTML = '';
  }

  // Render each exercise & set row with a cascading stagger animation wave!
  preset.exercises.forEach((ex, idx) => {
    const formattedSets = (ex.sets || []).map(s => ({
      weight: String(s.weight || 0),
      reps: String(s.reps || 10),
      isDone: false
    }));
    const wrapper = renderExerciseCardToDOM(ex.name, ex.muscle || 'Базовое', formattedSets);
    if (wrapper) {
      wrapper.style.animationDelay = `${idx * 90}ms`;
      wrapper.classList.add('preset-card-cascade');
    }
  });

  if (typeof attachWorkoutDragAndDropListeners === 'function') {
    attachWorkoutDragAndDropListeners();
  }
  saveCurrentDayWorkoutState(selectedDay, selectedOffset);
  if (typeof renderCalendarDays === 'function') {
    renderCalendarDays();
  }
  if (typeof renderEmptyStateIfNoExercises === 'function') {
    renderEmptyStateIfNoExercises();
  }
  if (typeof recalculateWorkoutStats === 'function') {
    recalculateWorkoutStats();
  }
  if (typeof updateWorkoutModeForDay === 'function' && typeof selectedDay !== 'undefined') {
    updateWorkoutModeForDay(selectedDay, selectedOffset);
  }

  closePresetsModal();
  switchScreen('screen-workout');
}

function openCreatePresetForm() {
  const modal = document.getElementById('preset-create-form-modal');
  const input = document.getElementById('new-preset-title-input');
  if (input) input.value = '';
  if (modal) modal.classList.add('open');
}

function closeCreatePresetForm() {
  const modal = document.getElementById('preset-create-form-modal');
  if (modal) modal.classList.remove('open');
}

function submitCreatePresetForm() {
  const input = document.getElementById('new-preset-title-input');
  const name = input ? input.value.trim() : '';

  if (!name) {
    showInAppToast('Введите название пресета!');
    return;
  }

  const presets = getWebPresets();
  const newPreset = {
    id: 'web_preset_' + Date.now(),
    name: name,
    exercises: [
      { name: 'Жим штанги лёжа', muscle: 'Грудь', sets: [ { weight: 70, reps: 10 }, { weight: 75, reps: 10 } ] },
      { name: 'Разгибания на блоке', muscle: 'Трицепс', sets: [ { weight: 30, reps: 12 } ] }
    ]
  };

  presets.unshift(newPreset);
  localStorage.setItem('WEB_PRESETS_V1', JSON.stringify(presets));
  closeCreatePresetForm();
  renderPresetsModalList();
  showInAppToast(`Пресет "${name}" создан!`);
}

function deleteWebPreset(presetId) {
  const presets = getWebPresets();
  const preset = presets.find(p => p.id === presetId);
  if (!preset) return;

  pendingDeletePresetId = presetId;
  const confirmName = document.getElementById('preset-delete-confirm-name');
  if (confirmName) confirmName.textContent = `"${preset.name}"`;

  const modal = document.getElementById('preset-delete-confirm-modal');
  if (modal) modal.classList.add('open');
}

function closeDeleteConfirmModal() {
  const modal = document.getElementById('preset-delete-confirm-modal');
  if (modal) modal.classList.remove('open');
  pendingDeletePresetId = null;
}

function executeDeleteWebPreset() {
  if (!pendingDeletePresetId) return;

  let presets = getWebPresets();
  presets = presets.filter(p => p.id !== pendingDeletePresetId);
  localStorage.setItem('WEB_PRESETS_V1', JSON.stringify(presets));

  closeDeleteConfirmModal();
  renderPresetsModalList();
  showInAppToast('Пресет успешно удалён');
}

// ==========================================================================
// WORKOUT HISTORY ENGINE & CONTROLLER
// ==========================================================================

const DEFAULT_WORKOUT_HISTORY = [
  {
    id: 'hist-1',
    date: '28 авг 2026',
    timestamp: Date.now() - 86400000,
    durationMins: 75,
    totalVolumeKg: 12450,
    exercises: [
      { name: 'Жим штанги лёжа на горизонтальной скамье', sets: [{ weight: 80, reps: 10 }, { weight: 85, reps: 8 }, { weight: 90, reps: 6 }] },
      { name: 'Жим штанги на наклонной скамье (30-45°)', sets: [{ weight: 70, reps: 10 }, { weight: 75, reps: 8 }, { weight: 80, reps: 6 }] },
      { name: 'Жим гантелей лёжа на горизонтальной скамье', sets: [{ weight: 28, reps: 10 }, { weight: 30, reps: 10 }, { weight: 32, reps: 8 }] },
      { name: 'Разведение гантелей лёжа на горизонтальной скамье', sets: [{ weight: 16, reps: 12 }, { weight: 18, reps: 10 }] },
      { name: 'Сведение рук в тренажере Бабочка (Pec-Deck)', sets: [{ weight: 55, reps: 12 }, { weight: 60, reps: 12 }] },
      { name: 'Отжимания на брусьях с акцентом на грудь', sets: [{ weight: 15, reps: 12 }, { weight: 20, reps: 10 }] }
    ]
  },
  {
    id: 'hist-2',
    date: '26 авг 2026',
    timestamp: Date.now() - 86400000 * 3,
    durationMins: 95,
    totalVolumeKg: 18920,
    exercises: [
      { name: 'Приседания со штангой на плечах', sets: [{ weight: 100, reps: 10 }, { weight: 110, reps: 8 }, { weight: 120, reps: 6 }, { weight: 130, reps: 5 }] },
      { name: 'Становая тяга классическая', sets: [{ weight: 140, reps: 8 }, { weight: 150, reps: 6 }, { weight: 160, reps: 5 }] },
      { name: 'Подтягивания широким хватом к груди', sets: [{ weight: 0, reps: 12 }, { weight: 10, reps: 10 }, { weight: 15, reps: 8 }] },
      { name: 'Тяга штанги в наклоне к поясу прямым хватом', sets: [{ weight: 70, reps: 12 }, { weight: 80, reps: 10 }, { weight: 85, reps: 8 }] },
      { name: 'Тяга верхнего блока к груди широким хватом', sets: [{ weight: 55, reps: 12 }, { weight: 60, reps: 10 }] },
      { name: 'Гиперэкстензия на наклонной скамье (45°)', sets: [{ weight: 15, reps: 15 }, { weight: 20, reps: 12 }] }
    ]
  },
  {
    id: 'hist-3',
    date: '24 авг 2026',
    timestamp: Date.now() - 86400000 * 5,
    durationMins: 55,
    totalVolumeKg: 8740,
    exercises: [
      { name: 'Армейский жим штанги стоя (Overhead Press)', sets: [{ weight: 45, reps: 10 }, { weight: 50, reps: 8 }, { weight: 55, reps: 6 }] },
      { name: 'Сгибание рук со штангой стоя (бицепс)', sets: [{ weight: 35, reps: 10 }, { weight: 40, reps: 8 }] },
      { name: 'Подтягивания обратным хватом (хват снизу)', sets: [{ weight: 0, reps: 12 }, { weight: 10, reps: 10 }] },
      { name: 'Тяга горизонтального блока к поясу (Seated Cable Row)', sets: [{ weight: 50, reps: 12 }, { weight: 55, reps: 10 }] },
      { name: 'Шраги со штангой стоя', sets: [{ weight: 80, reps: 12 }, { weight: 90, reps: 10 }] },
      { name: 'Отжимания от пола классические', sets: [{ weight: 0, reps: 25 }, { weight: 0, reps: 20 }] }
    ]
  }
];

let pendingDeleteHistoryId = null;
let editingHistoryWorkoutObject = null;
let expandedHistoryCardIds = new Set();
let activeGlowingThumbId = null;

function getExerciseImageByName(exerciseName) {
  if (!exerciseName || !window.ALL_EXERCISES) return null;
  const cleanName = exerciseName.trim().toLowerCase();

  // 1. Strict exact match
  const exact = window.ALL_EXERCISES.find(ex => ex.name && ex.name.trim().toLowerCase() === cleanName);
  if (exact && exact.image) return exact.image;

  // Equipment keywords safety check: don't match Smith Machine with free Barbell / Dumbbell!
  const isSmith = cleanName.includes('смит');
  const isDumbbell = cleanName.includes('гантел');
  const isBarbell = cleanName.includes('штанг');
  const isCable = cleanName.includes('блок') || cleanName.includes('кроссовер');

  // 2. Strict partial match respecting equipment context
  const partial = window.ALL_EXERCISES.find(ex => {
    if (!ex.name || !ex.image) return false;
    const exNameLower = ex.name.toLowerCase();

    // Prevent cross-equipment mismatch
    if (isSmith && !exNameLower.includes('смит')) return false;
    if (isDumbbell && !exNameLower.includes('гантел')) return false;
    if (isBarbell && !exNameLower.includes('штанг')) return false;
    if (isCable && (!exNameLower.includes('блок') && !exNameLower.includes('кроссовер'))) return false;

    return exNameLower.includes(cleanName) || cleanName.includes(exNameLower);
  });

  if (partial && partial.image) return partial.image;
  return null;
}

function getExerciseThumbnailByName(exerciseName) {
  const fullImg = getExerciseImageByName(exerciseName);
  if (!fullImg) return null;
  if (typeof getExerciseThumbnailUrl === 'function') {
    return getExerciseThumbnailUrl(fullImg, 128);
  }
  if (fullImg.includes('unsplash.com')) {
    return fullImg.replace(/w=\d+/, 'w=128').replace(/q=\d+/, 'q=70');
  }
  return fullImg;
}

function getWorkoutHistory() {
  try {
    const saved = localStorage.getItem('GYM_WORKOUT_HISTORY_V8');
    if (saved) return JSON.parse(saved);
  } catch (e) { }
  localStorage.setItem('GYM_WORKOUT_HISTORY_V8', JSON.stringify(DEFAULT_WORKOUT_HISTORY));
  return DEFAULT_WORKOUT_HISTORY;
}

function saveWorkoutHistory(historyList) {
  try {
    localStorage.setItem('GYM_WORKOUT_HISTORY_V8', JSON.stringify(historyList));
  } catch (e) { }
}

function openHistoryModal() {
  const actionFn = () => {
    const overlay = document.getElementById('history-modal-overlay');
    if (overlay) {
      overlay.classList.add('open');
      requestAnimationFrame(() => {
        showHistorySubView('list');
      });
    }
  };

  if (typeof window.pulseupMeasurePerf === 'function') {
    window.pulseupMeasurePerf('History open', actionFn);
  } else {
    actionFn();
  }
}

function closeHistoryModal() {
  const overlay = document.getElementById('history-modal-overlay');
  if (overlay) {
    overlay.classList.remove('open');
  }
}

function parseRuDateString(dateStr, fallbackTimestamp) {
  if (fallbackTimestamp) return new Date(fallbackTimestamp);
  if (!dateStr) return new Date();

  const monthsMap = {
    'янв': 0, 'фев': 1, 'мар': 2, 'апр': 3, 'май': 4, 'июн': 5,
    'июл': 6, 'авг': 7, 'сен': 8, 'окт': 9, 'ноя': 10, 'дек': 11
  };

  const parts = dateStr.trim().toLowerCase().split(/\s+/);
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10);
    const monthKey = parts[1].substring(0, 3);
    const year = parseInt(parts[2], 10);
    if (!isNaN(day) && monthsMap[monthKey] !== undefined && !isNaN(year)) {
      return new Date(year, monthsMap[monthKey], day);
    }
  }
  return new Date();
}

function pickCardHistoryDateFromCalendar(workoutId) {
  const history = getWorkoutHistory();
  const item = history.find(w => w.id === workoutId);
  if (!item) return;

  const targetDate = parseRuDateString(item.date, item.timestamp);

  // 1. Set full month calendar date to target month/year
  fullCalCurrentDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);

  // 2. Calculate offset from today (_now)
  const todayDateObj = new Date(_now.getFullYear(), _now.getMonth(), _now.getDate());
  const targetMidnight = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  const diffTime = targetMidnight.getTime() - todayDateObj.getTime();
  selectedOffset = Math.round(diffTime / (1000 * 3600 * 24));

  // 3. Update main calendar strip & active day UI
  if (typeof renderCalendarStrip === 'function') renderCalendarStrip();
  if (typeof updateActiveDayUI === 'function') updateActiveDayUI();

  // 4. Render big calendar grid & open full month modal ON TOP of history modal
  renderFullMonthGrid();
  const modal = document.getElementById('full-month-calendar-modal');
  if (modal) modal.classList.add('open');
}

function showHistorySubView(viewName) {
  const listView = document.getElementById('history-subview-list');
  const editorView = document.getElementById('history-subview-editor');
  const backBtn = document.getElementById('history-back-btn');
  const titleEl = document.getElementById('history-modal-title');
  const subtitleEl = document.getElementById('history-modal-subtitle');

  if (viewName === 'list') {
    if (listView) listView.style.display = 'flex';
    if (editorView) editorView.style.display = 'none';
    if (backBtn) backBtn.style.display = 'none';
    if (titleEl) titleEl.textContent = 'История тренировок';
    if (subtitleEl) subtitleEl.textContent = 'Завершённые сессии, объём и подходы';
    renderHistoryList();
  } else if (viewName === 'editor') {
    if (listView) listView.style.display = 'none';
    if (editorView) editorView.style.display = 'flex';
    if (backBtn) backBtn.style.display = 'flex';
    if (titleEl) titleEl.textContent = 'Редактирование';
    if (subtitleEl) subtitleEl.textContent = 'Настройка даты, длительности и подходов';
    renderEditHistoryWorkoutForm();
  }
}

function navHistoryBack() {
  showHistorySubView('list');
}

function renderHistoryList() {
  const container = document.getElementById('history-list-container');
  if (!container) return;

  const history = getWorkoutHistory();

  if (!history || history.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: #94A3B8; padding: 50px 14px;">
        <div style="font-weight: 800; font-size: 16px; color: #fff;">История пока пуста</div>
        <div style="font-size: 12px; margin-top: 4px;">Завершите тренировку, чтобы сохранить первую запись</div>
      </div>
    `;
    return;
  }

  container.innerHTML = history.map(item => {
    const isExpanded = expandedHistoryCardIds.has(item.id);
    const totalSetsCount = (item.exercises || []).reduce((sum, ex) => sum + (ex.sets ? ex.sets.length : 0), 0);

    const isTons = (item.totalVolumeKg || 0) >= 1000;
    const volumeValue = isTons
      ? `${((item.totalVolumeKg || 0) / 1000).toFixed(1)}`
      : `${item.totalVolumeKg || 0}`;
    const volumeLabel = isTons ? 'ОБЪЁМ, Т' : 'ОБЪЁМ, КГ';

    const mins = (item.durationMins !== undefined && item.durationMins !== null) ? (parseInt(item.durationMins, 10) || 0) : 0;
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    const formattedDurationValue = hours > 0
      ? `${hours}:${remMins < 10 ? '0' : ''}${remMins}`
      : `0:${mins < 10 ? '0' : ''}${mins}`;

    const setsValue = `${totalSetsCount}`;

    const exerciseImageCardsHtml = (item.exercises || []).map((ex, exIdx) => {
      const exImg = getExerciseThumbnailByName(ex.name);

      return `
        <div class="history-ex-card-only-img" id="apple-ex-thumb-card-${item.id}-${exIdx}" onclick="openHistoryCardExerciseDetail('${item.id}', ${exIdx})" title="Перейти к ${ex.name || 'упражнению'}">
          ${exImg 
            ? `<img src="${exImg}" class="history-ex-full-thumb" width="44" height="44" loading="lazy" decoding="async" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"><span style="display:none; font-size:32px;">🏋️‍♂️</span>`
            : `<span style="font-size:32px;">🏋️‍♂️</span>`
          }
        </div>
      `;
    }).join('');

    const expandedDetailsHtml = isExpanded ? (item.exercises || []).map((ex, exIdx) => {
      const exImg = getExerciseThumbnailByName(ex.name);
      const setCount = (ex.sets || []).length;

      const setCardsHtml = (ex.sets || []).map((s, sIdx) => `
        <div class="apple-set-card-row" id="apple-set-card-${item.id}-${exIdx}-${sIdx}">
          <span class="apple-set-num-badge">${sIdx + 1}</span>
          <span class="apple-set-weight-val">${s.weight ? `${s.weight} кг` : '—'}</span>
          <span class="apple-set-reps-val">${s.reps} повт</span>
        </div>
      `).join('');

      const thumbMarkup = exImg
        ? `<div class="apple-ex-thumb"><img src="${exImg}" class="history-ex-full-thumb" width="44" height="44" loading="lazy" decoding="async"></div>`
        : `<div class="apple-ex-thumb"><span style="font-size:18px;">🏋️‍♂️</span></div>`;

      return `
        <div class="apple-ex-block" id="apple-ex-block-${item.id}-${exIdx}">
          <div class="apple-ex-header">
            ${thumbMarkup}
            <div class="apple-ex-name">${ex.name || 'Упражнение'}</div>
            <div class="apple-ex-badge">${setCount} ${setCount === 1 ? 'подход' : setCount < 5 ? 'подхода' : 'подходов'}</div>
          </div>
          <div class="apple-sets-cards-list">
            ${setCardsHtml}
          </div>
        </div>
      `;
    }).join('') : '';

    return `
      <div class="history-card" id="history-card-${item.id}">
        <div class="history-card-header">
          <button class="history-date-chip" onclick="pickCardHistoryDateFromCalendar('${item.id}')" title="Изменить дату">
            <span>${item.date || 'Сегодня'}</span>
          </button>
          <div class="history-action-btns-right">
            <button class="history-icon-circle-btn" onclick="openEditHistoryModal('${item.id}')" title="Редактировать">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button class="history-icon-circle-btn delete" onclick="confirmDeleteHistoryWorkout('${item.id}')" title="Удалить">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>
        <div class="apple-metrics-grid">
          <div class="apple-metric-col">
            <div class="apple-metric-val" style="color: #B8F526;">${volumeValue}</div>
            <div class="apple-metric-lbl">${volumeLabel}</div>
          </div>
          <div class="apple-metric-col">
            <div class="apple-metric-val" style="color: #38BDF8;">${formattedDurationValue}</div>
            <div class="apple-metric-lbl">ВРЕМЯ</div>
          </div>
          <div class="apple-metric-col">
            <div class="apple-metric-val" style="color: #FB7185;">${setsValue}</div>
            <div class="apple-metric-lbl">ПОДХОДОВ</div>
          </div>
        </div>
        <div class="history-exercises-grid">
          ${exerciseImageCardsHtml}
        </div>

        <!-- Expanded Set Details Drawer (Always in DOM for ZERO flickering) -->
        <div class="apple-expanded-drawer" id="apple-drawer-${item.id}" style="${isExpanded ? 'display: flex;' : 'display: none;'}">
          <!-- Top Header Bar with Close Pill Button -->
          <div class="apple-drawer-top-bar">
            <span class="apple-drawer-top-title">Подробности подходов</span>
            <button class="apple-drawer-close-btn" onclick="toggleHistoryCardDetails('${item.id}')" title="Свернуть подходы">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="18 15 12 9 6 15"></polyline>
              </svg>
              <span>Свернуть</span>
            </button>
          </div>
          ${expandedDetailsHtml}
        </div>

        <!-- Bottom Apple Navigation Bar: Minimalist Pill Chevron Expand Toggle -->
        <button class="apple-expand-bar" onclick="toggleHistoryCardDetails('${item.id}')" title="Развернуть подходы">
          <span id="apple-expand-text-${item.id}">${isExpanded ? 'Скрыть подходы' : 'Подходы'}</span>
          <svg id="apple-chevron-${item.id}" class="apple-expand-chevron ${isExpanded ? 'is-expanded' : ''}" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
      </div>
    `;
  }).join('');
}

function ensureHistoryCardDrawerRendered(workoutId) {
  const drawer = document.getElementById(`apple-drawer-${workoutId}`);
  if (!drawer) return;

  if (!drawer.querySelector('.apple-ex-block')) {
    const history = getWorkoutHistory();
    const item = history.find(w => w.id === workoutId);
    if (!item) return;

    const expandedDetailsHtml = (item.exercises || []).map((ex, exIdx) => {
      const exImg = getExerciseThumbnailByName(ex.name);
      const setCount = (ex.sets || []).length;

      const setCardsHtml = (ex.sets || []).map((s, sIdx) => `
        <div class="apple-set-card-row" id="apple-set-card-${item.id}-${exIdx}-${sIdx}">
          <span class="apple-set-num-badge">${sIdx + 1}</span>
          <span class="apple-set-weight-val">${s.weight ? `${s.weight} кг` : '—'}</span>
          <span class="apple-set-reps-val">${s.reps} повт</span>
        </div>
      `).join('');

      const thumbMarkup = exImg
        ? `<div class="apple-ex-thumb"><img src="${exImg}" class="history-ex-full-thumb" width="44" height="44" loading="lazy" decoding="async"></div>`
        : `<div class="apple-ex-thumb"><span style="font-size:18px;">🏋️‍♂️</span></div>`;

      return `
        <div class="apple-ex-block" id="apple-ex-block-${item.id}-${exIdx}">
          <div class="apple-ex-header">
            ${thumbMarkup}
            <div class="apple-ex-name">${ex.name || 'Упражнение'}</div>
            <div class="apple-ex-badge">${setCount} ${setCount === 1 ? 'подход' : setCount < 5 ? 'подхода' : 'подходов'}</div>
          </div>
          <div class="apple-sets-cards-list">
            ${setCardsHtml}
          </div>
        </div>
      `;
    }).join('');

    const topBar = drawer.querySelector('.apple-drawer-top-bar');
    if (topBar) {
      topBar.insertAdjacentHTML('afterend', expandedDetailsHtml);
    } else {
      drawer.innerHTML = expandedDetailsHtml;
    }
  }
}

function openHistoryCardExerciseDetail(workoutId, exerciseIndex) {
  const actionFn = () => {
    const cardEl = document.getElementById(`history-card-${workoutId}`);

    // 1. Highlight top thumbnail picture card
    if (cardEl) {
      const allThumbs = cardEl.querySelectorAll('.history-ex-card-only-img');
      allThumbs.forEach(t => t.classList.remove('is-active-thumb', 'history-ex-card-glow'));

      const thumbCard = document.getElementById(`apple-ex-thumb-card-${workoutId}-${exerciseIndex}`);
      if (thumbCard) {
        thumbCard.classList.remove('is-active-thumb');
        requestAnimationFrame(() => {
          thumbCard.classList.add('is-active-thumb');
        });
      }
    }

    // 2. Expand drawer smoothly if closed
    const drawer = document.getElementById(`apple-drawer-${workoutId}`);
    const chevron = document.getElementById(`apple-chevron-${workoutId}`);
    const expandText = document.getElementById(`apple-expand-text-${workoutId}`);

    if (drawer && drawer.style.display === 'none') {
      ensureHistoryCardDrawerRendered(workoutId);
      drawer.style.display = 'flex';
      expandedHistoryCardIds.add(workoutId);
      if (chevron) chevron.classList.add('is-expanded');
      if (expandText) expandText.textContent = 'Скрыть подходы';
    }

    // 3. Highlight target exercise block with initial neon glow that smoothly dims down
    if (cardEl) {
      const allBlocks = cardEl.querySelectorAll('.apple-ex-block');
      allBlocks.forEach(b => b.classList.remove('is-active-target'));

      const targetBlock = document.getElementById(`apple-ex-block-${workoutId}-${exerciseIndex}`);
      if (targetBlock) {
        targetBlock.classList.remove('is-active-target');
        requestAnimationFrame(() => {
          targetBlock.classList.add('is-active-target');
        });

        // Scroll target block into center view smoothly
        setTimeout(() => {
          targetBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 40);

        // Flash neon glow pulse on individual set cards without forced layout reflow loop
        const setCards = targetBlock.querySelectorAll('.apple-set-card-row');
        setCards.forEach(sc => {
          sc.classList.remove('apple-set-card-glow');
          sc.classList.add('apple-set-card-glow');
          setTimeout(() => {
            sc.classList.remove('apple-set-card-glow');
          }, 1800);
        });
      }
    }
  };

  if (typeof window.pulseupMeasurePerf === 'function') {
    window.pulseupMeasurePerf('History thumbnail click', actionFn);
  } else {
    actionFn();
  }
}

function toggleHistoryCardDetails(workoutId) {
  const drawer = document.getElementById(`apple-drawer-${workoutId}`);
  const isCurrentlyHidden = !drawer || drawer.style.display === 'none';
  const actionName = isCurrentlyHidden ? 'History card expand' : 'History card collapse';

  const actionFn = () => {
    const chevron = document.getElementById(`apple-chevron-${workoutId}`);
    const expandText = document.getElementById(`apple-expand-text-${workoutId}`);
    const cardEl = document.getElementById(`history-card-${workoutId}`);

    if (drawer) {
      if (isCurrentlyHidden) {
        ensureHistoryCardDrawerRendered(workoutId);
        drawer.style.display = 'flex';
        expandedHistoryCardIds.add(workoutId);
        if (chevron) chevron.classList.add('is-expanded');
        if (expandText) expandText.textContent = 'Скрыть подходы';
      } else {
        drawer.style.display = 'none';
        expandedHistoryCardIds.delete(workoutId);
        if (chevron) chevron.classList.remove('is-expanded');
        if (expandText) expandText.textContent = 'Подходы';

        // Clear all active highlights when collapsing!
        if (cardEl) {
          cardEl.querySelectorAll('.history-ex-card-only-img').forEach(t => t.classList.remove('is-active-thumb', 'history-ex-card-glow'));
          cardEl.querySelectorAll('.apple-ex-block').forEach(b => b.classList.remove('is-active-target'));
          cardEl.querySelectorAll('.apple-set-card-row').forEach(sc => sc.classList.remove('apple-set-card-glow'));
        }
      }
    }
  };

  if (typeof window.pulseupMeasurePerf === 'function') {
    window.pulseupMeasurePerf(actionName, actionFn);
  } else {
    actionFn();
  }
}

function confirmDeleteHistoryWorkout(workoutId) {
  const history = getWorkoutHistory();
  const item = history.find(w => w.id === workoutId);
  if (!item) return;

  pendingDeleteHistoryId = workoutId;
  const confirmDateEl = document.getElementById('history-delete-confirm-date');
  if (confirmDateEl) {
    confirmDateEl.textContent = `Тренировка от ${item.date || 'выбранного дня'}`;
  }

  const modal = document.getElementById('history-delete-confirm-modal');
  if (modal) modal.classList.add('open');
}

function closeDeleteHistoryConfirmModal() {
  const modal = document.getElementById('history-delete-confirm-modal');
  if (modal) modal.classList.remove('open');
  pendingDeleteHistoryId = null;
}

function executeDeleteHistoryWorkout() {
  if (!pendingDeleteHistoryId) return;

  let history = getWorkoutHistory();
  history = history.filter(w => w.id !== pendingDeleteHistoryId);
  saveWorkoutHistory(history);

  closeDeleteHistoryConfirmModal();
  renderHistoryList();
  if (typeof renderCalendarDays === 'function') renderCalendarDays();
  if (typeof renderFullMonthGrid === 'function') renderFullMonthGrid();
}

function confirmClearAllHistory() {
  const history = getWorkoutHistory();
  if (!history || history.length === 0) {
    showInAppToast('История тренировок уже пуста');
    return;
  }
  const modal = document.getElementById('history-clear-all-confirm-modal');
  if (modal) modal.classList.add('open');
}

function closeClearAllHistoryModal() {
  const modal = document.getElementById('history-clear-all-confirm-modal');
  if (modal) modal.classList.remove('open');
}

function executeClearAllHistory() {
  saveWorkoutHistory([]);
  closeClearAllHistoryModal();
  renderHistoryList();
  if (typeof updateAdminSummaryStats === 'function') updateAdminSummaryStats();
  if (typeof renderCalendarDays === 'function') renderCalendarDays();
  if (typeof renderFullMonthGrid === 'function') renderFullMonthGrid();
}

function openEditHistoryModal(workoutId) {
  const history = getWorkoutHistory();
  const item = history.find(w => w.id === workoutId);
  if (!item) return;

  editingHistoryWorkoutObject = JSON.parse(JSON.stringify(item));
  showHistorySubView('editor');
}

function renderEditHistoryWorkoutForm() {
  if (!editingHistoryWorkoutObject) return;

  const dateInput = document.getElementById('history-editor-date');
  const durationInput = document.getElementById('history-editor-duration');

  if (dateInput) dateInput.value = editingHistoryWorkoutObject.date || '28 авг 2026';
  if (durationInput) durationInput.value = editingHistoryWorkoutObject.durationMins || 45;

  renderEditHistoryExercisesList();
}

function renderEditHistoryExercisesList() {
  const container = document.getElementById('history-editor-exercises-list');
  if (!container || !editingHistoryWorkoutObject) return;

  if (!editingHistoryWorkoutObject.exercises || editingHistoryWorkoutObject.exercises.length === 0) {
    container.innerHTML = `<div style="text-align:center; color:#94A3B8; padding:20px; font-size:12px;">Упражнений нет. Нажмите "+ Упражнение"</div>`;
    return;
  }

  container.innerHTML = editingHistoryWorkoutObject.exercises.map((ex, exIdx) => {
    const exImg = getExerciseImageByName(ex.name);

    const setsRowsHtml = (ex.sets || []).map((s, sIdx) => `
      <div style="display: flex; align-items: center; gap: 8px; margin-top: 6px;">
        <span style="font-size: 11px; font-weight: 800; color: var(--text-grey); width: 18px;">${sIdx + 1}</span>
        <input type="number" value="${s.weight}" onchange="updateHistoryEditorSet(${exIdx}, ${sIdx}, 'weight', this.value)" placeholder="кг" style="width: 70px; height: 34px; background: rgba(10,13,18,0.8); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: #fff; font-size: 12px; font-weight: 800; text-align: center;">
        <span style="font-size: 11px; color: var(--text-grey);">кг ×</span>
        <input type="number" value="${s.reps}" onchange="updateHistoryEditorSet(${exIdx}, ${sIdx}, 'reps', this.value)" placeholder="повторы" style="width: 70px; height: 34px; background: rgba(10,13,18,0.8); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: #fff; font-size: 12px; font-weight: 800; text-align: center;">
        <span style="font-size: 11px; color: var(--text-grey);">раз</span>
        <button onclick="removeSetFromHistoryEditor(${exIdx}, ${sIdx})" style="background: none; border: none; color: #EF4444; font-size: 14px; cursor: pointer; padding: 2px 6px;">✕</button>
      </div>
    `).join('');

    const thumbMarkup = exImg
      ? `<div class="history-ex-card-only-img" style="width:52px; height:52px; min-width:52px; border-radius:12px;"><img src="${exImg}" class="history-ex-full-thumb"></div>`
      : `<div class="history-ex-card-only-img" style="width:52px; height:52px; min-width:52px; border-radius:12px;"><span style="font-size:24px;">🏋️‍♂️</span></div>`;

    return `
      <div class="history-exercise-item">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          ${thumbMarkup}
          <button onclick="removeExerciseFromHistoryEditor(${exIdx})" style="background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3); color: #EF4444; border-radius: 6px; padding: 4px 8px; font-size: 11px; font-weight: 700; cursor: pointer;">Удалить</button>
        </div>
        <div style="margin-top: 6px;">
          ${setsRowsHtml}
        </div>
        <button onclick="addSetToHistoryEditor(${exIdx})" style="margin-top: 8px; background: rgba(184,245,38,0.1); border: 1px dashed rgba(184,245,38,0.3); color: #B8F526; border-radius: 8px; padding: 4px 0; font-size: 11px; font-weight: 700; width: 100%; cursor: pointer;">+ Добавить подход</button>
      </div>
    `;
  }).join('');
}

function updateHistoryEditorSet(exIdx, sIdx, field, val) {
  if (!editingHistoryWorkoutObject) return;
  const num = parseFloat(val) || 0;
  editingHistoryWorkoutObject.exercises[exIdx].sets[sIdx][field] = num;
}

function addSetToHistoryEditor(exIdx) {
  if (!editingHistoryWorkoutObject) return;
  editingHistoryWorkoutObject.exercises[exIdx].sets.push({ weight: 50, reps: 10 });
  renderEditHistoryExercisesList();
}

function removeSetFromHistoryEditor(exIdx, sIdx) {
  if (!editingHistoryWorkoutObject) return;
  editingHistoryWorkoutObject.exercises[exIdx].sets.splice(sIdx, 1);
  renderEditHistoryExercisesList();
}

function removeExerciseFromHistoryEditor(exIdx) {
  if (!editingHistoryWorkoutObject) return;
  editingHistoryWorkoutObject.exercises.splice(exIdx, 1);
  renderEditHistoryExercisesList();
}

function addExerciseToHistoryEditor() {
  if (!editingHistoryWorkoutObject) return;
  if (!editingHistoryWorkoutObject.exercises) editingHistoryWorkoutObject.exercises = [];
  editingHistoryWorkoutObject.exercises.push({
    name: 'Жим штанги лёжа на горизонтальной скамье',
    sets: [{ weight: 50, reps: 10 }]
  });
  renderEditHistoryExercisesList();
}

function saveEditedHistoryWorkout() {
  if (!editingHistoryWorkoutObject) return;

  const dateInput = document.getElementById('history-editor-date');
  const durationInput = document.getElementById('history-editor-duration');

  editingHistoryWorkoutObject.date = dateInput ? dateInput.value.trim() : editingHistoryWorkoutObject.date;
  editingHistoryWorkoutObject.durationMins = durationInput ? (parseInt(durationInput.value, 10) || 30) : 30;

  let calcVolume = 0;
  (editingHistoryWorkoutObject.exercises || []).forEach(ex => {
    (ex.sets || []).forEach(s => {
      calcVolume += (parseFloat(s.weight) || 0) * (parseInt(s.reps, 10) || 0);
    });
  });
  editingHistoryWorkoutObject.totalVolumeKg = calcVolume;

  const history = getWorkoutHistory();
  const index = history.findIndex(w => w.id === editingHistoryWorkoutObject.id);
  if (index >= 0) {
    history[index] = editingHistoryWorkoutObject;
  } else {
    history.unshift(editingHistoryWorkoutObject);
  }

  saveWorkoutHistory(history);
  showHistorySubView('list');
  if (typeof renderCalendarDays === 'function') renderCalendarDays();
  if (typeof renderFullMonthGrid === 'function') renderFullMonthGrid();
}

// ── Search & Filter & App Boot Listeners ──
document.addEventListener('DOMContentLoaded', () => {
  initDatabase();
  if (typeof renderCalendarDays === 'function') renderCalendarDays();
  if (typeof renderEmptyStateIfNoExercises === 'function') renderEmptyStateIfNoExercises();
  if (typeof updateMascotIconForScreen === 'function') updateMascotIconForScreen('screen-home');

  const runIdleTasks = window.requestIdleCallback || function(cb) { setTimeout(cb, 50); };
  runIdleTasks(() => {
    if (typeof updateAdminSummaryStats === 'function') updateAdminSummaryStats();

    // Initialize swipe down to dismiss for modals (only for top handles)
    if (typeof initBottomSheetSwipeDown === 'function') {
      initBottomSheetSwipeDown('barbell-calculator-modal', closeBarbellCalculatorModal);
      initBottomSheetSwipeDown('exercise-library-modal', closeExerciseLibraryModal);
      initBottomSheetSwipeDown('exercise-detail-modal', closeExerciseDetailModal);
      initBottomSheetSwipeDown('create-exercise-modal', closeCreateExerciseModal);
      initBottomSheetSwipeDown('full-month-calendar-modal', closeFullMonthCalendarModal);
      initBottomSheetSwipeDown('history-modal-overlay', closeHistoryModal);
    }

    // Initialize Hold to Finish Workout button
    if (typeof initHoldToFinishButton === 'function') initHoldToFinishButton();

    // Initialize Playful Bouncy Button Micro-Animation
    if (typeof initRandomGiantBtnAnimation === 'function') initRandomGiantBtnAnimation();

    // Initialize Mascot Hold & Drag Rest Timer Gesture
    if (typeof initMascotTimerGesture === 'function') initMascotTimerGesture();

    // Initialize 3D Parallax Tilt Cards
    if (typeof init3DParallaxCards === 'function') init3DParallaxCards();
  });

  const searchLib = document.getElementById('library-search-input');
  if (searchLib) {
    searchLib.addEventListener('input', _debounce(() => {
      if (typeof renderLibraryExercises === 'function') renderLibraryExercises();
    }, 150));
  }

  const searchAdmin = document.getElementById('admin-search-input');
  if (searchAdmin) {
    searchAdmin.addEventListener('input', _debounce(() => {
      if (typeof renderAdminExercisesList === 'function') renderAdminExercisesList();
    }, 150));
  }
});

