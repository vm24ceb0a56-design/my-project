// The cut list: which scene draws which frames, and how many moments are averaged per output frame.
import { seg, smooth } from './kit.js';
import { trace, icon } from './s_trace.js';
import { phone } from './s_phone.js';
import { bar, browser, profile } from './s_card.js';
import { slogan, panels, type, night } from './s_words.js';
import { phonePage } from './s_page.js';
import { boxScene } from './s_box.js';
import { watch } from './s_watch.js';
import { cinema } from './s_cinema.js';
import { pattern, wall } from './s_pattern.js';
// Share of a 1/30 s frame that the shutter stays open. It opens wider through the dive and the chains, where bars crossing the frame would flicker.
// The step from DIVE to CHAINS falls while the picture is plain lime.
const NORMAL = .6, DIVE = 1.7, CHAINS = 1.1, PLAIN = 848;
export const shutter = (f) => (f < PLAIN ? NORMAL + (DIVE - NORMAL) * smooth(seg(f, 833, 838)) : CHAINS + (NORMAL - CHAINS) * smooth(seg(f, 862, 868)));
export const SCENES = [['trace', 188.4, trace], ['icon', 256, icon], ['phone', 301, phone], ['phone, bar', 308, (f) => { phone(f); bar(f); }], ['browser', 345.4, browser], ['profile', 398, profile], ['profile, slogan', 400.8, (f) => { profile(f); slogan(f); }], ['slogan', 445, slogan], ['slogan, panels', 453, (f) => { slogan(f); panels(f); }], ['panels', 528.4, panels],
  ['type', 590.6, type], ['night', 610, night], ['page', 666, phonePage], ['box', 729, boxScene], ['watch', 786, watch], ['cinema', 847.2, cinema], ['pattern', 886, pattern], ['wall', 922, wall]];
// [from, to, moments]
const MOVING = [[39, 98, 10], [98, 112, 24], [112, 118, 12], [187.5, 200, 16], [236, 254, 16], [255.5, 264, 6], [288, 317, 20], [328, 345, 16], [345, 368, 12], [390, 412, 16], [419, 438, 20], [445, 467, 12], [517, 530, 16], [530, 547, 10], [571, 590, 12], [590.4, 609, 20], [609.5, 618, 6], [618, 648, 8], [655, 677, 16], [713, 727, 14], [728, 742, 16], [775, 786, 16], [786, 797, 14], [832, 834, 36], [834, 847.6, 72], [847.6, 868, 44], [868, 874, 20], [886.6, 894, 20], [894, 901, 32], [901, 910, 18]];
export const samples = (f) => { const m = MOVING.find(([a, b]) => f >= a && f <= b); return m ? m[2] : 1; };
