import {character, catLibrary} from './assets.js';
import {distance, inside} from './navigation.js';
import {available, residence, scene as fetchScene} from './scenes.js';
import {activities} from './activities.js';

const $ = id => document.getElementById(id);
const canvas = $('world');
const ctx = canvas.getContext('2d', {alpha: false});
const panel = $('panel');
const saveKey = 'zsroom-residence-v1';
const times = {Dawn: '#fec78227', Afternoon: '#00000000', Sunset: '#da76353b', Night: '#1e28587d'};
let stored;
try {stored = JSON.parse(localStorage.getItem(saveKey));} catch {}
const state = {
  character: stored?.character === 'zs' ? 'zs' : 'zila',
  scene: available.has(stored?.scene) ? stored.scene : 'bedroom',
  period: Object.hasOwn(times, stored?.period) ? stored.period : 'Afternoon',
  flags: {...stored?.flags}, items: {...stored?.items}, position: null, pose: null, facing: 'down'
};
let room, actors, cats, busy = false, route = [], pending, moving = false;
let clock = 0, last = 0, walkTime = 0, noticeTimer, backdrop, audioContext, soundEnabled = false;
const keys = new Set();
const directions = {ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1]};
const idle = {left:'left',right:'right',up:'back',down:'front','up-right':'rear-three-quarter'};
const active = h => h.action !== 'exit' || available.has(h.destination);

function save() {
  try {localStorage.setItem(saveKey, JSON.stringify({
    ...state, position: state.pose?.exit ?? state.position
  }));} catch {}
  $('period').textContent = state.period;
  $('count').textContent = Object.keys(state.items).length;
  $('character').textContent = 'Playing as ' + (state.character === 'zila' ? 'Zila' : 'Zs');
}

function tell(message) {
  clearTimeout(noticeTimer);
  $('notice').textContent = message;
  $('notice').hidden = false;
  noticeTimer = setTimeout(() => $('notice').hidden = true, 3400);
}

function sound(melody = false) {
  if (!soundEnabled) return;
  audioContext ??= new AudioContext();
  void audioContext.resume().catch(() => {});
  const notes = melody ? [523, 659, 784, 659, 587, 523, 392, 523] : [587, 784];
  notes.forEach((note, i) => {
    const start = audioContext.currentTime + i * (melody ? .31 : .095);
    const osc = audioContext.createOscillator();
    const volume = audioContext.createGain();
    osc.frequency.value = note;
    osc.type = 'sine';
    volume.gain.setValueAtTime(.001, start);
    volume.gain.exponentialRampToValueAtTime(.085, start + .025);
    volume.gain.exponentialRampToValueAtTime(.001, start + .45);
    osc.connect(volume);
    volume.connect(audioContext.destination);
    osc.start(start);
    osc.stop(start + .48);
  });
}

function show(title, copy, actions = [], artwork = backdrop) {
  $('panel-title').textContent = title;
  $('panel-copy').replaceChildren();
  if (copy) {
    const p = document.createElement('p');
    p.textContent = copy;
    $('panel-copy').append(p);
  }
  $('panel-art').hidden = !artwork;
  if (artwork) $('panel-art').src = artwork;
  else $('panel-art').removeAttribute('src');
  $('panel-actions').replaceChildren(...actions.map(([label, callback]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', callback);
    return button;
  }));
  if (!panel.open) panel.showModal();
}

function collect(id, label) {
  state.items[id] = label;
  save();
  sound();
}
const runActivity = activities({
  show, tell, sound, collect, flag: key => state.flags[key],
  setFlag(key, value) {state.flags[key] = value; save();},
  period(value) {state.period = value; save();},
  close: () => panel.close(),
  sceneArt: (id, key) => new URL('../art/scenes/W01/home/' + id + '/activities/' + key + '.webp', import.meta.url),
  playPose(id) {
    if (!state.pose) state.pose = {id, position: state.position, exit: state.position, masks: []};
    else state.pose.id = id;
    $('stand').hidden = false;
    save();
  }
});

function stand() {
  if (!state.pose) return;
  state.position = state.pose.exit;
  state.pose = null;
  $('stand').hidden = true;
  save();
}

function refreshMarkers() {
  $('hotspots').replaceChildren(...room.hotspots.filter(h => active(h) && h.icon).map(h => {
    const button = document.createElement('button');
    button.className = 'marker' + (h.action === 'exit' ? ' exit' : '');
    button.type = 'button';
    button.title = h.label;
    button.setAttribute('aria-label', h.label);
    button.style.left = (h.marker[0] / 1536 * 100) + '%';
    button.style.top = (h.marker[1] / 1024 * 100) + '%';
    const glyph = document.createElement('i');
    glyph.textContent = h.icon;
    glyph.setAttribute('aria-hidden', 'true');
    button.append(glyph);
    button.addEventListener('click', () => walkTo(h.approach, h));
    return button;
  }));
}

