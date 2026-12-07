'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../treasure.js');
test('tirage sans remise uniquement dans la liste autorisée', () => { const a=R.drawTargets(7,()=>0.4); assert.equal(a.length,7); assert.equal(new Set(a).size,7); assert.ok(a.every(n=>R.targets.includes(n))); assert.ok(R.targets.includes(R.randomTarget(()=>0)));  });
test('voisins réels circulaires du plateau, dont 20–1 et 20–5', () => { assert.equal(R.isNeighbor(20,1),true); assert.equal(R.isNeighbor(5,20),true); assert.equal(R.isNeighbor(18,20),false); assert.equal(R.isNeighbor(25,20),false); });
test('chaque fléchette marque les points trésor, sinon +10 voisin, sinon zéro', () => { assert.equal(R.scoreDart(20,20,1),30); assert.equal(R.scoreDart(20,20,2),60); assert.equal(R.scoreDart(20,20,3),100); assert.equal(R.scoreDart(20,1,3),10); assert.equal(R.scoreDart(20,5,1),10); assert.equal(R.scoreDart(20,19,3),0); assert.equal(R.scoreDart(20,0,1),0); });
