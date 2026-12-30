import { palette, rotate, facelet, paintCube } from "./cubeRenderer";

// Facelets lie on a grid with two units per piece. A quarter turn keeps all
// coordinates integral, so even after hours of scrambling the rows line up.
const quarter = Math.PI / 2;
const duration = 3000;
const movesPerRound = 5;
const ease = (t) => t * t * (3 - 2 * t);

function belongs(point, move) {
  return point[move.axis] * move.side > move.cut;
}

function commit(tiles, move) {
  for (const tile of tiles) {
    if (belongs(tile.point, move))
      tile.point = rotate(tile.point, move.axis, 0, move.direction);
  }
}

function setup(n) {
  const tiles = [];
  for (let f = 0; f < 6; f++) {
    for (let row = 1 - n; row < n; row += 2)
      for (let col = 1 - n; col < n; col += 2) {
        const point = facelet(f >> 1, f % 2 ? -n : n, row, col);
        tiles.push({ point, color: palette[f] });
      }
  }
  // Start with a legal scramble and a partially turned top layer.
  const scramble = "R2 D L F2 D2 R U2 R' B U B U R U' R' F R F U2 R";
  scramble.split(" ").forEach((token, i) => {
    const f = "RLUDFB".indexOf(token[0]);
    const side = f % 2 ? -1 : 1;
    const width = 1 + (i % Math.floor(n / 2));
    const move = {
      axis: f >> 1,
      side,
      cut: n - 2 * width,
      direction: token.endsWith("'") ? side : -side,
    };
    commit(tiles, move);
    if (token.endsWith("2")) commit(tiles, move);
  });
  return tiles;
}

function nextTurn(n, index, previous) {
  const top = index % movesPerRound === 0;
  const axes = [0, 1, 2].filter(
    (a) => a !== previous && (a !== 1 || (index + 1) % movesPerRound !== 0),
  );
  return {
    axis: top ? 1 : axes[Math.floor(Math.random() * axes.length)],
    side: top || Math.random() < 0.5 ? 1 : -1,
    direction: top ? 1 : Math.random() < 0.5 ? 1 : -1,
    cut: n - 2 * (top ? 1 : 1 + Math.floor(Math.random() * Math.floor(n / 2))),
  };
}

export function animateCube(canvas, n) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const tiles = setup(n);
  let move = nextTurn(n, 0),
    current = 0,
    frame,
    timeout;
  let roundStart = performance.now(),
    pausedAt = null,
    visible = true,
    paused = false;
  function tick(now) {
    const elapsed = Math.max(0, now - roundStart);
    if (elapsed >= 2 * duration) {
      roundStart = now;
      current = 0;
      tick(now);
      return;
    }
    const t = Math.min(1, elapsed / duration);
    const progress = t * movesPerRound + 0.24;
    while (current < Math.floor(progress)) {
      commit(tiles, move);
      move = nextTurn(n, ++current, move.axis);
    }
    const spin = Math.PI * 2 * ease(t);
    paintCube(
      ctx,
      n,
      tiles,
      {
        axis: move.axis,
        low: move.side > 0 ? move.cut : -n,
        high: move.side > 0 ? n : -move.cut,
      },
      quarter * move.direction * ease(progress - current),
      0.79 + spin,
      0.52 + 0.09 * Math.sin(spin),
    );
    if (t < 1) frame = requestAnimationFrame(tick);
    else {
      // No drawing or frame callbacks during the three-second rest.
      timeout = setTimeout(
        () => {
          frame = requestAnimationFrame(tick);
        },
        2 * duration - elapsed,
      );
    }
  }
  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
  }
  function sync() {
    const now = performance.now();
    if (paused || !visible || document.hidden) {
      pausedAt ??= now;
      stop();
    } else if (pausedAt !== null) {
      roundStart += now - pausedAt;
      pausedAt = null;
      tick(now);
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  tick(roundStart);
  return {
    setPaused(value) {
      paused = value;
      sync();
    },
    dispose() {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    },
  };
}
