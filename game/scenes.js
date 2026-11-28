import {art, image, json} from './assets.js';
import {navigator} from './navigation.js';

const root = new URL('scenes/W01/home/', art);
const bedroom = {
  name: 'Master bedroom',
  markers: {
    'bed-rest': ['Rest', '☾', 'sleep'],
    'bed-edge': ['Sit on the bed', '♧', 'sit'],
    'nightstand-book': ['Read by the bed', null, 'reading'],
    'bedside-light': ['Bedside lamp', '☼', 'lamp'],
    'desk-laptop': ['Writing desk', '▤', 'desk'],
    'desk-chair': ['Sit at the desk', null, 'sit'],
    'desk-envelope': ['Open the letter', null, 'letter'],
    'wardrobe-doors': ['Wardrobe', '◇', 'wardrobe'],
    'oval-mirror': ['Vanity', '✧', 'vanity'],
    'window-view': ['Window', '☀', 'window'],
    'tied-curtain': ['Curtains', null, 'curtain'],
    'fern': ['Water the fern', null, 'plant'],
    'cat-play': ['Pet Biskut', '♡', 'cat'],
    'braided-rug': ['Sit on the rug', null, 'sit'],
    'travel-chest': ['Travel trunk', '✦', 'collect'],
    'hidden-note': ['Look under the books', null, 'collect'],
    'bedroom-door': ['Living gallery', '↗', 'exit', 'salon', 'bedroom']
  }
};
export const residence = {
  bedroom,
  salon: {name:'Living gallery'},
  kitchen: {name:'Kitchen & breakfast room'},
  study: {name:'Study & library'},
  garden: {name:'Garden & pool terrace'}
};
export const available = new Set(['bedroom','salon','kitchen','garden','study']);

const registered = new Map();
const center = polygon => polygon.reduce(([x, y], p) => [x + p[0] / polygon.length, y + p[1] / polygon.length], [0, 0]);
export function scene(id) {
  if (!registered.has(id)) registered.set(id, load(id).catch(error => {
    registered.delete(id);
    throw error;
  }));
  return registered.get(id);
}

async function load(id) {
  const dir = new URL(id + '/', root);
  const spec = await json(new URL('scene.json', dir));
  if (spec.canonical_to_image !== 2.2 || spec.dimensions.join() !== '1536,1024') {
    throw Error('Unexpected world scale in ' + id);
  }
  const config = residence[id];
  const masks = Object.entries(spec.masks ?? {});
  const [background, nav, hotspots, anchors, ...layerImages] = await Promise.all([
    image(new URL(spec.runtime, dir)),
    json(new URL(spec.navigation, dir)),
    json(new URL(spec.interactions, dir)),
    json(new URL(spec.anchors, dir)),
    ...masks.map(([, layer]) => image(new URL(layer.file, dir)))
  ]);
  return {
    ...spec, id, name: config.name, background, nav, anchors, path: navigator(nav),
    activities: Object.fromEntries(Object.entries(spec.activities ?? {}).map(([key, src]) => [key, new URL(src, dir)])),
    masks: Object.fromEntries(masks.map(([key, data], i) => [key, {...data, bitmap: layerImages[i]}])),
    hotspots: hotspots.map(h => {
      const [label, icon, action, destination, arrival] = config.markers?.[h.id] ??
        [h.label ?? h.id.replaceAll('-', ' '), h.icon, h.action ?? 'inspect', h.destination, h.arrival];
      return {...h, label, icon, action, destination, arrival, marker: h.marker ?? center(h.polygon)};
    })
  };
}
