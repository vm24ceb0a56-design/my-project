import assert from 'node:assert/strict';
import { inSafeArea } from './safe-area.js';
const sub = { left: 200, top: 0, right: 380, bottom: 200 };   // submenu to the right
assert.equal(inSafeArea([100, 50], [150, 70], sub), true);     // diagonal toward it
assert.equal(inSafeArea([100, 50], [170, 140], sub), true);    // steep, still inside the hull
assert.equal(inSafeArea([100, 50], [100, 120], sub), false);   // straight down: outside the pointer-to-corner edge
assert.equal(inSafeArea([100, 50], [60, 50], sub), false);     // backwards
const below = { left: 0, top: 120, right: 160, bottom: 280 };  // card under a link: the triangle fails here, the hull does not
assert.equal(inSafeArea([150, 100], [100, 115], below), true);
assert.equal(inSafeArea([150, 100], [150, 60], below), false);
console.log('safe-area ok');
