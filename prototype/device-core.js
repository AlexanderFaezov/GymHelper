// ==========================================================================
// PULSEUP DEVICE CORE — sEMG / пульс: контракт, эмулятор и детектор повторов
// Работает без зависимостей и без сервера. Один и тот же контракт кадра
// используется эмулятором и (в будущем) реальной Arduino через bridge.
// ==========================================================================

(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;

  var DEFAULTS = {
    hz: 25,             // частота кадров
    threshold: 0.30,    // порог EMG (нормировано к MVC)
    hysteresis: 0.15,   // гистерезис: ниже threshold - hysteresis снова «взводимся»
    minRepMs: 300,      // минимальная длительность повтора
    targetReps: 10,     // цель повтора в подходе
    restSec: 90,        // длительность отдыха
    hrWarn: 180,        // предупреждение по пульсу
    autoApply: false    // автоматически отмечать подход и запускать отдых
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function now() {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }

  // ── Простая шина событий (без EventTarget — для старых WebView) ──
  function Bus() {
    this.map = {};
  }
  Bus.prototype.on = function (type, fn) {
    if (!this.map[type]) this.map[type] = [];
    this.map[type].push(fn);
    var self = this;
    return function () { self.off(type, fn); };
  };
  Bus.prototype.off = function (type, fn) {
    var list = this.map[type];
    if (!list) return;
    this.map[type] = list.filter(function (item) { return item !== fn; });
  };
  Bus.prototype.emit = function (type, payload) {
    var list = this.map[type];
    if (!list) return;
    list.slice().forEach(function (fn) {
      try { fn(payload); } catch (err) { console.error('[PulseDevice]', err); }
    });
  };

  // ── Эмулятор источника кадров ──
  function Emulator(bus, options) {
    this.bus = bus;
    this.options = Object.assign({}, DEFAULTS, options || {});
    this.timer = null;
    this.running = false;
    this.reset();
  }

  Emulator.prototype.reset = function () {
    this.scenario = 'cycle';
    this.elapsed = 0;
    this.startedAt = 0;
    this.lastFrameAt = 0;
    this.phase = 'rest';
    this.phaseElapsed = 0;
    this.burstElapsed = 0;
    this.burstIndex = -1;
    this.burstsDone = 0;
    this.burstAmp = 0.75;
    this.inBurst = false;
    this.burstProgress = 0;
    this.lastBurstStart = 0;
    this.hr = 68;
    this.emg = 0.04;
    this.q = 0.95;
    this.frames = 0;
  };

  Emulator.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    this.lastFrameAt = now();
    this.startedAt = this.lastFrameAt - this.elapsed;
    var self = this;
    var period = 1000 / this.options.hz;
    this.timer = setInterval(function () { self.tick(); }, period);
  };

  Emulator.prototype.stop = function () {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  };

  Emulator.prototype.setScenario = function (name) {
    var allowed = ['cycle', 'set', 'rest', 'fatigue', 'bad', 'hr-high'];
    this.scenario = allowed.indexOf(name) >= 0 ? name : 'cycle';
    this.phase = (this.scenario === 'set' || this.scenario === 'fatigue' || this.scenario === 'bad') ? 'set' : 'rest';
    this.phaseElapsed = 0;
    this.burstElapsed = 0;
    this.burstIndex = -1;
    this.burstsDone = 0;
    this.burstAmp = 0.75;
    this.lastBurstStart = 0;
    this.reps = 0;
  };

  Emulator.prototype.setTargetReps = function (value) {
    this.options.targetReps = Math.max(1, Math.round(value) || 1);
  };

  Emulator.prototype.nextBurst = function () {
    this.burstIndex += 1;
    this.burstsDone += 1;
    this.lastBurstStart = this.phaseElapsed;

    if (this.scenario === 'fatigue') {
      // Утомление: амплитуда падает, всплеск удлиняется
      this.burstAmp = Math.max(0.35, this.burstAmp * 0.90);
    } else if (this.scenario === 'bad') {
      this.burstAmp = 0.45 + Math.random() * 0.15;
    } else {
      this.burstAmp = 0.65 + Math.random() * 0.25;
    }
  };

  Emulator.prototype.tick = function () {
    if (!this.running) return;

    var t = now();
    var dt = clamp((t - this.lastFrameAt) / 1000, 0, 0.25);
    this.lastFrameAt = t;
    this.elapsed = t - this.startedAt;
    this.phaseElapsed += dt;

    var targetReps = this.options.targetReps;

    // ── Сценарий: цикл «покой → подход → отдых» ──
    if (this.scenario === 'cycle') {
      if (this.phase === 'rest' && this.phaseElapsed >= 6) {
        this.phase = 'set';
        this.phaseElapsed = 0;
        this.burstElapsed = 0;
        this.burstIndex = -1;
        this.burstsDone = 0;
        this.lastBurstStart = 0;
      } else if (this.phase === 'set' && this.burstsDone >= targetReps && this.phaseElapsed >= this.lastBurstStart + 0.8) {
        this.phase = 'rest';
        this.phaseElapsed = 0;
      }
    }

    // ── Подход: серия всплесков ──
    this.inBurst = false;
    this.burstProgress = 0;

    if (this.phase === 'set') {
      this.burstElapsed += dt;
      var burstDuration = this.scenario === 'fatigue' ? 0.80 : 0.65;
      var pauseDuration = this.scenario === 'fatigue' ? 0.75 : 0.65;
      var cycleDuration = burstDuration + pauseDuration;
      var index = Math.floor(this.burstElapsed / cycleDuration);
      if (index !== this.burstIndex) this.nextBurst();
      var position = this.burstElapsed % cycleDuration;
      this.inBurst = position < burstDuration;
      this.burstProgress = position / burstDuration;
    }

    // ── Огибающая EMG ──
    var base = 0.03 + Math.random() * 0.03;
    if (this.inBurst && this.scenario !== 'bad') {
      var envelope = Math.sin(Math.PI * clamp(this.burstProgress, 0, 1));
      this.emg = base + this.burstAmp * Math.pow(envelope, 1.3);
    } else if (this.scenario === 'bad') {
      this.emg = base + Math.random() * 0.12;
    } else {
      this.emg = base + Math.random() * 0.02;
    }

    // ── Пульс ──
    var hrTarget = 68;
    if (this.scenario === 'hr-high') hrTarget = 188;
    else if (this.scenario === 'fatigue') hrTarget = 165;
    else if (this.phase === 'set') hrTarget = 135;
    else hrTarget = 72;
    this.hr += (hrTarget - this.hr) * clamp(dt * 0.35, 0, 1);
    this.hr = clamp(this.hr, 45, 200);

    // ── Качество контакта ──
    if (this.scenario === 'bad') {
      this.q = 0.15 + Math.random() * 0.35;
    } else {
      this.q = 0.93 + Math.random() * 0.05;
    }

    // Имитация потери кадров при плохом контакте
    if (this.scenario === 'bad' && Math.random() < 0.12) return;

    this.frames += 1;
    var frame = {
      t: Math.round(this.elapsed),
      emg: Math.round(clamp(this.emg, 0, 1) * 1000) / 1000,
      hr: Math.round(this.hr),
      q: Math.round(clamp(this.q, 0, 1) * 100) / 100
    };

    this.bus.emit('frame', frame);
  };

  // ── Детектор повторов и пульса ──
  function Detector(bus, options) {
    this.bus = bus;
    this.options = Object.assign({}, DEFAULTS, options || {});
    this.reset();
  }

  Detector.prototype.reset = function () {
    this.smooth = 0;
    this.armed = true;
    this.reps = 0;
    this.lastRepAt = -Infinity;
    this.lastHrWarnAt = -Infinity;
    this.lastFrame = null;
    this.resetSetMetrics();
  };

  Detector.prototype.resetSetMetrics = function () {
    this.setActive = false;
    this.setStartedAt = 0;
    this.setSum = 0;
    this.setCount = 0;
    this.setPeak = 0;
    this.setAbove = 0;
    this.setHrSum = 0;
    this.setHrCount = 0;
  };

  Detector.prototype.accumulate = function (high) {
    this.setSum += this.smooth;
    this.setCount += 1;
    if (this.smooth > this.setPeak) this.setPeak = this.smooth;
    if (this.smooth >= high) this.setAbove += 1;
    if (this.lastFrame) {
      this.setHrSum += this.lastFrame.hr;
      this.setHrCount += 1;
    }
  };

  Detector.prototype.finishSetMetrics = function (frame) {
    var mean = this.setCount > 0 ? this.setSum / this.setCount : this.smooth;
    var durationSec = this.setStartedAt > 0 ? (frame.t - this.setStartedAt) / 1000 : 0;
    var tensionSec = this.setAbove / (this.options.hz || 25);
    var avgHr = this.setHrCount > 0 ? this.setHrSum / this.setHrCount : frame.hr;

    return {
      peak: Math.round(this.setPeak * 1000) / 1000,
      mean: Math.round(mean * 1000) / 1000,
      tensionSec: Math.round(tensionSec * 10) / 10,
      durationSec: Math.round(durationSec * 10) / 10,
      avgHr: Math.round(avgHr)
    };
  };

  Detector.prototype.setAutoApply = function (value) {
    this.options.autoApply = !!value;
  };

  Detector.prototype.setTargetReps = function (value) {
    this.options.targetReps = Math.max(1, Math.round(value) || 1);
    this.reps = 0;
    this.resetSetMetrics();
  };

  Detector.prototype.setRestSeconds = function (value) {
    this.options.restSec = clamp(Math.round(value) || 90, 15, 600);
  };

  Detector.prototype.handle = function (frame) {
    this.lastFrame = frame;

    // EMA-сглаживание огибающей (~200 мс при 25 Гц)
    this.smooth = this.smooth * 0.75 + frame.emg * 0.25;

    var high = this.options.threshold;
    var low = Math.max(0.02, high - this.options.hysteresis);
    var repFired = false;

    if (this.armed && this.smooth >= high && (frame.t - this.lastRepAt) >= this.options.minRepMs) {
      if (!this.setActive) {
        this.setActive = true;
        this.setStartedAt = frame.t;
      }
      this.armed = false;
      this.lastRepAt = frame.t;
      this.reps += 1;
      repFired = true;
    }

    if (this.setActive) this.accumulate(high);

    if (repFired) {
      this.bus.emit('rep', {
        reps: this.reps,
        target: this.options.targetReps,
        emg: frame.emg,
        smooth: Math.round(this.smooth * 1000) / 1000,
        t: frame.t
      });

      if (this.reps >= this.options.targetReps) {
        var completed = this.reps;
        var metrics = this.finishSetMetrics(frame);
        this.reps = 0;
        this.bus.emit('set', {
          reps: completed,
          target: this.options.targetReps,
          emg: frame.emg,
          t: frame.t,
          peak: metrics.peak,
          mean: metrics.mean,
          tensionSec: metrics.tensionSec,
          durationSec: metrics.durationSec,
          avgHr: metrics.avgHr
        });
        this.resetSetMetrics();
      }
    }

    if (!this.armed && this.smooth <= low) {
      this.armed = true;
    }

    if (frame.hr >= this.options.hrWarn && (frame.t - this.lastHrWarnAt) >= 15000) {
      this.lastHrWarnAt = frame.t;
      this.bus.emit('hr-warning', { hr: frame.hr, t: frame.t });
    }

    this.bus.emit('state', {
      emg: frame.emg,
      smooth: Math.round(this.smooth * 1000) / 1000,
      hr: frame.hr,
      q: frame.q,
      reps: this.reps,
      target: this.options.targetReps,
      t: frame.t
    });
  };

  // ── Публичный API ──
  var bus = new Bus();
  var emulator = new Emulator(bus, DEFAULTS);
  var detector = new Detector(bus, DEFAULTS);

  bus.on('frame', function (frame) { detector.handle(frame); });

  // ── Удалённый источник: WebSocket bridge (/device) ──
  var sourceMode = 'local';
  var remoteSocket = null;
  var wantRemote = false;
  var retryTimer = null;
  var retryDelay = 1000;
  var remoteStatus = 'offline';
  var remoteFrames = 0;
  var lastRemoteFrameAt = 0;
  var remoteWatchdog = null;

  function emitSource(status, detail) {
    bus.emit('source', {
      mode: sourceMode,
      status: status || remoteStatus,
      detail: detail || null
    });
  }

  function remoteUrl() {
    var protocol = (typeof location !== 'undefined' && location.protocol === 'https:') ? 'wss:' : 'ws:';
    var host = (typeof location !== 'undefined' && location.host) ? location.host : 'localhost:8080';
    return protocol + '//' + host + '/device';
  }

  function clearRetry() {
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  }

  function closeRemote() {
    clearRetry();
    if (remoteWatchdog) {
      clearInterval(remoteWatchdog);
      remoteWatchdog = null;
    }
    if (remoteSocket) {
      try {
        remoteSocket.onopen = null;
        remoteSocket.onmessage = null;
        remoteSocket.onclose = null;
        remoteSocket.onerror = null;
        remoteSocket.close();
      } catch (err) { /* ignore */ }
      remoteSocket = null;
    }
  }

  function scheduleReconnect() {
    if (!wantRemote || retryTimer) return;
    retryTimer = setTimeout(function () {
      retryTimer = null;
      connectRemote();
    }, retryDelay);
    retryDelay = Math.min(Math.round(retryDelay * 1.6), 6000);
  }

  function isFrame(payload) {
    return payload && typeof payload === 'object' &&
      typeof payload.emg === 'number' && isFinite(payload.emg) &&
      typeof payload.hr === 'number' && isFinite(payload.hr);
  }

  function connectRemote() {
    if (!wantRemote) return;
    closeRemote();

    var socket;
    try {
      socket = new WebSocket(remoteUrl());
    } catch (err) {
      remoteStatus = 'offline';
      emitSource('offline', err && err.message);
      scheduleReconnect();
      return;
    }

    remoteSocket = socket;
    remoteStatus = 'connecting';
    emitSource('connecting');

    socket.onopen = function () {
      retryDelay = 1000;
      remoteStatus = 'online';
      lastRemoteFrameAt = Date.now();
      emitSource('online');

      if (remoteWatchdog) clearInterval(remoteWatchdog);
      remoteWatchdog = setInterval(function () {
        if (!wantRemote || !remoteSocket) return;
        if (remoteStatus === 'online' && Date.now() - lastRemoteFrameAt > 3000) {
          remoteStatus = 'stale';
          emitSource('stale');
        }
      }, 2000);
    };

    socket.onmessage = function (event) {
      var payload;
      try {
        payload = JSON.parse(event.data);
      } catch (err) {
        return;
      }
      if (payload && payload.type === 'hello') {
        remoteStatus = 'online';
        emitSource('online');
        return;
      }
      if (!isFrame(payload)) return;

      remoteFrames += 1;
      lastRemoteFrameAt = Date.now();
      if (remoteStatus === 'stale') {
        remoteStatus = 'online';
        emitSource('online');
      }
      bus.emit('frame', {
        t: Number(payload.t) || 0,
        emg: clamp(payload.emg, 0, 1),
        hr: clamp(Math.round(payload.hr), 0, 250),
        q: clamp(Number(payload.q) || 0, 0, 1)
      });
    };

    socket.onerror = function () {
      try { socket.close(); } catch (err) { /* ignore */ }
    };

    socket.onclose = function () {
      remoteSocket = null;
      remoteStatus = 'offline';
      emitSource('offline');
      scheduleReconnect();
    };
  }

  function setSource(mode) {
    mode = mode === 'remote' ? 'remote' : 'local';
    if (mode === sourceMode) return sourceMode;

    sourceMode = mode;
    detector.reset();
    remoteFrames = 0;

    if (mode === 'remote') {
      emulator.stop();
      wantRemote = true;
      retryDelay = 1000;
      connectRemote();
    } else {
      wantRemote = false;
      closeRemote();
      remoteStatus = 'offline';
      emulator.start();
      emitSource('local');
    }

    return sourceMode;
  }

  var api = {
    DEFAULTS: DEFAULTS,
    bus: bus,
    emulator: emulator,
    detector: detector,
    start: function (scenario) {
      if (scenario) emulator.setScenario(scenario);
      detector.reset();
      if (sourceMode === 'remote') {
        wantRemote = true;
        retryDelay = 1000;
        connectRemote();
      } else {
        emulator.start();
      }
    },
    stop: function () {
      emulator.stop();
      wantRemote = false;
      closeRemote();
      remoteStatus = 'offline';
      emitSource('offline');
    },
    pause: function () {
      emulator.stop();
      wantRemote = false;
      closeRemote();
      remoteStatus = 'offline';
      emitSource('offline');
    },
    resume: function () {
      if (sourceMode === 'remote') {
        wantRemote = true;
        connectRemote();
      } else {
        emulator.start();
      }
    },
    setSource: setSource,
    getSource: function () { return sourceMode; },
    getLink: function () { return remoteStatus; },
    setScenario: function (name) {
      emulator.setScenario(name);
      detector.reset();
    },
    setAutoApply: function (value) {
      detector.setAutoApply(value);
      return detector.options.autoApply;
    },
    isAutoApply: function () { return detector.options.autoApply; },
    setTargetReps: function (value) {
      emulator.setTargetReps(value);
      detector.setTargetReps(value);
    },
    setThreshold: function (value) {
      detector.options.threshold = clamp(Number(value) || 0.3, 0.05, 0.95);
    },
    getState: function () {
      var last = detector.lastFrame;
      var remote = sourceMode === 'remote';
      return {
        running: remote ? (remoteStatus === 'online' || remoteStatus === 'stale') : emulator.running,
        scenario: emulator.scenario,
        phase: remote ? 'remote' : emulator.phase,
        hr: remote && last ? last.hr : emulator.hr,
        q: remote && last ? last.q : emulator.q,
        reps: detector.reps,
        target: detector.options.targetReps,
        threshold: detector.options.threshold,
        source: sourceMode,
        link: remoteStatus,
        frames: remote ? remoteFrames : emulator.frames
      };
    }
  };

  root.PulseDevice = api;
})();