async function enter(id, arrival, restoring = false) {
  if (busy || !available.has(id)) return;
  busy = true;
  route = [];
  pending = null;
  keys.clear();
  $('loading').hidden = false;
  $('loading').textContent = 'Opening ' + residence[id].name.toLowerCase() + '…';
  try {
    const next = await fetchScene(id);
    const saved = restoring && Array.isArray(stored?.position) && stored.position.length === 2 &&
      stored.position.every(Number.isFinite) && next.path.canWalk(stored.position) ? stored.position : null;
    const from = next.hotspots.find(h => h.action === 'exit' && h.destination === arrival);
    room = next;
    state.scene = id;
    state.position = saved || from?.approach || room.nav.spawn;
    state.facing = 'down';
    state.pose = null;
    if (saved && typeof stored?.pose?.hotspot === 'string') {
      const h = room.hotspots.find(h => h.id === stored.pose.hotspot);
      if (h && room.anchors[h.anchor]) seat(h, false);
    }
    $('room').textContent = room.name;
    $('stand').hidden = !state.pose;
    refreshMarkers();
    save();
  } catch (error) {
    console.error(error);
    tell('This room could not be opened. Try again.');
  } finally {
    busy = false;
    $('loading').hidden = !!room;
    if (!room) $('loading').textContent = 'The residence could not load. Refresh to retry.';
  }
}

function seat(h, persist = true) {
  const anchor = room.anchors[h.anchor];
  if (!anchor) return;
  state.facing = anchor.facing ?? state.facing;
  state.pose = {
    hotspot: h.id, id: anchor.pose, position: anchor.position, exit: h.approach,
    masks: anchor.masks ?? [], flip: anchor.flip_x, rotation: anchor.rotation_degrees_ccw
  };
  $('stand').hidden = false;
  if (persist) save();
}

function use(h) {
  if (!active(h)) return;
  if (h.action === 'exit') {
    void enter(h.destination, h.arrival ?? room.id);
    return;
  }
  if (h.facing) state.facing = h.facing;
  seat(h);
  backdrop = room.activities[h.activity];
  runActivity(h);
}

function walkTo(point, hotspot = null) {
  if (!room || busy || panel.open) return;
  stand();
  keys.clear();
  const goal = room.path.canWalk(point) ? point : hotspot ? null : room.path.nearest(point);
  const next = goal ? room.path.route(state.position, goal) : [];
  pending = next.length ? hotspot : null;
  route = next;
  if (!next.length) tell('There’s no clear path to that spot.');
}

function move(vector, dt) {
  const [dx, dy] = vector;
  if (!dx && !dy) return false;
  const heading = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up';
  const mag = Math.hypot(dx, dy);
  const speed = 380 * dt;
  const p = state.position;
  const x = p[0] + dx / mag * speed;
  const y = p[1] + dy / mag * speed;
  if (room.path.canWalk([x, y])) state.position = [x, y];
  else if (room.path.canWalk([x, p[1]])) state.position = [x, p[1]];
  else if (room.path.canWalk([p[0], y])) state.position = [p[0], y];
  state.facing = heading;
  return distance(p, state.position) > .01;
}

function update(dt) {
  const wasMoving = moving;
  moving = false;
  if (busy || panel.open) return;
  const vector = [...keys].reduce(([x, y], key) => [x + directions[key][0], y + directions[key][1]], [0, 0]);
  if (vector.some(Boolean)) {
    route = [];
    pending = null;
    stand();
    moving = move(vector, dt);
  } else if (route.length) {
    const next = route[0];
    if (distance(next, state.position) <= dt * 380) {
      state.position = route.shift();
      if (!route.length) {
        const target = pending;
        pending = null;
        save();
        if (target) use(target);
      }
    } else {
      moving = move([next[0] - state.position[0], next[1] - state.position[1]], dt);
    }
  }
  if (moving) walkTime += dt;
  else if (wasMoving) {walkTime = 0; save();}
}

function sprite(frame, position, scale, {flip, rotation} = {}) {
  if (!frame) return;
  const [x, y, w, h] = frame.rect;
  ctx.save();
  ctx.translate(...position);
  if (rotation) ctx.rotate(-rotation * Math.PI / 180);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(frame.bitmap, x, y, w, h, -frame.pivot[0] * scale, -frame.pivot[1] * scale, w * scale, h * scale);
  ctx.restore();
}

function shadow([x,y], size) {
  ctx.beginPath();
  ctx.fillStyle = '#29160845';
  ctx.ellipse(x,y,size,size*.23,0,0,Math.PI * 2);
  ctx.fill();
}

function renderActor(id, position, pose, facing, walking = false) {
  const library = actors[id];
  const frame = pose ? library.poses[pose.id] :
    walking ? library.walk['walk-' + facing + '-' + (Math.floor(walkTime / .15) % 4)] :
    library.standing[idle[facing]];
  if (!pose) shadow(position, 32);
  sprite(frame ?? library.standing.front, position, 1.1, pose ?? {});
}

function catPosition() {
  const cfg = room.cat_zone;
  if (!cfg) return null;
  if (state.pose?.hotspot === 'cat-play') return [cfg.petting_position, 'sit'];
  const points = cfg.idle_route;
  const step = clock / 5;
  const index = Math.floor(step) % points.length;
  const a = points[index], b = points[(index + 1) % points.length];
  const t = Math.min(1, (step % 1) * 1.65);
  return [[a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t], t === 1 ? 'idle' : Math.floor(clock * 6) % 2 ? 'stride' : 'pass'];
}

