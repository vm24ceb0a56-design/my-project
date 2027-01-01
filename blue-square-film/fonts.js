// All type is open licence (OFL) and local. load() waits until every face is ready.
const FACES = [['Inter', 'inter.woff2', '100 900'], ['Outfit', 'outfit.woff2', '100 900'], ['Archivo', 'archivo.woff2', '100 900'], ['ArchivoX', 'ArchivoExpanded-Black.ttf', '900'], ['Bevan', 'Bevan.woff2'],
  ['Crimson', 'CrimsonPro-Bold.ttf', '700'], ['DMSerif', 'DMSerifDisplay-Regular.ttf'], ['Garamond', 'EBGaramond-400.woff2', '400'], ['Garamond', 'EBGaramond-700.woff2', '700'], ['Gloock', 'Gloock-Regular.ttf'],
  ['Italiana', 'Italiana-Regular.ttf'], ['Poiret', 'PoiretOne-Regular.ttf'], ['Tektur', 'Tektur-Medium.ttf', '500'], ['YoungSerif', 'YoungSerif-Regular.ttf'], ['Damion', 'damion.woff2']];
export const load = () => Promise.all(FACES.map(async ([name, file, weight = '400']) => { const f = new FontFace(name, `url(fonts/${file})`, { weight }); document.fonts.add(await f.load()); }));
