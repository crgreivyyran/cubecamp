export const faces = "URFDLB";
export const colors = {
  U: "#fff",
  R: "#ff413d",
  F: "#0ccb75",
  D: "#ffda19",
  L: "#ff8820",
  B: "#2480ff",
  X: "#bcc9db",
};
export const names = ["White", "Red", "Green", "Yellow", "Orange", "Blue"];
export const solvedCube = (n) =>
  [...faces].map((f) => f.repeat(n * n)).join("");
export const solved = solvedCube(3);
const grids = new Map();
export function grid(n) {
  if (grids.has(n)) return grids.get(n);
  const edge = (n - 1) / 2;
  const locations = Array.from({ length: 6 * n * n }, (_, i) => {
    const a = (i % n) - edge,
      b = edge - Math.floor((i % (n * n)) / n),
      f = Math.floor(i / (n * n));
    const normal = [
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, 1],
      [0, -1, 0],
      [-1, 0, 0],
      [0, 0, -1],
    ][f];
    return [
      ...[
        [a, edge, -b],
        [edge, b, -a],
        [a, b, edge],
        [a, -edge, b],
        [-edge, b, a],
        [-a, b, -edge],
      ][f],
      ...normal,
    ];
  });
  const lookup = new Map(locations.map((p, i) => [p.join(), i]));
  grids.set(n, { locations, lookup });
  return grids.get(n);
}
// Each turn always moves the same stickers. Reuse that mapping across cases.
const turnsByToken = new Map();
export function turnGeometry(token, n = 3) {
  const a = token.replace(/^\d+/, "")[0],
    face = a.toUpperCase();
  const axis = "RLrlMx".includes(a) ? 0 : "UDudEy".includes(a) ? 1 : 2;
  const direction = "LDBME".includes(face) ? 1 : -1;
  const quarters =
    direction * (token.includes("2") ? 2 : token.includes("'") ? -1 : 1);
  const width =
    parseInt(token, 10) || (token.includes("w") || a !== face ? 2 : 1);
  // Cut planes in the same centered, two-units-per-piece grid as the renderer.
  // Piece centers fall strictly inside a slab, never on one of its cuts.
  let low = -n,
    high = n;
  if ("MES".includes(a)) {
    low = -1;
    high = 1;
  } else if (!"xyz".includes(a)) {
    if (direction < 0) low = n - 2 * width;
    else high = -n + 2 * width;
  }
  const includes = (point) => 2 * point[axis] > low && 2 * point[axis] < high;
  return { axis, quarters, low, high, includes };
}

function turnMapping(token, n) {
  const { locations, lookup } = grid(n);
  const { axis, quarters, includes } = turnGeometry(token, n);
  const turns = (quarters + 4) % 4;
  const source = locations.map((_, i) => i);
  locations.forEach((point, i) => {
    if (!includes(point)) return;
    const p = [...point];
    for (let k = 0; k < turns; k++)
      for (const offset of [0, 3]) {
        const u = offset + ((axis + 1) % 3),
          v = offset + ((axis + 2) % 3);
        [p[u], p[v]] = [-p[v], p[u]];
      }
    source[lookup.get(p.join())] = i;
  });
  return source;
}
export function move(state, token) {
  const n = Math.sqrt(state.length / 6),
    key = n + ":" + token;
  if (!turnsByToken.has(key)) turnsByToken.set(key, turnMapping(token, n));
  return turnsByToken
    .get(key)
    .map((i) => state[i])
    .join("");
}
export const tokens = (alg) => alg.trim().split(/\s+/).filter(Boolean);
export const apply = (alg, state = solved) => tokens(alg).reduce(move, state);
export const inverse = (alg) =>
  tokens(alg)
    .reverse()
    .map((m) =>
      m.includes("2") ? m : m.includes("'") ? m.slice(0, -1) : m + "'",
    )
    .join(" ");
export function scramble(n) {
  const list = [];
  let last = -1;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  for (let i = 0; i < [0, 0, 11, 20, 40, 60, 80, 100][n]; i++) {
    const axis = pick([0, 1, 2].filter((a) => a !== last));
    const width = 1 + Math.floor(Math.random() * Math.floor(n / 2));
    list.push(
      (width > 2 ? width : "") +
        pick(["RL", "UD", "FB"][axis]) +
        (width > 1 ? "w" : "") +
        pick(["", "2", "'"]),
    );
    last = axis;
  }
  return list.join(" ");
}
export function describe(t) {
  const dir = t.endsWith("2")
    ? "half a turn"
    : t.endsWith("'")
      ? "counterclockwise"
      : "clockwise";
  const face = {
    R: "right",
    L: "left",
    F: "front",
    B: "back",
    U: "top",
    D: "bottom",
    M: "left",
    E: "bottom",
    S: "front",
    x: "right",
    y: "top",
    z: "front",
  };
  const k = t.replace(/^\d+/, "")[0],
    side = face[k] || face[k.toUpperCase()];
  const what = "xyz".includes(k)
    ? "the whole cube"
    : "MES".includes(k)
      ? "the middle slice"
      : t.includes("w") || k.toLowerCase() === k
        ? "the " + (parseInt(t, 10) || 2) + " " + side + " layers"
        : "the " + side + " face";
  return "Turn " + what + " " + dir + " as viewed from the " + side + ".";
}
