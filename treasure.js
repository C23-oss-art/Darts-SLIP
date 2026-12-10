/* Règles pures de la Chasse au Trésor : secteurs adjacents selon le plateau réel. */
(function (root, factory) {
  var rules = factory();
  if (typeof module === 'object' && module.exports) module.exports = rules;
  if (root) root.TreasureRules = rules;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var TARGETS = Object.freeze([20, 19, 18, 17, 16, 15, 14, 12, 10]);
  var SECTORS = Object.freeze([20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]);
  function rngValue(rng) { var v = Number((typeof rng === 'function' ? rng : Math.random)()); return Math.max(0, Math.min(1 - Number.EPSILON, Number.isFinite(v) ? v : 0)); }
  function drawTargets(count, rng) {
    var pool = TARGETS.slice();
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rngValue(rng) * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var n = Number(count); if (!Number.isInteger(n) || n < 1 || n > TARGETS.length) throw new RangeError('Le nombre de manches doit être compris entre 1 et 9.');
    return pool.slice(0, n);
  }
  function randomTarget(rng) { return drawTargets(1, rng)[0]; }
  function isNeighbor(segment, target) { var i = SECTORS.indexOf(Number(segment)), j = SECTORS.indexOf(Number(target)); return i >= 0 && j >= 0 && (Math.abs(i-j) === 1 || Math.abs(i-j) === SECTORS.length - 1); }
  function scoreDart(target, segment, multiplier) {
    if (Number(segment) === Number(target)) return Number(multiplier) === 3 ? 100 : (Number(multiplier) === 2 ? 60 : 30);
    return isNeighbor(segment, target) ? 10 : 0;
  }
  return Object.freeze({ targets: TARGETS, sectors: SECTORS, randomTarget: randomTarget, drawTargets: drawTargets, isNeighbor: isNeighbor, scoreDart: scoreDart });
}));