function render() {
  ctx.drawImage(room.background, 0, 0);
  if (room.atmosphere?.water) {
    const water = room.atmosphere.water;
    ctx.save();
    ctx.beginPath();
    water.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.clip();
    for (let i = 0; i < 22; i++) {
      const y = 300 + i * 31;
      const x = 1100 + Math.sin(i * 2 + clock) * 210;
      ctx.strokeStyle = 'rgba(233,255,237,' + (.08 + .11 * (1 + Math.sin(clock * 1.5 + i)) / 2) + ')';
      ctx.beginPath();
      ctx.ellipse(x, y, 20 + i * 2, 2, 0, .1, 2.7);
      ctx.stroke();
    }
    ctx.restore();
  }

  const position = state.pose?.position ?? state.position;
  const layers = [{depth: position[1], draw: () => renderActor(state.character, position, state.pose, state.facing, moving)}];
  const cat = catPosition();
  if (cat) layers.push({depth: cat[0][1], draw() {shadow(cat[0], 22); sprite(cats[cat[1]], cat[0], 2.2);}});
  if (room.npc) layers.push({depth: room.npc.position[1], draw: () => renderActor(state.character === 'zs' ? 'zila' : 'zs', room.npc.position, null, room.npc.facing)});
  layers.sort((a,b) => a.depth - b.depth).forEach(layer => layer.draw());

  const masked = new Set(state.pose?.masks ?? []);
  for (const [id, layer] of Object.entries(room.masks)) {
    if (masked.has(id) || layer.depth !== undefined && position[1] < layer.depth ||
      room.id === 'bedroom' && !state.pose && position[1] < ({'bed-foot':840, 'trunk':985, 'fern':854, 'door-jamb':670, 'wardrobe-edge':475}[id] ?? -1)) {
      ctx.drawImage(layer.bitmap, ...layer.origin);
    }
  }
  ctx.fillStyle = times[state.period];
  ctx.fillRect(0,0,1536,1024);
  if (room.id === 'bedroom' && (state.flags['curtains-closed'] || state.flags['lamp-off'])) {
    ctx.fillStyle = state.flags['curtains-closed'] ? '#201a3929' : '#201a3913';
    ctx.fillRect(0,0,1536,1024);
  }
}

function frame(now) {
  const dt = Math.min((now - (last || now)) / 1000, .032);
  last = now;
  clock += dt;
  if (room) {update(dt); render();}
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointerup', e => {
  if (e.button !== 0 || !room) return;
  const box = canvas.getBoundingClientRect();
  const point = [(e.clientX-box.left)/box.width*1536, (e.clientY-box.top)/box.height*1024];
  if (room.path.canWalk(point)) {walkTo(point); return;}
  const h = room.hotspots.find(h => active(h) && inside(point, h.polygon));
  if (h) walkTo(h.approach, h);
});

addEventListener('keydown', e => {
  if (panel.open || busy || e.altKey || e.ctrlKey || e.metaKey) return;
  if (directions[e.code]) {
    e.preventDefault();
    keys.add(e.code);
  }
  if (e.code === 'KeyE' && room && !e.repeat) {
    if (state.pose) {stand(); return;}
    const nearby = room.hotspots.filter(h => active(h) && h.icon).sort((a,b) => distance(a.approach,state.position) - distance(b.approach,state.position))[0];
    if (nearby && distance(nearby.approach,state.position) < 125) walkTo(nearby.approach,nearby);
  }
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => {keys.clear(); save();});
addEventListener('pagehide', save);
$('close').addEventListener('click', () => panel.close());
panel.addEventListener('close', () => {backdrop = undefined; keys.clear();});
$('stand').addEventListener('click', stand);
$('sound').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  $('sound').textContent = soundEnabled ? 'Sound on' : 'Sound off';
  $('sound').setAttribute('aria-pressed', String(soundEnabled));
  sound();
});
$('character').addEventListener('click', () => {
  if (busy || !room) return;
  state.character = state.character === 'zs' ? 'zila' : 'zs';
  save();
});
$('bag').addEventListener('click', () => {
  const items = Object.values(state.items);
  show('Satchel', items.length ? items.join(' · ') : 'The satchel is empty. Look around the house for keepsakes.', [], null);
});
$('map').addEventListener('click', () => {
  if (!room) return;
  const exits = room.hotspots.filter(h => active(h) && h.action === 'exit');
  show('Residence', 'You are in the ' + room.name.toLowerCase() + '.', exits.map(h => [h.label, () => {
    panel.close();
    walkTo(h.approach, h);
  }]), null);
});

try {
  const [zila, zs, cat] = await Promise.all([character('zila'), character('zs'), catLibrary()]);
  actors = {zila, zs};
  cats = cat;
  await enter(state.scene, null, true);
  if (!room && state.scene !== 'bedroom') await enter('bedroom');
  requestAnimationFrame(frame);
} catch (error) {
  console.error(error);
  $('loading').textContent = 'The character art could not load. Refresh to retry.';
}
