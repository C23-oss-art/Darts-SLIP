/* Règles pures du Moulin : une cible commune par manche, tirée sans remise parmi 1–20. */
(function (root, factory) {
  var rules = factory();
  if (typeof module === 'object' && module.exports) module.exports = rules;
  if (root) root.MoulinRules = rules;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var TARGETS = Object.freeze(Array.from({ length: 20 }, function (_, i) { return i + 1; }));
  function rngValue(rng) { var v = Number((typeof rng === 'function' ? rng : Math.random)()); return Math.max(0, Math.min(1 - Number.EPSILON, Number.isFinite(v) ? v : 0)); }
  function drawTargets(count, rng) {
    var pool = TARGETS.slice();
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rngValue(rng) * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var n = Number(count); if (!Number.isInteger(n) || n < 1 || n > 20) throw new RangeError('Le nombre de manches doit être compris entre 1 et 20.');
    return pool.slice(0, n);
  }
  function randomTarget(rng) { return drawTargets(1, rng)[0]; }
  function scoreDart(target, segment, multiplier) { return Number(segment) === Number(target) ? Number(target) * (Number(multiplier) || 1) : 0; }
  function visitBonus(target, darts) { return Array.isArray(darts) && darts.length === 3 && darts.every(function (d) { return Number(d.seg) === Number(target); }) ? 50 : 0; }
  return Object.freeze({ targets: TARGETS, randomTarget: randomTarget, drawTargets: drawTargets, scoreDart: scoreDart, visitBonus: visitBonus });
}));
