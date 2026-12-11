/* Minimal fixed-version QR encoder for Tizen 5 / ES5.
 * Implements QR Code Model 2, byte mode, version 4, error correction M, mask 0.
 * Designed for the short SLIP pairing URL (<= 62 UTF-8 bytes). No dependencies.
 */
(function (global) {
  'use strict';
  function utf8(text) {
    var out = [], i, c, d;
    for (i = 0; i < text.length; i++) {
      c = text.charCodeAt(i);
      if (c < 128) out.push(c);
      else if (c < 2048) out.push(192 | (c >> 6), 128 | (c & 63));
      else if (c >= 55296 && c <= 56319 && i + 1 < text.length) {
        d = text.charCodeAt(++i);
        c = 65536 + ((c - 55296) << 10) + (d - 56320);
        out.push(240 | (c >> 18), 128 | ((c >> 12) & 63), 128 | ((c >> 6) & 63), 128 | (c & 63));
      } else out.push(224 | (c >> 12), 128 | ((c >> 6) & 63), 128 | (c & 63));
    }
    return out;
  }
  function gfMultiply(x, y) {
    var z = 0, i;
    for (i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      if ((y >>> i) & 1) z ^= x;
    }
    return z & 255;
  }
  function ecc(data, degree) {
    var poly = [1], root = 1, i, j, next;
    for (i = 0; i < degree; i++) {
      next = new Array(poly.length + 1);
      for (j = 0; j < next.length; j++) next[j] = 0;
      for (j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMultiply(poly[j], root);
      }
      poly = next; root = gfMultiply(root, 2);
    }
    var rem = new Array(degree);
    for (i = 0; i < degree; i++) rem[i] = 0;
    for (i = 0; i < data.length; i++) {
      var factor = data[i] ^ rem[0];
      for (j = 0; j < degree - 1; j++) rem[j] = rem[j + 1] ^ gfMultiply(poly[j + 1], factor);
      rem[degree - 1] = gfMultiply(poly[degree], factor);
    }
    return rem;
  }
  function appendBits(out, value, length) {
    var i;
    for (i = length - 1; i >= 0; i--) out.push((value >>> i) & 1);
  }
  function makeCodewords(text) {
    var bytes = utf8(text), bits = [], i;
    if (bytes.length > 62) throw new Error('Pairing URL exceeds QR version 4-M byte capacity');
    appendBits(bits, 4, 4); // byte mode
    appendBits(bits, bytes.length, 8);
    for (i = 0; i < bytes.length; i++) appendBits(bits, bytes[i], 8);
    var capacity = 64 * 8;
    for (i = 0; i < Math.min(4, capacity - bits.length); i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var data = [];
    for (i = 0; i < bits.length; i += 8) {
      var b = 0, j;
      for (j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      data.push(b);
    }
    for (i = 0; data.length < 64; i++) data.push(i % 2 ? 0x11 : 0xec);
    var a = data.slice(0, 32), bdata = data.slice(32, 64), ea = ecc(a, 18), eb = ecc(bdata, 18), out = [];
    for (i = 0; i < 32; i++) out.push(a[i], bdata[i]);
    for (i = 0; i < 18; i++) out.push(ea[i], eb[i]);
    return out;
  }
  function bch(value, poly) {
    var v = value, shift = 0, p = poly;
    while (p) { shift++; p >>>= 1; }
    shift--;
    while (v && (function(){var n=0,x=v;while(x){n++;x>>>=1;}return n;})() - 1 >= shift) {
      var degree = 0, x = v;
      while (x) { degree++; x >>>= 1; }
      v ^= poly << (degree - 1 - shift);
    }
    return v;
  }
  function matrixFor(text) {
    var size = 33, m = [], reserved = [], x, y, i, j, dx, dy;
    for (y = 0; y < size; y++) { m[y] = []; reserved[y] = []; for (x = 0; x < size; x++) { m[y][x] = false; reserved[y][x] = false; } }
    function set(x0, y0, value) { if (x0 >= 0 && y0 >= 0 && x0 < size && y0 < size) { m[y0][x0] = !!value; reserved[y0][x0] = true; } }
    function finder(cx, cy) {
      var dx, dy, dist, xx, yy;
      for (dy = -1; dy <= 7; dy++) for (dx = -1; dx <= 7; dx++) {
        xx = cx + dx; yy = cy + dy;
        if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue;
        // The one-module border is a white separator; the 7x7 finder is
        // centered at relative coordinate (3,3), with 1- and 3-module rings.
        if (dx < 0 || dx > 6 || dy < 0 || dy > 6) set(xx, yy, false);
        else {
          dist = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
          set(xx, yy, dist !== 2);
        }
      }
    }
    finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
    for (i = 8; i < size - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
    // Version 4 alignment pattern centered at (26,26).
    for (dy = -2; dy <= 2; dy++) for (dx = -2; dx <= 2; dx++) set(26 + dx, 26 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    // Reserve the two format-information copies and the fixed dark module.
    for (i = 0; i <= 5; i++) set(8, i, false);
    set(8, 7, false); set(8, 8, false); set(7, 8, false);
    for (i = 9; i < 15; i++) set(14 - i, 8, false);
    for (i = 0; i < 8; i++) set(size - 1 - i, 8, false);
    for (i = 8; i < 15; i++) set(8, size - 15 + i, false);
    set(8, size - 8, true);
    var cw = makeCodewords(text), dataBits = [];
    for (i = 0; i < cw.length; i++) appendBits(dataBits, cw[i], 8);
    var bit = 0, upward = true;
    for (x = size - 1; x > 0; x -= 2) {
      if (x === 6) x--;
      for (i = 0; i < size; i++) {
        y = upward ? size - 1 - i : i;
        for (j = 0; j < 2; j++) {
          var xx = x - j;
          if (!reserved[y][xx]) {
            var v = bit < dataBits.length ? dataBits[bit++] : 0;
            // Fixed valid mask pattern 0: (row + column) is even.
            m[y][xx] = !!(v ^ (((x - j) + y) % 2 === 0 ? 1 : 0));
          }
        }
      }
      upward = !upward;
    }
    var format = ((0 << 3) | 0) << 10;
    format |= bch(format, 0x537);
    format ^= 0x5412;
    function fbit(k) { return ((format >>> k) & 1) !== 0; }
    for (i = 0; i <= 5; i++) m[i][8] = fbit(i);
    m[7][8] = fbit(6); m[8][8] = fbit(7); m[8][7] = fbit(8);
    for (i = 9; i < 15; i++) m[8][14 - i] = fbit(i);
    for (i = 0; i < 8; i++) m[8][size - 1 - i] = fbit(i);
    for (i = 8; i < 15; i++) m[size - 15 + i][8] = fbit(i);
    m[size - 8][8] = true;
    return m;
  }
  function draw(text, canvas, scale) {
    var m = matrixFor(text), ctx = canvas.getContext('2d'), quiet = 4, total = m.length + quiet * 2, cell = Math.floor(scale / total), px = cell * total, x, y;
    if (!ctx) throw new Error('Canvas unavailable');
    canvas.width = px; canvas.height = px;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = '#071016';
    for (y = 0; y < m.length; y++) for (x = 0; x < m.length; x++) if (m[y][x]) ctx.fillRect((x + quiet) * cell, (y + quiet) * cell, cell, cell);
    return m;
  }
  var root = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this);
  root.SlipQr = { draw: draw, matrix: matrixFor };
}(this));
