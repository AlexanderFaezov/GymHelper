#!/usr/bin/env node
// ==========================================================================
// GymHelper — внешний эмулятор датчиков sEMG / пульса
// Генерирует те же кадры, что и встроенный эмулятор, и отправляет их
// в bridge по HTTP: POST /device/frame (25 раз в секунду).
//
// Примеры:
//   node tools/emulator/emulator.js
//   node tools/emulator/emulator.js --scenario fatigue --reps 12
//   node tools/emulator/emulator.js --scenario bad --url http://localhost:8080
// ==========================================================================

'use strict';

const http = require('http');
const https = require('https');

function parseArgs(argv) {
  const result = {};
  for (let i = 0; i < argv.length; i += 1) {
    const item = argv[i];
    if (!item.startsWith('--')) continue;

    const eq = item.indexOf('=');
    if (eq > 0) {
      result[item.slice(2, eq)] = item.slice(eq + 1);
      continue;
    }

    const key = item.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      result[key] = next;
      i += 1;
    } else {
      result[key] = true;
    }
  }
  return result;
}

const args = parseArgs(process.argv.slice(2));
const target = new URL(args.url || 'http://localhost:8080');
const scenario = String(args.scenario || 'cycle');
const hz = Math.max(1, Math.min(50, Number(args.hz) || 25));
const reps = Math.max(1, Math.min(100, Number(args.reps) || 10));
const duration = Math.max(0, Number(args.duration) || 0);

// Используем тот же генератор, что и в браузере — контракт гарантированно совпадает
require('../../prototype/device-core.js');
const device = globalThis.PulseDevice;

if (!device) {
  console.error('[emulator] Не удалось загрузить prototype/device-core.js');
  process.exit(1);
}

device.emulator.options.hz = hz;
device.emulator.setTargetReps(reps);
device.emulator.setScenario(scenario);

const endpoint = new URL('/device/frame', target);
const lib = endpoint.protocol === 'https:' ? https : http;
const agent = new lib.Agent({ keepAlive: true, maxSockets: 4 });

let sent = 0;
let failed = 0;
let startedAt = Date.now();

function sendFrame(frame) {
  const body = JSON.stringify(frame);
  const request = lib.request(
    {
      protocol: endpoint.protocol,
      hostname: endpoint.hostname,
      port: endpoint.port || (endpoint.protocol === 'https:' ? 443 : 80),
      path: endpoint.pathname,
      method: 'POST',
      agent,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    },
    (response) => {
      response.resume();
      if (response.statusCode >= 200 && response.statusCode < 300) {
        sent += 1;
      } else {
        failed += 1;
      }
    }
  );

  request.on('error', () => { failed += 1; });
  request.setTimeout(3000, () => request.destroy());
  request.end(body);
}

device.bus.on('frame', sendFrame);
device.emulator.start();

console.log('[emulator] запущен');
console.log(`  endpoint : ${endpoint.href}`);
console.log(`  scenario : ${scenario}`);
console.log(`  hz       : ${hz}`);
console.log(`  reps     : ${reps}`);
console.log('  остановка: Ctrl+C');

const logTimer = setInterval(() => {
  const state = device.getState();
  const seconds = Math.round((Date.now() - startedAt) / 1000);
  console.log(
    `[emulator] ${seconds}s  phase=${state.phase}  hr=${Math.round(state.hr)}  ` +
    `sent=${sent}  failed=${failed}`
  );
}, 5000);

function shutdown() {
  clearInterval(logTimer);
  device.emulator.stop();
  agent.destroy();
  const seconds = Math.round((Date.now() - startedAt) / 1000);
  console.log(`\n[emulator] остановлен через ${seconds}s: отправлено ${sent}, ошибок ${failed}`);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

if (duration > 0) {
  setTimeout(shutdown, duration * 1000);
}
