// "yelio": our own script logo, one pen line. It is drawn by the blue dot, which then becomes the dot of the i.
import { curve, track } from './carry.js';
const DOWN = [[178, 608], [181, 642], [196, 672], [218, 680], [239, 660], [248, 632], [251, 607]];
const MAIN = [[251, 607], [250, 660], [248, 712], [238, 746], [214, 760], [191, 748], [189, 724], [211, 703], [246, 689], [280, 670], [307, 645], [318, 620], [306, 604], [289, 616], [283, 648], [297, 676], [323, 682], [347, 664],
  [368, 622], [383, 574], [385, 535], [372, 520], [359, 540], [354, 590], [358, 642], [371, 676], [391, 681], [409, 660], [418, 632], [421, 608]];
const LAST = [[421, 608], [421, 642], [429, 673], [448, 681], [470, 664], [492, 634], [516, 608], [494, 604], [473, 624], [467, 654], [479, 680], [505, 684], [529, 668], [540, 640], [533, 614], [517, 607], [512, 618], [525, 628], [546, 623], [565, 607]];
export const PEN = track([...curve(DOWN), ...curve(MAIN).slice(1), ...curve(LAST).slice(1)]);
export const START = PEN.points[0], END = PEN.points[PEN.points.length - 1], I_DOT = [421, 582];
export function logo(g, k) {
  g.save(); g.strokeStyle = '#f3f2f6'; g.lineWidth = 15.2; g.lineCap = g.lineJoin = 'round'; PEN.draw(g, k); g.restore();
}
