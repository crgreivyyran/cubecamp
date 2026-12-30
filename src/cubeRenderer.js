import { grid, colors } from "./cube.js";

export const palette = [
  "#187bff",
  "#00cd78",
  "#ffda10",
  "#f9fbff",
  "#ff342c",
  "#ff8212",
];

const stickers = {
  B: palette[0],
  F: palette[1],
  D: palette[2],
  U: palette[3],
  R: palette[4],
  L: palette[5],
  X: colors.X,
};

// Center each sticker on the outer surface of its piece. Both the hero
// and the lesson renderer use two world units per piece, centered at zero.
export function cubeTiles(n, state) {
  return grid(n).locations.map(([x, y, z, nx, ny, nz], i) => ({
    point: [2 * x + nx, 2 * y + ny, 2 * z + nz],
    color: stickers[state[i]] ?? stickers.X,
  }));
}

export function rotate(p, axis, c, s) {
  const a = (axis + 1) % 3,
    b = (axis + 2) % 3;
  const result = [...p];
  result[a] = c * p[a] - s * p[b];
  result[b] = s * p[a] + c * p[b];
  return result;
}

export function facelet(axis, depth, a, b) {
  const p = [0, 0, 0];
  p[axis] = depth;
  p[(axis + 1) % 3] = a;
  p[(axis + 2) % 3] = b;
  return p;
}

// Round each corner in the projected plane, including foreshortened sides.
function rounded(ctx, corners, radius) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const [x, y] = corners[i],
      prev = corners[(i + 3) % 4],
      next = corners[(i + 1) % 4];
    ctx.lineTo(x + (prev[0] - x) * radius, y + (prev[1] - y) * radius);
    ctx.quadraticCurveTo(
      x,
      y,
      x + (next[0] - x) * radius,
      y + (next[1] - y) * radius,
    );
  }
  ctx.closePath();
}

export function paintCube(ctx, n, tiles, move, angle, yaw, pitch) {
  const size = ctx.canvas.width;
  ctx.clearRect(0, 0, size, size);
  const axis = move?.axis ?? 0;
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw),
    tilt = Math.sin(pitch),
    rise = Math.cos(pitch);
  const eye = [sin * rise, tilt, cos * rise];
  const distance = n * 11.2;
  const scale = size / (3.82 * n);
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const fixedEye = eye,
    turningEye = rotate(eye, axis, c, -s);

  function project(point, turning) {
    const [x, y, z] = turning ? rotate(point, axis, c, s) : point;
    const depth = sin * x + cos * z;
    const k = (scale * distance) / (distance - (depth * rise + y * tilt));
    return [
      size / 2 + k * (cos * x - sin * z),
      size / 2 - k * (y * rise - depth * tilt),
    ];
  }

  // An inset plastic core closes the gaps between adjacent rounded pieces.
  function core({ low, high, turning }) {
    ctx.fillStyle = "#090d15";
    for (let axis = 0; axis < 3; axis++) {
      const a = (axis + 1) % 3,
        b = (axis + 2) % 3;
      const front = (turning ? turningEye : fixedEye)[axis] * distance;
      if (front >= low[axis] && front <= high[axis]) continue;
      const depth = front > high[axis] ? high[axis] : low[axis];
      const corner = (x, y) => project(facelet(axis, depth, x, y), turning);
      const l = low[a] + 0.025,
        r = high[a] - 0.025,
        t = low[b] + 0.025,
        d = high[b] - 0.025;
      rounded(
        ctx,
        [corner(l, t), corner(r, t), corner(r, d), corner(l, d)],
        0.04,
      );
      ctx.fill();
    }
  }

  function draw(point, axis, color, turning, normal = Math.sign(point[axis])) {
    const view = (turning ? turningEye : fixedEye)[axis] * normal;
    if (view * distance <= normal * point[axis]) return;
    const a = (axis + 1) % 3,
      b = (axis + 2) % 3;
    const square = (half) => {
      const corner = (u, v) => {
        const p = [...point];
        p[a] += u * half;
        p[b] += v * half;
        return project(p, turning);
      };
      return [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
    };
    const outer = square(1);
    rounded(ctx, outer, 0.085);
    ctx.fillStyle = "#101520";
    ctx.fill();
    ctx.lineWidth = Math.max(0.8, scale * 0.024);
    ctx.strokeStyle = "#070c14";
    ctx.stroke();

    const light = turning
      ? rotate(facelet(axis, normal, 0, 0), axis, c, s)
      : facelet(axis, normal, 0, 0);
    const brightness =
      0.7 * light[1] +
      0.35 * (light[2] * cos + light[0] * sin) +
      0.4 * (light[2] * sin - light[0] * cos);
    const shine = ctx.createLinearGradient(
      0,
      Math.min(...outer.map((p) => p[1])),
      0,
      Math.max(...outer.map((p) => p[1])),
    );
    shine.addColorStop(0, "rgba(255,255,255,0.21)");
    shine.addColorStop(0.14, "rgba(255,255,255,0.035)");
    shine.addColorStop(1, "rgba(0,0,0,0.12)");
    ctx.fillStyle = shine;
    ctx.fill();
    if (!color) return;
    rounded(ctx, square(0.88), 0.115);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = "rgba(0,8,30," + Math.max(0, 0.1 - brightness * 0.17) + ")";
    ctx.fill();
    ctx.fillStyle = shine;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = scale * 0.018;
    ctx.stroke();
  }

  // Each cut is perpendicular to the rotation axis. The blocks stay in
  // disjoint depth intervals on that axis, even halfway through a turn.
  // Slice moves have two cuts, whole-cube rotations have none.
  const blocks = [];
  function block(from, to, turning) {
    if (from >= to) return;
    const low = [-n, -n, -n],
      high = [n, n, n];
    low[axis] = from;
    high[axis] = to;
    const camera = eye[axis] * distance;
    blocks.push({
      low,
      high,
      turning,
      distance: Math.max(from - camera, camera - to, 0),
    });
  }
  if (move && angle) {
    block(-n, move.low, false);
    block(move.low, move.high, true);
    block(move.high, n, false);
  } else block(-n, n, false);

  for (const slab of blocks.sort((a, b) => b.distance - a.distance)) {
    const { low, high, turning } = slab;
    core(slab);
    // Draw the exposed plastic at each cut, with its outward normal.
    for (const normal of [-1, 1]) {
      const plane = normal < 0 ? low[axis] : high[axis];
      if (Math.abs(plane) === n || normal * (eye[axis] * distance - plane) <= 0)
        continue;
      for (let i = 1 - n; i < n; i += 2)
        for (let j = 1 - n; j < n; j += 2)
          draw(facelet(axis, plane, i, j), axis, null, turning, normal);
    }
    for (const { point, color } of tiles) {
      if (point[axis] < low[axis] || point[axis] > high[axis]) continue;
      draw(
        point,
        point.findIndex((v) => Math.abs(v) === n),
        color,
        turning,
      );
    }
  }
}
