export const art = new URL('../art/', import.meta.url);
const cache = new Map();
function once(url, create) {
  const key = String(url);
  if (!cache.has(key)) cache.set(key, create(key).catch(error => {
    cache.delete(key);
    throw error;
  }));
  return cache.get(key);
}
export const json = url => once(url, async key => {
  const response = await fetch(key);
  if (!response.ok) throw Error('Could not open ' + key);
  return response.json();
});
export const image = url => once(url, async key => {
  const bitmap = new Image();
  bitmap.src = key;
  await bitmap.decode();
  return bitmap;
});
export async function character(id) {
  const root = new URL('characters/' + id + '/motion-v1/', art);
  const data = await json(new URL('density-2x.json', root));
  const sets = await Promise.all(['standing', 'walk', 'poses'].map(async key => {
    const {atlas, frames} = data[key];
    const bitmap = await image(new URL(atlas, root));
    return [key, Object.fromEntries(frames.map(frame => [frame.id, {...frame, bitmap}]))];
  }));
  return Object.fromEntries(sets);
}
export async function catLibrary() {
  const root = new URL('animals/cat/', art);
  const {atlas, frames} = await json(new URL('cat.json', root));
  const bitmap = await image(new URL(atlas, root));
  return Object.fromEntries(frames.map(frame => [frame.id, {...frame, bitmap}]));
}
