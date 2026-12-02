import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import {
  firstDisplayMillis,
  forgetAnalysisStart,
  rememberAnalysisStart,
} from '../src/lib/analysisTiming.ts';

const originalPerformance = globalThis.performance;
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
let now;

beforeEach(() => {
  now = 100;
  const entries = new Map();
  Object.defineProperty(globalThis, 'performance', {
    value: { timeOrigin: 1000, now: () => now },
    configurable: true,
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    value: {
      getItem: (key) => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, value),
      removeItem: (key) => entries.delete(key),
    },
    configurable: true,
  });
});

afterEach(() => {
  Object.defineProperty(globalThis, 'performance', {
    value: originalPerformance,
    configurable: true,
  });
  if (originalStorage) Object.defineProperty(globalThis, 'sessionStorage', originalStorage);
  else delete globalThis.sessionStorage;
});

test('a late retry keeps the first paint duration, and acknowledgement removes the sample', () => {
  rememberAnalysisStart('new', 100);
  now = 12500;
  assert.equal(firstDisplayMillis('new'), 12400);
  now = 50000;
  assert.equal(firstDisplayMillis('new'), 12400);
  forgetAnalysisStart('new');
  assert.equal(firstDisplayMillis('new'), null);
});

test('shared results and a full reload cannot create a fabricated receipt time', () => {
  assert.equal(firstDisplayMillis('shared'), null);
  rememberAnalysisStart('new', 100);
  globalThis.performance.timeOrigin = 2000;
  assert.equal(firstDisplayMillis('new'), null);
});

test('invalid timing and unavailable storage never break the result page', () => {
  rememberAnalysisStart('invalid', NaN);
  assert.equal(firstDisplayMillis('invalid'), null);
  Object.defineProperty(globalThis, 'sessionStorage', {
    get() {
      throw new Error('storage blocked');
    },
    configurable: true,
  });
  assert.doesNotThrow(() => rememberAnalysisStart('blocked', 100));
  assert.equal(firstDisplayMillis('blocked'), null);
  assert.doesNotThrow(() => forgetAnalysisStart('blocked'));
});
