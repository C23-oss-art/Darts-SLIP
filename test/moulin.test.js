'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const MoulinRules = require('../moulin.js');
test('cibles de manche sans remise dans 1–20, sans Bull', () => { const a=MoulinRules.drawTargets(10,()=>0.42); assert.equal(a.length,10); assert.equal(new Set(a).size,10); assert.ok(a.every(n=>n>=1&&n<=20)); assert.ok(MoulinRules.targets.includes(MoulinRules.randomTarget(()=>0)));  });
test('points simples/doubles/triples uniquement sur la cible', () => { assert.equal(MoulinRules.scoreDart(7,7,1),7); assert.equal(MoulinRules.scoreDart(7,7,2),14); assert.equal(MoulinRules.scoreDart(7,7,3),21); assert.equal(MoulinRules.scoreDart(7,8,3),0); });
test('bonus +50 seulement si les trois fléchettes de la visite touchent la cible', () => { assert.equal(MoulinRules.visitBonus(7,[{seg:7},{seg:7},{seg:7}]),50); assert.equal(MoulinRules.visitBonus(7,[{seg:7},{seg:7},{seg:8}]),0); assert.equal(MoulinRules.visitBonus(7,[{seg:7},{seg:7}]),0); });
