// When each effect starts, in seconds. One effect always begins before the last one has come to rest.
export const T = {
  zoom: 0, pop: 1.5, liquid: 2.5, count: 2.9, dots: 4.15, mask: 5.17, type: 6.15, morph: 7.7, parallax: 8.5, glitch: 9.85,
  shrink: 10.63, burst: 11.42, bands: 11.85, typing: 12.5, trail: 13.66, flip: 14.23, goo: 14.66, line: 15.45, snap: 16.58, sweep: 17.43, stamp: 18.02, end: 18.45,
};
export const DUR = 20.0;
export const LABELS = [
  [T.zoom, 'Zoom through'], [T.pop, 'Pop-in'], [T.liquid, 'Liquid transition'], [T.count + .5, 'Count-up'], [T.dots, 'Particles'], [T.mask, 'Mask transition'], [T.type, 'Kinetic typography'],
  [T.morph, 'Shape morph'], [T.parallax, 'Parallax'], [T.glitch - .1, 'Glitch'], [T.burst - .25, 'Burst'], [T.bands, 'Shape transition'], [T.typing, 'Typewriter'], [T.trail - .1, 'Motion trail'], [T.flip, 'Flip'],
  [T.goo, 'Liquid motion'], [T.line, 'Line draw'], [T.snap - .12, 'Overshoot'], [T.sweep, 'Light sweep'], [T.stamp - .1, 'Impact shake'],
];
