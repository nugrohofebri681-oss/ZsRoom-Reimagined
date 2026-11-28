export function inside([x, y], polygon) {
  let result = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, ay] = polygon[i];
    const [bx, by] = polygon[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) result = !result;
  }
  return result;
}

export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const offsets = [[0, 0], [-7, 0], [7, 0], [0, -4], [0, 4]];

export function navigator({walkable, blocking = []}) {
  const canWalk = ([x, y]) => offsets.every(([dx, dy]) => {
    const p = [x + dx, y + dy];
    return walkable.some(poly => inside(p, poly)) && !blocking.some(({polygon}) => inside(p, polygon));
  });
  const clear = (a, b) => {
    const steps = Math.max(1, Math.ceil(distance(a, b) / 3));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      if (!canWalk([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])) return false;
    }
    return true;
  };

  // Sample the polygonal floor for routing; segment checks also protect hand-authored edges.
  const spacing = 32;
  const nodes = new Map();
  for (let y = 0; y < 1024; y += spacing) {
    for (let x = 0; x < 1536; x += spacing) {
      if (canWalk([x, y])) nodes.set(x + ',' + y, {p: [x, y], edges: []});
    }
  }
  for (const node of nodes.values()) {
    const [x, y] = node.p;
    for (const dx of [-spacing, 0, spacing]) {
      for (const dy of [-spacing, 0, spacing]) {
        const neighbor = nodes.get((x + dx) + ',' + (y + dy));
        if (neighbor && neighbor !== node && clear(node.p, neighbor.p)) node.edges.push(neighbor);
      }
    }
  }
  const all = [...nodes.values()];
  const nearest = (target) => all.reduce((best, n) => distance(target, n.p) < distance(target, best) ? n.p : best, all[0].p);

  function route(start, goal) {
    if (!canWalk(goal)) return [];
    if (clear(start, goal)) return [goal];
    const open = new Map();
    const scores = new Map();
    const parents = new Map();
    for (const node of all) {
      const d = distance(start, node.p);
      if (d <= 110 && clear(start, node.p)) {
        scores.set(node, d);
        open.set(node, d + distance(node.p, goal));
      }
    }
    while (open.size) {
      const [current] = [...open].reduce((best, item) => item[1] < best[1] ? item : best);
      open.delete(current);
      if (distance(current.p, goal) <= 110 && clear(current.p, goal)) {
        const raw = [goal];
        for (let n = current; n; n = parents.get(n)) raw.unshift(n.p);
        const result = [];
        let cursor = start;
        while (raw.length) {
          let i = raw.length - 1;
          while (i > 0 && !clear(cursor, raw[i])) i--;
          cursor = raw[i];
          result.push(cursor);
          raw.splice(0, i + 1);
        }
        return result;
      }
      for (const next of current.edges) {
        const d = scores.get(current) + distance(current.p, next.p);
        if (d >= (scores.get(next) ?? Infinity)) continue;
        scores.set(next, d);
        parents.set(next, current);
        open.set(next, d + distance(next.p, goal));
      }
    }
    return [];
  }
  return {canWalk, nearest, route};
}
